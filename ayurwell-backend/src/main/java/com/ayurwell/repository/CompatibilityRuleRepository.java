package com.ayurwell.repository;

import com.ayurwell.entity.CompatibilityRule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CompatibilityRuleRepository extends JpaRepository<CompatibilityRule, Long> {

    @Query("""
        SELECT r FROM CompatibilityRule r
        WHERE (r.foodOne.id = :idA AND r.foodTwo.id = :idB)
           OR (r.foodOne.id = :idB AND r.foodTwo.id = :idA)
        """)
    Optional<CompatibilityRule> findPairRule(@Param("idA") Long idA, @Param("idB") Long idB);

    @Query("""
        SELECT r FROM CompatibilityRule r
        WHERE r.foodOne.id IN :idsA AND r.foodTwo.id IN :idsB
           OR r.foodOne.id IN :idsB AND r.foodTwo.id IN :idsA
        """)
    List<CompatibilityRule> findRulesBetweenSets(@Param("idsA") List<Long> idsA, @Param("idsB") List<Long> idsB);
}
