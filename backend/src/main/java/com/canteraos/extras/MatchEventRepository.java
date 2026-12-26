package com.canteraos.extras;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MatchEventRepository extends JpaRepository<MatchEvent, Long> {

    @EntityGraph(attributePaths = {"team", "player"})
    List<MatchEvent> findByTeamIdAndStatusOrderByCreatedAtDesc(Long teamId, MatchEventStatus status);

    @EntityGraph(attributePaths = {"player"})
    List<MatchEvent> findByTeamIdAndEventIdAndStatusOrderByMinuteAscIdAsc(
            Long teamId,
            Long eventId,
            MatchEventStatus status
    );
}
