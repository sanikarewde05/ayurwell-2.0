package com.ayurwell.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Table(name = "reminder_completion_logs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReminderCompletionLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    private Long reminderId;
    private String reminderTitle;
    private String category;
    private String subType;

    // COMPLETED, SNOOZED, SKIPPED
    private String actionStatus;

    private LocalDate logDate;
    private String loggedAtIso;
    private Integer waterMlLogged;

    @Column(length = 500)
    private String notes;
}
