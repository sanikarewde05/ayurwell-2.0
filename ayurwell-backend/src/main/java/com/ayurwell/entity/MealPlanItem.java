package com.ayurwell.entity;

import com.ayurwell.enums.MealType;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "meal_plan_items")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MealPlanItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "meal_plan_id", nullable = false)
    private MealPlan mealPlan;

    private Integer dayIndex; // 1 to N
    private String dayOfWeek; // Day 1, Day 2, etc.

    @Enumerated(EnumType.STRING)
    @Column(length = 32)
    private MealType mealType;

    @ManyToOne
    @JoinColumn(name = "recipe_id")
    private Recipe recipe;

    @ManyToOne
    @JoinColumn(name = "food_item_id")
    private FoodItem foodItem;

    @Column(length = 500)
    private String recipeTitle;

    @Column(columnDefinition = "TEXT")
    private String recipeDescription;

    @Column(length = 500)
    private String plannedPortion;
    private Double portionGrams;
    private Double itemCostInr;
    private Double itemCalories;
    private Double protein;
    private Double carbs;
    private Double fat;
    private Double fiber;
    private Double ironMg;
    private Double calciumMg;
    private Double vitaminB12Mcg;
    private Double vitaminDIu;
    private Double folateMcg;

    private String suitableDosha;

    @Column(length = 4000)
    private String keyIngredientsCsv;

    @Column(columnDefinition = "TEXT")
    private String whyRecommended;

    @Column(length = 4000)
    private String ayurvedicProperties;

    // Consumption status tracking per meal item inside this plan
    @Column(length = 32)
    private String consumptionStatus; // NOT_TRACKED, ATE_FULL_MEAL, ATE_PARTIAL_MEAL, ATE_DIFFERENT_FOOD, SKIPPED_MEAL

    @Column(length = 500)
    private String actualFoodTitle;

    @Column(columnDefinition = "TEXT")
    private String actualFoodDescription;

    private Double consumptionPercentage;
    private String quantityConsumed;
    private String consumedAtTime;

    private Double actualCalories;
    private Double actualProtein;
    private Double actualCarbs;
    private Double actualFat;
    private Double actualFiber;

    private LocalDateTime statusUpdatedAt;

    @PrePersist
    protected void onCreate() {
        if (this.consumptionStatus == null) {
            this.consumptionStatus = "NOT_TRACKED";
        }
    }
}
