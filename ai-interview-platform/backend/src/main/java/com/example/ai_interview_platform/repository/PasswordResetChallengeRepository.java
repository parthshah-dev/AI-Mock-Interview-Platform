package com.example.ai_interview_platform.repository;

import com.example.ai_interview_platform.entity.PasswordResetChallenge;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface PasswordResetChallengeRepository extends JpaRepository<PasswordResetChallenge, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT c FROM PasswordResetChallenge c WHERE c.user.id = :userId AND c.purpose = :purpose AND c.invalidated = false AND c.otpConsumed = false ORDER BY c.createdAt DESC")
    List<PasswordResetChallenge> findActiveChallengesForUserWithLock(@Param("userId") Long userId, @Param("purpose") String purpose);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT c FROM PasswordResetChallenge c WHERE c.resetTokenHash = :tokenHash")
    Optional<PasswordResetChallenge> findByResetTokenHashWithLock(@Param("tokenHash") String tokenHash);

    @Modifying
    @Query("UPDATE PasswordResetChallenge c SET c.invalidated = true WHERE c.user.id = :userId AND c.invalidated = false")
    int invalidateAllActiveForUser(@Param("userId") Long userId);

    @Modifying
    @Query("DELETE FROM PasswordResetChallenge c WHERE c.user.id = :userId")
    void deleteAllByUserId(@Param("userId") Long userId);
}
