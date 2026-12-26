package com.canteraos.extras;

import com.canteraos.extras.dto.VoiceEventActionResponse;
import com.canteraos.extras.dto.VoiceWebhookRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/**
 * Webhook endpoint receiving structured match events from n8n + Telegram voice notes.
 */
@RestController
@RequestMapping("/api/v1/webhooks")
public class VoiceWebhookController {

    private final VoiceScoreboardService voiceScoreboardService;

    public VoiceWebhookController(VoiceScoreboardService voiceScoreboardService) {
        this.voiceScoreboardService = voiceScoreboardService;
    }

    @PostMapping("/voice-event")
    @ResponseStatus(HttpStatus.CREATED)
    public VoiceEventActionResponse receiveVoiceEvent(
            @RequestHeader(value = "X-Api-Key", required = false) String apiKey,
            @Valid @RequestBody VoiceWebhookRequest request
    ) {
        return voiceScoreboardService.ingestVoiceWebhook(apiKey, request);
    }
}
