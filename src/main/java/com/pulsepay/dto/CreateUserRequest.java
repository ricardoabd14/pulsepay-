package com.pulsepay.dto;

import com.pulsepay.enums.UserType;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record CreateUserRequest(
    @NotBlank(message = "Nome completo é obrigatório")
    String fullName,

    @NotBlank(message = "CPF ou CNPJ é obrigatório")
    @Pattern(regexp = "\\d{11}|\\d{14}", message = "Documento deve ter 11 ou 14 dígitos numéricos")
    String document,

    @NotBlank(message = "E-mail é obrigatório")
    @Email(message = "E-mail inválido")
    String email,

    @NotNull(message = "Tipo de usuário é obrigatório")
    UserType userType,

    @PositiveOrZero(message = "Saldo inicial não pode ser negativo")
    BigDecimal initialBalance
) {}
