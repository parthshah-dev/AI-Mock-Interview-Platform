package com.example.ai_interview_platform.ai.repository;

import com.example.ai_interview_platform.ai.entity.UserAiConfiguration;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserAiConfigurationRepository extends JpaRepository<UserAiConfiguration, Long> {

    Optional<UserAiConfiguration> findByUserId(Long userId);

    boolean existsByUserIdAndKeyConfiguredTrueAndKeyValidatedTrue(Long userId);

    void deleteByUserId(Long userId);
}
