package com.example.ai_interview_platform.job.service;

import com.example.ai_interview_platform.entity.User;
import com.example.ai_interview_platform.exception.BadRequestException;
import com.example.ai_interview_platform.exception.ResourceNotFoundException;
import com.example.ai_interview_platform.repository.UserRepository;
import com.example.ai_interview_platform.job.dto.*;
import com.example.ai_interview_platform.job.entity.JobDescription;
import com.example.ai_interview_platform.job.repository.JobDescriptionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class JobDescriptionService {

    private final JobDescriptionAIService aiService;
    private final JobDescriptionRepository jobRepository;
    private final UserRepository userRepository;
    private final ModelMapper modelMapper;

    @Value("${app.job.max-length:20000}")
    private int maxJobDescriptionLength;

    @Transactional
    public JobAnalysisResponse analyzeAndSave(JobAnalysisRequest request, Long userId) {
        String jdText = request.getJobDescription();

        if (jdText == null || jdText.trim().isEmpty()) {
            throw new BadRequestException("Job description must not be empty");
        }

        if (jdText.length() > maxJobDescriptionLength) {
            throw new BadRequestException("Job description length exceeds the maximum allowed limit of " + maxJobDescriptionLength + " characters");
        }

        log.info("Job description analysis started for user {}", userId);
        
        JobAnalysisAIResponse aiResponse = aiService.extractJobData(jdText, userId);
        
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        JobDescription job = new JobDescription();
        job.setUser(user);
        job.setOriginalText(jdText);
        job.setJobTitle(aiResponse.getJobTitle());
        job.setCompany(aiResponse.getCompany());
        job.setExperienceLevel(aiResponse.getExperienceLevel());
        job.setYearsOfExperience(aiResponse.getYearsOfExperience());

        if (aiResponse.getRequiredSkills() != null) job.getRequiredSkills().addAll(aiResponse.getRequiredSkills());
        if (aiResponse.getPreferredSkills() != null) job.getPreferredSkills().addAll(aiResponse.getPreferredSkills());
        if (aiResponse.getResponsibilities() != null) job.getResponsibilities().addAll(aiResponse.getResponsibilities());
        if (aiResponse.getTechnicalTopics() != null) job.getTechnicalTopics().addAll(aiResponse.getTechnicalTopics());
        if (aiResponse.getEducationRequirements() != null) job.getEducationRequirements().addAll(aiResponse.getEducationRequirements());
        if (aiResponse.getSoftSkills() != null) job.getSoftSkills().addAll(aiResponse.getSoftSkills());

        job = jobRepository.save(job);
        
        log.info("Job description analysis completed for user {}", userId);

        return modelMapper.map(job, JobAnalysisResponse.class);
    }

    @Transactional(readOnly = true)
    public List<JobDescriptionSummaryResponse> getAllJobsForUser(Long userId) {
        return jobRepository.findAllByUserId(userId).stream()
                .map(job -> modelMapper.map(job, JobDescriptionSummaryResponse.class))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public JobAnalysisResponse getJobById(Long id, Long userId) {
        JobDescription job = jobRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Job description not found or unauthorized"));
        return modelMapper.map(job, JobAnalysisResponse.class);
    }
}
