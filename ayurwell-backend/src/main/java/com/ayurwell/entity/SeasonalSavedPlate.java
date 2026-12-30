package com.ayurwell.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "seasonal_saved_plates", indexes = {
    @Index(name = "idx_ssp_user", columnList = "user_id")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SeasonalSavedPlate {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "season_code", nullable = false, length = 30)
    private String seasonCode;

    @Column(name = "meal_type", nullable = false, length = 40)
    private String mealType;

    @Column(name = "plate_name", nullable = false, length = 160)
    private String plateName;

    @Column(name = "food_names_csv", length = 600)
    private String foodNamesCsv;

    private Integer totalCalories;
    private Double totalProteinG;
    private Double totalCarbsG;
    private Double totalFiberG;
    private Double totalFatG;

    @Column(name = "saved_at", nullable = false)
    private LocalDateTime savedAt;
}
