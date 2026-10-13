package com.example.ai_interview_platform.match.service;

import com.example.ai_interview_platform.ai.dto.ResolvedGeminiCredentials;
import com.example.ai_interview_platform.ai.service.GeminiKeyResolutionService;
import com.example.ai_interview_platform.exception.BadRequestException;
import com.example.ai_interview_platform.job.entity.JobDescription;
import com.example.ai_interview_platform.match.dto.MatchingAIResponse;
import com.example.ai_interview_platform.resume.entity.Resume;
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
public class MatchingAIService {

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;
    private final GeminiKeyResolutionService keyResolutionService;

    @Value("${ai.gemini.model:gemini-3.5-flash-lite}")
    private String geminiModel;

    public MatchingAIResponse generateMatchReport(Resume resume, JobDescription jd) {
        return generateMatchReport(resume, jd, null);
    }

    public MatchingAIResponse generateMatchReport(Resume resume, JobDescription jd, Long userId) {
        ResolvedGeminiCredentials credentials = keyResolutionService.resolveForUser(userId);
        if (credentials.getApiKey() == null || credentials.getApiKey().trim().isEmpty()) {
            throw new BadRequestException("AI configuration is missing. API key not set.");
        }

        String url = "https://generativelanguage.googleapis.com/v1beta/models/" + geminiModel + ":generateContent?key=" + credentials.getApiKey();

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

        try {
            Map<String, Object> response = restTemplate.postForObject(url, request, Map.class);
            return parseAiResponse(response);
        } catch (Exception e) {
            log.error("AI Matching failed");
            keyResolutionService.handleAiCallException(credentials, e);
            return null;
        }
    }

    private String buildPrompt(Resume resume, JobDescription jd) {
        String resumeSkills = String.join(", ", resume.getSkills());
        String resumeTechs = String.join(", ", resume.getTechnologies());
        String resumeExp = resume.getExperience().stream().map(e -> e.getJobTitle() + " at " + e.getCompany()).collect(Collectors.joining(", "));
        
        String jdReqSkills = String.join(", ", jd.getRequiredSkills());
        String jdPrefSkills = String.join(", ", jd.getPreferredSkills());

        return "You are an AI-powered resume and job description match analyzer. Analyze the compatibility between candidate's resume and job requirements.\n\n" +
               "Rules:\n" +
               "1. Compare strictly against the provided data.\n" +
               "2. Categorize matching skills accurately with match context (e.g. 'Found in experience at Google', 'Mentioned in skills list').\n" +
               "3. Identify missing required skills and missing preferred skills.\n" +
               "4. Output MUST be strictly valid JSON adhering to the schema below. No markdown wrappers.\n\n" +
               "Schema:\n" +
               "{\n" +
               "  \"matchingSkills\": [\n" +
               "    {\n" +
               "      \"skill\": \"str\",\n" +
               "      \"category\": \"str\",\n" +
               "      \"matchType\": \"EXACT\",\n" +
               "      \"context\": \"str\"\n" +
               "    }\n" +
               "  ],\n" +
               "  \"missingRequiredSkills\": [\"str\"],\n" +
               "  \"missingPreferredSkills\": [\"str\"],\n" +
               "  \"strongAreas\": [\"str\"],\n" +
               "  \"weakAreas\": [\"str\"],\n" +
               "  \"recommendedPreparationTopics\": [\"str\"]\n" +
               "}\n\n" +
               "Resume Data:\n" +
               "Skills: " + resumeSkills + "\n" +
               "Technologies: " + resumeTechs + "\n" +
               "Experience context: " + resumeExp + "\n\n" +
               "Job Description Data:\n" +
               "Title: " + jd.getJobTitle() + "\n" +
               "Required Skills: " + jdReqSkills + "\n" +
               "Preferred Skills: " + jdPrefSkills;
    }

    private MatchingAIResponse parseAiResponse(Map<String, Object> response) throws Exception {
        List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get("candidates");
        if (candidates == null || candidates.isEmpty()) {
            throw new Exception("No output from AI");
        }

        Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
        List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
        String jsonStr = (String) parts.get(0).get("text");

        jsonStr = jsonStr.replace("```json", "").replace("```", "").trim();

        return objectMapper.readValue(jsonStr, MatchingAIResponse.class);
    }
}
