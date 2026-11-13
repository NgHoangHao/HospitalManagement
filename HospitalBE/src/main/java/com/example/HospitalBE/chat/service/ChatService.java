package com.example.HospitalBE.chat.service;

import com.example.HospitalBE.appointment.entity.Appointment;
import com.example.HospitalBE.appointment.repository.AppointmentRepository;
import com.example.HospitalBE.chat.dto.request.CreateConversationRequest;
import com.example.HospitalBE.chat.dto.request.SendChatMessageRequest;
import com.example.HospitalBE.chat.dto.request.TypingIndicatorRequest;
import com.example.HospitalBE.chat.dto.response.*;
import com.example.HospitalBE.chat.entity.ChatConversation;
import com.example.HospitalBE.chat.entity.ChatMessage;
import com.example.HospitalBE.chat.enums.ConversationStatus;
import com.example.HospitalBE.chat.enums.SenderRole;
import com.example.HospitalBE.chat.repository.ChatConversationRepository;
import com.example.HospitalBE.chat.repository.ChatMessageRepository;
import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.doctor.entity.Doctor;
import com.example.HospitalBE.doctor.repository.DoctorRepository;
import com.example.HospitalBE.patient.entity.Patient;
import com.example.HospitalBE.patient.repository.PatientRepository;
import com.example.HospitalBE.user.entity.User;
import com.example.HospitalBE.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ChatService {

    private static final DateTimeFormatter TIME_FORMATTER = DateTimeFormatter.ofPattern("HH:mm");
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    private final ChatConversationRepository conversationRepository;
    private final ChatMessageRepository messageRepository;
    private final AppointmentRepository appointmentRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final UserRepository userRepository;
    private final SimpMessagingTemplate messagingTemplate;
    private final PresenceService presenceService;

    /**
     * Returns all distinct doctors who have ever had an appointment with the patient,
     * along with their latest appointment metadata and existing conversation ID (if any).
     */
    @Transactional(readOnly = true)
    public List<EligibleChatDoctorResponse> getEligibleDoctorsForPatient(UUID patientId) {
        List<Appointment> appointments = appointmentRepository.findAllWithDoctorByPatientId(patientId);
        if (appointments.isEmpty()) {
            return Collections.emptyList();
        }

        List<ChatConversation> existingConvs = conversationRepository.findAllByPatientIdWithDetails(patientId);
        Map<UUID, UUID> doctorToConvId = existingConvs.stream()
                .filter(c -> c.getDoctor() != null && c.getDoctor().getUserId() != null)
                .collect(Collectors.toMap(
                        c -> c.getDoctor().getUserId(),
                        ChatConversation::getConversationId,
                        (a, b) -> a
                ));

        Map<UUID, EligibleChatDoctorResponse> doctorMap = new LinkedHashMap<>();
        for (Appointment appointment : appointments) {
            if (appointment.getSchedule() == null || appointment.getSchedule().getDoctor() == null) {
                continue;
            }
            Doctor doctor = appointment.getSchedule().getDoctor();
            UUID doctorId = doctor.getUserId();
            if (doctorId == null) {
                continue;
            }

            EligibleChatDoctorResponse existing = doctorMap.get(doctorId);
            if (existing == null) {
                User docUser = doctor.getUser();
                String deptName = appointment.getSchedule().getDepartment() != null
                        ? appointment.getSchedule().getDepartment().getDepartmentName()
                        : (doctor.getDepartment() != null ? doctor.getDepartment().getDepartmentName() : "General Medicine");

                String timeSlot = "";
                if (appointment.getStartTime() != null && appointment.getEndTime() != null) {
                    timeSlot = appointment.getStartTime().toLocalTime().format(TIME_FORMATTER)
                            + " - " + appointment.getEndTime().toLocalTime().format(TIME_FORMATTER);
                }

                doctorMap.put(doctorId, EligibleChatDoctorResponse.builder()
                        .doctorId(doctorId)
                        .doctorName(docUser != null ? docUser.getFullName() : "Doctor")
                        .doctorAvatar(docUser != null ? docUser.getAvatar() : null)
                        .specialty(doctor.getSpecialty())
                        .departmentName(deptName)
                        .lastAppointmentDate(appointment.getStartTime() != null ? appointment.getStartTime().toLocalDate() : null)
                        .lastAppointmentStartTime(appointment.getStartTime())
                        .lastAppointmentTimeSlot(timeSlot)
                        .lastAppointmentStatus(appointment.getStatus())
                        .totalAppointments(1)
                        .conversationId(doctorToConvId.get(doctorId))
                        .build());
            } else {
                existing.setTotalAppointments(existing.getTotalAppointments() + 1);
            }
        }

        return new ArrayList<>(doctorMap.values());
    }

    /**
     * Lists all conversations for the current user (patient or doctor).
     */
    @Transactional(readOnly = true)
    public List<ChatConversationResponse> getConversations(UUID userId, boolean isDoctor) {
        if (isDoctor) {
            List<ChatConversation> convs = conversationRepository.findAllByDoctorIdWithDetails(userId);
            Map<UUID, Appointment> latestApptByPatient = new HashMap<>();
            for (Appointment appt : appointmentRepository.findAllWithPatientByDoctorId(userId)) {
                if (appt.getPatient() != null && appt.getPatient().getUserId() != null) {
                    latestApptByPatient.putIfAbsent(appt.getPatient().getUserId(), appt);
                }
            }
            return convs.stream()
                    .map(c -> toConversationResponse(
                            c,
                            SenderRole.DOCTOR,
                            c.getPatient() != null ? latestApptByPatient.get(c.getPatient().getUserId()) : null
                    ))
                    .toList();
        } else {
            List<ChatConversation> convs = conversationRepository.findAllByPatientIdWithDetails(userId);
            Map<UUID, Appointment> latestApptByDoctor = new HashMap<>();
            for (Appointment appt : appointmentRepository.findAllWithDoctorByPatientId(userId)) {
                if (appt.getSchedule() != null && appt.getSchedule().getDoctor() != null) {
                    latestApptByDoctor.putIfAbsent(appt.getSchedule().getDoctor().getUserId(), appt);
                }
            }
            return convs.stream()
                    .map(c -> toConversationResponse(
                            c,
                            SenderRole.PATIENT,
                            c.getDoctor() != null ? latestApptByDoctor.get(c.getDoctor().getUserId()) : null
                    ))
                    .toList();
        }
    }

    /**
     * Creates or retrieves an existing conversation between a patient and an eligible doctor
     * who has had at least one appointment with the patient.
     */
    @Transactional
    public ChatConversationResponse createOrGetConversation(
            UUID actorUserId,
            boolean isDoctor,
            CreateConversationRequest request
    ) {
        UUID patientId;
        UUID doctorId;

        if (isDoctor) {
            doctorId = actorUserId;
            patientId = request.getPatientId();
            if (patientId == null) {
                throw new AppException(ErrorCode.PATIENT_NOT_FOUND);
            }
        } else {
            patientId = actorUserId;
            doctorId = request.getDoctorId();
            if (doctorId == null) {
                throw new AppException(ErrorCode.DOCTOR_NOT_FOUND);
            }
        }

        // Verify that the patient and doctor have had at least one appointment together
        boolean hasAppointment = appointmentRepository
                .existsByPatient_UserIdAndSchedule_Doctor_UserId(patientId, doctorId);
        if (!hasAppointment) {
            throw new AppException(ErrorCode.CHAT_DOCTOR_NOT_ELIGIBLE);
        }

        Optional<ChatConversation> existingOpt = conversationRepository
                .findByPatientIdAndDoctorIdWithDetails(patientId, doctorId);

        SenderRole readerRole = isDoctor ? SenderRole.DOCTOR : SenderRole.PATIENT;
        Appointment latestAppt = appointmentRepository.findAllWithDoctorByPatientId(patientId).stream()
                .filter(a -> a.getSchedule() != null
                        && a.getSchedule().getDoctor() != null
                        && doctorId.equals(a.getSchedule().getDoctor().getUserId()))
                .findFirst()
                .orElse(null);

        if (existingOpt.isPresent()) {
            return toConversationResponse(existingOpt.get(), readerRole, latestAppt);
        }

        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new AppException(ErrorCode.PATIENT_NOT_FOUND));
        Doctor doctor = doctorRepository.findByIdWithUserAndDepartment(doctorId)
                .or(() -> doctorRepository.findById(doctorId))
                .orElseThrow(() -> new AppException(ErrorCode.DOCTOR_NOT_FOUND));

        ChatConversation created = ChatConversation.builder()
                .patient(patient)
                .doctor(doctor)
                .status(ConversationStatus.ACTIVE)
                .lastMessage("Bắt đầu cuộc trò chuyện tư vấn")
                .lastMessageAt(LocalDateTime.now())
                .build();

        ChatConversation saved = conversationRepository.save(created);
        ChatConversation reloaded = conversationRepository.findByIdWithDetails(saved.getConversationId())
                .orElse(saved);

        ChatConversationResponse responseForActor = toConversationResponse(reloaded, readerRole, latestAppt);
        ChatConversationResponse responseForDoctor = toConversationResponse(reloaded, SenderRole.DOCTOR, latestAppt);
        ChatConversationResponse responseForPatient = toConversationResponse(reloaded, SenderRole.PATIENT, latestAppt);

        // Notify both participants via STOMP user topic so sidebars update immediately
        messagingTemplate.convertAndSend("/topic/chat/user/" + patientId + "/conversations", responseForPatient);
        messagingTemplate.convertAndSend("/topic/chat/user/" + doctorId + "/conversations", responseForDoctor);

        return responseForActor;
    }

    /**
     * Fetches message history for a conversation and marks incoming unread messages as read.
     */
    @Transactional
    public List<ChatMessageResponse> getMessages(UUID conversationId, UUID actorUserId) {
        ChatConversation conv = conversationRepository.findByIdWithDetails(conversationId)
                .orElseThrow(() -> new AppException(ErrorCode.CHAT_CONVERSATION_NOT_FOUND));

        SenderRole actorRole = resolveParticipantRole(conv, actorUserId);

        int updated = messageRepository.markMessagesAsRead(conversationId, actorRole);
        if (updated > 0) {
            ReadReceiptResponse receipt = ReadReceiptResponse.builder()
                    .conversationId(conversationId)
                    .readerId(actorUserId)
                    .readerRole(actorRole)
                    .readAt(LocalDateTime.now())
                    .build();
            messagingTemplate.convertAndSend("/topic/chat/" + conversationId + "/read", receipt);
        }

        return messageRepository.findAllByConversationIdWithSender(conversationId)
                .stream()
                .map(this::toMessageResponse)
                .toList();
    }

    /**
     * Persists a chat message and broadcasts it over STOMP to the conversation topic
     * and both participants' user topics.
     */
    @Transactional
    public ChatMessageResponse sendMessage(UUID actorUserId, SendChatMessageRequest request) {
        if (request == null || request.getConversationId() == null) {
            throw new AppException(ErrorCode.CHAT_CONVERSATION_NOT_FOUND);
        }
        String text = request.getText() != null ? request.getText().trim() : "";
        if (text.isEmpty() && (request.getAttachmentUrl() == null || request.getAttachmentUrl().isBlank())) {
            throw new AppException(ErrorCode.CHAT_MESSAGE_EMPTY);
        }

        ChatConversation conv = conversationRepository.findByIdWithDetails(request.getConversationId())
                .orElseThrow(() -> new AppException(ErrorCode.CHAT_CONVERSATION_NOT_FOUND));

        SenderRole senderRole = resolveParticipantRole(conv, actorUserId);
        User sender = userRepository.findById(actorUserId)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));

        LocalDateTime now = LocalDateTime.now();
        ChatMessage message = ChatMessage.builder()
                .conversation(conv)
                .sender(sender)
                .senderRole(senderRole)
                .content(text)
                .attachmentUrl(request.getAttachmentUrl())
                .isRead(false)
                .createdAt(now)
                .build();

        ChatMessage savedMsg = messageRepository.save(message);

        conv.setLastMessage(text.length() > 950 ? text.substring(0, 950) + "..." : text);
        conv.setLastMessageAt(now);
        conv.setUpdatedAt(now);
        conversationRepository.save(conv);

        ChatMessageResponse response = toMessageResponse(savedMsg);

        UUID convId = conv.getConversationId();
        UUID patientId = conv.getPatient().getUserId();
        UUID doctorId = conv.getDoctor().getUserId();

        // Broadcast to active conversation subscribers and per-user notification streams
        messagingTemplate.convertAndSend("/topic/chat/" + convId, response);
        messagingTemplate.convertAndSend("/topic/chat/user/" + patientId, response);
        messagingTemplate.convertAndSend("/topic/chat/user/" + doctorId, response);

        return response;
    }

    /**
     * Marks all messages sent by the other participant in the conversation as read.
     */
    @Transactional
    public ReadReceiptResponse markConversationAsRead(UUID conversationId, UUID actorUserId) {
        ChatConversation conv = conversationRepository.findByIdWithDetails(conversationId)
                .orElseThrow(() -> new AppException(ErrorCode.CHAT_CONVERSATION_NOT_FOUND));

        SenderRole readerRole = resolveParticipantRole(conv, actorUserId);
        messageRepository.markMessagesAsRead(conversationId, readerRole);

        ReadReceiptResponse receipt = ReadReceiptResponse.builder()
                .conversationId(conversationId)
                .readerId(actorUserId)
                .readerRole(readerRole)
                .readAt(LocalDateTime.now())
                .build();

        messagingTemplate.convertAndSend("/topic/chat/" + conversationId + "/read", receipt);
        return receipt;
    }

    /**
     * Broadcasts typing indicator to the conversation topic.
     */
    @Transactional(readOnly = true)
    public void broadcastTyping(UUID actorUserId, TypingIndicatorRequest request) {
        if (request == null || request.getConversationId() == null) {
            return;
        }
        ChatConversation conv = conversationRepository.findByIdWithDetails(request.getConversationId())
                .orElse(null);
        if (conv == null) {
            return;
        }
        SenderRole role = resolveParticipantRole(conv, actorUserId);
        String senderName = role == SenderRole.PATIENT
                ? (conv.getPatient().getUser() != null ? conv.getPatient().getUser().getFullName() : "Patient")
                : (conv.getDoctor().getUser() != null ? conv.getDoctor().getUser().getFullName() : "Doctor");

        TypingIndicatorResponse payload = TypingIndicatorResponse.builder()
                .conversationId(conv.getConversationId())
                .senderId(actorUserId)
                .senderName(senderName)
                .senderRole(role)
                .typing(request.isTyping())
                .build();

        messagingTemplate.convertAndSend("/topic/chat/" + conv.getConversationId() + "/typing", payload);
    }

    private SenderRole resolveParticipantRole(ChatConversation conv, UUID userId) {
        if (conv.getPatient() != null && userId.equals(conv.getPatient().getUserId())) {
            return SenderRole.PATIENT;
        }
        if (conv.getDoctor() != null && userId.equals(conv.getDoctor().getUserId())) {
            return SenderRole.DOCTOR;
        }
        throw new AppException(ErrorCode.CHAT_ACCESS_DENIED);
    }

    private ChatConversationResponse toConversationResponse(
            ChatConversation conv,
            SenderRole viewerRole,
            Appointment latestAppointment
    ) {
        User patientUser = conv.getPatient() != null ? conv.getPatient().getUser() : null;
        Doctor doctor = conv.getDoctor();
        User doctorUser = doctor != null ? doctor.getUser() : null;

        String departmentName = "General Medicine";
        if (doctor != null && doctor.getDepartment() != null && doctor.getDepartment().getDepartmentName() != null) {
            departmentName = doctor.getDepartment().getDepartmentName();
        } else if (latestAppointment != null
                && latestAppointment.getSchedule() != null
                && latestAppointment.getSchedule().getDepartment() != null) {
            departmentName = latestAppointment.getSchedule().getDepartment().getDepartmentName();
        }

        long unreadCount = messageRepository.countByConversation_ConversationIdAndSenderRoleNotAndIsReadFalse(
                conv.getConversationId(),
                viewerRole
        );

        LocalDateTime refTime = conv.getLastMessageAt() != null ? conv.getLastMessageAt() : conv.getUpdatedAt();

        UUID counterpartId = viewerRole == SenderRole.PATIENT
                ? (doctor != null ? doctor.getUserId() : null)
                : (conv.getPatient() != null ? conv.getPatient().getUserId() : null);
        PresenceResponse presence = counterpartId != null ? presenceService.getStatus(counterpartId) : null;

        return ChatConversationResponse.builder()
                .counterpartOnline(presence != null && presence.isOnline())
                .counterpartLastSeenAt(presence != null ? presence.getLastSeenAt() : null)
                .id(conv.getConversationId())
                .patientId(conv.getPatient() != null ? conv.getPatient().getUserId() : null)
                .patientName(patientUser != null ? patientUser.getFullName() : "Patient")
                .patientAvatar(patientUser != null ? patientUser.getAvatar() : null)
                .doctorId(doctor != null ? doctor.getUserId() : null)
                .doctorName(doctorUser != null ? doctorUser.getFullName() : "Doctor")
                .doctorAvatar(doctorUser != null ? doctorUser.getAvatar() : null)
                .specialty(doctor != null ? doctor.getSpecialty() : null)
                .departmentName(departmentName)
                .lastMessage(conv.getLastMessage() != null ? conv.getLastMessage() : "Chưa có tin nhắn")
                .lastMessageTime(formatRelativeTime(refTime))
                .lastMessageAt(refTime)
                .unreadCount(unreadCount)
                .status(conv.getStatus() != null ? conv.getStatus() : ConversationStatus.ACTIVE)
                .lastAppointmentDate(latestAppointment != null && latestAppointment.getStartTime() != null
                        ? latestAppointment.getStartTime().toLocalDate().toString()
                        : null)
                .lastAppointmentStatus(latestAppointment != null && latestAppointment.getStatus() != null
                        ? latestAppointment.getStatus().name()
                        : null)
                .build();
    }

    private ChatMessageResponse toMessageResponse(ChatMessage msg) {
        User sender = msg.getSender();
        LocalDateTime createdAt = msg.getCreatedAt() != null ? msg.getCreatedAt() : LocalDateTime.now();
        return ChatMessageResponse.builder()
                .id(msg.getMessageId())
                .conversationId(msg.getConversation().getConversationId())
                .senderId(sender != null ? sender.getUserId() : null)
                .senderName(sender != null && sender.getFullName() != null ? sender.getFullName() : msg.getSenderRole().name())
                .senderRole(msg.getSenderRole())
                .text(msg.getContent())
                .timestamp(createdAt.format(TIME_FORMATTER))
                .createdAt(createdAt)
                .isRead(Boolean.TRUE.equals(msg.getIsRead()))
                .attachmentUrl(msg.getAttachmentUrl())
                .build();
    }

    private String formatRelativeTime(LocalDateTime dateTime) {
        if (dateTime == null) {
            return "";
        }
        LocalDate today = LocalDate.now();
        LocalDate msgDate = dateTime.toLocalDate();
        if (msgDate.isEqual(today)) {
            return dateTime.format(TIME_FORMATTER);
        }
        if (msgDate.isEqual(today.minusDays(1))) {
            return "Hôm qua";
        }
        return dateTime.format(DATE_FORMATTER);
    }
}

