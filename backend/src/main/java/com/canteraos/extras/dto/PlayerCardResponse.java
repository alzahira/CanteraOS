package com.canteraos.extras.dto;

import com.canteraos.extras.CardTier;

public record PlayerCardResponse(
        Long playerId,
        String playerName,
        Integer dorsal,
        String position,
        CardTier tier,
        Integer overallRating,
        PlayerCardStatsDto stats
) {
}
