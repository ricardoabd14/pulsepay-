package com.pulsepay.service;

import com.pulsepay.dto.TransferRequest;
import com.pulsepay.dto.TransferResponse;
import com.pulsepay.entity.Transaction;
import com.pulsepay.entity.User;
import com.pulsepay.enums.UserType;
import com.pulsepay.exception.BusinessException;
import com.pulsepay.repository.TransactionRepository;
import com.pulsepay.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TransferServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private TransactionRepository transactionRepository;

    @InjectMocks
    private TransferService transferService;

    @Test
    void shouldExecuteTransferSuccessfully() {
        UUID payerId = UUID.randomUUID();
        UUID payeeId = UUID.randomUUID();

        User payer = new User("Ana", "12345678901", "ana@email.com", UserType.COMMON, new BigDecimal("500.00"));
        User payee = new User("Loja", "12345678000199", "loja@email.com", UserType.MERCHANT, BigDecimal.ZERO);
        ReflectionTestUtils.setField(payer, "id", payerId);
        ReflectionTestUtils.setField(payee, "id", payeeId);

        when(transactionRepository.findByIdempotencyKey("key-1")).thenReturn(Optional.empty());
        when(userRepository.findById(payerId)).thenReturn(Optional.of(payer));
        when(userRepository.findById(payeeId)).thenReturn(Optional.of(payee));
        when(transactionRepository.save(any(Transaction.class))).thenAnswer(inv -> {
            Transaction tx = inv.getArgument(0);
            ReflectionTestUtils.setField(tx, "id", UUID.randomUUID());
            return tx;
        });

        TransferResponse response = transferService.transfer(
            new TransferRequest(payerId, payeeId, new BigDecimal("150.00")),
            "key-1"
        );

        assertThat(payer.getBalance()).isEqualByComparingTo("350.00");
        assertThat(payee.getBalance()).isEqualByComparingTo("150.00");
        assertThat(response.amount()).isEqualByComparingTo("150.00");
        assertThat(response.payerId()).isEqualTo(payerId);
        assertThat(response.payeeId()).isEqualTo(payeeId);
    }

    @Test
    void shouldReturnExistingTransactionWhenIdempotencyKeyAlreadyProcessed() {
        UUID payerId = UUID.randomUUID();
        UUID payeeId = UUID.randomUUID();
        User payer = new User("Ana", "12345678901", "ana@email.com", UserType.COMMON, new BigDecimal("350.00"));
        User payee = new User("Loja", "12345678000199", "loja@email.com", UserType.MERCHANT, new BigDecimal("150.00"));
        ReflectionTestUtils.setField(payer, "id", payerId);
        ReflectionTestUtils.setField(payee, "id", payeeId);

        Transaction existingTx = new Transaction(payer, payee, new BigDecimal("150.00"), "key-1");
        ReflectionTestUtils.setField(existingTx, "id", UUID.randomUUID());

        when(transactionRepository.findByIdempotencyKey("key-1")).thenReturn(Optional.of(existingTx));

        TransferResponse response = transferService.transfer(
            new TransferRequest(payerId, payeeId, new BigDecimal("150.00")),
            "key-1"
        );

        assertThat(response.id()).isEqualTo(existingTx.getId());
        verify(userRepository, never()).findById(any());
        verify(transactionRepository, never()).save(any());
    }

    @Test
    void shouldThrowWhenPayerAndPayeeAreEqual() {
        UUID sameId = UUID.randomUUID();

        assertThatThrownBy(() -> transferService.transfer(
            new TransferRequest(sameId, sameId, new BigDecimal("50.00")),
            null
        ))
            .isInstanceOf(BusinessException.class)
            .hasMessageContaining("usuários diferentes");
    }
}
