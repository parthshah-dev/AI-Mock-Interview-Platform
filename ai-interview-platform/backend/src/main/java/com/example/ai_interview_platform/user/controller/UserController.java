package com.example.ai_interview_platform.user.controller;

import com.example.ai_interview_platform.exception.ApiResponse;
import com.example.ai_interview_platform.security.UserPrincipal;
import com.example.ai_interview_platform.user.dto.UpdateUserRequest;
import com.example.ai_interview_platform.user.dto.UserResponse;
import com.example.ai_interview_platform.user.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserResponse>> getCurrentUser(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        UserResponse response = userService.getCurrentUser(userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("User profile fetched", response));
    }

    @PutMapping("/me")
    public ResponseEntity<ApiResponse<UserResponse>> updateCurrentUser(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @Valid @RequestBody UpdateUserRequest request) {
        UserResponse response = userService.updateCurrentUser(userPrincipal.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("User profile updated", response));
    }

    @DeleteMapping("/me")
    public ResponseEntity<ApiResponse<Void>> deleteCurrentUser(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        userService.deleteCurrentUser(userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Account and associated data deleted permanently", null));
    }
}
