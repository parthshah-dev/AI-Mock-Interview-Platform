package com.example.ai_interview_platform.resume.service;

import com.example.ai_interview_platform.entity.User;
import com.example.ai_interview_platform.exception.BadRequestException;
import com.example.ai_interview_platform.exception.ResourceNotFoundException;
import com.example.ai_interview_platform.repository.UserRepository;
import com.example.ai_interview_platform.resume.dto.*;
import com.example.ai_interview_platform.resume.entity.*;
import com.example.ai_interview_platform.resume.repository.ResumeRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ResumeService {

    private final PdfTextExtractionService pdfExtractor;
    private final ResumeAIService aiService;
    private final ResumeRepository resumeRepository;
    private final UserRepository userRepository;
    private final ModelMapper modelMapper;

    @Transactional
    public ResumeResponse processAndSaveResume(MultipartFile file, Long userId) {
        // 1. Extract and clean text
        log.info("Extracting text from resume for user {}", userId);
        String rawText = pdfExtractor.extractText(file);

        // 2. Call AI to extract structured JSON
        log.info("Sending extracted text to AI for structuring");
        ResumeExtractionResponse extractedData = aiService.extractResumeData(rawText);

        // 3. Construct and save entities
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Resume resume = new Resume();
        resume.setUser(user);
        resume.setRawText(rawText);
        
        if (extractedData.getSkills() != null) resume.getSkills().addAll(extractedData.getSkills());
        if (extractedData.getTechnologies() != null) resume.getTechnologies().addAll(extractedData.getTechnologies());

        if (extractedData.getEducation() != null) {
            for (ResumeEducationDto dto : extractedData.getEducation()) {
                resume.addEducation(modelMapper.map(dto, ResumeEducation.class));
            }
        }

        if (extractedData.getExperience() != null) {
            for (ResumeExperienceDto dto : extractedData.getExperience()) {
                resume.addExperience(modelMapper.map(dto, ResumeExperience.class));
            }
        }

        if (extractedData.getProjects() != null) {
            for (ResumeProjectDto dto : extractedData.getProjects()) {
                resume.addProject(modelMapper.map(dto, ResumeProject.class));
            }
        }

        if (extractedData.getCertifications() != null) {
            for (ResumeCertificationDto dto : extractedData.getCertifications()) {
                resume.addCertification(modelMapper.map(dto, ResumeCertification.class));
            }
        }

        resume = resumeRepository.save(resume);
        log.info("Successfully saved structured resume id {} for user {}", resume.getId(), userId);

        return mapToResponse(resume);
    }

    @Transactional(readOnly = true)
    public List<ResumeResponse> getAllResumesForUser(Long userId) {
        return resumeRepository.findAllByUserId(userId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ResumeResponse getResumeById(Long id, Long userId) {
        Resume resume = resumeRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found or unauthorized"));
        return mapToResponse(resume);
    }

    @Transactional
    public void deleteResume(Long id, Long userId) {
        Resume resume = resumeRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found or unauthorized"));
        resumeRepository.delete(resume);
    }

    private ResumeResponse mapToResponse(Resume resume) {
        ResumeResponse response = modelMapper.map(resume, ResumeResponse.class);
        return response;
    }
}
