package com.canteraos.auth;

import com.canteraos.club.Club;
import com.canteraos.club.User;
import com.canteraos.shared.AuthenticatedUser;
import com.canteraos.shared.Role;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import static org.assertj.core.api.Assertions.assertThat;

class JwtServiceTest {

    @Test
    void generatesAndParsesClaimsConsistently() {
        JwtService jwtService = new JwtService(
                "canteraos-test-secret-key-2026-at-least-32-bytes-long",
                60_000L
        );
        Club club = new Club("CD Encinar", null, "#224a42", "#f8f7f2");
        ReflectionTestUtils.setField(club, "id", 1L);
        User user = new User(club, "familia1@cantera.es", "hash", "Laura Martín", Role.FAMILIA);
        ReflectionTestUtils.setField(user, "id", 3L);

        String token = jwtService.generateToken(user);
        AuthenticatedUser parsed = jwtService.parseToken(token);

        assertThat(parsed.userId()).isEqualTo(3L);
        assertThat(parsed.email()).isEqualTo("familia1@cantera.es");
        assertThat(parsed.role()).isEqualTo(Role.FAMILIA);
        assertThat(parsed.clubId()).isEqualTo(1L);
    }

    @Test
    void seedDemoPasswordHashMatchesPassword123() {
        String seedHash = "$2a$10$UMoGq.c4yVTO9DD6aEAQq.2zvhil41JhSvDHnhJcw/dbkxyNYqgvq";
        assertThat(new BCryptPasswordEncoder().matches("password123", seedHash)).isTrue();
    }
}
