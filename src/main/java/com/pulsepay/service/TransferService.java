package com.pulsepay.service;

import com.pulsepay.dto.TransferRequest;
import com.pulsepay.dto.TransferResponse;
import com.pulsepay.entity.Transaction;
import com.pulsepay.entity.User;
import com.pulsepay.exception.BusinessException;
import com.pulsepay.exception.ResourceNotFoundException;
import com.pulsepay.repository.TransactionRepository;
import com.pulsepay.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.UUID;

@Service
public class TransferService {

    private final UserRepository userRepository;
    private final TransactionRepository transactionRepository;

    public TransferService(UserRepository userRepository, TransactionRepository transactionRepository) {
        this.userRepository = userRepository;
        this.transactionRepository = transactionRepository;
    }

    @Transactional
    public TransferResponse transfer(TransferRequest request, String idempotencyKey) {
        if (idempotencyKey != null && !idempotencyKey.isBlank()) {
            var existing = transactionRepository.findByIdempotencyKey(idempotencyKey);
            if (existing.isPresent()) {
                return TransferResponse.from(existing.get());
            }
        }

        if (request.payerId().equals(request.payeeId())) {
            throw new BusinessException("Pagador e recebedor devem ser usuários diferentes.");
        }

        User payer = userRepository.findById(request.payerId())
            .orElseThrow(() -> new ResourceNotFoundException("Pagador não encontrado."));
        User payee = userRepository.findById(request.payeeId())
            .orElseThrow(() -> new ResourceNotFoundException("Recebedor não encontrado."));

        payer.debit(request.amount());
        payee.credit(request.amount());

        Transaction transaction = new Transaction(payer, payee, request.amount(), idempotencyKey);
        return TransferResponse.from(transactionRepository.save(transaction));
    }

    @Transactional(readOnly = true)
    public Page<TransferResponse> getStatement(UUID userId, Pageable pageable) {
        if (!userRepository.existsById(userId)) {
            throw new ResourceNotFoundException("Usuário não encontrado.");
        }
        return transactionRepository.findAllByUserId(userId, pageable)
            .map(TransferResponse::from);
    }
}
