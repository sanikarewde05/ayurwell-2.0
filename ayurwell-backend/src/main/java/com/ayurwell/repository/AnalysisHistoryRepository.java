package com.ayurwell.repository;

import com.ayurwell.entity.AnalysisHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AnalysisHistoryRepository extends JpaRepository<AnalysisHistory, Long> {
    List<AnalysisHistory> findTop20ByOrderByAnalysisDateDesc();
    List<AnalysisHistory> findTop20ByUserIdOrderByAnalysisDateDesc(Long userId);
}
