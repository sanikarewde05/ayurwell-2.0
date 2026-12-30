package com.ayurwell.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "seasonal_foods", indexes = {
    @Index(name = "idx_sf_season", columnList = "season_code"),
    @Index(name = "idx_sf_limit", columnList = "is_foods_to_limit")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SeasonalFood {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "season_code", nullable = false, length = 30)
    private String seasonCode;

    @Column(name = "food_name", nullable = false, length = 140)
    private String foodName;

    @Column(nullable = false, length = 80)
    private String category; // Seasonal Fruits, Seasonal Vegetables, Cereals & Grains, Pulses & Legumes, Dairy & Alternatives, Nuts & Seeds, Herbs & Spices, Traditional Beverages

    @Column(name = "image_url", length = 300)
    private String imageUrl;

    @Column(name = "serving_size", length = 80)
    private String servingSize;

    private Integer calories;
    private Double proteinG;
    private Double carbsG;
    private Double fiberG;
    private Double fatG;

    @Column(name = "vitamins_minerals", length = 240)
    private String vitaminsMinerals;

    @Column(name = "ayurvedic_properties", length = 240)
    private String ayurvedicProperties;

    @Column(name = "suitable_doshas", length = 120)
    private String suitableDoshas;

    @Column(length = 200)
    private String allergens;

    @Column(name = "dietary_type", length = 60)
    private String dietaryType; // Vegetarian, Vegan, Eggetarian, Non-Vegetarian

    @Column(name = "pregnancy_safe")
    private Boolean pregnancySafe;

    @Column(name = "reason_for_recommendation", length = 400)
    private String reasonForRecommendation;

    @Column(name = "is_foods_to_limit", nullable = false)
    private Boolean isFoodsToLimit;

    @Column(name = "alternative_food", length = 180)
    private String alternativeFood;

    @Column(name = "limit_reason", length = 350)
    private String limitReason;

    @Column(name = "estimated_price_inr")
    private Double estimatedPriceInr;

    @Column(name = "nutrient_focus", length = 120)
    private String nutrientFocus;

    @Column(name = "source_name", length = 220)
    private String sourceName;

    @Column(name = "source_url", length = 350)
    private String sourceUrl;

    @Column(name = "source_section", length = 180)
    private String sourceSection;

    @Column(name = "evidence_type", length = 80)
    private String evidenceType;

    @Column(name = "last_reviewed_date", length = 40)
    private String lastReviewedDate;
}
