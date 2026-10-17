package com.example.ai_interview_platform.interview.service;

import com.example.ai_interview_platform.ai.dto.ResolvedGeminiCredentials;
import com.example.ai_interview_platform.ai.service.GeminiKeyResolutionService;
import com.example.ai_interview_platform.exception.BadRequestException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.util.Base64;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class GeminiSpeechToTextService implements SpeechToTextService {

    private final RestTemplate restTemplate;
    private final GeminiKeyResolutionService keyResolutionService;

    @Value("${speech-to-text.api-key:${ai.gemini.api.key:}}")
    private String defaultApiKey;

    @Value("${speech-to-text.model:gemini-3.8-flash}")
    private String sttModel;

    @Override
    public String transcribe(MultipartFile audioFile) {
        return transcribe(audioFile, null);
    }

    @Override
    public String transcribe(MultipartFile audioFile, Long userId) {
        ResolvedGeminiCredentials credentials = keyResolutionService.resolveForUser(userId);
        String resolvedApiKey = credentials.isPersonalKey() ? credentials.getApiKey() : (defaultApiKey != null ? defaultApiKey.trim() : "");

        if (resolvedApiKey == null || resolvedApiKey.trim().isEmpty()) {
            throw new BadRequestException("Speech-to-text service is not configured. Missing API key.");
        }

        if (audioFile == null || audioFile.isEmpty()) {
            throw new BadRequestException("Audio file is empty or missing.");
        }

        try {
            byte[] audioBytes = audioFile.getBytes();
            if (audioBytes.length == 0) {
                throw new BadRequestException("Audio recording contains no data.");
            }

            String contentType = resolveMimeType(audioFile);
            String base64Audio = Base64.getEncoder().encodeToString(audioBytes);

            return executeTranscriptionRequest(sttModel, contentType, base64Audio, resolvedApiKey);
        } catch (BadRequestException e) {
            throw e;
        } catch (Exception e) {
            String fallbackModel = "gemini-3.8-flash".equalsIgnoreCase(sttModel) ? "gemini-3.5-flash-lite" : "gemini-3.8-flash";
            log.warn("Primary STT model {} failed: {}. Attempting fallback model {}", sttModel, e.getMessage(), fallbackModel);
            try {
                byte[] audioBytes = audioFile.getBytes();
                String contentType = resolveMimeType(audioFile);
                String base64Audio = Base64.getEncoder().encodeToString(audioBytes);
                return executeTranscriptionRequest(fallbackModel, contentType, base64Audio, resolvedApiKey);
            } catch (Exception fallbackEx) {
                if (credentials.isPersonalKey()) {
                    keyResolutionService.handleAiCallException(credentials, e);
                    return null;
                }
                log.error("Speech-to-text transcription failed on fallback model: {}", fallbackEx.getMessage());
                throw new BadRequestException("Speech-to-text transcription failed. Please try recording again or answer in text.");
            }
        }
    }

    private String executeTranscriptionRequest(String model, String contentType, String base64Audio, String apiKeyToUse) throws Exception {
        String url = "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent?key=" + apiKeyToUse;

        Map<String, Object> inlineData = new HashMap<>();
        inlineData.put("mimeType", contentType);
        inlineData.put("data", base64Audio);

        Map<String, Object> audioPart = new HashMap<>();
        audioPart.put("inlineData", inlineData);

        Map<String, Object> textPart = new HashMap<>();
        textPart.put("text", "Transcribe the spoken audio verbatim. Return ONLY the transcribed text with no markdown, no explanations, no speaker labels, and no preamble.");

        Map<String, Object> contentsMap = new HashMap<>();
        contentsMap.put("parts", List.of(audioPart, textPart));

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("contents", List.of(contentsMap));

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);
        Map<String, Object> response = restTemplate.postForObject(url, request, Map.class);

        return extractTranscript(response);
    }

    private String extractTranscript(Map<String, Object> response) {
        if (response == null) {
            throw new BadRequestException("Empty response received from speech-to-text provider.");
        }

        List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get("candidates");
        if (candidates == null || candidates.isEmpty()) {
            throw new BadRequestException("No speech transcription generated by AI.");
        }

        Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
        if (content == null) {
            throw new BadRequestException("No transcription content received.");
        }

        List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
        if (parts == null || parts.isEmpty()) {
            throw new BadRequestException("No transcription parts received.");
        }

        String transcript = (String) parts.get(0).get("text");
        if (transcript == null || transcript.trim().isEmpty()) {
            throw new BadRequestException("No audible speech detected in the audio recording.");
        }

        return transcript.trim();
    }

    private String resolveMimeType(MultipartFile file) {
        String contentType = file.getContentType();
        if (contentType == null || contentType.trim().isEmpty()) {
            String filename = file.getOriginalFilename();
            if (filename != null && filename.toLowerCase().endsWith(".wav")) {
                return "audio/wav";
            } else if (filename != null && filename.toLowerCase().endsWith(".mp3")) {
                return "audio/mp3";
            } else if (filename != null && filename.toLowerCase().endsWith(".ogg")) {
                return "audio/ogg";
            } else if (filename != null && (filename.toLowerCase().endsWith(".m4a") || filename.toLowerCase().endsWith(".mp4"))) {
                return "audio/mp4";
            }
            return "audio/webm";
        }

        if (contentType.contains(";")) {
            contentType = contentType.split(";")[0].trim();
        }

        if (contentType.equalsIgnoreCase("audio/x-wav") || contentType.equalsIgnoreCase("audio/wave")) {
            return "audio/wav";
        }
        if (contentType.equalsIgnoreCase("audio/mpeg")) {
            return "audio/mp3";
        }
        if (contentType.equalsIgnoreCase("audio/x-m4a")) {
            return "audio/mp4";
        }

        return contentType.toLowerCase();
    }
}
