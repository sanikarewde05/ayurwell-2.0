package com.ayurwell.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(
    name = "foods",
    indexes = {
        @Index(name = "idx_foods_name", columnList = "food_name"),
        @Index(name = "idx_foods_category", columnList = "category"),
        @Index(name = "idx_foods_cuisine", columnList = "cuisine")
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GlobalFood {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "food_name", nullable = false, unique = true, length = 180)
    private String foodName;

    @Column(name = "category", length = 100)
    private String category; // Ingredient, Dairy, Grain, Legume, Vegetable, Fruit, Spice, Beverage, Packaged

    @Column(name = "alternative_names", length = 600)
    private String alternativeNames;

    @Column(name = "cuisine", length = 100)
    private String cuisine; // Indian, Global, Italian, Japanese, Mexican, Middle Eastern, etc.

    @Column(name = "rasa", length = 150)
    private String rasa;

    @Column(name = "guna", length = 150)
    private String guna;

    @Column(name = "virya", length = 80)
    private String virya;

    @Column(name = "vipaka", length = 80)
    private String vipaka;

    @Column(name = "vata_effect", length = 80)
    private String vataEffect;

    @Column(name = "pitta_effect", length = 80)
    private String pittaEffect;

    @Column(name = "kapha_effect", length = 80)
    private String kaphaEffect;

    @Column(name = "nutritional_information", columnDefinition = "TEXT")
    private String nutritionalInformation;

    @Column(name = "allergen_info", length = 300)
    private String allergenInfo;

    @Column(name = "evidence_source", length = 300)
    private String evidenceSource;

    @Column(name = "verification_status", nullable = false, length = 60)
    private String verificationStatus; // VERIFIED_CURATED | VERIFIED_EXTERNAL | AI_SUGGESTED_UNVERIFIED
}
