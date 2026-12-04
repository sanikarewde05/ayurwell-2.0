package com.ayurwell.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "food_items")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FoodItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    @Column(length = 500)
    private String alternativeNames; // Comma-separated aliases for case-insensitive lookup

    private String category; // Dairy and Milk Products, Fruits, Vegetables, etc.
    private String foodType; // Plant-Based, Dairy, Animal Protein, Fat/Oil, Sweetener, Beverage, Spice/Herb
    private String rasa; // Taste: Sweet, Sour, Salty, Bitter, Pungent, Astringent
    private String guna; // Qualities: Guru (Heavy), Laghu (Light), Snigdha (Unctuous), Ruksha (Dry)
    private String virya; // Potency: Heating (Ushna), Cooling (Shita)
    private String vipaka; // Post-digestive: Madhura (Sweet), Amla (Sour), Katu (Pungent)
    private String doshaEffect; // e.g. V- P= K+

    @Column(columnDefinition = "TEXT")
    private String nutritionalInfo; // Concise IFCT / ICMR-NIN nutrition summary

    private String allergenInfo; // Known major allergens, e.g. Milk Protein / Lactose, Fish
    private String dataSource; // e.g. ICMR-NIN IFCT 2017 & Classical Ayurvedic Nighantu

    private Double calories;
    private Double proteinGrams;
    private Double carbsGrams;
    private Double fatGrams;
    private Double ironMg;
    private Double calciumMg;
    private Double fiberGrams;

    private Double estimatedCostInr;
}
