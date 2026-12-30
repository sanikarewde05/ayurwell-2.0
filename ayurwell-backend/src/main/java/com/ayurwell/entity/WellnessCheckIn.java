package com.ayurwell.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Table(name = "wellness_check_ins")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WellnessCheckIn {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    private LocalDate checkInDate;

    // Calm, Joyful, Balanced, Tired, Stressed, Anxious
    private String mood;

    // 1 - 10
    private Integer energyLevel;

    // Clear & Hydrated, Normal, Dry, Oily / Congested, Sensitive / Irritated
    private String skinCondition;

    private Double sleepHours;

    @Column(length = 1200)
    private String journalEntry;

    private String createdAtIso;
}
