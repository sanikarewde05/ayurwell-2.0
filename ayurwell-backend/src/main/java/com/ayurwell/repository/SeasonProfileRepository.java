package com.ayurwell.repository;

import com.ayurwell.entity.SeasonProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface SeasonProfileRepository extends JpaRepository<SeasonProfile, Long> {
    Optional<SeasonProfile> findBySeasonCode(String seasonCode);
}
