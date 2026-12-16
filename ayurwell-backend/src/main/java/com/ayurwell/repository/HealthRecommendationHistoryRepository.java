package com.ayurwell.repository;

import com.ayurwell.entity.HealthRecommendationHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface HealthRecommendationHistoryRepository extends JpaRepository<HealthRecommendationHistory, Long> {
    List<HealthRecommendationHistory> findTop15ByUserIdOrderByGeneratedAtDesc(Long userId);
}
