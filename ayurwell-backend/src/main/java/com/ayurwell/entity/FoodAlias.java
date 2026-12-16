package com.ayurwell.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(
    name = "food_aliases",
    indexes = {
        @Index(name = "idx_food_aliases_alt", columnList = "alternative_name"),
        @Index(name = "idx_food_aliases_canonical", columnList = "canonical_food_id")
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FoodAlias {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "canonical_food_id", nullable = false)
    private GlobalFood canonicalFood;

    @Column(name = "alternative_name", nullable = false, length = 180)
    private String alternativeName;

    @Column(name = "language", length = 60)
    private String language;

    @Column(name = "region", length = 100)
    private String region;
}
