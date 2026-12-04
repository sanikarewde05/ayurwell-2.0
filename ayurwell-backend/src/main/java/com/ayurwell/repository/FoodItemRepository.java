package com.ayurwell.repository;

import com.ayurwell.entity.FoodItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface FoodItemRepository extends JpaRepository<FoodItem, Long> {
    Optional<FoodItem> findByNameIgnoreCase(String name);
    List<FoodItem> findByCategory(String category);
    List<FoodItem> findByEstimatedCostInrLessThanEqual(Double maxCost);

    @Query("SELECT f FROM FoodItem f WHERE LOWER(f.name) LIKE LOWER(CONCAT('%', :q, '%')) " +
           "OR LOWER(COALESCE(f.alternativeNames, '')) LIKE LOWER(CONCAT('%', :q, '%')) " +
           "OR LOWER(COALESCE(f.category, '')) LIKE LOWER(CONCAT('%', :q, '%'))")
    List<FoodItem> searchFoods(@Param("q") String query);
}
