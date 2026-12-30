package com.ayurwell.repository;

import com.ayurwell.entity.ReminderCompletionLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface ReminderCompletionLogRepository extends JpaRepository<ReminderCompletionLog, Long> {
    List<ReminderCompletionLog> findTop100ByUserIdOrderByIdDesc(Long userId);
    List<ReminderCompletionLog> findByUserIdAndLogDate(Long userId, LocalDate logDate);
}
