package com.example.HospitalBE.appointment.service;

import com.example.HospitalBE.appointment.dto.request.AppointmentSlot;
import com.example.HospitalBE.schedule.generation.entity.Schedule;
import com.example.HospitalBE.schedule.generation.enums.AssignmentType;
import com.example.HospitalBE.schedule.generation.repository.ScheduleRepository;
import com.example.HospitalBE.shift.entity.Shift;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.*;

@Slf4j
@Service
@RequiredArgsConstructor
public class AppointmentService {

    private static final int SLOT_MINUTES = 15;
    private static final int DAYS_AHEAD = 3; // hôm nay + 2 ngày tiếp theo
    private static final ZoneId ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final String ROOMS_KEY = "appointment:slots:rooms";          // SET các roomId đang có slot
    private static final String ROOM_ZSET = "appointment:slots:room:";          // ZSET: member=slotId, score=startTime epoch
    private static final String SLOT_HASH = "appointment:slot:";                // HASH: chi tiết slot
    private final ScheduleRepository scheduleRepository;
    private final StringRedisTemplate redis;

    @Transactional(readOnly = true)
    public void generateSlots() {
        LocalDate from = LocalDate.now(ZONE);
        LocalDate to = from.plusDays(DAYS_AHEAD - 1);

        List<Schedule> schedules = scheduleRepository
                .findForSlotGeneration(AssignmentType.ROOM_ASSIGNED, from, to);
        Map<UUID, Set<LocalDate>> touched = new HashMap<>();
        int created = 0;

        for (Schedule schedule : schedules) {
            created += createSlotsForSchedule(schedule, touched);
        }
        touched.forEach((roomId, dates) ->
                dates.forEach(date -> reassignQueueNumbers(roomId, date)));
        log.info("Generated {} slots from {} schedules ({} -> {})",
                created, schedules.size(), from, to);
    }

    private int createSlotsForSchedule(Schedule schedule, Map<UUID, Set<LocalDate>> touched) {
        Shift shift = schedule.getShift();
        UUID roomId = schedule.getRoom().getRoomId(); // đổi theo tên getter id của Room
        LocalDateTime shiftStart = LocalDateTime.of(schedule.getWorkDate(), shift.getStartTime());
        int totalSlots = shift.getDurationMinutes() / SLOT_MINUTES; // ca qua đêm vẫn đúng vì dùng duration

        String zsetKey = ROOM_ZSET + roomId;
        int created = 0;

        for (int i = 0; i < totalSlots; i++) {
            LocalDateTime start = shiftStart.plusMinutes((long) i * SLOT_MINUTES);
            LocalDateTime end = start.plusMinutes(SLOT_MINUTES);
            double score = toEpoch(start);
            Long existing = redis.opsForZSet().count(zsetKey, score, score);
            if (existing != null && existing > 0) {
                continue;
            }
            String slotId = schedule.getId() + ":" + (long) score;
            Map<String, String> data = new HashMap<>();
            data.put("slotId", slotId);
            data.put("scheduleId", schedule.getId().toString());
            data.put("roomId", roomId.toString());
            data.put("doctorId", schedule.getDoctor().getUserId().toString());
            data.put("departmentId", schedule.getDepartment().getDepartmentId().toString());
            data.put("startTime", start.toString());
            data.put("endTime", end.toString());
            data.put("queueNumber", "0");
            redis.opsForHash().putAll(SLOT_HASH + slotId, data);
            redis.opsForZSet().add(zsetKey, slotId, score);
            redis.opsForSet().add(ROOMS_KEY, roomId.toString());
            touched.computeIfAbsent(roomId, k -> new HashSet<>()).add(start.toLocalDate());
            created++;
        }
        return created;
    }


    private void reassignQueueNumbers(UUID roomId, LocalDate date) {
        String zsetKey = ROOM_ZSET + roomId;
        double min = toEpoch(date.atStartOfDay());
        double max = toEpoch(date.plusDays(1).atStartOfDay()) - 1;
        Set<String> slotIds = redis.opsForZSet().rangeByScore(zsetKey, min, max);
        if (slotIds == null) return;
        int queue = 1;
        for (String slotId : slotIds) {
            redis.opsForHash().put(SLOT_HASH + slotId, "queueNumber", String.valueOf(queue++));
        }
    }


    public void removeExpiredSlots() {
        double now = toEpoch(LocalDateTime.now(ZONE));
        Set<String> roomIds = redis.opsForSet().members(ROOMS_KEY);
        if (roomIds == null || roomIds.isEmpty()) return;

        int removed = 0;
        for (String roomId : roomIds) {
            String zsetKey = ROOM_ZSET + roomId;
            Set<String> expired = redis.opsForZSet().rangeByScore(zsetKey, Double.NEGATIVE_INFINITY, now);
            if (expired != null && !expired.isEmpty()) {
                redis.delete(expired.stream().map(id -> SLOT_HASH + id).toList());
                redis.opsForZSet().removeRangeByScore(zsetKey, Double.NEGATIVE_INFINITY, now);
                removed += expired.size();
            }
            Long remaining = redis.opsForZSet().zCard(zsetKey);
            if (remaining == null || remaining == 0) {
                redis.opsForSet().remove(ROOMS_KEY, roomId);
            }
        }
        if (removed > 0) log.info("Removed {} expired slots", removed);
    }


    public List<AppointmentSlot> getSlotsByRoom(UUID roomId) {
        Set<String> ids = redis.opsForZSet().range(ROOM_ZSET + roomId, 0, -1);
        if (ids == null) return List.of();
        return ids.stream().map(id -> {
            Map<Object, Object> h = redis.opsForHash().entries(SLOT_HASH + id);
            if (h.isEmpty()) return null;
            return AppointmentSlot.builder()
                    .slotId((String) h.get("slotId"))
                    .scheduleId(UUID.fromString((String) h.get("scheduleId")))
                    .roomId(UUID.fromString((String) h.get("roomId")))
                    .doctorId(UUID.fromString((String) h.get("doctorId")))
                    .departmentId(UUID.fromString((String) h.get("departmentId")))
                    .startTime(LocalDateTime.parse((String) h.get("startTime")))
                    .endTime(LocalDateTime.parse((String) h.get("endTime")))
                    .queueNumber(Integer.valueOf((String) h.get("queueNumber")))
                    .build();
        }).filter(Objects::nonNull).toList();
    }

    private double toEpoch(LocalDateTime t) {
        return t.atZone(ZONE).toEpochSecond();
    }
}