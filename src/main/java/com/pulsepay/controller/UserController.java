package com.pulsepay.controller;

import com.pulsepay.dto.CreateUserRequest;
import com.pulsepay.dto.UserResponse;
import com.pulsepay.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/users")
@Tag(name = "Usuários", description = "Cadastro e consulta de carteiras digitais")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Cadastrar usuário", description = "Cria uma conta COMMON ou MERCHANT validando CPF/CNPJ e e-mail únicos.")
    public UserResponse create(@RequestBody @Valid CreateUserRequest request) {
        return userService.create(request);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Consultar usuário por ID", description = "Retorna os dados cadastrais e o saldo atual da carteira.")
    public UserResponse findById(@PathVariable UUID id) {
        return userService.findById(id);
    }
}
