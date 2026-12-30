package com.ayurwell.repository;

import com.ayurwell.entity.SeasonalLifestyle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SeasonalLifestyleRepository extends JpaRepository<SeasonalLifestyle, Long> {
    List<SeasonalLifestyle> findBySeasonCodeOrderBySortOrderAsc(String seasonCode);
}
