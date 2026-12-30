package com.ayurwell.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "seasonal_drinks", indexes = {
    @Index(name = "idx_sd_season", columnList = "season_code")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SeasonalDrink {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "season_code", nullable = false, length = 30)
    private String seasonCode;

    @Column(name = "drink_name", nullable = false, length = 140)
    private String drinkName;

    @Column(name = "image_url", length = 300)
    private String imageUrl;

    @Column(length = 350)
    private String ingredients;

    @Column(name = "preparation_method", length = 450)
    private String preparationMethod;

    @Column(name = "serving_size", length = 80)
    private String servingSize;

    private Integer calories;

    @Column(name = "nutritional_info", length = 240)
    private String nutritionalInfo;

    @Column(length = 200)
    private String allergens;

    @Column(name = "medical_precautions", length = 300)
    private String medicalPrecautions;

    @Column(name = "pregnancy_safe")
    private Boolean pregnancySafe;
}
