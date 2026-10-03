import os

base_dir = "e:/Projects/AI Interview Platform/ai-interview-platform/src/main/java/com/example/ai_interview_platform"
package_prefix = "com.example.ai_interview_platform"

directories = [
    "job/controller",
    "job/service",
    "job/dto",
    "job/entity",
    "job/repository"
]

for d in directories:
    os.makedirs(os.path.join(base_dir, d), exist_ok=True)

files = {}

# 1. DTOs
files["job/dto/JobAnalysisRequest.java"] = f"""package {package_prefix}.job.dto;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
@Data
public class JobAnalysisRequest {{
    @NotBlank(message = "Job description must not be empty")
    private String jobDescription;
}}"""

files["job/dto/JobAnalysisResponse.java"] = f"""package {package_prefix}.job.dto;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;
@Data
public class JobAnalysisResponse {{
    private Long id;
    private String jobTitle;
    private String company;
    private String experienceLevel;
    private String yearsOfExperience;
    private List<String> requiredSkills;
    private List<String> preferredSkills;
    private List<String> responsibilities;
    private List<String> technicalTopics;
    private List<String> educationRequirements;
    private List<String> softSkills;
    private String originalJobDescription;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}}"""

files["job/dto/JobDescriptionSummaryResponse.java"] = f"""package {package_prefix}.job.dto;
import lombok.Data;
import java.time.LocalDateTime;
@Data
public class JobDescriptionSummaryResponse {{
    private Long id;
    private String jobTitle;
    private String company;
    private String experienceLevel;
    private LocalDateTime createdAt;
}}"""

files["job/dto/JobAnalysisAIResponse.java"] = f"""package {package_prefix}.job.dto;
import lombok.Data;
import java.util.List;
@Data
public class JobAnalysisAIResponse {{
    private String jobTitle;
    private String company;
    private String experienceLevel;
    private String yearsOfExperience;
    private List<String> requiredSkills;
    private List<String> preferredSkills;
    private List<String> responsibilities;
    private List<String> technicalTopics;
    private List<String> educationRequirements;
    private List<String> softSkills;
}}"""

# 2. Entity
files["job/entity/JobDescription.java"] = f"""package {package_prefix}.job.entity;

import {package_prefix}.entity.User;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "job_descriptions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class JobDescription {{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String originalText;

    private String jobTitle;
    private String company;
    private String experienceLevel;
    private String yearsOfExperience;

    @ElementCollection
    @CollectionTable(name = "job_required_skills", joinColumns = @JoinColumn(name = "job_id"))
    @Column(name = "skill")
    @Builder.Default
    private List<String> requiredSkills = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "job_preferred_skills", joinColumns = @JoinColumn(name = "job_id"))
    @Column(name = "skill")
    @Builder.Default
    private List<String> preferredSkills = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "job_responsibilities", joinColumns = @JoinColumn(name = "job_id"))
    @Column(name = "responsibility", columnDefinition = "TEXT")
    @Builder.Default
    private List<String> responsibilities = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "job_technical_topics", joinColumns = @JoinColumn(name = "job_id"))
    @Column(name = "topic")
    @Builder.Default
    private List<String> technicalTopics = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "job_education_requirements", joinColumns = @JoinColumn(name = "job_id"))
    @Column(name = "requirement", columnDefinition = "TEXT")
    @Builder.Default
    private List<String> educationRequirements = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "job_soft_skills", joinColumns = @JoinColumn(name = "job_id"))
    @Column(name = "skill")
    @Builder.Default
    private List<String> softSkills = new ArrayList<>();

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}}
"""

# 3. Repository
files["job/repository/JobDescriptionRepository.java"] = f"""package {package_prefix}.job.repository;

import {package_prefix}.job.entity.JobDescription;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface JobDescriptionRepository extends JpaRepository<JobDescription, Long> {{
    List<JobDescription> findAllByUserId(Long userId);
    Optional<JobDescription> findByIdAndUserId(Long id, Long userId);
}}
"""

# 4. Services
files["job/service/JobDescriptionAIService.java"] = f"""package {package_prefix}.job.service;

import {package_prefix}.job.dto.JobAnalysisAIResponse;
import {package_prefix}.exception.BadRequestException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class JobDescriptionAIService {{

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    @Value("${{ai.gemini.api.key:}}")
    private String geminiApiKey;

    @Value("${{ai.gemini.model:gemini-3.5-flash-lite}}")
    private String geminiModel;

    public JobAnalysisAIResponse extractJobData(String rawText) {{
        if (geminiApiKey == null || geminiApiKey.trim().isEmpty()) {{
            throw new BadRequestException("AI configuration is missing");
        }}

        String url = "https://generativelanguage.googleapis.com/v1beta/models/" + geminiModel + ":generateContent?key=" + geminiApiKey;

        String prompt = buildPrompt(rawText);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("contents", List.of(
            Map.of("parts", List.of(Map.of("text", prompt)))
        ));
        
        requestBody.put("generationConfig", Map.of(
            "responseMimeType", "application/json"
        ));

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);

        try {{
            Map<String, Object> response = restTemplate.postForObject(url, request, Map.class);
            return parseAiResponse(response);
        }} catch (Exception e) {{
            log.error("AI Job Description Analysis failed: ", e);
            throw new RuntimeException("AI processing failed. Please try again later.", e);
        }}
    }}

    private String buildPrompt(String rawText) {{
        return "You are a job description information extraction system.\\n\\n" +
               "You will receive the text of a job description.\\n" +
               "Extract only information explicitly present in the provided text.\\n" +
               "Do not invent or infer unsupported information.\\n\\n" +
               "Extract:\\n" +
               "- Job title\\n" +
               "- Company\\n" +
               "- Experience level (e.g. Entry-Level, Junior, Mid-Level, Senior)\\n" +
               "- Years of experience\\n" +
               "- Required skills\\n" +
               "- Preferred skills\\n" +
               "- Responsibilities\\n" +
               "- Technical topics\\n" +
               "- Education requirements\\n" +
               "- Soft skills\\n\\n" +
               "Return only valid JSON matching the provided schema.\\n" +
               "If information is not present, return null or an empty array.\\n" +
               "Do not provide explanations.\\n" +
               "Do not return Markdown.\\n" +
               "Do not return code fences.\\n" +
               "Do not generate interview questions.\\n" +
               "Do not compare the JD with a resume.\\n\\n" +
               "Schema:\\n" +
               "{{\\n" +
               "  \\"jobTitle\\": \\"str\\",\\n" +
               "  \\"company\\": \\"str\\",\\n" +
               "  \\"experienceLevel\\": \\"str\\",\\n" +
               "  \\"yearsOfExperience\\": \\"str\\",\\n" +
               "  \\"requiredSkills\\": [\\"str\\"],\\n" +
               "  \\"preferredSkills\\": [\\"str\\"],\\n" +
               "  \\"responsibilities\\": [\\"str\\"],\\n" +
               "  \\"technicalTopics\\": [\\"str\\"],\\n" +
               "  \\"educationRequirements\\": [\\"str\\"],\\n" +
               "  \\"softSkills\\": [\\"str\\"]\\n" +
               "}}\\n\\n" +
               "Job Description Text:\\n" + rawText;
    }}

    private JobAnalysisAIResponse parseAiResponse(Map<String, Object> response) throws Exception {{
        List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get("candidates");
        if (candidates == null || candidates.isEmpty()) {{
            throw new Exception("No output from AI");
        }}

        Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
        List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
        String jsonStr = (String) parts.get(0).get("text");

        jsonStr = jsonStr.replace("```json", "").replace("```", "").trim();

        return objectMapper.readValue(jsonStr, JobAnalysisAIResponse.class);
    }}
}}
"""

files["job/service/JobDescriptionService.java"] = f"""package {package_prefix}.job.service;

import {package_prefix}.entity.User;
import {package_prefix}.exception.BadRequestException;
import {package_prefix}.exception.ResourceNotFoundException;
import {package_prefix}.repository.UserRepository;
import {package_prefix}.job.dto.*;
import {package_prefix}.job.entity.JobDescription;
import {package_prefix}.job.repository.JobDescriptionRepository;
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
public class JobDescriptionService {{

    private final JobDescriptionAIService aiService;
    private final JobDescriptionRepository jobRepository;
    private final UserRepository userRepository;
    private final ModelMapper modelMapper;

    @Value("${{app.job.max-length:20000}}")
    private int maxJobDescriptionLength;

    @Transactional
    public JobAnalysisResponse analyzeAndSave(JobAnalysisRequest request, Long userId) {{
        String jdText = request.getJobDescription();

        if (jdText == null || jdText.trim().isEmpty()) {{
            throw new BadRequestException("Job description must not be empty");
        }}

        if (jdText.length() > maxJobDescriptionLength) {{
            throw new BadRequestException("Job description length exceeds the maximum allowed limit of " + maxJobDescriptionLength + " characters");
        }}

        log.info("Job description analysis started for user {{}}", userId);
        
        JobAnalysisAIResponse aiResponse = aiService.extractJobData(jdText);
        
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
        
        log.info("Job description analysis completed for user {{}}", userId);

        return modelMapper.map(job, JobAnalysisResponse.class);
    }}

    @Transactional(readOnly = true)
    public List<JobDescriptionSummaryResponse> getAllJobsForUser(Long userId) {{
        return jobRepository.findAllByUserId(userId).stream()
                .map(job -> modelMapper.map(job, JobDescriptionSummaryResponse.class))
                .collect(Collectors.toList());
    }}

    @Transactional(readOnly = true)
    public JobAnalysisResponse getJobById(Long id, Long userId) {{
        JobDescription job = jobRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Job description not found or unauthorized"));
        return modelMapper.map(job, JobAnalysisResponse.class);
    }}
}}
"""

# 5. Controller
files["job/controller/JobDescriptionController.java"] = f"""package {package_prefix}.job.controller;

import {package_prefix}.exception.ApiResponse;
import {package_prefix}.job.dto.JobAnalysisRequest;
import {package_prefix}.job.dto.JobAnalysisResponse;
import {package_prefix}.job.dto.JobDescriptionSummaryResponse;
import {package_prefix}.job.service.JobDescriptionService;
import {package_prefix}.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/jobs")
@RequiredArgsConstructor
public class JobDescriptionController {{

    private final JobDescriptionService jobService;

    @PostMapping("/analyze")
    public ResponseEntity<ApiResponse<JobAnalysisResponse>> analyzeJobDescription(
            @Valid @RequestBody JobAnalysisRequest request,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {{
        
        JobAnalysisResponse response = jobService.analyzeAndSave(request, userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Job description analyzed successfully", response));
    }}

    @GetMapping
    public ResponseEntity<ApiResponse<List<JobDescriptionSummaryResponse>>> getAllJobs(
            @AuthenticationPrincipal UserPrincipal userPrincipal) {{
        List<JobDescriptionSummaryResponse> responses = jobService.getAllJobsForUser(userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Job descriptions retrieved successfully", responses));
    }}

    @GetMapping("/{{id}}")
    public ResponseEntity<ApiResponse<JobAnalysisResponse>> getJob(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {{
        JobAnalysisResponse response = jobService.getJobById(id, userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Job description retrieved successfully", response));
    }}
}}
"""

for path, content in files.items():
    with open(os.path.join(base_dir, path), "w", encoding="utf-8") as f:
        f.write(content)

print("Module 3 Files created successfully.")
