package com.pulsepay.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI pulsePayOpenAPI() {
        return new OpenAPI()
            .info(new Info()
                .title("PulsePay API")
                .version("v1")
                .description("API de Carteira Digital e Transferências P2P com idempotência e Lock Otimista (@Version)."));
    }
}
