package com.canteraos.extras.dto;

import java.util.List;

public record ScoreboardResponse(
        Long eventId,
        String matchTitle,
        String status,
        Integer homeScore,
        Integer awayScore,
        List<ScoreboardEventDto> events
) {
}
