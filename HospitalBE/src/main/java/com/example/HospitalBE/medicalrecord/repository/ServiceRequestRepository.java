package com.example.HospitalBE.medicalrecord.repository;

import com.example.HospitalBE.medicalrecord.entity.MedicalRecordServiceItem;
import com.example.HospitalBE.medicalrecord.enums.ServiceRequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ServiceRequestRepository extends JpaRepository<MedicalRecordServiceItem, UUID> {

    @Query("""
        SELECT s FROM MedicalRecordServiceItem s
        JOIN FETCH s.service svc
        LEFT JOIN FETCH s.room r
        JOIN FETCH s.medicalRecord mr
        JOIN FETCH mr.patient p
        JOIN FETCH p.user pu
        WHERE mr.recordId = :recordId
        ORDER BY s.createdAt ASC
    """)
    List<MedicalRecordServiceItem> findByRecordWithDetails(@Param("recordId") UUID recordId);

    /**
     * Pending work for one room, oldest order first: this replaces a printed queue
     * number, so patients are served in the order the doctor ordered them.
     */
    @Query("""
        SELECT s FROM MedicalRecordServiceItem s
        JOIN FETCH s.service svc
        JOIN FETCH s.medicalRecord mr
        JOIN FETCH mr.patient p
        JOIN FETCH p.user pu
        WHERE s.room.roomId = :roomId
          AND s.status IN :statuses
        ORDER BY s.createdAt ASC
    """)
    List<MedicalRecordServiceItem> findRoomWork(@Param("roomId") UUID roomId,
                                                @Param("statuses") List<ServiceRequestStatus> statuses);

    /**
     * Work for every room of one department. Used when staff work a department
     * rather than one specific room.
     */
    @Query("""
        SELECT s FROM MedicalRecordServiceItem s
        JOIN FETCH s.service svc
        JOIN FETCH s.room r
        JOIN FETCH s.medicalRecord mr
        JOIN FETCH mr.patient p
        JOIN FETCH p.user pu
        WHERE svc.department.departmentId = :departmentId
          AND s.status IN :statuses
        ORDER BY s.createdAt ASC
    """)
    List<MedicalRecordServiceItem> findDepartmentWork(@Param("departmentId") UUID departmentId,
                                                      @Param("statuses") List<ServiceRequestStatus> statuses);

    /** Requests with no room yet, waiting for an authorized user to assign one. */
    @Query("""
        SELECT s FROM MedicalRecordServiceItem s
        JOIN FETCH s.service svc
        JOIN FETCH s.medicalRecord mr
        JOIN FETCH mr.patient p
        JOIN FETCH p.user pu
        WHERE s.status = com.example.HospitalBE.medicalrecord.enums.ServiceRequestStatus.ORDERED
        ORDER BY s.createdAt ASC
    """)
    List<MedicalRecordServiceItem> findUnassigned();

    @Query("""
        SELECT s FROM MedicalRecordServiceItem s
        JOIN FETCH s.service svc
        LEFT JOIN FETCH s.room r
        JOIN FETCH s.medicalRecord mr
        JOIN FETCH mr.patient p
        JOIN FETCH p.user pu
        WHERE s.recordServiceId = :id
    """)
    java.util.Optional<MedicalRecordServiceItem> findDetailById(@Param("id") UUID id);

    long countByMedicalRecordRecordIdAndStatus(UUID recordId, ServiceRequestStatus status);
}
