package com.ayurwell.repository;

import com.ayurwell.entity.ConditionNutritionRule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ConditionNutritionRuleRepository extends JpaRepository<ConditionNutritionRule, Long> {
    Optional<ConditionNutritionRule> findByRuleCode(String ruleCode);
    List<ConditionNutritionRule> findByHealthStageOrderByPriorityOrderAsc(String healthStage);
    Optional<ConditionNutritionRule> findFirstByHealthStageOrderByPriorityOrderAsc(String healthStage);
}
