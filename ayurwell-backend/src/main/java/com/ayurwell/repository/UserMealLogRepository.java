package com.ayurwell.repository;

import com.ayurwell.entity.User;
import com.ayurwell.entity.UserMealLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface UserMealLogRepository extends JpaRepository<UserMealLog, Long> {

    List<UserMealLog> findByUserAndLogDate(User user, LocalDate logDate);

    Optional<UserMealLog> findByUserAndLogDateAndMealSlot(User user, LocalDate logDate, String mealSlot);

    void deleteByUserAndLogDateAndMealSlot(User user, LocalDate logDate, String mealSlot);
}
