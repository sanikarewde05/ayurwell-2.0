package com.ayurwell.repository;

import com.ayurwell.entity.SeasonalRecipe;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SeasonalRecipeRepository extends JpaRepository<SeasonalRecipe, Long> {
    List<SeasonalRecipe> findBySeasonCode(String seasonCode);
}
