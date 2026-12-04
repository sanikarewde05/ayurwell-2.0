package com.ayurwell.repository;

import com.ayurwell.entity.CustomFood;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface CustomFoodRepository extends JpaRepository<CustomFood, Long> {
    Optional<CustomFood> findByNormalizedName(String normalizedName);
    List<CustomFood> findAllByOrderByCreatedAtDesc();
}
