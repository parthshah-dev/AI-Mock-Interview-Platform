package com.example.ai_interview_platform.job.service;

import com.example.ai_interview_platform.job.dto.JobAnalysisAIResponse;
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
public class JobDescriptionAIService {

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    @Value("${ai.gemini.api.key:}")
    private String geminiApiKey;

    @Value("${ai.gemini.model:gemini-3.5-flash-lite}")
    private String geminiModel;

    public JobAnalysisAIResponse extractJobData(String rawText) {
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
        
        requestBody.put("generationConfig", Map.of(
            "responseMimeType", "application/json"
        ));

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);

        try {
            Map<String, Object> response = restTemplate.postForObject(url, request, Map.class);
            return parseAiResponse(response);
        } catch (Exception e) {
            log.error("AI Job Description Analysis failed: ", e);
            throw new RuntimeException("AI processing failed. Please try again later.", e);
        }
    }

    private String buildPrompt(String rawText) {
        return "You are a job description information extraction system.\n\n" +
               "You will receive the text of a job description.\n" +
               "Extract only information explicitly present in the provided text.\n" +
               "Do not invent or infer unsupported information.\n\n" +
               "Extract:\n" +
               "- Job title\n" +
               "- Company\n" +
               "- Experience level (e.g. Entry-Level, Junior, Mid-Level, Senior)\n" +
               "- Years of experience\n" +
               "- Required skills\n" +
               "- Preferred skills\n" +
               "- Responsibilities\n" +
               "- Technical topics\n" +
               "- Education requirements\n" +
               "- Soft skills\n\n" +
               "Return only valid JSON matching the provided schema.\n" +
               "If information is not present, return null or an empty array.\n" +
               "Do not provide explanations.\n" +
               "Do not return Markdown.\n" +
               "Do not return code fences.\n" +
               "Do not generate interview questions.\n" +
               "Do not compare the JD with a resume.\n\n" +
               "Schema:\n" +
               "{\n" +
               "  \"jobTitle\": \"str\",\n" +
               "  \"company\": \"str\",\n" +
               "  \"experienceLevel\": \"str\",\n" +
               "  \"yearsOfExperience\": \"str\",\n" +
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
