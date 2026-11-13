package com.example.HospitalBE.chat.repository;

import com.example.HospitalBE.chat.entity.ChatConversation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ChatConversationRepository extends JpaRepository<ChatConversation, UUID> {

    @Query("""
        SELECT c FROM ChatConversation c
        JOIN FETCH c.patient p
        JOIN FETCH p.user pu
        JOIN FETCH c.doctor d
        JOIN FETCH d.user du
        LEFT JOIN FETCH d.department dep
        WHERE p.userId = :patientId
        ORDER BY COALESCE(c.lastMessageAt, c.updatedAt) DESC
    """)
    List<ChatConversation> findAllByPatientIdWithDetails(@Param("patientId") UUID patientId);

    @Query("""
        SELECT c FROM ChatConversation c
        JOIN FETCH c.patient p
        JOIN FETCH p.user pu
        JOIN FETCH c.doctor d
        JOIN FETCH d.user du
        LEFT JOIN FETCH d.department dep
        WHERE d.userId = :doctorId
        ORDER BY COALESCE(c.lastMessageAt, c.updatedAt) DESC
    """)
    List<ChatConversation> findAllByDoctorIdWithDetails(@Param("doctorId") UUID doctorId);

    @Query("SELECT c.doctor.userId FROM ChatConversation c WHERE c.patient.userId = :patientId")
    List<UUID> findDoctorIdsByPatientId(@Param("patientId") UUID patientId);

    @Query("SELECT c.patient.userId FROM ChatConversation c WHERE c.doctor.userId = :doctorId")
    List<UUID> findPatientIdsByDoctorId(@Param("doctorId") UUID doctorId);

    @Query("""
        SELECT c FROM ChatConversation c
        JOIN FETCH c.patient p
        JOIN FETCH p.user pu
        JOIN FETCH c.doctor d
        JOIN FETCH d.user du
        LEFT JOIN FETCH d.department dep
        WHERE c.conversationId = :conversationId
    """)
    Optional<ChatConversation> findByIdWithDetails(@Param("conversationId") UUID conversationId);

    @Query("""
        SELECT c FROM ChatConversation c
        JOIN FETCH c.patient p
        JOIN FETCH p.user pu
        JOIN FETCH c.doctor d
        JOIN FETCH d.user du
        LEFT JOIN FETCH d.department dep
        WHERE p.userId = :patientId AND d.userId = :doctorId
    """)
    Optional<ChatConversation> findByPatientIdAndDoctorIdWithDetails(
            @Param("patientId") UUID patientId,
            @Param("doctorId") UUID doctorId
    );
}

