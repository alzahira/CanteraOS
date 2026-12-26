package com.canteraos.extras;

import com.canteraos.extras.dto.ConfirmVoiceEventRequest;
import com.canteraos.extras.dto.PlayerCardResponse;
import com.canteraos.extras.dto.PlayerValuesResponse;
import com.canteraos.extras.dto.ScoreboardResponse;
import com.canteraos.extras.dto.UpdatePlayerValuesRequest;
import com.canteraos.extras.dto.VoiceEventActionResponse;
import com.canteraos.extras.dto.VoiceProposalDto;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * REST endpoints for M4 (Extras IA): voice goal validation, live scoreboard, and gamified cards.
 */
@RestController
@RequestMapping("/api/v1/extras")
public class ExtrasController {

    private final VoiceScoreboardService voiceScoreboardService;

    public ExtrasController(VoiceScoreboardService voiceScoreboardService) {
        this.voiceScoreboardService = voiceScoreboardService;
    }

    @GetMapping("/voice-events/teams/{teamId}/pending")
    @PreAuthorize("hasRole('ENTRENADOR')")
    public List<VoiceProposalDto> getPendingProposals(@PathVariable Long teamId) {
        return voiceScoreboardService.getPendingProposals(teamId);
    }

    @PostMapping("/voice-events/{matchEventId}/confirm")
    @PreAuthorize("hasRole('ENTRENADOR')")
    public VoiceEventActionResponse confirmProposal(
            @PathVariable Long matchEventId,
            @Valid @RequestBody ConfirmVoiceEventRequest request
    ) {
        return voiceScoreboardService.confirmProposal(matchEventId, request);
    }

    @PostMapping("/voice-events/{matchEventId}/discard")
    @PreAuthorize("hasRole('ENTRENADOR')")
    public VoiceEventActionResponse discardProposal(@PathVariable Long matchEventId) {
        return voiceScoreboardService.discardProposal(matchEventId);
    }

    @GetMapping("/scoreboard/teams/{teamId}/active")
    @PreAuthorize("hasAnyRole('ENTRENADOR', 'FAMILIA')")
    public ScoreboardResponse getActiveScoreboard(@PathVariable Long teamId) {
        return voiceScoreboardService.getActiveScoreboard(teamId);
    }

    @GetMapping("/cards/my-player")
    @PreAuthorize("hasRole('FAMILIA')")
    public PlayerCardResponse getMyPlayerCard(@RequestParam(required = false) Long playerId) {
        return voiceScoreboardService.getMyPlayerCard(playerId);
    }

    @PatchMapping("/players/{playerId}/values")
    @PreAuthorize("hasRole('ENTRENADOR')")
    public PlayerValuesResponse updatePlayerValues(
            @PathVariable Long playerId,
            @Valid @RequestBody UpdatePlayerValuesRequest request
    ) {
        return voiceScoreboardService.updatePlayerValues(playerId, request);
    }
}
