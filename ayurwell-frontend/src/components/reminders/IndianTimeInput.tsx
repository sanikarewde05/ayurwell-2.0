import React from 'react';
import { Clock } from 'lucide-react';

interface IndianTimeInputProps {
  value: string; // "HH:mm" 24-hour storage string
  onChange: (hhmm: string) => void;
  compact?: boolean;
  className?: string;
}

function parse24hTo12h(hhmm: string): { hour12: number; minute: number; period: 'AM' | 'PM' } {
  const parts = (hhmm || '08:00').split(':').map(Number);
  const h24 = Number.isNaN(parts[0]) ? 8 : ((parts[0] % 24) + 24) % 24;
  const minute = Number.isNaN(parts[1]) ? 0 : Math.max(0, Math.min(59, parts[1]));
  const period: 'AM' | 'PM' = h24 >= 12 ? 'PM' : 'AM';
  const hour12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return { hour12, minute, period };
}

function to24hString(hour12: number, minute: number, period: 'AM' | 'PM'): string {
  let h24 = hour12 % 12;
  if (period === 'PM') h24 += 12;
  return `${String(h24).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

const HOURS_12 = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const MINUTES_60 = Array.from({ length: 60 }, (_, i) => i);

export const IndianTimeInput: React.FC<IndianTimeInputProps> = ({
  value,
  onChange,
  compact = false,
  className = '',
}) => {
  const { hour12, minute, period } = parse24hTo12h(value);

  return (
    <div
      className={`flex items-center gap-1 rounded-xl border border-ivory-dark bg-ivory ${
        compact ? 'px-2 py-1' : 'px-2.5 py-1.5'
      } ${className}`}
    >
      {!compact && <Clock className="w-3.5 h-3.5 text-forest/70 shrink-0 mr-0.5" />}

      <select
        aria-label="Hour"
        value={hour12}
        onChange={(e) => onChange(to24hString(Number(e.target.value), minute, period))}
        className="bg-transparent text-xs font-mono font-bold text-forest focus:outline-none cursor-pointer"
      >
        {HOURS_12.map((h) => (
          <option key={h} value={h}>
            {String(h).padStart(2, '0')}
          </option>
        ))}
      </select>

      <span className="text-xs font-mono font-bold text-charcoal-muted">:</span>

      <select
        aria-label="Minute"
        value={minute}
        onChange={(e) => onChange(to24hString(hour12, Number(e.target.value), period))}
        className="bg-transparent text-xs font-mono font-bold text-forest focus:outline-none cursor-pointer"
      >
        {MINUTES_60.map((m) => (
          <option key={m} value={m}>
            {String(m).padStart(2, '0')}
          </option>
        ))}
      </select>

      <button
        type="button"
        onClick={() => onChange(to24hString(hour12, minute, period === 'AM' ? 'PM' : 'AM'))}
        className={`ml-auto rounded-lg font-bold text-[11px] cursor-pointer transition-colors shrink-0 ${
          compact ? 'px-1.5 py-0.5' : 'px-2 py-0.5'
        } ${
          period === 'PM'
            ? 'bg-indigo-100 text-indigo-900 border border-indigo-200'
            : 'bg-amber-100 text-amber-900 border border-amber-200'
        }`}
        title="Click to switch AM / PM"
      >
        {period}
      </button>
    </div>
  );
};
