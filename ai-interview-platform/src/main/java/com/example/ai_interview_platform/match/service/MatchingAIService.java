package com.example.ai_interview_platform.match.service;

import com.example.ai_interview_platform.match.dto.MatchingAIResponse;
import com.example.ai_interview_platform.resume.entity.Resume;
import com.example.ai_interview_platform.job.entity.JobDescription;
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
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class MatchingAIService {

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    @Value("${ai.gemini.api.key:}")
    private String geminiApiKey;

    @Value("${ai.gemini.model:gemini-3.5-flash-lite}")
    private String geminiModel;

    public MatchingAIResponse generateMatchReport(Resume resume, JobDescription jd) {
        if (geminiApiKey == null || geminiApiKey.trim().isEmpty()) {
            throw new BadRequestException("AI configuration is missing");
        }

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

        try {
            Map<String, Object> response = restTemplate.postForObject(url, request, Map.class);
            return parseAiResponse(response);
        } catch (Exception e) {
            log.error("AI Matching failed: ", e);
            throw new RuntimeException("AI processing failed. Please try again later.", e);
        }
    }

    private String buildPrompt(Resume resume, JobDescription jd) {
        String resumeSkills = String.join(", ", resume.getSkills());
        String resumeTechs = String.join(", ", resume.getTechnologies());
        String resumeExp = resume.getExperience().stream().map(e -> e.getJobTitle() + " at " + e.getCompany()).collect(Collectors.joining(", "));
        
        String jdReqSkills = String.join(", ", jd.getRequiredSkills());
        String jdPrefSkills = String.join(", ", jd.getPreferredSkills());

        return "You are a resume-to-job-description matching engine.\n\n" +
               "You will receive structured information extracted from:\n" +
               "1. A candidate resume\n" +
               "2. A job description\n\n" +
               "Your task is to identify semantic alignment between them.\n\n" +
               "Rules:\n" +
               "- Use only information provided in the resume and job description.\n" +
               "- Do not invent candidate skills.\n" +
               "- Do not assume experience that is not present.\n" +
               "- Do not mark a skill as matched without evidence.\n" +
               "- Distinguish required and preferred skills.\n" +
               "- Identify genuine skill gaps.\n" +
               "- Identify strong areas supported by the resume.\n" +
               "- Identify weak areas based on missing or limited evidence.\n" +
               "- Recommend preparation topics based on the job requirements and identified gaps.\n" +
               "- Do not generate interview questions.\n" +
               "- Do not rewrite the resume or job description.\n" +
               "- Return only valid JSON.\n" +
               "- Do not return explanations outside the JSON.\n\n" +
               "Schema:\n" +
               "{\n" +
               "  \"matchingSkills\": [{ \"skill\": \"str\", \"category\": \"REQUIRED or PREFERRED\", \"matched\": true, \"evidence\": \"str\" }],\n" +
               "  \"missingSkills\": [{ \"skill\": \"str\", \"category\": \"REQUIRED or PREFERRED\", \"reason\": \"str\" }],\n" +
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
