package com.ayurwell.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "seasons")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SeasonProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "season_code", nullable = false, unique = true, length = 30)
    private String seasonCode; // VASANTA, GRISHMA, VARSHA, SHARAD, HEMANTA, SHISHIRA

    @Column(nullable = false, length = 80)
    private String name;

    @Column(name = "english_name", nullable = false, length = 80)
    private String englishName;

    @Column(name = "approximate_months", nullable = false, length = 80)
    private String approximateMonths;

    @Column(name = "dominant_dosha", nullable = false, length = 120)
    private String dominantDosha;

    @Column(name = "agni_state", nullable = false, length = 120)
    private String agniState;

    @Column(name = "climate_characteristics", length = 300)
    private String climateCharacteristics;

    @Column(name = "hero_image_url", length = 300)
    private String heroImageUrl;

    @Column(name = "overview_summary", length = 600)
    private String overviewSummary;
}
