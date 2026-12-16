package com.pulsepay.repository;

import com.pulsepay.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;

public interface UserRepository extends JpaRepository<User, UUID> {
    boolean existsByDocumentOrEmail(String document, String email);
}
