package com.ayurwell.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "seasonal_lifestyle", indexes = {
    @Index(name = "idx_sl_season", columnList = "season_code")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SeasonalLifestyle {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "season_code", nullable = false, length = 30)
    private String seasonCode;

    @Column(name = "time_slot", nullable = false, length = 60)
    private String timeSlot;

    @Column(name = "activity_title", nullable = false, length = 140)
    private String activityTitle;

    @Column(length = 350)
    private String description;

    @Column(name = "ayurvedic_rationale", length = 350)
    private String ayurvedicRationale;

    @Column(name = "caution_note", length = 280)
    private String cautionNote;

    @Column(name = "sort_order", nullable = false)
    private Integer sortOrder;
}
