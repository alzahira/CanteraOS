package com.canteraos.extras.dto;

import com.canteraos.extras.TeamSide;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record ConfirmVoiceEventRequest(
        @NotNull(message = "minute es obligatorio") @Min(0) @Max(130) Integer minute,
        String scorerName,
        @NotNull(message = "teamSide es obligatorio") TeamSide teamSide
) {
}
