import { generateJavaJdbcSeederCode, generateMysqlSchemaSql } from '../db/generator';

export interface SpringCodeFile {
  path: string;
  name: string;
  category: 'Configuration' | 'Entity' | 'Repository' | 'Service' | 'Controller' | 'SQL';
  language: string;
  description: string;
  content: string;
}

export const SPRING_BOOT_PROJECT_FILES: SpringCodeFile[] = [
  {
    path: 'pom.xml',
    name: 'pom.xml',
    category: 'Configuration',
    language: 'xml',
    description: 'Maven build file with Spring Boot 3.3, Spring Data JPA, Hibernate, PostgreSQL & Lombok',
    content: `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>

    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>3.3.3</version>
        <relativePath/>
    </parent>

    <groupId>org.mediqueue</groupId>
    <artifactId>mediqueue-hospital-backend</artifactId>
    <version>1.0.0-SNAPSHOT</version>
    <name>MediQueue Hospital Management System</name>
    <description>Smart Hospital Appointment, Admission, Pharmacy &amp; Billing Management System</description>

    <properties>
        <java.version>17</java.version>
    </properties>

    <dependencies>
        <!-- Spring Boot Web REST API -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
        </dependency>

        <!-- Spring Data JPA with Hibernate -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-data-jpa</artifactId>
        </dependency>

        <!-- Bean Validation -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-validation</artifactId>
        </dependency>

        <!-- PostgreSQL Production Driver -->
        <dependency>
            <groupId>org.postgresql</groupId>
            <artifactId>postgresql</artifactId>
            <scope>runtime</scope>
        </dependency>

        <!-- H2 In-Memory Database for rapid testing -->
        <dependency>
            <groupId>com.h2database</groupId>
            <artifactId>h2</artifactId>
            <scope>runtime</scope>
        </dependency>

        <!-- Project Lombok -->
        <dependency>
            <groupId>org.projectlombok</groupId>
            <artifactId>lombok</artifactId>
            <optional>true</optional>
        </dependency>

        <!-- Spring Boot Test -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-test</artifactId>
            <scope>test</scope>
        </dependency>
    </dependencies>

    <build>
        <plugins>
            <plugin>
                <groupId>org.springframework.boot</groupId>
                <artifactId>spring-boot-maven-plugin</artifactId>
                <configuration>
                    <excludes>
                        <exclude>
                            <groupId>org.projectlombok</groupId>
                            <artifactId>lombok</artifactId>
                        </exclude>
                    </excludes>
                </configuration>
            </plugin>
        </plugins>
    </build>
</project>`,
  },
  {
    path: 'src/main/resources/application.yml',
    name: 'application.yml',
    category: 'Configuration',
    language: 'yaml',
    description: 'Spring Boot DataSource, Hibernate SQL logging, and server port configuration',
    content: `server:
  port: 8080

spring:
  application:
    name: mediqueue-backend

  datasource:
    url: jdbc:postgresql://localhost:5432/mediqueue_db
    username: postgres
    password: \${DB_PASSWORD:postgres}
    driver-class-name: org.postgresql.Driver
    hikari:
      maximum-pool-size: 10
      minimum-idle: 5
      idle-timeout: 30000

  jpa:
    database-platform: org.hibernate.dialect.PostgreSQLDialect
    hibernate:
      ddl-auto: update
    show-sql: true
    properties:
      hibernate:
        format_sql: true
        use_sql_comments: true
        jdbc:
          batch_size: 25

logging:
  level:
    org.mediqueue: DEBUG
    org.hibernate.SQL: DEBUG
    org.hibernate.type.descriptor.sql.BasicBinder: TRACE
`,
  },
  {
    path: 'src/main/java/org/mediqueue/entity/Appointment.java',
    name: 'Appointment.java',
    category: 'Entity',
    language: 'java',
    description: 'JPA Entity enforcing unique doctor slot constraint preventing double-booking',
    content: `package org.mediqueue.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "appointments",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uq_doctor_appointment_slot",
            columnNames = {"doctor_id", "appointment_date", "time_slot"}
        )
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Appointment {

    @Id
    @Column(length = 32)
    private String id; // e.g. APT-2026-001

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "patient_id", nullable = false)
    private Patient patient;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "doctor_id", nullable = false)
    private Doctor doctor;

    @Column(name = "appointment_date", nullable = false)
    private LocalDate appointmentDate;

    @Column(name = "time_slot", length = 10, nullable = false)
    private String timeSlot; // e.g. "09:30"

    @Enumerated(EnumType.STRING)
    @Column(name = "appointment_type", length = 50, nullable = false)
    private AppointmentType appointmentType;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", length = 20, nullable = false)
    private AppointmentStatus status; // CONFIRMED, WAITING, IN_CONSULTATION, COMPLETED, CANCELLED

    @Column(name = "token_number", nullable = false)
    private Integer tokenNumber;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        if (this.status == null) {
            this.status = AppointmentStatus.CONFIRMED;
        }
    }

    public enum AppointmentStatus {
        CONFIRMED, WAITING, IN_CONSULTATION, COMPLETED, CANCELLED, NO_SHOW
    }

    public enum AppointmentType {
        NEW_CONSULTATION, FOLLOW_UP, EMERGENCY, ROUTINE_CHECKUP
    }
}`,
  },
  {
    path: 'src/main/java/org/mediqueue/entity/Admission.java',
    name: 'Admission.java',
    category: 'Entity',
    language: 'java',
    description: 'JPA Entity for patient in-ward admission with bed allocation and date ranges',
    content: `package org.mediqueue.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "admissions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Admission {

    @Id
    @Column(length = 32)
    private String id; // e.g. ADM-2026-001

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "patient_id", nullable = false)
    private Patient patient;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "room_id", nullable = false)
    private Room room;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "bed_id", nullable = false)
    private Bed bed;

    @Column(name = "ward_type", length = 30, nullable = false)
    private String wardType;

    @Column(name = "admission_date", nullable = false)
    private LocalDate admissionDate;

    @Column(name = "expected_discharge_date", nullable = false)
    private LocalDate expectedDischargeDate;

    @Column(name = "actual_discharge_date")
    private LocalDate actualDischargeDate;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "attending_doctor_id", nullable = false)
    private Doctor attendingDoctor;

    @Column(name = "reason_for_admission", columnDefinition = "TEXT")
    private String reasonForAdmission;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", length = 30, nullable = false)
    private AdmissionStatus status; // ADMITTED, DISCHARGE_REQUESTED, DISCHARGED

    @Column(name = "daily_rate", precision = 10, scale = 2, nullable = false)
    private BigDecimal dailyRate;

    public enum AdmissionStatus {
        ADMITTED, DISCHARGE_REQUESTED, DISCHARGED
    }
}`,
  },
  {
    path: 'src/main/java/org/mediqueue/entity/Medicine.java',
    name: 'Medicine.java',
    category: 'Entity',
    language: 'java',
    description: 'JPA Entity for pharmacy inventory with stock thresholds and pricing',
    content: `package org.mediqueue.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "pharmacy_inventory")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Medicine {

    @Id
    @Column(length = 32)
    private String id; // MED-001

    @Column(nullable = false, length = 100)
    private String name;

    @Column(name = "generic_name", length = 100)
    private String genericName;

    @Column(length = 50)
    private String category;

    @Column(nullable = false)
    private Integer stock;

    @Column(name = "reorder_level", nullable = false)
    private Integer reorderLevel;

    @Column(name = "unit_price", precision = 10, scale = 2, nullable = false)
    private BigDecimal unitPrice;

    @Column(length = 20, nullable = false)
    private String unit; // "Tablets", "Vials"

    @Column(length = 100)
    private String manufacturer;

    @Column(name = "expiry_date")
    private LocalDate expiryDate;

    @Column(name = "location_rack", length = 50)
    private String locationRack;

    public boolean isLowStock() {
        return this.stock <= this.reorderLevel;
    }
}`,
  },
  {
    path: 'src/main/java/org/mediqueue/entity/Bill.java',
    name: 'Bill.java',
    category: 'Entity',
    language: 'java',
    description: 'JPA Aggregate Root for patient billing pulling consultation, room & medicine charges',
    content: `package org.mediqueue.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "bills")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Bill {

    @Id
    @Column(length = 32)
    private String id; // B-10452

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "patient_id", nullable = false)
    private Patient patient;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "admission_id")
    private Admission admission;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "appointment_id")
    private Appointment appointment;

    @Column(name = "bill_date", nullable = false)
    private LocalDate billDate;

    @OneToMany(mappedBy = "bill", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<BillItem> items = new ArrayList<>();

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal subtotal;

    @Column(name = "tax_rate", precision = 4, scale = 2)
    private BigDecimal taxRate; // 0.05

    @Column(name = "tax_amount", precision = 10, scale = 2)
    private BigDecimal taxAmount;

    @Column(precision = 10, scale = 2)
    private BigDecimal discount;

    @Column(name = "total_amount", nullable = false, precision = 10, scale = 2)
    private BigDecimal totalAmount;

    @Column(name = "paid_amount", precision = 10, scale = 2)
    private BigDecimal paidAmount;

    @Enumerated(EnumType.STRING)
    @Column(length = 20, nullable = false)
    private BillStatus status; // PENDING, PAID, CANCELLED

    @Column(name = "payment_method", length = 30)
    private String paymentMethod; // UPI, Card, Net Banking

    @Column(name = "transaction_id", length = 50)
    private String transactionId;

    @Column(name = "paid_at")
    private LocalDateTime paidAt;

    public enum BillStatus {
        PENDING, PARTIALLY_PAID, PAID, CANCELLED
    }
}`,
  },
  {
    path: 'src/main/java/org/mediqueue/repository/AppointmentRepository.java',
    name: 'AppointmentRepository.java',
    category: 'Repository',
    language: 'java',
    description: 'Spring Data JPA Repository with atomic slot conflict detection query',
    content: `package org.mediqueue.repository;

import org.mediqueue.entity.Appointment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, String> {

    @Query("""
        SELECT COUNT(a) > 0 FROM Appointment a
        WHERE a.doctor.id = :doctorId
          AND a.appointmentDate = :date
          AND a.timeSlot = :slot
          AND a.status != org.mediqueue.entity.Appointment.AppointmentStatus.CANCELLED
    """)
    boolean existsActiveSlot(
        @Param("doctorId") String doctorId,
        @Param("date") LocalDate date,
        @Param("slot") String slot
    );

    List<Appointment> findByDoctorIdAndAppointmentDateOrderByTimeSlotAsc(String doctorId, LocalDate appointmentDate);

    List<Appointment> findByPatientIdOrderByAppointmentDateDesc(String patientId);
}`,
  },
  {
    path: 'src/main/java/org/mediqueue/repository/AdmissionRepository.java',
    name: 'AdmissionRepository.java',
    category: 'Repository',
    language: 'java',
    description: 'Spring Data JPA Repository with multi-day room/bed date overlap query',
    content: `package org.mediqueue.repository;

import org.mediqueue.entity.Admission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface AdmissionRepository extends JpaRepository<Admission, String> {

    /**
     * Finds conflicting admissions for the same bed where dates overlap.
     * Condition: startA <= endB AND endA >= startB
     */
    @Query("""
        SELECT a FROM Admission a
        WHERE a.bed.id = :bedId
          AND a.status != org.mediqueue.entity.Admission.AdmissionStatus.DISCHARGED
          AND NOT (a.expectedDischargeDate < :startDate OR a.admissionDate > :endDate)
    """)
    List<Admission> findConflictingAdmissions(
        @Param("bedId") String bedId,
        @Param("startDate") LocalDate startDate,
        @Param("endDate") LocalDate endDate
    );

    List<Admission> findByStatus(Admission.AdmissionStatus status);
}`,
  },
  {
    path: 'src/main/java/org/mediqueue/service/AppointmentService.java',
    name: 'AppointmentService.java',
    category: 'Service',
    language: 'java',
    description: 'Transactional Spring Service with strict concurrency lock preventing double booking',
    content: `package org.mediqueue.service;

import lombok.RequiredArgsConstructor;
import org.mediqueue.dto.BookAppointmentRequest;
import org.mediqueue.entity.Appointment;
import org.mediqueue.entity.Doctor;
import org.mediqueue.entity.Patient;
import org.mediqueue.exception.SlotAlreadyBookedException;
import org.mediqueue.repository.AppointmentRepository;
import org.mediqueue.repository.DoctorRepository;
import org.mediqueue.repository.PatientRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;

    /**
     * Concurrency-safe appointment booking.
     * Uses SERIALIZABLE isolation and pre-check to guarantee zero double bookings.
     */
    @Transactional(isolation = Isolation.SERIALIZABLE)
    public Appointment bookAppointment(BookAppointmentRequest req) {
        // 1. Concurrency Check
        boolean slotTaken = appointmentRepository.existsActiveSlot(
            req.getDoctorId(),
            req.getAppointmentDate(),
            req.getTimeSlot()
        );

        if (slotTaken) {
            throw new SlotAlreadyBookedException(
                String.format("Slot %s on %s is already booked for Dr. %s",
                    req.getTimeSlot(), req.getAppointmentDate(), req.getDoctorId())
            );
        }

        Patient patient = patientRepository.findById(req.getPatientId())
            .orElseThrow(() -> new IllegalArgumentException("Patient not found"));

        Doctor doctor = doctorRepository.findById(req.getDoctorId())
            .orElseThrow(() -> new IllegalArgumentException("Doctor not found"));

        int tokenCount = appointmentRepository
            .findByDoctorIdAndAppointmentDateOrderByTimeSlotAsc(doctor.getId(), req.getAppointmentDate())
            .size();

        Appointment apt = Appointment.builder()
            .id("APT-2026-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase())
            .patient(patient)
            .doctor(doctor)
            .appointmentDate(req.getAppointmentDate())
            .timeSlot(req.getTimeSlot())
            .appointmentType(req.getAppointmentType())
            .status(Appointment.AppointmentStatus.CONFIRMED)
            .tokenNumber(tokenCount + 1)
            .notes(req.getNotes())
            .build();

        return appointmentRepository.save(apt);
    }
}`,
  },
  {
    path: 'src/main/java/org/mediqueue/service/PharmacyService.java',
    name: 'PharmacyService.java',
    category: 'Service',
    language: 'java',
    description: 'Transactional Spring Service for dispensing medication, deducting stock, and appending to bill',
    content: `package org.mediqueue.service;

import lombok.RequiredArgsConstructor;
import org.mediqueue.entity.*;
import org.mediqueue.exception.InsufficientStockException;
import org.mediqueue.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class PharmacyService {

    private final MedicineRepository medicineRepository;
    private final StockTransactionRepository stockTransactionRepository;
    private final PrescriptionRepository prescriptionRepository;
    private final BillingService billingService;

    /**
     * Dispenses a prescribed medicine item:
     * 1. Checks inventory level
     * 2. Atomically decrements stock
     * 3. Creates StockTransaction audit log
     * 4. Updates prescription state to DISPENSED
     * 5. Appends charge to patient's active bill
     */
    @Transactional
    public void dispenseMedication(String prescriptionId, String pharmacistName) {
        Prescription rx = prescriptionRepository.findById(prescriptionId)
            .orElseThrow(() -> new IllegalArgumentException("Prescription not found"));

        if (Boolean.TRUE.equals(rx.getDispensed())) {
            throw new IllegalStateException("Prescription item is already dispensed.");
        }

        Medicine med = rx.getMedicine();
        if (med.getStock() < rx.getQuantity()) {
            throw new InsufficientStockException(
                String.format("Insufficient stock for %s. Available: %d, Required: %d",
                    med.getName(), med.getStock(), rx.getQuantity())
            );
        }

        // Deduct inventory
        med.setStock(med.getStock() - rx.getQuantity());
        medicineRepository.save(med);

        // Mark dispensed
        rx.setDispensed(true);
        rx.setDispensedAt(LocalDateTime.now());
        prescriptionRepository.save(rx);

        // Audit Trail
        StockTransaction tx = StockTransaction.builder()
            .medicine(med)
            .transactionType(StockTransaction.Type.DISPENSED)
            .quantity(rx.getQuantity())
            .balanceAfter(med.getStock())
            .referencePatient(rx.getPatient())
            .performedBy(pharmacistName)
            .notes("Dispensed against prescription #" + rx.getId())
            .build();
        stockTransactionRepository.save(tx);

        // Append to Patient Bill
        billingService.appendMedicineCharge(rx.getPatient().getId(), rx);
    }
}`,
  },
  {
    path: 'src/main/java/org/mediqueue/controller/AppointmentController.java',
    name: 'AppointmentController.java',
    category: 'Controller',
    language: 'java',
    description: 'REST Controller exposing endpoints for booking, reschedule, and slot inquiry',
    content: `package org.mediqueue.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.mediqueue.dto.BookAppointmentRequest;
import org.mediqueue.entity.Appointment;
import org.mediqueue.service.AppointmentService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/appointments")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AppointmentController {

    private final AppointmentService appointmentService;

    @PostMapping("/book")
    public ResponseEntity<Appointment> bookAppointment(@Valid @RequestBody BookAppointmentRequest request) {
        Appointment saved = appointmentService.bookAppointment(request);
        return new ResponseEntity<>(saved, HttpStatus.CREATED);
    }

    @GetMapping("/doctor/{doctorId}")
    public ResponseEntity<List<Appointment>> getDoctorSchedule(
            @PathVariable String doctorId,
            @RequestParam LocalDate date) {
        List<Appointment> schedule = appointmentService.getDoctorSchedule(doctorId, date);
        return ResponseEntity.ok(schedule);
    }

    @PutMapping("/{id}/reschedule")
    public ResponseEntity<Appointment> reschedule(
            @PathVariable String id,
            @RequestParam LocalDate newDate,
            @RequestParam String newSlot) {
        Appointment updated = appointmentService.reschedule(id, newDate, newSlot);
        return ResponseEntity.ok(updated);
    }
}`,
  },
  {
    path: 'src/main/java/org/mediqueue/seeder/MediQueueDatabaseSeeder.java',
    name: 'MediQueueDatabaseSeeder.java',
    category: 'Service',
    language: 'java',
    description: 'Automated 100+ connected patient generator & JDBC batch seeder with transaction rollback',
    content: generateJavaJdbcSeederCode(),
  },
  {
    path: 'src/main/resources/schema_mysql.sql',
    name: 'schema_mysql.sql',
    category: 'SQL',
    language: 'sql',
    description: 'Production MySQL relational table schema with foreign keys, constraints, and indexes',
    content: generateMysqlSchemaSql(),
  },
];
