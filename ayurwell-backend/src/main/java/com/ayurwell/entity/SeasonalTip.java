package com.ayurwell.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "seasonal_tips", indexes = {
    @Index(name = "idx_st_season", columnList = "season_code")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SeasonalTip {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "season_code", nullable = false, length = 30)
    private String seasonCode;

    @Column(nullable = false, length = 140)
    private String title;

    @Column(nullable = false, length = 400)
    private String explanation;

    @Column(name = "image_url", length = 300)
    private String imageUrl;
}
