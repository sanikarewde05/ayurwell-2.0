package com.ayurwell.repository;

import com.ayurwell.entity.WomensNutritionalRequirement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface WomensNutritionalRequirementRepository extends JpaRepository<WomensNutritionalRequirement, Long> {
    List<WomensNutritionalRequirement> findTop10ByUserIdOrderByCalculatedAtDesc(Long userId);
}
