package com.example.ai_interview_platform.security;

import com.example.ai_interview_platform.exception.RateLimitException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;

@Component
public class PasswordResetRateLimiter {

    @Value("${app.security.password-reset.rate-limit-window-seconds:900}")
    private long windowSeconds;

    @Value("${app.security.password-reset.rate-limit-max-requests:5}")
    private int maxRequests;

    @Value("${app.security.password-reset.rate-limit-cooldown-seconds:60}")
    private long cooldownSeconds;

    private final ConcurrentHashMap<String, Instant> cooldownMap = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, ConcurrentLinkedQueue<Instant>> attemptsMap = new ConcurrentHashMap<>();

    public void checkAndRecordOtpRequest(String email, String ip) {
        String key = (email != null ? email.trim().toLowerCase() : "unknown") + ":" + (ip != null ? ip.trim() : "unknown");
        Instant now = Instant.now();

        Instant lastRequest = cooldownMap.get(key);
        if (lastRequest != null) {
            long secondsSince = java.time.Duration.between(lastRequest, now).getSeconds();
            if (secondsSince < cooldownSeconds) {
                long waitTime = cooldownSeconds - secondsSince;
                throw new RateLimitException("Please wait " + waitTime + " seconds before requesting another code.");
            }
        }

        ConcurrentLinkedQueue<Instant> queue = attemptsMap.computeIfAbsent(key, k -> new ConcurrentLinkedQueue<>());
        Instant threshold = now.minusSeconds(windowSeconds);
        while (!queue.isEmpty() && queue.peek().isBefore(threshold)) {
            queue.poll();
        }

        if (queue.size() >= maxRequests) {
            throw new RateLimitException("Too many password reset requests. Please try again later.");
        }

        cooldownMap.put(key, now);
        queue.offer(now);
    }
}
