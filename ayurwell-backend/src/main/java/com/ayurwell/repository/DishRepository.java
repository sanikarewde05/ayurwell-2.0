package com.ayurwell.repository;

import com.ayurwell.entity.Dish;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DishRepository extends JpaRepository<Dish, Long> {

    Optional<Dish> findByDishNameIgnoreCase(String dishName);

    @Query("""
        SELECT d FROM Dish d
        WHERE LOWER(d.dishName) LIKE LOWER(CONCAT('%', :q, '%'))
           OR LOWER(COALESCE(d.alternativeNames, '')) LIKE LOWER(CONCAT('%', :q, '%'))
           OR LOWER(COALESCE(d.cuisine, '')) LIKE LOWER(CONCAT('%', :q, '%'))
        """)
    List<Dish> searchDishes(@Param("q") String query);
}
