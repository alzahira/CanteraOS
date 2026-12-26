package com.canteraos.club;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface TeamCoachRepository extends JpaRepository<TeamCoach, TeamCoachId> {

    boolean existsByIdTeamIdAndIdUserId(Long teamId, Long userId);

    @EntityGraph(attributePaths = "team")
    Optional<TeamCoach> findFirstByIdUserId(Long userId);
}
