package com.ayurwell.repository;

import com.ayurwell.entity.GlobalFood;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface GlobalFoodRepository extends JpaRepository<GlobalFood, Long> {

    Optional<GlobalFood> findByFoodNameIgnoreCase(String foodName);

    @Query("""
        SELECT f FROM GlobalFood f
        WHERE LOWER(f.foodName) LIKE LOWER(CONCAT('%', :q, '%'))
           OR LOWER(COALESCE(f.alternativeNames, '')) LIKE LOWER(CONCAT('%', :q, '%'))
           OR LOWER(COALESCE(f.category, '')) LIKE LOWER(CONCAT('%', :q, '%'))
           OR LOWER(COALESCE(f.cuisine, '')) LIKE LOWER(CONCAT('%', :q, '%'))
        """)
    List<GlobalFood> searchFoods(@Param("q") String query);
}
