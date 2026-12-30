package com.ayurwell.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "seasonal_recipes", indexes = {
    @Index(name = "idx_sr_season", columnList = "season_code")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SeasonalRecipe {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "season_code", nullable = false, length = 30)
    private String seasonCode;

    @Column(name = "meal_slot", nullable = false, length = 40)
    private String mealSlot; // Breakfast, Mid-Morning, Lunch, Evening Snack, Dinner

    @Column(name = "recipe_name", nullable = false, length = 160)
    private String recipeName;

    @Column(name = "image_url", length = 300)
    private String imageUrl;

    private Integer prepTimeMins;
    private Integer cookTimeMins;

    @Column(name = "serving_size", length = 80)
    private String servingSize;

    @Column(length = 1200)
    private String ingredientsText; // Pipe or newline-delimited "Ingredient: Quantity"

    @Column(length = 1600)
    private String instructionsText; // Pipe or newline-delimited steps

    private Integer calories;
    private Double proteinG;
    private Double carbsG;
    private Double fiberG;
    private Double fatG;

    @Column(length = 240)
    private String micronutrients;

    @Column(name = "suitable_doshas", length = 120)
    private String suitableDoshas;

    @Column(length = 200)
    private String allergens;

    @Column(name = "dietary_type", length = 60)
    private String dietaryType;

    @Column(name = "pregnancy_safe")
    private Boolean pregnancySafe;
}
