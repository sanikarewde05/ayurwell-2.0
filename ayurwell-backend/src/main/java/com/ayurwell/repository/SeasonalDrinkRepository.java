package com.ayurwell.repository;

import com.ayurwell.entity.SeasonalDrink;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SeasonalDrinkRepository extends JpaRepository<SeasonalDrink, Long> {
    List<SeasonalDrink> findBySeasonCode(String seasonCode);
}
