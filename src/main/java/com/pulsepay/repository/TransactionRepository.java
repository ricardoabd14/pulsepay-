package com.pulsepay.repository;

import com.pulsepay.entity.Transaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.Optional;
import java.util.UUID;

public interface TransactionRepository extends JpaRepository<Transaction, UUID> {

    Optional<Transaction> findByIdempotencyKey(String idempotencyKey);

    @Query("""
        SELECT t FROM Transaction t
        JOIN FETCH t.payer
        JOIN FETCH t.payee
        WHERE t.payer.id = :userId OR t.payee.id = :userId
        """)
    Page<Transaction> findAllByUserId(UUID userId, Pageable pageable);
}
