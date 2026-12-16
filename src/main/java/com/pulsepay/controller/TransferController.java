package com.pulsepay.controller;

import com.pulsepay.dto.TransferRequest;
import com.pulsepay.dto.TransferResponse;
import com.pulsepay.service.TransferService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/transfers")
@Tag(name = "Transferências", description = "Transferências P2P atômicas com idempotência e extrato paginado")
public class TransferController {

    private final TransferService transferService;

    public TransferController(TransferService transferService) {
        this.transferService = transferService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Realizar transferência", description = "Transfere valores entre carteiras com suporte ao header Idempotency-Key e Lock Otimista.")
    public TransferResponse transfer(
        @RequestHeader(value = "Idempotency-Key", required = false) String idempotencyKey,
        @RequestBody @Valid TransferRequest request
    ) {
        return transferService.transfer(request, idempotencyKey);
    }

    @GetMapping("/user/{userId}")
    @Operation(summary = "Consultar extrato paginado", description = "Lista transferências enviadas e recebidas pelo usuário ordenadas da mais recente para a mais antiga.")
    public Page<TransferResponse> getStatement(
        @PathVariable UUID userId,
        @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return transferService.getStatement(userId, pageable);
    }
}
