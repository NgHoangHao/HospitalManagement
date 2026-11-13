package com.example.HospitalBE.chat.repository;

import com.example.HospitalBE.chat.entity.ChatMessage;
import com.example.HospitalBE.chat.enums.SenderRole;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ChatMessageRepository extends JpaRepository<ChatMessage, UUID> {

    @Query("""
        SELECT m FROM ChatMessage m
        JOIN FETCH m.sender s
        WHERE m.conversation.conversationId = :conversationId
        ORDER BY m.createdAt ASC
    """)
    List<ChatMessage> findAllByConversationIdWithSender(@Param("conversationId") UUID conversationId);

    long countByConversation_ConversationIdAndSenderRoleNotAndIsReadFalse(
            UUID conversationId,
            SenderRole readerRole
    );

    @Modifying
    @Query("""
        UPDATE ChatMessage m
        SET m.isRead = true
        WHERE m.conversation.conversationId = :conversationId
          AND m.senderRole <> :readerRole
          AND m.isRead = false
    """)
    int markMessagesAsRead(
            @Param("conversationId") UUID conversationId,
            @Param("readerRole") SenderRole readerRole
    );
}

