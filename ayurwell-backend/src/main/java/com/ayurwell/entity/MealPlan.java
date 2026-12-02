package com.ayurwell.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "meal_plans")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MealPlan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    private String planName;
    private String targetDisease;
    private String subCondition;
    private String season;
    private String womensHealthStage;
    private Integer durationDays;
    private String dietaryPreference;
    private String cuisinePreference;

    @Column(length = 500)
    private String allergiesCsv;

    private Double targetCalories;
    private Double totalDailyBudgetInr;
    private Double totalDailyCalories;
    private Integer ayurvedicNutritionScore; // 0 - 100

    @Column(length = 32)
    private String status; // ACTIVE, COMPLETED, ARCHIVED

    private Integer cycleNumber;
    private LocalDateTime completedAt;
    private LocalDateTime createdAt;

    @OneToMany(mappedBy = "mealPlan", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("dayIndex ASC, id ASC")
    @Builder.Default
    private List<MealPlanItem> items = new ArrayList<>();

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        if (this.status == null) {
            this.status = "ACTIVE";
        }
        if (this.cycleNumber == null) {
            this.cycleNumber = 1;
        }
        if (this.durationDays == null || this.durationDays <= 0) {
            this.durationDays = 7;
        }
    }
}
