package com.example.ai_interview_platform.resume.service;

import com.example.ai_interview_platform.resume.dto.ResumeExtractionResponse;
import com.example.ai_interview_platform.exception.BadRequestException;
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
public class ResumeAIService {

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    @Value("${ai.gemini.api.key:}")
    private String geminiApiKey;

    @Value("${ai.gemini.model:gemini-2.5-flash}")
    private String geminiModel;

    public ResumeExtractionResponse extractResumeData(String rawText) {
        if (geminiApiKey == null || geminiApiKey.trim().isEmpty()) {
            throw new BadRequestException("AI configuration is missing");
        }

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

        try {
            Map<String, Object> response = restTemplate.postForObject(url, request, Map.class);
            return parseAiResponse(response);
        } catch (Exception e) {
            log.error("AI Extraction failed: ", e);
            throw new RuntimeException("AI processing failed. Please try again later.", e);
        }
    }

    private String buildPrompt(String rawText) {
        return "You are an expert resume parser. Extract strictly the requested structured data from the following resume text. " +
               "Rules: \n" +
               "1. Do NOT hallucinate. Only extract what is present. \n" +
               "2. Do not invent companies, job titles, or dates. \n" +
               "3. If information is missing, use null or empty arrays. \n" +
               "4. Output MUST be valid JSON, strictly adhering to the requested schema. Do not use markdown wrappers. \n" +
               "5. Ensure skills and technologies are arrays of strings. \n\n" +
               "Schema:\n" +
               "{\n" +
               "  \"skills\": [\"str\"],\n" +
               "  \"education\": [{ \"degree\": \"str\", \"field\": \"str\", \"institution\": \"str\", \"location\": \"str\", \"startDate\": \"str\", \"endDate\": \"str\", \"grade\": \"str\" }],\n" +
               "  \"experience\": [{ \"jobTitle\": \"str\", \"company\": \"str\", \"location\": \"str\", \"startDate\": \"str\", \"endDate\": \"str\", \"description\": [\"str\"], \"technologies\": [\"str\"] }],\n" +
               "  \"projects\": [{ \"name\": \"str\", \"description\": \"str\", \"technologies\": [\"str\"] }],\n" +
               "  \"certifications\": [{ \"name\": \"str\", \"issuer\": \"str\", \"date\": \"str\" }],\n" +
               "  \"technologies\": [\"str\"]\n" +
               "}\n\n" +
               "Resume Text:\n" + rawText;
    }

    private ResumeExtractionResponse parseAiResponse(Map<String, Object> response) throws Exception {
        List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get("candidates");
        if (candidates == null || candidates.isEmpty()) {
            throw new Exception("No output from AI");
        }

        Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
        List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
        String jsonStr = (String) parts.get(0).get("text");

        // Strip markdown if gemini accidentally adds it
        jsonStr = jsonStr.replace("```json", "").replace("```", "").trim();

        return objectMapper.readValue(jsonStr, ResumeExtractionResponse.class);
    }
}
