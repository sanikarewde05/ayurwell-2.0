package com.ayurwell.entity;

import jakarta.persistence.*;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(
    name = "dishes",
    indexes = {
        @Index(name = "idx_dishes_name", columnList = "dish_name"),
        @Index(name = "idx_dishes_cuisine", columnList = "cuisine")
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Dish {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "dish_name", nullable = false, unique = true, length = 180)
    private String dishName;

    @Column(name = "alternative_names", length = 600)
    private String alternativeNames;

    @Column(name = "cuisine", length = 100)
    private String cuisine;

    @Column(name = "country", length = 100)
    private String country;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "preparation_method", length = 180)
    private String preparationMethod; // Boiled, Steamed, Fermented, Fried, Baked, Raw, Roasted, Simmered

    @Column(name = "source_info", length = 250)
    private String sourceInfo;

    @Column(name = "verification_status", nullable = false, length = 60)
    private String verificationStatus; // VERIFIED_CURATED | USER_CONFIRMED | AI_IDENTIFIED

    @OneToMany(mappedBy = "dish", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @Builder.Default
    private List<DishIngredient> ingredients = new ArrayList<>();
}
