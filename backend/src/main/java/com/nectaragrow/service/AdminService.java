package com.nectaragrow.service;

import com.nectaragrow.dto.AuthDto.UserResponse;
import com.nectaragrow.entity.User;
import com.nectaragrow.exception.ResourceNotFoundException;
import com.nectaragrow.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@SuppressWarnings("null")
public class AdminService {
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public Page<UserResponse> getAllUsers(Pageable pageable) {
        return userRepository.findAll(pageable).map(this::toResponse);
    }

    public UserResponse approveVendor(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setIsApproved(true);
        userRepository.save(user);
        notificationService.create(user, "Account Approved", "Your vendor account has been approved!");
        return toResponse(user);
    }

    public UserResponse toggleUserStatus(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setIsActive(!user.getIsActive());
        userRepository.save(user);
        return toResponse(user);
    }

    private UserResponse toResponse(User u) {
        return UserResponse.builder()
                .id(u.getId()).name(u.getName()).email(u.getEmail())
                .role(u.getRole().name()).phone(u.getPhone())
                .companyName(u.getCompanyName()).isActive(u.getIsActive())
                .isApproved(u.getIsApproved()).createdAt(u.getCreatedAt())
                .build();
    }
}
