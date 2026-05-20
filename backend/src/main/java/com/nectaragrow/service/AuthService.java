package com.nectaragrow.service;

import com.nectaragrow.dto.AuthDto.*;
import com.nectaragrow.entity.ActivityLog;
import com.nectaragrow.entity.User;
import com.nectaragrow.exception.BadRequestException;
import com.nectaragrow.exception.UnauthorizedException;
import com.nectaragrow.repository.ActivityLogRepository;
import com.nectaragrow.repository.UserRepository;
import com.nectaragrow.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@SuppressWarnings("null")
public class AuthService {
    private final UserRepository userRepository;
    private final ActivityLogRepository activityLogRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email already registered");
        }
        User.Role role;
        try {
            role = User.Role.valueOf(request.getRole());
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Invalid role. Use ROLE_BUYER or ROLE_VENDOR");
        }
        if (role == User.Role.ROLE_ADMIN) {
            throw new BadRequestException("Cannot register as admin");
        }

        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(role)
                .phone(request.getPhone())
                .companyName(request.getCompanyName())
                .isActive(true)
                .isApproved(role == User.Role.ROLE_BUYER)
                .build();
        user = userRepository.save(user);

        activityLogRepository.save(ActivityLog.builder()
                .user(user).action("REGISTER").description("New " + role.name() + " registered").build());

        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name());
        return AuthResponse.builder()
                .token(token).role(user.getRole().name())
                .name(user.getName()).email(user.getEmail()).userId(user.getId())
                .build();
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new UnauthorizedException("Invalid email or password"));
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new UnauthorizedException("Invalid email or password");
        }
        if (!user.getIsActive()) {
            throw new UnauthorizedException("Your account has been deactivated. Contact admin.");
        }
        if (user.getRole() == User.Role.ROLE_VENDOR && !user.getIsApproved()) {
            throw new UnauthorizedException("Your vendor account is pending approval");
        }

        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name());
        return AuthResponse.builder()
                .token(token).role(user.getRole().name())
                .name(user.getName()).email(user.getEmail()).userId(user.getId())
                .build();
    }

    public UserResponse getCurrentUser(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UnauthorizedException("User not found"));
        return UserResponse.builder()
                .id(user.getId()).name(user.getName()).email(user.getEmail())
                .role(user.getRole().name()).phone(user.getPhone())
                .companyName(user.getCompanyName()).isActive(user.getIsActive())
                .isApproved(user.getIsApproved()).createdAt(user.getCreatedAt())
                .build();
    }
}
