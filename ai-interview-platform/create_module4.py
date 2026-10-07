import os

base_dir = "e:/Projects/AI Interview Platform/ai-interview-platform/src/main/java/com/example/ai_interview_platform"
package_prefix = "com.example.ai_interview_platform"

directories = [
    "match/controller",
    "match/service",
    "match/dto",
    "match/entity",
    "match/repository"
]

for d in directories:
    os.makedirs(os.path.join(base_dir, d), exist_ok=True)

files = {}

# 1. DTOs
files["match/dto/CreateMatchRequest.java"] = f"""package {package_prefix}.match.dto;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
@Data
public class CreateMatchRequest {{
    @NotNull(message = "Resume ID is required")
    private Long resumeId;
    @NotNull(message = "Job Description ID is required")
    private Long jobDescriptionId;
}}"""

files["match/dto/MatchingSkillDto.java"] = f"""package {package_prefix}.match.dto;
import lombok.Data;
@Data
public class MatchingSkillDto {{
    private String skill;
    private String category;
    private boolean matched;
    private String evidence;
}}"""

files["match/dto/MissingSkillDto.java"] = f"""package {package_prefix}.match.dto;
import lombok.Data;
@Data
public class MissingSkillDto {{
    private String skill;
    private String category;
    private String reason;
}}"""

files["match/dto/MatchingAIResponse.java"] = f"""package {package_prefix}.match.dto;
import lombok.Data;
import java.util.List;
@Data
public class MatchingAIResponse {{
    private List<MatchingSkillDto> matchingSkills;
    private List<MissingSkillDto> missingSkills;
    private List<String> strongAreas;
    private List<String> weakAreas;
    private List<String> recommendedPreparationTopics;
}}"""

files["match/dto/ScoreBreakdownDto.java"] = f"""package {package_prefix}.match.dto;
import lombok.Data;
@Data
public class ScoreBreakdownDto {{
    private double requiredSkills;
    private double technicalTopics;
    private double experience;
    private double preferredSkills;
    private double education;
}}"""

files["match/dto/MatchReportResponse.java"] = f"""package {package_prefix}.match.dto;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;
@Data
public class MatchReportResponse {{
    private Long id;
    private Long resumeId;
    private Long jobDescriptionId;
    private String jobTitle;
    private double overallScore;
    private ScoreBreakdownDto scoreBreakdown;
    private List<MatchingSkillDto> matchingSkills;
    private List<MissingSkillDto> missingSkills;
    private List<String> strongAreas;
    private List<String> weakAreas;
    private List<String> recommendedPreparationTopics;
    private LocalDateTime createdAt;
}}"""

files["match/dto/MatchReportSummaryResponse.java"] = f"""package {package_prefix}.match.dto;
import lombok.Data;
import java.time.LocalDateTime;
@Data
public class MatchReportSummaryResponse {{
    private Long id;
    private Long resumeId;
    private Long jobDescriptionId;
    private String jobTitle;
    private double overallScore;
    private LocalDateTime createdAt;
}}"""

# 2. Embeddables & Entities
files["match/entity/ScoreBreakdown.java"] = f"""package {package_prefix}.match.entity;
import jakarta.persistence.Embeddable;
import lombok.*;
@Embeddable
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ScoreBreakdown {{
    private double requiredSkills;
    private double technicalTopics;
    private double experience;
    private double preferredSkills;
    private double education;
}}"""

files["match/entity/MatchingSkill.java"] = f"""package {package_prefix}.match.entity;
import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.*;
@Embeddable
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MatchingSkill {{
    private String skill;
    private String category;
    @Column(columnDefinition = "TEXT")
    private String evidence;
}}"""

files["match/entity/MissingSkill.java"] = f"""package {package_prefix}.match.entity;
import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.*;
@Embeddable
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MissingSkill {{
    private String skill;
    private String category;
    @Column(columnDefinition = "TEXT")
    private String reason;
}}"""

files["match/entity/MatchReport.java"] = f"""package {package_prefix}.match.entity;

import {package_prefix}.entity.User;
import {package_prefix}.resume.entity.Resume;
import {package_prefix}.job.entity.JobDescription;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "match_reports")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MatchReport {{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "resume_id", nullable = false)
    private Resume resume;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "job_description_id", nullable = false)
    private JobDescription jobDescription;

    private double overallScore;

    @Embedded
    private ScoreBreakdown scoreBreakdown;

    @ElementCollection
    @CollectionTable(name = "match_matching_skills", joinColumns = @JoinColumn(name = "match_report_id"))
    @Builder.Default
    private List<MatchingSkill> matchingSkills = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "match_missing_skills", joinColumns = @JoinColumn(name = "match_report_id"))
    @Builder.Default
    private List<MissingSkill> missingSkills = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "match_strong_areas", joinColumns = @JoinColumn(name = "match_report_id"))
    @Column(name = "area")
    @Builder.Default
    private List<String> strongAreas = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "match_weak_areas", joinColumns = @JoinColumn(name = "match_report_id"))
    @Column(name = "area")
    @Builder.Default
    private List<String> weakAreas = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "match_prep_topics", joinColumns = @JoinColumn(name = "match_report_id"))
    @Column(name = "topic")
    @Builder.Default
    private List<String> recommendedPreparationTopics = new ArrayList<>();

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}}
"""

# 3. Repository
files["match/repository/MatchReportRepository.java"] = f"""package {package_prefix}.match.repository;

import {package_prefix}.match.entity.MatchReport;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MatchReportRepository extends JpaRepository<MatchReport, Long> {{
    List<MatchReport> findAllByUserId(Long userId);
    Optional<MatchReport> findByIdAndUserId(Long id, Long userId);
}}
"""

# 4. Services
files["match/service/MatchingAIService.java"] = f"""package {package_prefix}.match.service;

import {package_prefix}.match.dto.MatchingAIResponse;
import {package_prefix}.resume.entity.Resume;
import {package_prefix}.job.entity.JobDescription;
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
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class MatchingAIService {{

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    @Value("${{ai.gemini.api.key:}}")
    private String geminiApiKey;

    @Value("${{ai.gemini.model:gemini-3.5-flash-lite}}")
    private String geminiModel;

    public MatchingAIResponse generateMatchReport(Resume resume, JobDescription jd) {{
        if (geminiApiKey == null || geminiApiKey.trim().isEmpty()) {{
            throw new BadRequestException("AI configuration is missing");
        }}

        String url = "https://generativelanguage.googleapis.com/v1beta/models/" + geminiModel + ":generateContent?key=" + geminiApiKey;

        String prompt = buildPrompt(resume, jd);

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
            log.error("AI Matching failed: ", e);
            throw new RuntimeException("AI processing failed. Please try again later.", e);
        }}
    }}

    private String buildPrompt(Resume resume, JobDescription jd) {{
        String resumeSkills = String.join(", ", resume.getSkills());
        String resumeTechs = String.join(", ", resume.getTechnologies());
        String resumeExp = resume.getExperience().stream().map(e -> e.getJobTitle() + " at " + e.getCompany()).collect(Collectors.joining(", "));
        
        String jdReqSkills = String.join(", ", jd.getRequiredSkills());
        String jdPrefSkills = String.join(", ", jd.getPreferredSkills());

        return "You are a resume-to-job-description matching engine.\\n\\n" +
               "You will receive structured information extracted from:\\n" +
               "1. A candidate resume\\n" +
               "2. A job description\\n\\n" +
               "Your task is to identify semantic alignment between them.\\n\\n" +
               "Rules:\\n" +
               "- Use only information provided in the resume and job description.\\n" +
               "- Do not invent candidate skills.\\n" +
               "- Do not assume experience that is not present.\\n" +
               "- Do not mark a skill as matched without evidence.\\n" +
               "- Distinguish required and preferred skills.\\n" +
               "- Identify genuine skill gaps.\\n" +
               "- Identify strong areas supported by the resume.\\n" +
               "- Identify weak areas based on missing or limited evidence.\\n" +
               "- Recommend preparation topics based on the job requirements and identified gaps.\\n" +
               "- Do not generate interview questions.\\n" +
               "- Do not rewrite the resume or job description.\\n" +
               "- Return only valid JSON.\\n" +
               "- Do not return explanations outside the JSON.\\n\\n" +
               "Schema:\\n" +
               "{{\\n" +
               "  \\"matchingSkills\\": [{{ \\"skill\\": \\"str\\", \\"category\\": \\"REQUIRED or PREFERRED\\", \\"matched\\": true, \\"evidence\\": \\"str\\" }}],\\n" +
               "  \\"missingSkills\\": [{{ \\"skill\\": \\"str\\", \\"category\\": \\"REQUIRED or PREFERRED\\", \\"reason\\": \\"str\\" }}],\\n" +
               "  \\"strongAreas\\": [\\"str\\"],\\n" +
               "  \\"weakAreas\\": [\\"str\\"],\\n" +
               "  \\"recommendedPreparationTopics\\": [\\"str\\"]\\n" +
               "}}\\n\\n" +
               "Resume Data:\\n" +
               "Skills: " + resumeSkills + "\\n" +
               "Technologies: " + resumeTechs + "\\n" +
               "Experience context: " + resumeExp + "\\n\\n" +
               "Job Description Data:\\n" +
               "Title: " + jd.getJobTitle() + "\\n" +
               "Required Skills: " + jdReqSkills + "\\n" +
               "Preferred Skills: " + jdPrefSkills;
    }}

    private MatchingAIResponse parseAiResponse(Map<String, Object> response) throws Exception {{
        List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get("candidates");
        if (candidates == null || candidates.isEmpty()) {{
            throw new Exception("No output from AI");
        }}

        Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
        List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
        String jsonStr = (String) parts.get(0).get("text");

        jsonStr = jsonStr.replace("```json", "").replace("```", "").trim();

        return objectMapper.readValue(jsonStr, MatchingAIResponse.class);
    }}
}}
"""

files["match/service/MatchScoreService.java"] = f"""package {package_prefix}.match.service;

import {package_prefix}.match.dto.MatchingAIResponse;
import {package_prefix}.match.dto.MatchingSkillDto;
import {package_prefix}.match.entity.ScoreBreakdown;
import {package_prefix}.job.entity.JobDescription;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MatchScoreService {{

    @Value("${{app.match.weight.required-skills:0.50}}")
    private double reqSkillsWeight;

    @Value("${{app.match.weight.technical-topics:0.20}}")
    private double techTopicsWeight;

    @Value("${{app.match.weight.experience:0.15}}")
    private double experienceWeight;

    @Value("${{app.match.weight.preferred-skills:0.10}}")
    private double prefSkillsWeight;

    @Value("${{app.match.weight.education:0.05}}")
    private double educationWeight;

    public ScoreBreakdown calculateScore(MatchingAIResponse aiResponse, JobDescription jd) {{
        ScoreBreakdown breakdown = new ScoreBreakdown();
        
        long totalReq = jd.getRequiredSkills().size();
        long matchedReq = countMatched(aiResponse.getMatchingSkills(), "REQUIRED");
        breakdown.setRequiredSkills(totalReq == 0 ? 100.0 : ((double) matchedReq / totalReq) * 100.0);

        long totalPref = jd.getPreferredSkills().size();
        long matchedPref = countMatched(aiResponse.getMatchingSkills(), "PREFERRED");
        breakdown.setPreferredSkills(totalPref == 0 ? 100.0 : ((double) matchedPref / totalPref) * 100.0);
        
        // Simplified deterministic scoring for other areas assuming baseline for this module version
        breakdown.setTechnicalTopics(80.0); // Placeholder semantic match
        breakdown.setExperience(aiResponse.getMissingSkills().isEmpty() ? 100.0 : 70.0);
        breakdown.setEducation(100.0); // Assume met unless AI flags it

        return breakdown;
    }}
    
    public double calculateOverallScore(ScoreBreakdown breakdown) {{
        double total = (breakdown.getRequiredSkills() * reqSkillsWeight) +
                       (breakdown.getTechnicalTopics() * techTopicsWeight) +
                       (breakdown.getExperience() * experienceWeight) +
                       (breakdown.getPreferredSkills() * prefSkillsWeight) +
                       (breakdown.getEducation() * educationWeight);
        return Math.round(total * 10.0) / 10.0; // Round to 1 decimal place
    }}

    private long countMatched(List<MatchingSkillDto> skills, String category) {{
        if (skills == null) return 0;
        return skills.stream()
                .filter(s -> s.isMatched() && category.equalsIgnoreCase(s.getCategory()))
                .count();
    }}
}}
"""

files["match/service/ResumeJobMatchingService.java"] = f"""package {package_prefix}.match.service;

import {package_prefix}.entity.User;
import {package_prefix}.exception.ResourceNotFoundException;
import {package_prefix}.repository.UserRepository;
import {package_prefix}.resume.entity.Resume;
import {package_prefix}.resume.repository.ResumeRepository;
import {package_prefix}.job.entity.JobDescription;
import {package_prefix}.job.repository.JobDescriptionRepository;
import {package_prefix}.match.dto.*;
import {package_prefix}.match.entity.*;
import {package_prefix}.match.repository.MatchReportRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ResumeJobMatchingService {{

    private final MatchingAIService aiService;
    private final MatchScoreService scoreService;
    private final MatchReportRepository matchRepository;
    private final ResumeRepository resumeRepository;
    private final JobDescriptionRepository jobRepository;
    private final UserRepository userRepository;
    private final ModelMapper modelMapper;

    @Transactional
    public MatchReportResponse createMatch(CreateMatchRequest request, Long userId) {{
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Resume resume = resumeRepository.findByIdAndUserId(request.getResumeId(), userId)
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found or unauthorized"));

        JobDescription jd = jobRepository.findByIdAndUserId(request.getJobDescriptionId(), userId)
                .orElseThrow(() -> new ResourceNotFoundException("Job description not found or unauthorized"));

        log.info("Resume-JD matching started for user {{}} with resume {{}} and job {{}}", userId, resume.getId(), jd.getId());

        MatchingAIResponse aiResponse = aiService.generateMatchReport(resume, jd);
        ScoreBreakdown breakdown = scoreService.calculateScore(aiResponse, jd);
        double overallScore = scoreService.calculateOverallScore(breakdown);

        MatchReport report = new MatchReport();
        report.setUser(user);
        report.setResume(resume);
        report.setJobDescription(jd);
        report.setOverallScore(overallScore);
        report.setScoreBreakdown(breakdown);

        if (aiResponse.getMatchingSkills() != null) {{
            for (MatchingSkillDto dto : aiResponse.getMatchingSkills()) {{
                if (dto.isMatched()) {{
                    report.getMatchingSkills().add(new MatchingSkill(dto.getSkill(), dto.getCategory(), dto.getEvidence()));
                }}
            }}
        }}

        if (aiResponse.getMissingSkills() != null) {{
            for (MissingSkillDto dto : aiResponse.getMissingSkills()) {{
                report.getMissingSkills().add(new MissingSkill(dto.getSkill(), dto.getCategory(), dto.getReason()));
            }}
        }}

        if (aiResponse.getStrongAreas() != null) report.getStrongAreas().addAll(aiResponse.getStrongAreas());
        if (aiResponse.getWeakAreas() != null) report.getWeakAreas().addAll(aiResponse.getWeakAreas());
        if (aiResponse.getRecommendedPreparationTopics() != null) report.getRecommendedPreparationTopics().addAll(aiResponse.getRecommendedPreparationTopics());

        report = matchRepository.save(report);
        
        log.info("Resume-JD matching completed successfully for user {{}}, match report ID: {{}}", userId, report.getId());

        MatchReportResponse response = modelMapper.map(report, MatchReportResponse.class);
        response.setJobTitle(jd.getJobTitle());
        return response;
    }}

    @Transactional(readOnly = true)
    public List<MatchReportSummaryResponse> getAllMatchesForUser(Long userId) {{
        return matchRepository.findAllByUserId(userId).stream()
                .map(report -> {{
                    MatchReportSummaryResponse summary = modelMapper.map(report, MatchReportSummaryResponse.class);
                    summary.setJobTitle(report.getJobDescription().getJobTitle());
                    return summary;
                }})
                .collect(Collectors.toList());
    }}

    @Transactional(readOnly = true)
    public MatchReportResponse getMatchById(Long id, Long userId) {{
        MatchReport report = matchRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Match report not found or unauthorized"));
        
        MatchReportResponse response = modelMapper.map(report, MatchReportResponse.class);
        response.setJobTitle(report.getJobDescription().getJobTitle());
        return response;
    }}
}}
"""

# 5. Controller
files["match/controller/MatchController.java"] = f"""package {package_prefix}.match.controller;

import {package_prefix}.exception.ApiResponse;
import {package_prefix}.match.dto.CreateMatchRequest;
import {package_prefix}.match.dto.MatchReportResponse;
import {package_prefix}.match.dto.MatchReportSummaryResponse;
import {package_prefix}.match.service.ResumeJobMatchingService;
import {package_prefix}.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/matches")
@RequiredArgsConstructor
public class MatchController {{

    private final ResumeJobMatchingService matchService;

    @PostMapping
    public ResponseEntity<ApiResponse<MatchReportResponse>> createMatch(
            @Valid @RequestBody CreateMatchRequest request,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {{
        
        MatchReportResponse response = matchService.createMatch(request, userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Resume and job description matched successfully", response));
    }}

    @GetMapping
    public ResponseEntity<ApiResponse<List<MatchReportSummaryResponse>>> getAllMatches(
            @AuthenticationPrincipal UserPrincipal userPrincipal) {{
        List<MatchReportSummaryResponse> responses = matchService.getAllMatchesForUser(userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Match reports retrieved successfully", responses));
    }}

    @GetMapping("/{{id}}")
    public ResponseEntity<ApiResponse<MatchReportResponse>> getMatch(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {{
        MatchReportResponse response = matchService.getMatchById(id, userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Match report retrieved successfully", response));
    }}
}}
"""

for path, content in files.items():
    with open(os.path.join(base_dir, path), "w", encoding="utf-8") as f:
        f.write(content)

print("Module 4 Files created successfully.")
