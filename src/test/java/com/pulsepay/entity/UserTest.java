package com.pulsepay.entity;

import com.pulsepay.enums.UserType;
import org.junit.jupiter.api.Test;
import java.math.BigDecimal;
import static org.assertj.core.api.Assertions.*;

class UserTest {

    @Test
    void shouldDebitAndCreditCommonUserSuccessfully() {
        User user = new User("Ana Silva", "12345678901", "ana@email.com", UserType.COMMON, new BigDecimal("500.00"));

        user.debit(new BigDecimal("150.00"));
        assertThat(user.getBalance()).isEqualByComparingTo("350.00");

        user.credit(new BigDecimal("50.00"));
        assertThat(user.getBalance()).isEqualByComparingTo("400.00");
    }

    @Test
    void shouldThrowWhenBalanceIsInsufficient() {
        User user = new User("Ana Silva", "12345678901", "ana@email.com", UserType.COMMON, new BigDecimal("100.00"));

        assertThatThrownBy(() -> user.debit(new BigDecimal("150.00")))
            .isInstanceOf(IllegalStateException.class)
            .hasMessageContaining("Saldo insuficiente");
    }

    @Test
    void shouldThrowWhenMerchantAttemptsDebit() {
        User merchant = new User("Loja do Joao", "12345678000199", "loja@email.com", UserType.MERCHANT, new BigDecimal("500.00"));

        assertThatThrownBy(() -> merchant.debit(new BigDecimal("50.00")))
            .isInstanceOf(IllegalStateException.class)
            .hasMessageContaining("Lojistas não podem realizar transferências");
    }
}
