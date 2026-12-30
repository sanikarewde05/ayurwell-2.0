package com.ayurwell.repository;

import com.ayurwell.entity.SeasonalFood;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SeasonalFoodRepository extends JpaRepository<SeasonalFood, Long> {
    List<SeasonalFood> findBySeasonCodeAndIsFoodsToLimitFalse(String seasonCode);
    List<SeasonalFood> findBySeasonCodeAndIsFoodsToLimitTrue(String seasonCode);
    List<SeasonalFood> findBySeasonCode(String seasonCode);
}
