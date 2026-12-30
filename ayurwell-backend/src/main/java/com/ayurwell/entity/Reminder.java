package com.ayurwell.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalTime;

@Entity
@Table(name = "reminders")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Reminder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    private String title;
    private LocalTime reminderTime;

    // Categories: HYDRATION, YOGA_EXERCISE, MEAL, SLEEP, WELLNESS_CHECKIN, HERBAL_TEA
    private String category;

    // Sub-types: WATER_INTERVAL, MORNING_YOGA, PRANAYAMA, WALKING, EVENING_STRETCH,
    // BREAKFAST, LUNCH, SNACK, DINNER, BEDTIME, SCREEN_FREE, RELAXATION, MOOD_CHECKIN, HERBAL_TEA
    private String subType;

    @Column(length = 500)
    private String description;

    // DAILY, INTERVAL, WEEKDAYS, WEEKENDS, CUSTOM_DAYS, ONCE
    @Builder.Default
    private String frequency = "DAILY";

    private Integer intervalMinutes;
    private LocalTime activeStartTime;
    private LocalTime activeEndTime;

    @Builder.Default
    private String daysOfWeekCsv = "MON,TUE,WED,THU,FRI,SAT,SUN";

    private Integer waterAmountMl;
    private String snoozedUntilIso;
    private String lastCompletedAtIso;
    private LocalDate lastTriggeredDate;

    @Builder.Default
    private Boolean soundEnabled = true;

    @Builder.Default
    private boolean enabled = true;
}
