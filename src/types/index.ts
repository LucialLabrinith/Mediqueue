export type UserRole =
  | 'patient'
  | 'doctor'
  | 'receptionist'
  | 'nurse'
  | 'pharmacist'
  | 'billing'
  | 'admin'
  | 'emergency';

export type PortalType = 'hospital' | 'patient';

export interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  email: string;
  phone: string;
  avatar?: string;
  doctorProfileId?: string;
  patientProfileId?: string;
}

export interface Patient {
  id: string; // PT-2026-00452
  name: string;
  dob: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  phone: string;
  email: string;
  address: string;
  emergencyContact: string;
  emergencyPhone: string;
  bloodGroup: 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';
  allergies: string[];
  existingConditions: string[];
  medicalHistory: string;
  insuranceProvider: string;
  insurancePolicyNumber: string;
  registrationDate: string;
  familyAccountId?: string;
  relationToPrimary?: string; // e.g. 'Self' | 'Spouse' | 'Child' | 'Parent' | 'Other'
}

export interface Doctor {
  id: string; // DOC-101
  name: string;
  department: string;
  specialization: string;
  qualification: string;
  consultationFee: number;
  availableDays: string[]; // e.g. ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
  shiftStart: string; // "09:00"
  shiftEnd: string; // "17:00"
  slotDurationMinutes: number; // 15
  roomClinic: string; // "Room 204, OPD Block B"
  roomNumber?: string;
  availableTimings?: string;
  status: 'Active' | 'On Leave';
  avatar?: string;
}

export type AppointmentStatus =
  | 'CONFIRMED'
  | 'WAITING'
  | 'IN_CONSULTATION'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'NO_SHOW';

export interface Appointment {
  id: string; // APT-2026-001
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  department: string;
  appointmentDate: string; // "2026-09-22"
  timeSlot: string; // "09:30"
  appointmentType: 'New Consultation' | 'Follow-up' | 'Emergency' | 'Routine Checkup';
  status: AppointmentStatus;
  tokenNumber: number;
  notes?: string;
  symptomNotes?: string;
  consultationId?: string;
  createdAt: string;
}

export interface Consultation {
  id: string; // CON-2026-001
  appointmentId: string;
  patientId: string;
  doctorId: string;
  doctorName: string;
  date: string;
  symptoms: string;
  diagnosis: string;
  clinicalNotes: string;
  prescriptions: PrescribedMedicine[];
  followUpDate?: string;
  vitals?: {
    bp?: string;
    pulse?: number;
    temp?: string;
    weight?: string;
  };
}

export interface PrescribedMedicine {
  id: string;
  medicineId: string;
  medicineName: string;
  dosage: string; // e.g., "1 tab, 2x daily after food"
  duration: string; // e.g., "5 days"
  quantity: number;
  instructions: string;
  dispensed: boolean;
  dispensedAt?: string;
  unitPrice: number;
  totalPrice: number;
}

export type WardType = 'General' | 'Semi-Private' | 'Private' | 'ICU';

export interface Room {
  id: string; // G-101, P-201
  roomNumber: string;
  wardType: WardType;
  floor: number;
  dailyRate: number;
  totalBeds: number;
  occupiedBeds: number;
  status: 'Available' | 'Fully Occupied' | 'Maintenance';
}

export interface Bed {
  id: string; // B-G101-1
  roomId: string;
  roomNumber: string;
  bedNumber: string; // "Bed 1"
  wardType: WardType;
  isOccupied: boolean;
  status?: 'Available' | 'Occupied' | 'Cleaning' | 'Reserved' | 'AVAILABLE' | 'OCCUPIED';
  currentAdmissionId?: string;
  currentPatientId?: string;
  currentPatientName?: string;
}

export type AdmissionStatus = 'ADMITTED' | 'DISCHARGE_REQUESTED' | 'DISCHARGED';

export interface Admission {
  id: string; // ADM-2026-001
  patientId: string;
  patientName: string;
  roomId: string;
  roomNumber: string;
  bedId: string;
  bedNumber: string;
  wardType: WardType;
  admissionDate: string; // "2026-09-22"
  expectedDischargeDate: string; // "2026-09-26"
  actualDischargeDate?: string;
  attendingDoctorId: string;
  attendingDoctorName: string;
  reasonForAdmission: string;
  status: AdmissionStatus;
  dailyRate: number;
  totalDays?: number;
}

export interface Medicine {
  id: string; // MED-001
  name: string;
  genericName: string;
  category: string;
  type?: 'Allopathic' | 'Supplement' | 'Emergency' | 'Antibiotic' | 'Analgesic' | string;
  stock: number;
  stockQuantity?: number;
  reorderLevel: number;
  reorderThreshold?: number;
  unitPrice: number;
  unit: string; // "Tablets", "Vials", "Syrup"
  manufacturer: string;
  expiryDate: string;
  locationRack: string;
}

export interface StockTransaction {
  id: string; // STX-2026-001
  medicineId: string;
  medicineName: string;
  type: 'STOCK_IN' | 'DISPENSED' | 'ADJUSTMENT' | 'RETURN' | 'IN' | 'OUT';
  quantity: number;
  balanceAfter: number;
  referencePatientId?: string;
  referencePrescriptionId?: string;
  referenceId?: string;
  performedBy: string;
  timestamp: string;
  date?: string;
  batchNumber?: string;
  notes?: string;
}

export type BillStatus = 'PENDING' | 'PARTIALLY_PAID' | 'PAID' | 'CANCELLED';

export interface BillItem {
  id: string;
  category: 'Room Charges' | 'Consultation' | 'Diagnostics' | 'Medicines' | 'Nursing & Care' | 'Other';
  description: string;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
  referenceId?: string;
}

export interface Bill {
  id: string; // B-10452
  patientId: string;
  patientName: string;
  admissionId?: string;
  appointmentId?: string;
  billDate: string;
  items: BillItem[];
  subtotal: number;
  taxRate: number; // 0.05 (5%)
  taxAmount: number;
  discount: number;
  totalAmount: number;
  paidAmount: number;
  status: BillStatus;
  paymentMethod?: 'UPI' | 'Card' | 'Net Banking' | 'Cash' | 'Insurance';
  transactionId?: string;
  paidAt?: string;
}

export interface PaymentRecord {
  id: string; // TXN-20260922-00452
  billId: string;
  patientId: string;
  patientName: string;
  amount: number;
  paymentMethod: 'UPI' | 'Card' | 'Net Banking' | 'Cash' | 'Insurance';
  referenceDetails: string;
  status: 'SUCCESS' | 'FAILED' | 'REFUNDED';
  timestamp: string;
}

export interface HospitalRate {
  id: string;
  category: 'Consultation' | 'Room' | 'Diagnostic' | 'Service';
  name: string;
  serviceName?: string;
  rate: number;
  unit: string;
  description: string;
  updatedAt: string;
}

export interface AppNotification {
  id: string;
  recipientRole?: UserRole | 'all';
  recipientPatientId?: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'alert';
  timestamp: string;
  read: boolean;
}

export interface SqlLogEntry {
  id: string;
  timestamp: string;
  query: string;
  sourceModule: string; // e.g. "AppointmentService", "PharmacyService"
  executionTimeMs: number;
  rowsAffected: number;
  transactionStatus: 'COMMITTED' | 'ROLLBACK';
  jpaEntity: string; // e.g. "@Entity Appointment"
}

export interface MedicalReport {
  id: string; // REP-2026-001
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  reportType: 'Discharge Summary' | 'Clinical Follow-up' | 'Lab Investigation' | 'Radiology / Imaging' | 'Physician Notes';
  title: string;
  summary: string;
  findings: string;
  recommendations: string;
  date: string;
  vitals?: {
    bp?: string;
    pulse?: number;
    spo2?: number;
    temperature?: string;
  };
}

export interface StretcherBay {
  id: string; // STR-01, BAY-02, FLR-01
  name: string; // "Stretcher #1 - Emergency Corridor"
  type: 'STRETCHER' | 'TRIAGE_BAY' | 'FLOOR_OVERFLOW';
  location: string; // "Emergency Hall Ground Floor"
  isOccupied: boolean;
  currentPatientId?: string;
  currentPatientName?: string;
  assignedNurse?: string;
  admittedAt?: string;
  reason?: string;
}

export interface NurseTask {
  id: string; // NTK-2026-001
  patientId: string;
  patientName: string;
  bedOrLocation: string; // e.g. "Bed 1 (ICU)" or "Stretcher #2 (Emergency)"
  bedLocation?: string;
  taskType: 'Vitals Monitoring' | 'IV Infusion & Medication' | 'Wound Dressing' | 'Nebulization & O2' | 'Nursing Assessment' | 'Catheter & Hygiene Care';
  instructions: string;
  description?: string;
  assignedNurse: string;
  status: 'PENDING' | 'COMPLETED';
  scheduledTime: string;
  completedAt?: string;
  completedBy?: string;
  notes?: string;
  chargeItemName?: string;
  chargeAmount?: number; // automatically added to bill when administered!
}

export interface InsuranceClaim {
  id: string; // CLM-2026-001
  patientId: string;
  patientName: string;
  billId: string;
  insuranceProvider: string;
  policyNumber: string;
  claimAmount: number;
  totalClaimAmount?: number;
  approvedAmount: number;
  preAuthApprovedAmount?: number;
  settledAmount?: number;
  settlementRef?: string;
  coPayAmount: number;
  patientPayable: number;
  status: 'SUBMITTED' | 'PRE_AUTH_APPROVED' | 'SETTLED' | 'REJECTED';
  submittedDate: string;
  settledDate?: string;
  tpaRefNumber: string;
  remarks?: string;
}

export interface PatientComplaint {
  id: string; // CMP-2026-001
  patientId: string;
  patientName: string;
  raisedBy: string; // e.g. "Rahul Sharma (Patient)" or "Family Member"
  category: 'Billed Service / Item Not Received' | 'Medication Discrepancy' | 'Care Delay / Nurse Response' | 'Facilities & Bed Issue' | 'Billing Ledger Dispute' | 'Billing Dispute' | 'Nursing / Care Grievance' | 'General' | 'Other';
  subject: string;
  description: string;
  disputedItemDescription?: string;
  disputedAmount?: number;
  billId?: string;
  priority: 'NORMAL' | 'HIGH' | 'URGENT';
  status: 'OPEN' | 'INVESTIGATING' | 'RESOLVED' | 'REFUNDED_CREDITED';
  createdAt: string;
  resolvedAt?: string;
  resolutionNotes?: string;
  resolvedByStaff?: string;
  resolvedBy?: string;
  creditApplied?: number;
  refundAmount?: number;
}
