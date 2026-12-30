package com.ayurwell.repository;

import com.ayurwell.entity.WellnessCheckIn;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface WellnessCheckInRepository extends JpaRepository<WellnessCheckIn, Long> {
    List<WellnessCheckIn> findTop30ByUserIdOrderByCheckInDateDescIdDesc(Long userId);
    List<WellnessCheckIn> findByUserIdAndCheckInDateBetweenOrderByCheckInDateAsc(Long userId, LocalDate start, LocalDate end);
    Optional<WellnessCheckIn> findTopByUserIdAndCheckInDateOrderByIdDesc(Long userId, LocalDate date);
}
