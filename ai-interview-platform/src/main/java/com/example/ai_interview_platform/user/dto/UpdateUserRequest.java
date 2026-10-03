package com.example.ai_interview_platform.user.dto;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
@Data
public class UpdateUserRequest {
    @NotBlank(message = "Name cannot be empty")
    private String name;
}