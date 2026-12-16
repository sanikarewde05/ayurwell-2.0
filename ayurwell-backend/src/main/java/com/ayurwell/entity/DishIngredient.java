package com.ayurwell.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(
    name = "dish_ingredients",
    indexes = {
        @Index(name = "idx_dish_ing_dish", columnList = "dish_id"),
        @Index(name = "idx_dish_ing_food", columnList = "food_id")
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DishIngredient {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "dish_id", nullable = false)
    private Dish dish;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "food_id", nullable = false)
    private GlobalFood food;

    @Column(name = "quantity")
    private Double quantity;

    @Column(name = "unit", length = 40)
    private String unit;

    @Column(name = "optional_ingredient", nullable = false)
    private boolean optionalIngredient;
}
