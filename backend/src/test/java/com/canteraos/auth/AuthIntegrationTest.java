package com.canteraos.auth;

import com.canteraos.club.Club;
import com.canteraos.club.ClubRepository;
import com.canteraos.club.Player;
import com.canteraos.club.PlayerRepository;
import com.canteraos.club.Team;
import com.canteraos.club.TeamCoach;
import com.canteraos.club.TeamCoachRepository;
import com.canteraos.club.TeamRepository;
import com.canteraos.club.User;
import com.canteraos.club.UserRepository;
import com.canteraos.shared.AuthenticatedUser;
import com.canteraos.shared.ForbiddenAccessException;
import com.canteraos.shared.Role;
import com.canteraos.shared.SecurityUtils;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class AuthIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private ClubRepository clubRepository;
    @Autowired private TeamRepository teamRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private TeamCoachRepository teamCoachRepository;
    @Autowired private PlayerRepository playerRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    private User family1;
    private Player alvaro;
    private Player lucas;

    @BeforeEach
    void setUp() {
        Club club = clubRepository.save(new Club("CD Encinar", null, "#224a42", "#f8f7f2"));
        Team team = teamRepository.save(new Team(club, "Infantil A", "Infantil", "2026 / 27", "1-4-3-3"));
        String hash = passwordEncoder.encode("password123");

        User coach = userRepository.save(new User(club, "mister@cantera.es", hash, "Javier Molina", Role.ENTRENADOR));
        teamCoachRepository.save(new TeamCoach(team, coach));

        family1 = userRepository.save(new User(club, "familia1@cantera.es", hash, "Laura Martín", Role.FAMILIA));
        User family2 = userRepository.save(new User(club, "familia2@cantera.es", hash, "Ana García", Role.FAMILIA));

        lucas = playerRepository.save(new Player(team, family2, "Lucas", "García", 1, "POR"));
        alvaro = playerRepository.save(new Player(team, family1, "Álvaro", "Martín", 9, "DEL"));
    }

    @Test
    void loginAndMeReturnExpectedProfileContract() throws Exception {
        String responseJson = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "email": "familia1@cantera.es", "password": "password123" }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.user.fullName").value("Laura Martín"))
                .andExpect(jsonPath("$.user.role").value("FAMILIA"))
                .andExpect(jsonPath("$.user.playerId").value(alvaro.getId()))
                .andReturn()
                .getResponse()
                .getContentAsString();

        JsonNode root = objectMapper.readTree(responseJson);
        String token = root.get("token").asText();

        mockMvc.perform(get("/api/v1/auth/me")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("familia1@cantera.es"))
                .andExpect(jsonPath("$.clubName").value("CD Encinar"))
                .andExpect(jsonPath("$.teamName").value("Infantil A"));
    }

    @Test
    void invalidCredentialsAndMissingTokenReturn401() throws Exception {
        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "email": "familia1@cantera.es", "password": "wrong" }
                                """))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/v1/auth/me"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void parentIsolationRejectsAccessToAnotherFamiliesMinor() {
        AuthenticatedUser principal = new AuthenticatedUser(
                family1.getId(), family1.getEmail(), family1.getFullName(), Role.FAMILIA, family1.getClub().getId());
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(principal, null, List.of()));
        try {
            SecurityUtils.assertParentAccess(alvaro.getParentUser().getId());
            assertThatThrownBy(() -> SecurityUtils.assertParentAccess(lucas.getParentUser().getId()))
                    .isInstanceOf(ForbiddenAccessException.class);
        } finally {
            SecurityContextHolder.clearContext();
        }
    }
}
