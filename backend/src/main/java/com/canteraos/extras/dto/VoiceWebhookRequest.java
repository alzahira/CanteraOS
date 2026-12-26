package com.canteraos.extras.dto;

import com.canteraos.extras.MatchEventType;
import com.canteraos.extras.TeamSide;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

/**
 * Payload sent by n8n after transcribing a Telegram voice note.
 */
public record VoiceWebhookRequest(
        @NotNull(message = "teamId es obligatorio") Long teamId,
        @NotBlank(message = "rawTranscript es obligatorio") String rawTranscript,
        @NotNull(message = "minute es obligatorio") @Min(0) @Max(130) Integer minute,
        String scorerName,
        @NotNull(message = "teamSide es obligatorio") TeamSide teamSide,
        @NotNull(message = "eventType es obligatorio") MatchEventType eventType
) {
}
