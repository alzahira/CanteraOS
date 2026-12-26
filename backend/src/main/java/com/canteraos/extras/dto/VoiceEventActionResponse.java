package com.canteraos.extras.dto;

import com.canteraos.extras.MatchEventStatus;

public record VoiceEventActionResponse(
        Long matchEventId,
        MatchEventStatus status
) {
}
