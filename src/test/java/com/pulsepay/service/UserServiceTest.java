package com.pulsepay.service;

import com.pulsepay.dto.CreateUserRequest;
import com.pulsepay.dto.UserResponse;
import com.pulsepay.entity.User;
import com.pulsepay.enums.UserType;
import com.pulsepay.exception.DuplicateResourceException;
import com.pulsepay.exception.ResourceNotFoundException;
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
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private UserService userService;

    @Test
    void shouldCreateUserSuccessfully() {
        CreateUserRequest request = new CreateUserRequest(
            "Ana Silva", "12345678901", "ana@email.com", UserType.COMMON, new BigDecimal("500.00")
        );

        when(userRepository.existsByDocumentOrEmail(request.document(), request.email())).thenReturn(false);
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User saved = inv.getArgument(0);
            ReflectionTestUtils.setField(saved, "id", UUID.randomUUID());
            return saved;
        });

        UserResponse response = userService.create(request);

        assertThat(response.id()).isNotNull();
        assertThat(response.fullName()).isEqualTo("Ana Silva");
        assertThat(response.balance()).isEqualByComparingTo("500.00");
        verify(userRepository).save(any(User.class));
    }

    @Test
    void shouldThrowWhenDocumentOrEmailAlreadyExists() {
        CreateUserRequest request = new CreateUserRequest(
            "Ana Silva", "12345678901", "ana@email.com", UserType.COMMON, BigDecimal.ZERO
        );
        when(userRepository.existsByDocumentOrEmail(request.document(), request.email())).thenReturn(true);

        assertThatThrownBy(() -> userService.create(request))
            .isInstanceOf(DuplicateResourceException.class);
        verify(userRepository, never()).save(any());
    }

    @Test
    void shouldThrowWhenUserNotFoundById() {
        UUID id = UUID.randomUUID();
        when(userRepository.findById(id)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> userService.findById(id))
            .isInstanceOf(ResourceNotFoundException.class);
    }
}
