package com.ayurwell.repository;

import com.ayurwell.entity.FoodAlias;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FoodAliasRepository extends JpaRepository<FoodAlias, Long> {

    Optional<FoodAlias> findFirstByAlternativeNameIgnoreCase(String alternativeName);

    @Query("""
        SELECT a FROM FoodAlias a
        WHERE LOWER(a.alternativeName) LIKE LOWER(CONCAT('%', :q, '%'))
        """)
    List<FoodAlias> searchAliases(@Param("q") String query);
}
