package com.ayurwell.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalTime;

@Entity
@Table(name = "water_goal_preferences")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WaterGoalPreference {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Builder.Default
    private Integer dailyGoalMl = 2500;

    @Builder.Default
    private Integer cupSizeMl = 250;

    @Builder.Default
    private Integer intervalMinutes = 60;

    @Builder.Default
    private LocalTime windowStart = LocalTime.of(7, 0);

    @Builder.Default
    private LocalTime windowEnd = LocalTime.of(21, 0);

    @Builder.Default
    private boolean autoRemindersEnabled = true;

    @Builder.Default
    private Boolean smartDefaultsSeeded = false;

    @Builder.Default
    private Boolean waterBreakSeeded = false;
}
