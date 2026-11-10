package com.example.HospitalBE.shift.entity;

import com.example.HospitalBE.shift.enums.ShiftType;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalTime;
import java.util.UUID;

@Entity
@Table(name = "shifts",
        uniqueConstraints = @UniqueConstraint(name = "uk_shift_code", columnNames = "shift_code"))
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Shift {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "shift_id")
    private UUID shiftId;

    @Column(nullable = false, length = 50, name = "shift_code")
    private String shiftCode;

    @Column(nullable = false, length = 100, name = "shift_name",columnDefinition = "nvarchar(255)")
    private String shiftName;

    @Column(name = "start_time", nullable = false)
    private LocalTime startTime;

    @Column(name = "end_time", nullable = false)
    private LocalTime endTime;

    @Column(name = "duration_minutes", nullable = false)
    private Integer durationMinutes;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private ShiftType type;

    @Column(nullable = false)
    private Boolean overnight;

    @Column(nullable = false)
    private Boolean active;
}
