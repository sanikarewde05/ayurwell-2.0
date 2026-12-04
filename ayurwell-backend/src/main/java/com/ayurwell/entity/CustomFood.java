package com.ayurwell.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "custom_foods", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"normalized_name"})
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CustomFood {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String foodName;

    @Column(name = "normalized_name", nullable = false)
    private String normalizedName;

    @Builder.Default
    private String category = "Custom Food";

    private Long userId;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
}
