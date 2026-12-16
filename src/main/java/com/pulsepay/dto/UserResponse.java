package com.pulsepay.dto;

import com.pulsepay.entity.User;
import com.pulsepay.enums.UserType;
import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.UUID;

public record UserResponse(
    UUID id,
    String fullName,
    String document,
    String email,
    UserType userType,
    BigDecimal balance,
    OffsetDateTime createdAt
) {
    public static UserResponse from(User user) {
        return new UserResponse(
            user.getId(),
            user.getFullName(),
            user.getDocument(),
            user.getEmail(),
            user.getUserType(),
            user.getBalance(),
            user.getCreatedAt()
        );
    }
}
