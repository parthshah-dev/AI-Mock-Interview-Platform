package com.example.ai_interview_platform.user.dto;
import lombok.Data;
import java.time.LocalDateTime;
@Data
public class UserResponse {
    private Long id;
    private String name;
    private String email;
    private boolean emailVerified;
    private String role;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}