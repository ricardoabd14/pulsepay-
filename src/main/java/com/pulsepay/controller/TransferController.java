package com.pulsepay.controller;

import com.pulsepay.dto.TransferRequest;
import com.pulsepay.dto.TransferResponse;
import com.pulsepay.service.TransferService;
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
public class TransferController {

    private final TransferService transferService;

    public TransferController(TransferService transferService) {
        this.transferService = transferService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TransferResponse transfer(
        @RequestHeader(value = "Idempotency-Key", required = false) String idempotencyKey,
        @RequestBody @Valid TransferRequest request
    ) {
        return transferService.transfer(request, idempotencyKey);
    }

    @GetMapping("/user/{userId}")
    public Page<TransferResponse> getStatement(
        @PathVariable UUID userId,
        @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return transferService.getStatement(userId, pageable);
    }
}
