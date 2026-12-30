package com.ayurwell.controller;

import com.ayurwell.dto.ReminderDTOs.*;
import com.ayurwell.entity.User;
import com.ayurwell.service.ReminderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/reminders")
public class ReminderController {

    @Autowired
    private ReminderService reminderService;

    @GetMapping("/smart-state")
    public ResponseEntity<SmartReminderStateResponse> getSmartState(@AuthenticationPrincipal User user) {
        if (user == null) return ResponseEntity.status(401).build();
        return ResponseEntity.ok(reminderService.getSmartState(user.getId()));
    }

    @GetMapping
    public ResponseEntity<List<ReminderResponse>> getReminders(@AuthenticationPrincipal User user) {
        if (user == null) return ResponseEntity.status(401).build();
        return ResponseEntity.ok(reminderService.getUserReminders(user.getId()));
    }

    @PostMapping("/seed-defaults")
    public ResponseEntity<List<ReminderResponse>> seedDefaults(@AuthenticationPrincipal User user) {
        if (user == null) return ResponseEntity.status(401).build();
        return ResponseEntity.ok(reminderService.seedDefaultReminders(user.getId()));
    }

    @PostMapping
    public ResponseEntity<ReminderResponse> createReminder(@AuthenticationPrincipal User user,
                                                           @RequestBody ReminderRequest request) {
        if (user == null) return ResponseEntity.status(401).build();
        return ResponseEntity.ok(reminderService.createReminder(user.getId(), request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ReminderResponse> updateReminder(@AuthenticationPrincipal User user,
                                                           @PathVariable Long id,
                                                           @RequestBody ReminderRequest request) {
        if (user == null) return ResponseEntity.status(401).build();
        return ResponseEntity.ok(reminderService.updateReminder(user.getId(), id, request));
    }

    @PatchMapping("/{id}/toggle")
    public ResponseEntity<ReminderResponse> toggleReminder(@AuthenticationPrincipal User user,
                                                           @PathVariable Long id) {
        if (user == null) return ResponseEntity.status(401).build();
        return ResponseEntity.ok(reminderService.toggleReminder(user.getId(), id));
    }

    @PostMapping("/{id}/complete")
    public ResponseEntity<CompletionLogDto> completeReminder(@AuthenticationPrincipal User user,
                                                             @PathVariable Long id,
                                                             @RequestBody(required = false) CompleteReminderRequest request) {
        if (user == null) return ResponseEntity.status(401).build();
        return ResponseEntity.ok(reminderService.completeReminder(user.getId(), id, request));
    }

    @PostMapping("/{id}/snooze")
    public ResponseEntity<ReminderResponse> snoozeReminder(@AuthenticationPrincipal User user,
                                                           @PathVariable Long id,
                                                           @RequestBody(required = false) SnoozeReminderRequest request) {
        if (user == null) return ResponseEntity.status(401).build();
        int mins = (request != null && request.getMinutes() != null) ? request.getMinutes() : 10;
        return ResponseEntity.ok(reminderService.snoozeReminder(user.getId(), id, mins));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteReminder(@AuthenticationPrincipal User user, @PathVariable Long id) {
        if (user == null) return ResponseEntity.status(401).build();
        reminderService.deleteReminder(user.getId(), id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/water/goal")
    public ResponseEntity<WaterGoalDto> updateWaterGoal(@AuthenticationPrincipal User user,
                                                        @RequestBody WaterGoalDto request) {
        if (user == null) return ResponseEntity.status(401).build();
        return ResponseEntity.ok(reminderService.updateWaterGoal(user.getId(), request));
    }

    @PostMapping("/water/log")
    public ResponseEntity<WaterLogDto> logWaterIntake(@AuthenticationPrincipal User user,
                                                      @RequestBody WaterLogRequest request) {
        if (user == null) return ResponseEntity.status(401).build();
        return ResponseEntity.ok(reminderService.logWaterIntake(user.getId(), request));
    }

    @DeleteMapping("/water/log/{logId}")
    public ResponseEntity<Void> deleteWaterLog(@AuthenticationPrincipal User user,
                                               @PathVariable Long logId) {
        if (user == null) return ResponseEntity.status(401).build();
        reminderService.deleteWaterLog(user.getId(), logId);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/sleep/config")
    public ResponseEntity<SleepConfigDto> updateSleepConfig(@AuthenticationPrincipal User user,
                                                            @RequestBody SleepConfigDto request) {
        if (user == null) return ResponseEntity.status(401).build();
        return ResponseEntity.ok(reminderService.updateSleepConfig(user.getId(), request));
    }

    @PostMapping("/wellness/check-in")
    public ResponseEntity<WellnessCheckInDto> saveWellnessCheckIn(@AuthenticationPrincipal User user,
                                                                  @RequestBody WellnessCheckInRequest request) {
        if (user == null) return ResponseEntity.status(401).build();
        return ResponseEntity.ok(reminderService.saveWellnessCheckIn(user.getId(), request));
    }

    @GetMapping("/wellness/report")
    public ResponseEntity<WeeklyWellnessReportDto> getWellnessReport(@AuthenticationPrincipal User user) {
        if (user == null) return ResponseEntity.status(401).build();
        return ResponseEntity.ok(reminderService.buildWeeklyWellnessReport(user.getId()));
    }
}
