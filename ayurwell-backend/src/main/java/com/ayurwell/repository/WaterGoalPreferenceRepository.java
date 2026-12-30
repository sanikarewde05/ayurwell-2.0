package com.ayurwell.repository;

import com.ayurwell.entity.WaterGoalPreference;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface WaterGoalPreferenceRepository extends JpaRepository<WaterGoalPreference, Long> {
    Optional<WaterGoalPreference> findByUserId(Long userId);
}
