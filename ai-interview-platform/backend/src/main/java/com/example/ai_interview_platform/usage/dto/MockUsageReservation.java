package com.example.ai_interview_platform.usage.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class MockUsageReservation {
    private Long reservationId;
    private boolean exempt;

    public static MockUsageReservation exempt() {
        return new MockUsageReservation(null, true);
    }

    public static MockUsageReservation reserved(Long id) {
        return new MockUsageReservation(id, false);
    }
}
