package com.ayurwell.repository;

import com.ayurwell.entity.SeasonalSavedPlate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SeasonalSavedPlateRepository extends JpaRepository<SeasonalSavedPlate, Long> {
    List<SeasonalSavedPlate> findTop10ByUserIdOrderBySavedAtDesc(Long userId);
}
