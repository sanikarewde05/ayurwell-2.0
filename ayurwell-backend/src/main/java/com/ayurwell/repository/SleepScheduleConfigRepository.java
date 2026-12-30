package com.ayurwell.repository;

import com.ayurwell.entity.SleepScheduleConfig;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface SleepScheduleConfigRepository extends JpaRepository<SleepScheduleConfig, Long> {
    Optional<SleepScheduleConfig> findByUserId(Long userId);
}
