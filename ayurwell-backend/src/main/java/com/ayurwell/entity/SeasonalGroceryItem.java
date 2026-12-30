package com.ayurwell.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "seasonal_grocery_items", indexes = {
    @Index(name = "idx_sgi_user", columnList = "user_id")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SeasonalGroceryItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "item_name", nullable = false, length = 140)
    private String itemName;

    @Column(nullable = false, length = 80)
    private String category;

    @Column(length = 80)
    private String quantity;

    @Column(name = "estimated_price_inr")
    private Double estimatedPriceInr;

    @Column(nullable = false)
    private Boolean purchased;

    @Column(name = "season_code", length = 30)
    private String seasonCode;
}
