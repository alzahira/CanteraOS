package com.canteraos.extras.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record UpdatePlayerValuesRequest(
        @NotNull(message = "fairPlayDelta es obligatorio") @Min(-100) @Max(100) Integer fairPlayDelta,
        @NotNull(message = "teamworkDelta es obligatorio") @Min(-100) @Max(100) Integer teamworkDelta
) {
}
