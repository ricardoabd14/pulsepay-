package com.pulsepay.dto;

import com.pulsepay.entity.Transaction;
import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.UUID;

public record TransferResponse(
    UUID id,
    UUID payerId,
    String payerName,
    UUID payeeId,
    String payeeName,
    BigDecimal amount,
    OffsetDateTime createdAt
) {
    public static TransferResponse from(Transaction tx) {
        return new TransferResponse(
            tx.getId(),
            tx.getPayer().getId(),
            tx.getPayer().getFullName(),
            tx.getPayee().getId(),
            tx.getPayee().getFullName(),
            tx.getAmount(),
            tx.getCreatedAt()
        );
    }
}
