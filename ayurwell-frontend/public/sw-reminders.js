/* AyurWell Smart Reminder Service Worker */
const DB_NAME = 'ayurwell-reminders-db';
const STORE_NAME = 'state';

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbSet(key, value) {
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore storage errors
  }
}

async function idbGet(key) {
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

async function checkAndFireDueRemindersFromStorage() {
  const reminders = (await idbGet('reminders')) || [];
  const firedMap = (await idbGet('firedMap')) || {};
  const now = new Date();
  const todayKey = now.toISOString().slice(0, 10);
  const nowMs = now.getTime();
  const dayNames = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const todayDay = dayNames[now.getDay()];

  for (const r of reminders) {
    if (!r || !r.enabled) continue;

    // Snoozed check
    if (r.snoozedUntilIso) {
      const snoozeMs = Date.parse(r.snoozedUntilIso);
      if (!Number.isNaN(snoozeMs) && nowMs >= snoozeMs && nowMs - snoozeMs < 5 * 60 * 1000) {
        const key = `${r.id}:snooze:${r.snoozedUntilIso}`;
        if (!firedMap[key]) {
          firedMap[key] = true;
          await showReminderNotification(r, true);
        }
        continue;
      }
    }

    const daysCsv = r.daysOfWeekCsv || 'MON,TUE,WED,THU,FRI,SAT,SUN';
    if (!daysCsv.toUpperCase().includes(todayDay)) continue;

    const [hh, mm] = (r.reminderTime || '08:00').split(':').map(Number);
    const nowMins = now.getHours() * 60 + now.getMinutes();

    if (r.frequency === 'INTERVAL' && r.intervalMinutes) {
      const [sh, sm] = (r.activeStartTime || '07:00').split(':').map(Number);
      const [eh, em] = (r.activeEndTime || '21:00').split(':').map(Number);
      const startM = sh * 60 + sm;
      const endM = eh * 60 + em;
      if (nowMins >= startM && nowMins <= endM) {
        if (r.lastCompletedAtIso && r.lastCompletedAtIso.slice(0, 10) === todayKey) {
          const nextDueMs = Date.parse(r.lastCompletedAtIso) + r.intervalMinutes * 60 * 1000;
          if (!Number.isNaN(nextDueMs) && nowMs >= nextDueMs && nowMs - nextDueMs < 5 * 60 * 1000) {
            const slotKey = `${r.id}:roll:${nextDueMs}`;
            if (!firedMap[slotKey]) {
              firedMap[slotKey] = true;
              await showReminderNotification(r, false);
            }
          }
        } else if ((nowMins - startM) % r.intervalMinutes === 0) {
          const slotKey = `${r.id}:${todayKey}:${now.getHours()}:${now.getMinutes()}`;
          if (!firedMap[slotKey]) {
            firedMap[slotKey] = true;
            await showReminderNotification(r, false);
          }
        }
      }
    } else {
      const targetMins = (hh || 0) * 60 + (mm || 0);
      if (nowMins >= targetMins && nowMins < targetMins + 3) {
        const slotKey = `${r.id}:${todayKey}:${hh}:${mm}`;
        if (!firedMap[slotKey]) {
          firedMap[slotKey] = true;
          await showReminderNotification(r, false);
        }
      }
    }
  }

  await idbSet('firedMap', firedMap);
}

async function showReminderNotification(r, isSnoozed) {
  const title = isSnoozed ? `Snoozed Reminder: ${r.title}` : `AyurWell Reminder: ${r.title}`;
  await self.registration.showNotification(title, {
    body: r.description || 'Time for your scheduled Ayurvedic wellness routine.',
    icon: '/logo.png',
    badge: '/logo.png',
    tag: `ayurwell-rem-${r.id}`,
    renotify: true,
    requireInteraction: true,
    data: {
      reminderId: r.id,
      category: r.category,
      title: r.title,
    },
    actions: [
      { action: 'complete', title: 'Mark Completed' },
      { action: 'snooze', title: 'Snooze 10m' },
    ],
  });
}

self.addEventListener('message', (event) => {
  const msg = event.data || {};
  if (msg.type === 'SYNC_REMINDERS') {
    event.waitUntil(idbSet('reminders', msg.reminders || []));
  } else if (msg.type === 'SHOW_NOTIFICATION' && msg.reminder) {
    event.waitUntil(showReminderNotification(msg.reminder, Boolean(msg.isSnoozed)));
  } else if (msg.type === 'CHECK_DUE_NOW') {
    event.waitUntil(checkAndFireDueRemindersFromStorage());
  }
});

self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'ayurwell-reminder-check') {
    event.waitUntil(checkAndFireDueRemindersFromStorage());
  }
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const data = event.notification.data || {};
  const action = event.action || 'open';

  event.waitUntil(
    (async () => {
      const clientList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      if (clientList.length > 0) {
        const client = clientList[0];
        if ('focus' in client) await client.focus();
        client.postMessage({
          type: 'SW_NOTIFICATION_ACTION',
          action,
          reminderId: data.reminderId,
        });
      } else {
        await self.clients.openWindow(`/?tab=reminders&swAction=${encodeURIComponent(action)}&reminderId=${data.reminderId || ''}`);
      }
    })()
  );
});
