package com.example.ai_interview_platform.job.service;

import com.example.ai_interview_platform.ai.dto.ResolvedGeminiCredentials;
import com.example.ai_interview_platform.ai.service.GeminiKeyResolutionService;
import com.example.ai_interview_platform.exception.BadRequestException;
import com.example.ai_interview_platform.job.dto.JobAnalysisAIResponse;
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
public class JobDescriptionAIService {

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;
    private final GeminiKeyResolutionService keyResolutionService;

    @Value("${ai.gemini.model:gemini-3.5-flash-lite}")
    private String geminiModel;

    public JobAnalysisAIResponse extractJobData(String rawText) {
        return extractJobData(rawText, null);
    }

    public JobAnalysisAIResponse extractJobData(String rawText, Long userId) {
        ResolvedGeminiCredentials credentials = keyResolutionService.resolveForUser(userId);
        if (credentials.getApiKey() == null || credentials.getApiKey().trim().isEmpty()) {
            throw new BadRequestException("AI configuration is missing. API key not set.");
        }

        String url = "https://generativelanguage.googleapis.com/v1beta/models/" + geminiModel + ":generateContent?key=" + credentials.getApiKey();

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

        try {
            Map<String, Object> response = restTemplate.postForObject(url, request, Map.class);
            return parseAiResponse(response);
        } catch (Exception e) {
            log.error("AI Job Description Analysis failed");
            keyResolutionService.handleAiCallException(credentials, e);
            return null;
        }
    }

    private String buildPrompt(String rawText) {
        return "You are a job description information extraction system.\n\n" +
               "You will receive the text of a job description.\n" +
               "Extract only information explicitly present in the provided text.\n" +
               "Do not invent or infer unsupported information.\n\n" +
               "Extract:\n" +
               "- jobTitle (string, null if not present)\n" +
               "- company (string, null if not present)\n" +
               "- experienceLevel (string enum: ENTRY, MID, SENIOR, LEAD, null if not present)\n" +
               "- yearsOfExperience (integer, null if not present)\n" +
               "- requiredSkills (array of strings, empty array if none)\n" +
               "- preferredSkills (array of strings, empty array if none)\n" +
               "- responsibilities (array of strings, empty array if none)\n" +
               "- technicalTopics (array of strings, empty array if none)\n" +
               "- educationRequirements (array of strings, empty array if none)\n" +
               "- softSkills (array of strings, empty array if none)\n\n" +
               "Rules:\n" +
               "1. Do NOT hallucinate. Only extract what is explicitly stated in the text.\n" +
               "2. Normalize skill and topic names to common technical naming (e.g., 'Java 17' to 'Java', 'React.js' to 'React').\n" +
               "3. If information is not found in the text, use null (for scalar fields) or empty arrays (for list fields).\n" +
               "4. Output must be strictly valid JSON conforming to the schema below. Do not wrap with markdown.\n\n" +
               "Schema:\n" +
               "{\n" +
               "  \"jobTitle\": \"str\",\n" +
               "  \"company\": \"str\",\n" +
               "  \"experienceLevel\": \"str\",\n" +
               "  \"yearsOfExperience\": 0,\n" +
               "  \"requiredSkills\": [\"str\"],\n" +
               "  \"preferredSkills\": [\"str\"],\n" +
               "  \"responsibilities\": [\"str\"],\n" +
               "  \"technicalTopics\": [\"str\"],\n" +
               "  \"educationRequirements\": [\"str\"],\n" +
               "  \"softSkills\": [\"str\"]\n" +
               "}\n\n" +
               "Job Description Text:\n" + rawText;
    }

    private JobAnalysisAIResponse parseAiResponse(Map<String, Object> response) throws Exception {
        List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get("candidates");
        if (candidates == null || candidates.isEmpty()) {
            throw new Exception("No output from AI");
        }

        Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
        List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
        String jsonStr = (String) parts.get(0).get("text");

        jsonStr = jsonStr.replace("```json", "").replace("```", "").trim();

        return objectMapper.readValue(jsonStr, JobAnalysisAIResponse.class);
    }
}
