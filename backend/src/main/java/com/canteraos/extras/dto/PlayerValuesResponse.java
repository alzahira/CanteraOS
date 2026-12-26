package com.canteraos.extras.dto;

import com.canteraos.extras.CardTier;

public record PlayerValuesResponse(
        Long playerId,
        Integer fairPlayPoints,
        Integer teamworkPoints,
        CardTier tier
) {
}
