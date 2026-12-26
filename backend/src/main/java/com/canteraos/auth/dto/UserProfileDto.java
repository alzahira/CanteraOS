package com.canteraos.auth.dto;

import com.canteraos.shared.Role;

/**
 * Authenticated user summary returned inside login and {@code /auth/me}.
 */
public record UserProfileDto(
        Long id,
        String fullName,
        String email,
        Role role,
        Long clubId,
        String clubName,
        Long teamId,
        String teamName,
        Long playerId
) {
}
