package com.ayurwell.repository;

import com.ayurwell.entity.SeasonalGroceryItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SeasonalGroceryItemRepository extends JpaRepository<SeasonalGroceryItem, Long> {
    List<SeasonalGroceryItem> findByUserIdOrderByIdDesc(Long userId);
}
