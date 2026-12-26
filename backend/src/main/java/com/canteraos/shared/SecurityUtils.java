package com.canteraos.shared;

import org.springframework.security.authentication.AuthenticationCredentialsNotFoundException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.Objects;

/**
 * Helper for modules M1-M4 to retrieve the current JWT principal and enforce minor-data isolation.
 */
public final class SecurityUtils {

    private SecurityUtils() {
    }

    public static AuthenticatedUser currentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof AuthenticatedUser user)) {
            throw new AuthenticationCredentialsNotFoundException("No authenticated user in security context");
        }
        return user;
    }

    public static void assertParentAccess(Long playerParentUserId) {
        AuthenticatedUser user = currentUser();
        if (user.role() == Role.FAMILIA && !Objects.equals(playerParentUserId, user.userId())) {
            throw new ForbiddenAccessException("No tienes permiso para consultar datos de otro jugador");
        }
    }

    public static void assertSameClub(Long resourceClubId) {
        AuthenticatedUser user = currentUser();
        if (!Objects.equals(resourceClubId, user.clubId())) {
            throw new ForbiddenAccessException("El recurso pertenece a otro club");
        }
    }
}
