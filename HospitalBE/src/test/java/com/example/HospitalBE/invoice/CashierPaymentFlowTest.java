package com.example.HospitalBE.invoice;

import com.example.HospitalBE.appointment.entity.Appointment;
import com.example.HospitalBE.appointment.enums.AppointmentStatus;
import com.example.HospitalBE.appointment.repository.AppointmentRepository;
import com.example.HospitalBE.invoice.entity.Invoice;
import com.example.HospitalBE.invoice.enums.InvoiceStatus;
import com.example.HospitalBE.invoice.repository.InvoiceRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * End-to-end check of the cashier-driven payment flow (Hao's design):
 * patient closes the visit, cashier chooses the method, cashier collects the cash.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("flyway")
@DisplayName("Cashier-driven payment flow over HTTP")
class CashierPaymentFlowTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private InvoiceRepository invoiceRepository;
    @Autowired private AppointmentRepository appointmentRepository;

    private static final String TEST_INVOICE_CODE = "INV-2026-TEST1";
    private static final String TEST_PATIENT_ID = "9575256C-0E3C-4F8D-9BCD-EDF9FCD7D353";
    private static final String TEST_APPOINTMENT_ID = "B674EAB2-92E1-4F68-93B6-C23A36A6A3CB";

    private static SecurityMockMvcRequestPostProcessors.JwtRequestPostProcessor staff(String role, String userId) {
        return jwt().jwt(b -> b.claim("userId", userId))
                .authorities(new SimpleGrantedAuthority("ROLE_" + role));
    }

    private Invoice testInvoice() {
        return invoiceRepository.findAll().stream()
                .filter(i -> TEST_INVOICE_CODE.equals(i.getInvoiceCode()))
                .findFirst()
                .orElseThrow(() -> new IllegalStateException("Run test-data-huy-flow.sql first"));
    }

    @Test
    @Transactional
    @DisplayName("full flow: patient closes -> cashier picks CASH -> cashier collects")
    void fullFlow() throws Exception {
        Invoice invoice = testInvoice();
        UUID invoiceId = invoice.getInvoiceId();
        System.out.println("FLOW invoice=" + invoice.getInvoiceCode()
                + " status=" + invoice.getStatus()
                + " appointment=" + TEST_APPOINTMENT_ID);

        // 1. Patient sees the invoice and may confirm the visit closure.
        mockMvc.perform(get("/api/v1/invoices/{id}", invoiceId)
                        .with(staff("PATIENT", TEST_PATIENT_ID)))
                .andExpect(status().isForbidden()); // PATIENT cannot read staff invoice endpoint

        // 2. Patient closes the visit.
        mockMvc.perform(post("/api/v1/appointments/{id}/confirm-closure", TEST_APPOINTMENT_ID)
                        .with(staff("PATIENT", TEST_PATIENT_ID)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("CLOSED"));
        System.out.println("FLOW step2 appointment=CLOSED");

        // 3. Cashier picks the payment method (Hao's design: cashier, not patient).
        mockMvc.perform(post("/api/v1/invoices/{id}/payment-method", invoiceId)
                        .with(staff("CASHIER", UUID.randomUUID().toString()))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"method\":\"CASH\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("AWAITING_CASH"))
                .andExpect(jsonPath("$.data.preferredPaymentMethod").value("CASH"));
        System.out.println("FLOW step3 invoice=AWAITING_CASH");

        // 4. Patient must NOT be able to pick the method.
        mockMvc.perform(post("/api/v1/invoices/{id}/payment-method", invoiceId)
                        .with(staff("PATIENT", TEST_PATIENT_ID))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"method\":\"BANK_TRANSFER\"}"))
                .andExpect(status().isForbidden());

        // 5. Cashier collects the cash (PUT /invoices/{id} in Hao's design).
        long total = invoice.getGrandTotal().longValue();
        mockMvc.perform(put("/api/v1/invoices/{id}", invoiceId)
                        .with(staff("CASHIER", UUID.randomUUID().toString()))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"amount\":" + total + ",\"reference\":\"PC-TEST\",\"note\":\"cash at counter\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("PAID"));
        System.out.println("FLOW step5 invoice=PAID amount=" + total);

        Invoice reloaded = invoiceRepository.findDetailById(invoiceId).orElseThrow();
        assertEquals(InvoiceStatus.PAID, reloaded.getStatus());
        assertEquals("CASH", reloaded.getPreferredPaymentMethod());
        assertEquals(1, reloaded.getPayments().size());
        System.out.println("FLOW done payments=" + reloaded.getPayments().size());
    }

    @Test
    @Transactional
    @DisplayName("cashier cannot collect before the patient chose CASH")
    void cashRejectedWithoutMethodChoice() throws Exception {
        Invoice invoice = testInvoice();
        mockMvc.perform(put("/api/v1/invoices/{id}", invoice.getInvoiceId())
                        .with(staff("CASHIER", UUID.randomUUID().toString()))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"amount\":100000}"))
                .andExpect(status().isBadRequest());
        System.out.println("FLOW guard: cash payment without CASH method rejected");
    }

    @Test
    @Transactional
    @DisplayName("patient can close but never choose the payment method")
    void patientCannotChooseMethod() throws Exception {
        Invoice invoice = testInvoice();
        mockMvc.perform(post("/api/v1/invoices/{id}/payment-method", invoice.getInvoiceId())
                        .with(staff("PATIENT", TEST_PATIENT_ID))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"method\":\"CASH\"}"))
                .andExpect(status().isForbidden());
        System.out.println("FLOW guard: patient cannot choose the payment method");
    }
}
