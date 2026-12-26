package com.canteraos.extras;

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
import com.canteraos.shared.Role;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class ExtrasIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private ClubRepository clubRepository;
    @Autowired private TeamRepository teamRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private TeamCoachRepository teamCoachRepository;
    @Autowired private PlayerRepository playerRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    private Team team;
    private Player lucas;
    private Player alvaro;
    private String coachToken;
    private String family1Token;

    @BeforeEach
    void setUp() throws Exception {
        Club club = clubRepository.save(new Club("CD Encinar", null, "#0f7653", "#f4f7f5"));
        team = teamRepository.save(new Team(club, "Infantil A", "Infantil", "2026 / 27", "1-4-3-3"));
        String hash = passwordEncoder.encode("password123");

        User coach = userRepository.save(new User(club, "mister@cantera.es", hash, "Javier Molina", Role.ENTRENADOR));
        teamCoachRepository.save(new TeamCoach(team, coach));

        User family1 = userRepository.save(new User(club, "familia1@cantera.es", hash, "Laura Martín", Role.FAMILIA));
        User family2 = userRepository.save(new User(club, "familia2@cantera.es", hash, "Ana García", Role.FAMILIA));

        lucas = playerRepository.save(new Player(team, family2, "Lucas", "García", 1, "POR"));
        alvaro = playerRepository.save(new Player(team, family1, "Álvaro", "Martín", 9, "DEL"));

        coachToken = loginToken("mister@cantera.es");
        family1Token = loginToken("familia1@cantera.es");
    }

    @Test
    void voiceWebhookRequiresValidApiKeyAndDoesNotChangeScoreUntilCoachConfirms() throws Exception {
        String payload = """
                {
                  "teamId": %d,
                  "rawTranscript": "Minuto 15 gol de falta de Álvaro",
                  "minute": 15,
                  "scorerName": "Álvaro Martín",
                  "teamSide": "LOCAL",
                  "eventType": "GOL"
                }
                """.formatted(team.getId());

        mockMvc.perform(post("/api/v1/webhooks/voice-event")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isForbidden());

        String webhookResponse = mockMvc.perform(post("/api/v1/webhooks/voice-event")
                        .header("X-Api-Key", "canteraos-n8n-dev-key")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDIENTE_CONFIRMACION"))
                .andReturn()
                .getResponse()
                .getContentAsString();

        long matchEventId = objectMapper.readTree(webhookResponse).get("matchEventId").asLong();

        mockMvc.perform(get("/api/v1/extras/scoreboard/teams/{teamId}/active", team.getId())
                        .header("Authorization", "Bearer " + family1Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.homeScore").value(0))
                .andExpect(jsonPath("$.awayScore").value(0))
                .andExpect(jsonPath("$.events").isEmpty());

        mockMvc.perform(get("/api/v1/extras/voice-events/teams/{teamId}/pending", team.getId())
                        .header("Authorization", "Bearer " + coachToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].matchEventId").value(matchEventId))
                .andExpect(jsonPath("$[0].playerId").value(alvaro.getId()));

        // T-04: Coach corrects minute 15 -> 16 before confirming
        mockMvc.perform(post("/api/v1/extras/voice-events/{id}/confirm", matchEventId)
                        .header("Authorization", "Bearer " + coachToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "minute": 16, "scorerName": "Álvaro Martín", "teamSide": "LOCAL" }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CONFIRMADO"));

        mockMvc.perform(get("/api/v1/extras/scoreboard/teams/{teamId}/active", team.getId())
                        .header("Authorization", "Bearer " + family1Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.homeScore").value(1))
                .andExpect(jsonPath("$.events[0].minute").value(16))
                .andExpect(jsonPath("$.events[0].scorerName").value("Álvaro Martín"));
    }

    @Test
    void cardCalculatorTransitionsFromPlataToOroAndBlocksCrossFamilyAccess() throws Exception {
        mockMvc.perform(get("/api/v1/extras/cards/my-player")
                        .header("Authorization", "Bearer " + family1Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.playerId").value(alvaro.getId()))
                .andExpect(jsonPath("$.tier").value("PLATA"))
                .andExpect(jsonPath("$.stats.asistencia").value(92))
                .andExpect(jsonPath("$.stats.fairPlay").value(80))
                .andExpect(jsonPath("$.stats.teamwork").value(75));

        // T-01 minor isolation check
        mockMvc.perform(get("/api/v1/extras/cards/my-player")
                        .param("playerId", String.valueOf(lucas.getId()))
                        .header("Authorization", "Bearer " + family1Token))
                .andExpect(status().isForbidden());

        mockMvc.perform(patch("/api/v1/extras/players/{playerId}/values", alvaro.getId())
                        .header("Authorization", "Bearer " + coachToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "fairPlayDelta": 2, "teamworkDelta": 3 }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fairPlayPoints").value(82))
                .andExpect(jsonPath("$.teamworkPoints").value(78))
                .andExpect(jsonPath("$.tier").value("ORO"));

        mockMvc.perform(get("/api/v1/extras/cards/my-player")
                        .header("Authorization", "Bearer " + family1Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.tier").value("ORO"));
    }

    @Test
    void discardProposalMarksDiscardedWithoutAffectingScoreboard() throws Exception {
        String payload = """
                {
                  "teamId": %d,
                  "rawTranscript": "Posible gol rival en el 22",
                  "minute": 22,
                  "scorerName": "Rival",
                  "teamSide": "VISITANTE",
                  "eventType": "GOL"
                }
                """.formatted(team.getId());

        String webhookResponse = mockMvc.perform(post("/api/v1/webhooks/voice-event")
                        .header("X-Api-Key", "canteraos-n8n-dev-key")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isCreated())
                .andReturn()
                .getResponse()
                .getContentAsString();

        long matchEventId = objectMapper.readTree(webhookResponse).get("matchEventId").asLong();

        mockMvc.perform(post("/api/v1/extras/voice-events/{id}/discard", matchEventId)
                        .header("Authorization", "Bearer " + coachToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("DESCARTADO"));

        mockMvc.perform(get("/api/v1/extras/scoreboard/teams/{teamId}/active", team.getId())
                        .header("Authorization", "Bearer " + coachToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.awayScore").value(0));
    }

    private String loginToken(String email) throws Exception {
        String body = """
                { "email": "%s", "password": "password123" }
                """.formatted(email);
        String response = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();
        JsonNode json = objectMapper.readTree(response);
        return json.get("token").asText();
    }
}
