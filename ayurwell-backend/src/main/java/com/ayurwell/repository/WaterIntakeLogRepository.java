package com.ayurwell.repository;

import com.ayurwell.entity.WaterIntakeLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface WaterIntakeLogRepository extends JpaRepository<WaterIntakeLog, Long> {
    List<WaterIntakeLog> findByUserIdAndLogDateOrderByIdDesc(Long userId, LocalDate logDate);
    Optional<WaterIntakeLog> findByIdAndUserId(Long id, Long userId);
}
