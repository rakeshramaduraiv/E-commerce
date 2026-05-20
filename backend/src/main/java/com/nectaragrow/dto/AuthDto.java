package com.nectaragrow.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import java.time.LocalDateTime;

public class AuthDto {
    @Data
    public static class LoginRequest {
        @NotBlank @Email
        private String email;
        @NotBlank
        private String password;
    }

    @Data
    public static class RegisterRequest {
        @NotBlank private String name;
        @NotBlank @Email private String email;
        @NotBlank @Size(min = 6) private String password;
        @NotBlank private String role;
        private String phone;
        private String companyName;
    }

    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class AuthResponse {
        private String token;
        private String role;
        private String name;
        private String email;
        private Long userId;
    }

    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class UserResponse {
        private Long id;
        private String name;
        private String email;
        private String role;
        private String phone;
        private String companyName;
        private Boolean isActive;
        private Boolean isApproved;
        private LocalDateTime createdAt;
    }
}
