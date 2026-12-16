package com.ayurwell.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "nutrient_reference_sources")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NutrientReferenceSource {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 120)
    private String sourceCode; // ICMR_NIN_2024, ICMR_NIN_RDA_2020

    @Column(nullable = false, length = 220)
    private String sourceTitle;

    @Column(nullable = false, length = 40)
    private String referenceYear;

    @Column(length = 500)
    private String referenceUrl;

    @Column(nullable = false, length = 60)
    private String verificationStatus; // VERIFIED_GUIDELINE
}
