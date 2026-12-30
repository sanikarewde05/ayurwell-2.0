package com.ayurwell.repository;

import com.ayurwell.entity.SeasonalTip;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SeasonalTipRepository extends JpaRepository<SeasonalTip, Long> {
    List<SeasonalTip> findBySeasonCode(String seasonCode);
}
