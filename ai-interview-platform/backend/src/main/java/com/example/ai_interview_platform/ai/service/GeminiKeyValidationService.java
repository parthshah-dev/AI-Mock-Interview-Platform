package com.example.ai_interview_platform.ai.service;

import com.example.ai_interview_platform.exception.BadRequestException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class GeminiKeyValidationService {

    private final RestTemplate restTemplate;

    @Value("${ai.gemini.model:gemini-3.5-flash-lite}")
    private String geminiModel;

    public void validateKey(String rawApiKey) {
        if (rawApiKey == null || rawApiKey.trim().isEmpty()) {
            throw new BadRequestException("API key is required");
        }

        String trimmedKey = rawApiKey.trim();
        String url = "https://generativelanguage.googleapis.com/v1beta/models/" + geminiModel + ":generateContent?key=" + trimmedKey;

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> body = Map.of(
                "contents", List.of(
                        Map.of("parts", List.of(Map.of("text", "Hello")))
                ),
                "generationConfig", Map.of(
                        "maxOutputTokens", 1
                )
        );

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);

        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(url, request, Map.class);
            if (!response.getStatusCode().is2xxSuccessful()) {
                throw new BadRequestException("Validation failed with response status: " + response.getStatusCode().value());
            }
        } catch (HttpStatusCodeException e) {
            int statusCode = e.getStatusCode().value();
            if (statusCode == 400 || statusCode == 401 || statusCode == 403) {
                throw new BadRequestException("The provided Google Gemini API key is invalid or unauthorized.");
            } else if (statusCode == 429) {
                throw new BadRequestException("The provided Google Gemini API key has exceeded its quota or is rate limited.");
            } else if (e.getStatusCode().is5xxServerError()) {
                throw new BadRequestException("Google Gemini service is temporarily unavailable. Please try again later.");
            } else {
                throw new BadRequestException("Failed to validate Google Gemini API key: HTTP " + statusCode);
            }
        } catch (ResourceAccessException e) {
            log.error("Network failure while validating Gemini key");
            throw new BadRequestException("Could not connect to Google Gemini service. Please verify your network connection.");
        } catch (BadRequestException e) {
            throw e;
        } catch (Exception e) {
            log.error("Unexpected error validating Gemini key");
            throw new BadRequestException("Failed to validate Google Gemini API key. Please check the key and try again.");
        }
    }
}
