package com.canteraos.auth.dto;

/**
 * Authentication response containing the signed JWT token and user profile.
 */
public record LoginResponse(
        String token,
        UserProfileDto user
) {
}
