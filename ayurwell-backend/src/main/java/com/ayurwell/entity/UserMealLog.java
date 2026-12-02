package com.ayurwell.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "user_meal_logs",
       uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "log_date", "meal_slot"}))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserMealLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "log_date", nullable = false)
    private LocalDate logDate;

    @Column(name = "meal_slot", nullable = false, length = 32)
    private String mealSlot; // BREAKFAST, MID_MORNING, LUNCH, EVENING_SNACK, DINNER

    @Column(name = "consumption_status", nullable = false, length = 32)
    private String consumptionStatus; // ATE_FULL_MEAL, ATE_PARTIAL_MEAL, SKIPPED_MEAL, ATE_DIFFERENT_FOOD

    @Column(length = 255)
    private String plannedFoodTitle;

    @Column(columnDefinition = "TEXT")
    private String plannedFoodDescription;

    @Column(length = 255)
    private String actualFoodTitle;

    @Column(columnDefinition = "TEXT")
    private String actualFoodDescription;

    private Double consumptionPercentage; // 100, 50, 0, etc.

    private String quantityConsumed; // e.g. "Full Meal (100%)", "75g", "Half Portion (50%)"

    @Column(name = "consumed_at_time", length = 32)
    private String consumedAtTime; // e.g. "8:45 AM" or actual meal time entered by user

    private Double calories;
    private Double proteinGrams;
    private Double carbsGrams;
    private Double fatGrams;
    private Double fiberGrams;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @PrePersist
    public void onPrePersist() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    public void onPreUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}
