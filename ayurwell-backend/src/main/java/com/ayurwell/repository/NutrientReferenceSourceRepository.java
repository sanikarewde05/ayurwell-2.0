package com.ayurwell.repository;

import com.ayurwell.entity.NutrientReferenceSource;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface NutrientReferenceSourceRepository extends JpaRepository<NutrientReferenceSource, Long> {
    Optional<NutrientReferenceSource> findBySourceCodeIgnoreCase(String sourceCode);
}
