import os

base_dir = "e:/Projects/AI Interview Platform/ai-interview-platform/src/main/java/com/example/ai_interview_platform"
package_prefix = "com.example.ai_interview_platform"

directories = [
    "resume/controller",
    "resume/service",
    "resume/dto",
    "resume/entity",
    "resume/repository"
]

for d in directories:
    os.makedirs(os.path.join(base_dir, d), exist_ok=True)

files = {}

# 1. DTOs
files["resume/dto/ResumeEducationDto.java"] = f"""package {package_prefix}.resume.dto;
import lombok.Data;
@Data
public class ResumeEducationDto {{
    private String degree;
    private String field;
    private String institution;
    private String location;
    private String startDate;
    private String endDate;
    private String grade;
}}"""

files["resume/dto/ResumeExperienceDto.java"] = f"""package {package_prefix}.resume.dto;
import lombok.Data;
import java.util.List;
@Data
public class ResumeExperienceDto {{
    private String jobTitle;
    private String company;
    private String location;
    private String startDate;
    private String endDate;
    private List<String> description;
    private List<String> technologies;
}}"""

files["resume/dto/ResumeProjectDto.java"] = f"""package {package_prefix}.resume.dto;
import lombok.Data;
import java.util.List;
@Data
public class ResumeProjectDto {{
    private String name;
    private String description;
    private List<String> technologies;
}}"""

files["resume/dto/ResumeCertificationDto.java"] = f"""package {package_prefix}.resume.dto;
import lombok.Data;
@Data
public class ResumeCertificationDto {{
    private String name;
    private String issuer;
    private String date;
}}"""

files["resume/dto/ResumeExtractionResponse.java"] = f"""package {package_prefix}.resume.dto;
import lombok.Data;
import java.util.List;
@Data
public class ResumeExtractionResponse {{
    private List<String> skills;
    private List<ResumeEducationDto> education;
    private List<ResumeExperienceDto> experience;
    private List<ResumeProjectDto> projects;
    private List<ResumeCertificationDto> certifications;
    private List<String> technologies;
}}"""

files["resume/dto/ResumeResponse.java"] = f"""package {package_prefix}.resume.dto;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;
@Data
public class ResumeResponse {{
    private Long id;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<String> skills;
    private List<ResumeEducationDto> education;
    private List<ResumeExperienceDto> experience;
    private List<ResumeProjectDto> projects;
    private List<ResumeCertificationDto> certifications;
    private List<String> technologies;
}}"""

# 2. Entities
files["resume/entity/Resume.java"] = f"""package {package_prefix}.resume.entity;

import {package_prefix}.entity.User;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "resumes")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Resume {{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String rawText;

    @ElementCollection
    @CollectionTable(name = "resume_skills", joinColumns = @JoinColumn(name = "resume_id"))
    @Column(name = "skill")
    @Builder.Default
    private List<String> skills = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "resume_technologies", joinColumns = @JoinColumn(name = "resume_id"))
    @Column(name = "technology")
    @Builder.Default
    private List<String> technologies = new ArrayList<>();

    @OneToMany(mappedBy = "resume", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<ResumeEducation> education = new ArrayList<>();

    @OneToMany(mappedBy = "resume", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<ResumeExperience> experience = new ArrayList<>();

    @OneToMany(mappedBy = "resume", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<ResumeProject> projects = new ArrayList<>();

    @OneToMany(mappedBy = "resume", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<ResumeCertification> certifications = new ArrayList<>();

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
    
    // Helper methods to maintain bidirectional relationship
    public void addEducation(ResumeEducation edu) {{
        education.add(edu);
        edu.setResume(this);
    }}
    
    public void addExperience(ResumeExperience exp) {{
        experience.add(exp);
        exp.setResume(this);
    }}
    
    public void addProject(ResumeProject proj) {{
        projects.add(proj);
        proj.setResume(this);
    }}
    
    public void addCertification(ResumeCertification cert) {{
        certifications.add(cert);
        cert.setResume(this);
    }}
}}
"""

files["resume/entity/ResumeEducation.java"] = f"""package {package_prefix}.resume.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "resume_education")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ResumeEducation {{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "resume_id", nullable = false)
    private Resume resume;

    private String degree;
    private String field;
    private String institution;
    private String location;
    private String startDate;
    private String endDate;
    private String grade;
}}
"""

files["resume/entity/ResumeExperience.java"] = f"""package {package_prefix}.resume.entity;

import jakarta.persistence.*;
import lombok.*;
import java.util.List;

@Entity
@Table(name = "resume_experience")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ResumeExperience {{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "resume_id", nullable = false)
    private Resume resume;

    private String jobTitle;
    private String company;
    private String location;
    private String startDate;
    private String endDate;

    @ElementCollection
    @CollectionTable(name = "resume_experience_desc", joinColumns = @JoinColumn(name = "exp_id"))
    @Column(name = "description", columnDefinition = "TEXT")
    private List<String> description;

    @ElementCollection
    @CollectionTable(name = "resume_experience_tech", joinColumns = @JoinColumn(name = "exp_id"))
    @Column(name = "technology")
    private List<String> technologies;
}}
"""

files["resume/entity/ResumeProject.java"] = f"""package {package_prefix}.resume.entity;

import jakarta.persistence.*;
import lombok.*;
import java.util.List;

@Entity
@Table(name = "resume_projects")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ResumeProject {{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "resume_id", nullable = false)
    private Resume resume;

    private String name;
    
    @Column(columnDefinition = "TEXT")
    private String description;

    @ElementCollection
    @CollectionTable(name = "resume_project_tech", joinColumns = @JoinColumn(name = "proj_id"))
    @Column(name = "technology")
    private List<String> technologies;
}}
"""

files["resume/entity/ResumeCertification.java"] = f"""package {package_prefix}.resume.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "resume_certifications")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ResumeCertification {{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "resume_id", nullable = false)
    private Resume resume;

    private String name;
    private String issuer;
    private String date;
}}
"""

# 3. Repository
files["resume/repository/ResumeRepository.java"] = f"""package {package_prefix}.resume.repository;

import {package_prefix}.resume.entity.Resume;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ResumeRepository extends JpaRepository<Resume, Long> {{
    List<Resume> findAllByUserId(Long userId);
    Optional<Resume> findByIdAndUserId(Long id, Long userId);
}}
"""

# 4. Services
files["resume/service/PdfTextExtractionService.java"] = f"""package {package_prefix}.resume.service;

import {package_prefix}.exception.BadRequestException;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;

@Service
public class PdfTextExtractionService {{

    public String extractText(MultipartFile file) {{
        if (file == null || file.isEmpty()) {{
            throw new BadRequestException("File is empty or missing");
        }}

        if (!"application/pdf".equals(file.getContentType()) && 
            (file.getOriginalFilename() == null || !file.getOriginalFilename().toLowerCase().endsWith(".pdf"))) {{
            throw new BadRequestException("Uploaded file is not a valid PDF");
        }}

        try (InputStream is = file.getInputStream();
             PDDocument document = Loader.loadPDF(is.readAllBytes())) {{
            
            PDFTextStripper stripper = new PDFTextStripper();
            String text = stripper.getText(document);

            if (text == null || text.trim().isEmpty()) {{
                throw new BadRequestException("Unable to extract readable text from the uploaded PDF. Ensure the PDF is not an image-only scan.");
            }}

            return cleanText(text);

        }} catch (BadRequestException e) {{
            throw e;
        }} catch (Exception e) {{
            throw new BadRequestException("Failed to parse PDF file: " + e.getMessage());
        }}
    }}

    private String cleanText(String rawText) {{
        // Remove excessive empty lines and spaces, preserve single newlines
        return rawText.replaceAll("(?m)^[ \\t]*\\r?\\n", "\\n")
                      .replaceAll("[ \\t]+", " ")
                      .replaceAll("\\u0000", "")
                      .trim();
    }}
}}
"""

files["resume/service/ResumeAIService.java"] = f"""package {package_prefix}.resume.service;

import {package_prefix}.resume.dto.ResumeExtractionResponse;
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
public class ResumeAIService {{

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    @Value("${{ai.gemini.api.key:}}")
    private String geminiApiKey;

    @Value("${{ai.gemini.model:gemini-2.5-flash}}")
    private String geminiModel;

    public ResumeExtractionResponse extractResumeData(String rawText) {{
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
        
        // Ensure JSON output format for gemini
        requestBody.put("generationConfig", Map.of(
            "responseMimeType", "application/json"
        ));

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);

        try {{
            Map<String, Object> response = restTemplate.postForObject(url, request, Map.class);
            return parseAiResponse(response);
        }} catch (Exception e) {{
            log.error("AI Extraction failed: ", e);
            throw new RuntimeException("AI processing failed. Please try again later.", e);
        }}
    }}

    private String buildPrompt(String rawText) {{
        return "You are an expert resume parser. Extract strictly the requested structured data from the following resume text. " +
               "Rules: \\n" +
               "1. Do NOT hallucinate. Only extract what is present. \\n" +
               "2. Do not invent companies, job titles, or dates. \\n" +
               "3. If information is missing, use null or empty arrays. \\n" +
               "4. Output MUST be valid JSON, strictly adhering to the requested schema. Do not use markdown wrappers. \\n" +
               "5. Ensure skills and technologies are arrays of strings. \\n\\n" +
               "Schema:\\n" +
               "{{\\n" +
               "  \\"skills\\": [\\"str\\"],\\n" +
               "  \\"education\\": [{{ \\"degree\\": \\"str\\", \\"field\\": \\"str\\", \\"institution\\": \\"str\\", \\"location\\": \\"str\\", \\"startDate\\": \\"str\\", \\"endDate\\": \\"str\\", \\"grade\\": \\"str\\" }}],\\n" +
               "  \\"experience\\": [{{ \\"jobTitle\\": \\"str\\", \\"company\\": \\"str\\", \\"location\\": \\"str\\", \\"startDate\\": \\"str\\", \\"endDate\\": \\"str\\", \\"description\\": [\\"str\\"], \\"technologies\\": [\\"str\\"] }}],\\n" +
               "  \\"projects\\": [{{ \\"name\\": \\"str\\", \\"description\\": \\"str\\", \\"technologies\\": [\\"str\\"] }}],\\n" +
               "  \\"certifications\\": [{{ \\"name\\": \\"str\\", \\"issuer\\": \\"str\\", \\"date\\": \\"str\\" }}],\\n" +
               "  \\"technologies\\": [\\"str\\"]\\n" +
               "}}\\n\\n" +
               "Resume Text:\\n" + rawText;
    }}

    private ResumeExtractionResponse parseAiResponse(Map<String, Object> response) throws Exception {{
        List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get("candidates");
        if (candidates == null || candidates.isEmpty()) {{
            throw new Exception("No output from AI");
        }}

        Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
        List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
        String jsonStr = (String) parts.get(0).get("text");

        // Strip markdown if gemini accidentally adds it
        jsonStr = jsonStr.replace("```json", "").replace("```", "").trim();

        return objectMapper.readValue(jsonStr, ResumeExtractionResponse.class);
    }}
}}
"""

files["resume/service/ResumeService.java"] = f"""package {package_prefix}.resume.service;

import {package_prefix}.entity.User;
import {package_prefix}.exception.BadRequestException;
import {package_prefix}.exception.ResourceNotFoundException;
import {package_prefix}.repository.UserRepository;
import {package_prefix}.resume.dto.*;
import {package_prefix}.resume.entity.*;
import {package_prefix}.resume.repository.ResumeRepository;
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
public class ResumeService {{

    private final PdfTextExtractionService pdfExtractor;
    private final ResumeAIService aiService;
    private final ResumeRepository resumeRepository;
    private final UserRepository userRepository;
    private final ModelMapper modelMapper;

    @Transactional
    public ResumeResponse processAndSaveResume(MultipartFile file, Long userId) {{
        // 1. Extract and clean text
        log.info("Extracting text from resume for user {{}}", userId);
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

        if (extractedData.getEducation() != null) {{
            extractedData.getEducation().forEach(dto -> {{
                resume.addEducation(modelMapper.map(dto, ResumeEducation.class));
            }});
        }}

        if (extractedData.getExperience() != null) {{
            extractedData.getExperience().forEach(dto -> {{
                resume.addExperience(modelMapper.map(dto, ResumeExperience.class));
            }});
        }}

        if (extractedData.getProjects() != null) {{
            extractedData.getProjects().forEach(dto -> {{
                resume.addProject(modelMapper.map(dto, ResumeProject.class));
            }});
        }}

        if (extractedData.getCertifications() != null) {{
            extractedData.getCertifications().forEach(dto -> {{
                resume.addCertification(modelMapper.map(dto, ResumeCertification.class));
            }});
        }}

        resume = resumeRepository.save(resume);
        log.info("Successfully saved structured resume id {{}} for user {{}}", resume.getId(), userId);

        return mapToResponse(resume);
    }}

    @Transactional(readOnly = true)
    public List<ResumeResponse> getAllResumesForUser(Long userId) {{
        return resumeRepository.findAllByUserId(userId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }}

    @Transactional(readOnly = true)
    public ResumeResponse getResumeById(Long id, Long userId) {{
        Resume resume = resumeRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found or unauthorized"));
        return mapToResponse(resume);
    }}

    @Transactional
    public void deleteResume(Long id, Long userId) {{
        Resume resume = resumeRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found or unauthorized"));
        resumeRepository.delete(resume);
    }}

    private ResumeResponse mapToResponse(Resume resume) {{
        ResumeResponse response = modelMapper.map(resume, ResumeResponse.class);
        return response;
    }}
}}
"""

# 5. Controller
files["resume/controller/ResumeController.java"] = f"""package {package_prefix}.resume.controller;

import {package_prefix}.exception.ApiResponse;
import {package_prefix}.exception.BadRequestException;
import {package_prefix}.resume.dto.ResumeResponse;
import {package_prefix}.resume.service.ResumeService;
import {package_prefix}.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/resumes")
@RequiredArgsConstructor
public class ResumeController {{

    private final ResumeService resumeService;

    @Value("${{app.resume.max-file-size:5242880}}") // 5MB default
    private long maxFileSize;

    @PostMapping
    public ResponseEntity<ApiResponse<ResumeResponse>> uploadResume(
            @RequestParam("file") MultipartFile file,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {{
        
        if (file.getSize() > maxFileSize) {{
            throw new BadRequestException("File size exceeds the configured limit of " + (maxFileSize / (1024 * 1024)) + "MB");
        }}

        ResumeResponse response = resumeService.processAndSaveResume(file, userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Resume processed successfully", response));
    }}

    @GetMapping
    public ResponseEntity<ApiResponse<List<ResumeResponse>>> getAllResumes(
            @AuthenticationPrincipal UserPrincipal userPrincipal) {{
        List<ResumeResponse> responses = resumeService.getAllResumesForUser(userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Resumes retrieved successfully", responses));
    }}

    @GetMapping("/{{id}}")
    public ResponseEntity<ApiResponse<ResumeResponse>> getResume(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {{
        ResumeResponse response = resumeService.getResumeById(id, userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Resume retrieved successfully", response));
    }}

    @DeleteMapping("/{{id}}")
    public ResponseEntity<ApiResponse<Void>> deleteResume(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {{
        resumeService.deleteResume(id, userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Resume deleted successfully", null));
    }}
}}
"""

for path, content in files.items():
    with open(os.path.join(base_dir, path), "w", encoding="utf-8") as f:
        f.write(content)

print("Module 2 Files created successfully.")
