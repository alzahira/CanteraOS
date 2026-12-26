package com.canteraos.shared;

/**
 * Authenticated user principal extracted from a valid JWT token.
 */
public record AuthenticatedUser(
        Long userId,
        String email,
        String fullName,
        Role role,
        Long clubId
) {
}
