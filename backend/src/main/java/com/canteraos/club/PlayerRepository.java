package com.canteraos.club;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PlayerRepository extends JpaRepository<Player, Long> {

    List<Player> findByTeamIdOrderByDorsalAsc(Long teamId);

    @EntityGraph(attributePaths = "team")
    Optional<Player> findFirstByParentUserId(Long parentUserId);

    List<Player> findByParentUserId(Long parentUserId);
}
