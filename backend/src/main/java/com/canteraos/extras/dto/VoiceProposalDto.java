package com.canteraos.extras.dto;

import com.canteraos.extras.MatchEventStatus;
import com.canteraos.extras.MatchEventType;
import com.canteraos.extras.TeamSide;

import java.time.Instant;

public record VoiceProposalDto(
        Long matchEventId,
        Long eventId,
        Long teamId,
        Integer minute,
        String scorerName,
        Long playerId,
        TeamSide teamSide,
        MatchEventType eventType,
        String rawTranscript,
        MatchEventStatus status,
        Instant createdAt
) {
}
