package com.pulsepay.service;

import com.pulsepay.dto.CreateUserRequest;
import com.pulsepay.dto.UserResponse;
import com.pulsepay.entity.User;
import com.pulsepay.exception.DuplicateResourceException;
import com.pulsepay.exception.ResourceNotFoundException;
import com.pulsepay.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.UUID;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Transactional
    public UserResponse create(CreateUserRequest request) {
        if (userRepository.existsByDocumentOrEmail(request.document(), request.email())) {
            throw new DuplicateResourceException("CPF/CNPJ ou e-mail já cadastrado.");
        }
        User user = new User(
            request.fullName(),
            request.document(),
            request.email(),
            request.userType(),
            request.initialBalance()
        );
        return UserResponse.from(userRepository.save(user));
    }

    @Transactional(readOnly = true)
    public UserResponse findById(UUID id) {
        User user = userRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado."));
        return UserResponse.from(user);
    }
}
