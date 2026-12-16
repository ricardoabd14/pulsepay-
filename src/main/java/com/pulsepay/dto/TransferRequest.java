package com.pulsepay.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;
import java.util.UUID;

public record TransferRequest(
    @NotNull(message = "ID do pagador é obrigatório")
    UUID payerId,

    @NotNull(message = "ID do recebedor é obrigatório")
    UUID payeeId,

    @NotNull(message = "Valor é obrigatório")
    @Positive(message = "Valor da transferência deve ser maior que zero")
    BigDecimal amount
) {}
