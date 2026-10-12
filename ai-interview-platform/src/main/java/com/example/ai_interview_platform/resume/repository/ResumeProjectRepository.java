package com.example.ai_interview_platform.resume.repository;

import com.example.ai_interview_platform.resume.entity.ResumeProject;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ResumeProjectRepository extends JpaRepository<ResumeProject, Long> {

    Optional<ResumeProject> findByIdAndResumeId(Long id, Long resumeId);

    @Query("SELECT p FROM ResumeProject p WHERE p.id = :id AND p.resume.user.id = :userId")
    Optional<ResumeProject> findByIdAndUserId(@Param("id") Long id, @Param("userId") Long userId);

    @Query("SELECT p FROM ResumeProject p WHERE p.resume.user.id = :userId")
    List<ResumeProject> findAllByUserId(@Param("userId") Long userId);

    @Query("SELECT p FROM ResumeProject p WHERE p.resume.id = :resumeId AND p.resume.user.id = :userId")
    List<ResumeProject> findAllByResumeIdAndUserId(@Param("resumeId") Long resumeId, @Param("userId") Long userId);
}
