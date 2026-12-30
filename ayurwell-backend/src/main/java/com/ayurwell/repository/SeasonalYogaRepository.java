package com.ayurwell.repository;

import com.ayurwell.entity.SeasonalYoga;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SeasonalYogaRepository extends JpaRepository<SeasonalYoga, Long> {
    List<SeasonalYoga> findBySeasonCode(String seasonCode);
}
