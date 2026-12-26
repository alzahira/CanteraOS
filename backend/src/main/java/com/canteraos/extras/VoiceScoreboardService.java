package com.canteraos.extras;

import com.canteraos.club.Player;
import com.canteraos.club.PlayerRepository;
import com.canteraos.club.Team;
import com.canteraos.club.TeamCoachRepository;
import com.canteraos.club.TeamRepository;
import com.canteraos.extras.dto.ConfirmVoiceEventRequest;
import com.canteraos.extras.dto.PlayerCardResponse;
import com.canteraos.extras.dto.PlayerValuesResponse;
import com.canteraos.extras.dto.ScoreboardEventDto;
import com.canteraos.extras.dto.ScoreboardResponse;
import com.canteraos.extras.dto.UpdatePlayerValuesRequest;
import com.canteraos.extras.dto.VoiceEventActionResponse;
import com.canteraos.extras.dto.VoiceProposalDto;
import com.canteraos.extras.dto.VoiceWebhookRequest;
import com.canteraos.shared.AuthenticatedUser;
import com.canteraos.shared.ForbiddenAccessException;
import com.canteraos.shared.ResourceNotFoundException;
import com.canteraos.shared.Role;
import com.canteraos.shared.SecurityUtils;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.text.Normalizer;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/**
 * Coordinates voice-captured match events, live scoreboard projections, and player value updates (M4).
 */
@Service
public class VoiceScoreboardService {

    private static final Long FALLBACK_EVENT_ID = 50L;
    private static final String FALLBACK_OPPONENT = "Atlético Norte";

    private final MatchEventRepository matchEventRepository;
    private final TeamRepository teamRepository;
    private final PlayerRepository playerRepository;
    private final TeamCoachRepository teamCoachRepository;
    private final CardCalculatorService cardCalculatorService;
    private final JdbcTemplate jdbcTemplate;
    private final String expectedApiKey;

    public VoiceScoreboardService(
            MatchEventRepository matchEventRepository,
            TeamRepository teamRepository,
            PlayerRepository playerRepository,
            TeamCoachRepository teamCoachRepository,
            CardCalculatorService cardCalculatorService,
            JdbcTemplate jdbcTemplate,
            @Value("${app.n8n.api-key}") String expectedApiKey
    ) {
        this.matchEventRepository = matchEventRepository;
        this.teamRepository = teamRepository;
        this.playerRepository = playerRepository;
        this.teamCoachRepository = teamCoachRepository;
        this.cardCalculatorService = cardCalculatorService;
        this.jdbcTemplate = jdbcTemplate;
        this.expectedApiKey = expectedApiKey;
    }

    @Transactional
    public VoiceEventActionResponse ingestVoiceWebhook(String providedApiKey, VoiceWebhookRequest request) {
        if (providedApiKey == null || !MessageDigest.isEqual(
                providedApiKey.getBytes(StandardCharsets.UTF_8),
                expectedApiKey.getBytes(StandardCharsets.UTF_8)
        )) {
            throw new ForbiddenAccessException("X-Api-Key inválida o ausente");
        }

        Team team = teamRepository.findById(request.teamId())
                .orElseThrow(() -> new ResourceNotFoundException("Equipo no encontrado: " + request.teamId()));

        Long activeEventId = resolveActiveEventId(team.getId());
        Player matchedPlayer = matchPlayerByName(team.getId(), request.scorerName());
        String resolvedScorer = matchedPlayer != null ? matchedPlayer.getFullName() : trimToNull(request.scorerName());

        MatchEvent entity = new MatchEvent(
                team,
                activeEventId,
                matchedPlayer,
                resolvedScorer,
                request.teamSide(),
                request.eventType(),
                request.minute(),
                request.rawTranscript().trim()
        );

        MatchEvent saved = matchEventRepository.save(entity);
        return new VoiceEventActionResponse(saved.getId(), saved.getStatus());
    }

    @Transactional(readOnly = true)
    public List<VoiceProposalDto> getPendingProposals(Long teamId) {
        verifyCoachTeam(teamId);
        return matchEventRepository.findByTeamIdAndStatusOrderByCreatedAtDesc(teamId, MatchEventStatus.PENDIENTE_CONFIRMACION)
                .stream()
                .map(this::toProposalDto)
                .toList();
    }

    @Transactional
    public VoiceEventActionResponse confirmProposal(Long matchEventId, ConfirmVoiceEventRequest request) {
        MatchEvent matchEvent = findProposalForCoach(matchEventId);
        if (matchEvent.getStatus() != MatchEventStatus.PENDIENTE_CONFIRMACION) {
            throw new IllegalArgumentException("La propuesta ya fue procesada con estado " + matchEvent.getStatus());
        }

        Long teamId = matchEvent.getTeam().getId();
        Player matchedPlayer = matchPlayerByName(teamId, request.scorerName());
        String resolvedScorer = matchedPlayer != null ? matchedPlayer.getFullName() : trimToNull(request.scorerName());

        matchEvent.setMinute(request.minute());
        matchEvent.setPlayer(matchedPlayer);
        matchEvent.setScorerName(resolvedScorer);
        matchEvent.setTeamSide(request.teamSide());
        matchEvent.setStatus(MatchEventStatus.CONFIRMADO);
        matchEventRepository.save(matchEvent);

        if (matchEvent.getEventType() == MatchEventType.GOL) {
            syncGoalWithEventsTable(matchEvent.getEventId(), request.teamSide());
        }

        return new VoiceEventActionResponse(matchEvent.getId(), matchEvent.getStatus());
    }

    @Transactional
    public VoiceEventActionResponse discardProposal(Long matchEventId) {
        MatchEvent matchEvent = findProposalForCoach(matchEventId);
        if (matchEvent.getStatus() != MatchEventStatus.PENDIENTE_CONFIRMACION) {
            throw new IllegalArgumentException("La propuesta ya fue procesada con estado " + matchEvent.getStatus());
        }
        matchEvent.setStatus(MatchEventStatus.DESCARTADO);
        matchEventRepository.save(matchEvent);
        return new VoiceEventActionResponse(matchEvent.getId(), matchEvent.getStatus());
    }

    @Transactional(readOnly = true)
    public ScoreboardResponse getActiveScoreboard(Long teamId) {
        Team team = verifyTeamMemberAccess(teamId);
        ActiveMatchSnapshot match = loadActiveMatchSnapshot(team);

        List<ScoreboardEventDto> confirmedEvents = matchEventRepository
                .findByTeamIdAndEventIdAndStatusOrderByMinuteAscIdAsc(teamId, match.eventId(), MatchEventStatus.CONFIRMADO)
                .stream()
                .map(ev -> new ScoreboardEventDto(
                        ev.getMinute(),
                        ev.getEventType(),
                        resolveDisplayScorer(ev),
                        ev.getTeamSide()
                ))
                .toList();

        int homeScore = match.fromEventsTable()
                ? match.homeScore()
                : countGoals(confirmedEvents, TeamSide.LOCAL);
        int awayScore = match.fromEventsTable()
                ? match.awayScore()
                : countGoals(confirmedEvents, TeamSide.VISITANTE);

        String effectiveStatus = match.fromEventsTable()
                ? match.status()
                : (confirmedEvents.isEmpty() ? "PROGRAMADO" : "EN_JUEGO");

        return new ScoreboardResponse(
                match.eventId(),
                match.matchTitle(),
                effectiveStatus,
                homeScore,
                awayScore,
                confirmedEvents
        );
    }

    @Transactional(readOnly = true)
    public PlayerCardResponse getMyPlayerCard(Long requestedPlayerId) {
        AuthenticatedUser user = SecurityUtils.currentUser();
        Player player;
        if (requestedPlayerId != null) {
            player = playerRepository.findById(requestedPlayerId)
                    .orElseThrow(() -> new ResourceNotFoundException("Jugador no encontrado: " + requestedPlayerId));
            Long ownerId = player.getParentUser() != null ? player.getParentUser().getId() : null;
            SecurityUtils.assertParentAccess(ownerId);
        } else {
            player = playerRepository.findFirstByParentUserId(user.userId())
                    .orElseThrow(() -> new ResourceNotFoundException("No tienes ningún jugador vinculado"));
        }
        return cardCalculatorService.buildCard(player);
    }

    @Transactional
    public PlayerValuesResponse updatePlayerValues(Long playerId, UpdatePlayerValuesRequest request) {
        Player player = playerRepository.findById(playerId)
                .orElseThrow(() -> new ResourceNotFoundException("Jugador no encontrado: " + playerId));
        verifyCoachTeam(player.getTeam().getId());

        int updatedFairPlay = cardCalculatorService.clampPoints(player.getFairPlayPoints(), request.fairPlayDelta());
        int updatedTeamwork = cardCalculatorService.clampPoints(player.getTeamworkPoints(), request.teamworkDelta());
        player.setFairPlayPoints(updatedFairPlay);
        player.setTeamworkPoints(updatedTeamwork);
        playerRepository.save(player);

        PlayerCardResponse card = cardCalculatorService.buildCard(player);
        return new PlayerValuesResponse(player.getId(), updatedFairPlay, updatedTeamwork, card.tier());
    }

    private MatchEvent findProposalForCoach(Long matchEventId) {
        MatchEvent matchEvent = matchEventRepository.findById(matchEventId)
                .orElseThrow(() -> new ResourceNotFoundException("Propuesta de voz no encontrada: " + matchEventId));
        verifyCoachTeam(matchEvent.getTeam().getId());
        return matchEvent;
    }

    private void verifyCoachTeam(Long teamId) {
        AuthenticatedUser user = SecurityUtils.currentUser();
        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new ResourceNotFoundException("Equipo no encontrado: " + teamId));
        SecurityUtils.assertSameClub(team.getClub().getId());
        if (!teamCoachRepository.existsByIdTeamIdAndIdUserId(teamId, user.userId())) {
            throw new ForbiddenAccessException("No eres entrenador asignado de este equipo");
        }
    }

    private Team verifyTeamMemberAccess(Long teamId) {
        AuthenticatedUser user = SecurityUtils.currentUser();
        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new ResourceNotFoundException("Equipo no encontrado: " + teamId));
        SecurityUtils.assertSameClub(team.getClub().getId());

        if (user.role() == Role.ENTRENADOR) {
            if (!teamCoachRepository.existsByIdTeamIdAndIdUserId(teamId, user.userId())) {
                throw new ForbiddenAccessException("No eres entrenador asignado de este equipo");
            }
            return team;
        }
        if (user.role() == Role.FAMILIA) {
            boolean hasChildInTeam = playerRepository.findByParentUserId(user.userId()).stream()
                    .anyMatch(p -> p.getTeam().getId().equals(teamId));
            if (!hasChildInTeam) {
                throw new ForbiddenAccessException("Tu familia no pertenece a este equipo");
            }
            return team;
        }
        return team;
    }

    private Long resolveActiveEventId(Long teamId) {
        if (!cardCalculatorService.tableExists("events")) {
            return FALLBACK_EVENT_ID;
        }
        List<Long> ids = jdbcTemplate.queryForList(
                """
                SELECT id FROM events
                WHERE team_id = ? AND type = 'PARTIDO' AND status IN ('EN_JUEGO', 'PROGRAMADO')
                ORDER BY CASE WHEN status = 'EN_JUEGO' THEN 0 ELSE 1 END, event_date ASC
                LIMIT 1
                """,
                Long.class,
                teamId
        );
        return ids.isEmpty() ? FALLBACK_EVENT_ID : ids.getFirst();
    }

    private void syncGoalWithEventsTable(Long eventId, TeamSide teamSide) {
        if (!cardCalculatorService.tableExists("events")) {
            return;
        }
        String scoreColumn = teamSide == TeamSide.LOCAL ? "home_score" : "away_score";
        jdbcTemplate.update(
                "UPDATE events SET " + scoreColumn + " = COALESCE(" + scoreColumn + ", 0) + 1, " +
                        "status = CASE WHEN status = 'PROGRAMADO' THEN 'EN_JUEGO' ELSE status END WHERE id = ?",
                eventId
        );
    }

    private ActiveMatchSnapshot loadActiveMatchSnapshot(Team team) {
        String clubName = team.getClub().getName();
        if (!cardCalculatorService.tableExists("events")) {
            return new ActiveMatchSnapshot(FALLBACK_EVENT_ID, clubName + " vs " + FALLBACK_OPPONENT, "PROGRAMADO", 0, 0, false);
        }

        List<Map<String, Object>> rows = jdbcTemplate.queryForList(
                """
                SELECT id, opponent_name, is_home, status, home_score, away_score
                FROM events
                WHERE team_id = ? AND type = 'PARTIDO'
                ORDER BY CASE status WHEN 'EN_JUEGO' THEN 0 WHEN 'PROGRAMADO' THEN 1 ELSE 2 END, event_date ASC
                LIMIT 1
                """,
                team.getId()
        );
        if (rows.isEmpty()) {
            return new ActiveMatchSnapshot(FALLBACK_EVENT_ID, clubName + " vs " + FALLBACK_OPPONENT, "PROGRAMADO", 0, 0, false);
        }

        Map<String, Object> row = rows.getFirst();
        Long eventId = ((Number) row.get("id")).longValue();
        String opponent = row.get("opponent_name") != null ? row.get("opponent_name").toString() : FALLBACK_OPPONENT;
        boolean isHome = row.get("is_home") == null || Boolean.TRUE.equals(row.get("is_home"));
        String matchTitle = isHome ? (clubName + " vs " + opponent) : (opponent + " vs " + clubName);
        String status = row.get("status") != null ? row.get("status").toString() : "PROGRAMADO";
        int homeScore = row.get("home_score") != null ? ((Number) row.get("home_score")).intValue() : 0;
        int awayScore = row.get("away_score") != null ? ((Number) row.get("away_score")).intValue() : 0;

        return new ActiveMatchSnapshot(eventId, matchTitle, status, homeScore, awayScore, true);
    }

    private Player matchPlayerByName(Long teamId, String candidateName) {
        String normalizedCandidate = normalize(candidateName);
        if (normalizedCandidate == null) {
            return null;
        }
        List<Player> squad = playerRepository.findByTeamIdOrderByDorsalAsc(teamId);
        return squad.stream()
                .filter(p -> normalize(p.getFullName()).equals(normalizedCandidate))
                .findFirst()
                .or(() -> squad.stream()
                        .filter(p -> normalize(p.getFirstName()).equals(normalizedCandidate)
                                || normalize(p.getFullName()).contains(normalizedCandidate))
                        .findFirst())
                .orElse(null);
    }

    private VoiceProposalDto toProposalDto(MatchEvent event) {
        return new VoiceProposalDto(
                event.getId(),
                event.getEventId(),
                event.getTeam().getId(),
                event.getMinute(),
                resolveDisplayScorer(event),
                event.getPlayer() != null ? event.getPlayer().getId() : null,
                event.getTeamSide(),
                event.getEventType(),
                event.getRawTranscript(),
                event.getStatus(),
                event.getCreatedAt()
        );
    }

    private String resolveDisplayScorer(MatchEvent event) {
        if (event.getPlayer() != null) {
            return event.getPlayer().getFullName();
        }
        return event.getScorerName() != null ? event.getScorerName() : "Jugador sin identificar";
    }

    private int countGoals(List<ScoreboardEventDto> events, TeamSide side) {
        return (int) events.stream()
                .filter(ev -> ev.type() == MatchEventType.GOL && ev.teamSide() == side)
                .count();
    }

    private String normalize(String value) {
        String trimmed = trimToNull(value);
        if (trimmed == null) {
            return null;
        }
        String decomposed = Normalizer.normalize(trimmed, Normalizer.Form.NFD);
        return decomposed.replaceAll("\\p{M}+", "").toLowerCase(Locale.ROOT);
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private record ActiveMatchSnapshot(
            Long eventId,
            String matchTitle,
            String status,
            int homeScore,
            int awayScore,
            boolean fromEventsTable
    ) {
    }
}
