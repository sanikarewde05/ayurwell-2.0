package com.ayurwell.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalTime;

@Entity
@Table(name = "sleep_schedule_configs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SleepScheduleConfig {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Builder.Default
    private LocalTime targetBedtime = LocalTime.of(22, 30);

    @Builder.Default
    private LocalTime targetWakeTime = LocalTime.of(6, 30);

    @Builder.Default
    private Integer screenOffMinutesBefore = 45;

    @Builder.Default
    private Integer relaxationMinutesBefore = 20;

    @Builder.Default
    private boolean consistentScheduleEnabled = true;
}
