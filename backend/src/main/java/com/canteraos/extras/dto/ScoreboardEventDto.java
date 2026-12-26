package com.canteraos.extras.dto;

import com.canteraos.extras.MatchEventType;
import com.canteraos.extras.TeamSide;

public record ScoreboardEventDto(
        Integer minute,
        MatchEventType type,
        String scorerName,
        TeamSide teamSide
) {
}
