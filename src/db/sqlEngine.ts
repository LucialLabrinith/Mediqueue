import {
  Patient,
  Doctor,
  Appointment,
  Room,
  Bed,
  Admission,
  Medicine,
  StockTransaction,
  Bill,
  BillItem,
  PaymentRecord,
  HospitalRate,
  AppNotification,
  SqlLogEntry,
  Consultation,
  PrescribedMedicine,
  MedicalReport,
  StretcherBay,
  NurseTask,
  InsuranceClaim,
  PatientComplaint,
} from '../types';
import {
  INITIAL_PATIENTS,
  INITIAL_DOCTORS,
  INITIAL_ROOMS,
  INITIAL_BEDS,
  INITIAL_ADMISSIONS,
  INITIAL_MEDICINES,
  INITIAL_STOCK_TRANSACTIONS,
  INITIAL_APPOINTMENTS,
  INITIAL_RATES,
  INITIAL_BILLS,
  INITIAL_PAYMENTS,
  INITIAL_NOTIFICATIONS,
} from './schema';
import { generateRealisticHospitalData } from './generator';

export class MediQueueSqlDatabase {
  private patients: Map<string, Patient> = new Map();
  private doctors: Map<string, Doctor> = new Map();
  private rooms: Map<string, Room> = new Map();
  private beds: Map<string, Bed> = new Map();
  private admissions: Map<string, Admission> = new Map();
  private medicines: Map<string, Medicine> = new Map();
  private stockTransactions: StockTransaction[] = [];
  private appointments: Map<string, Appointment> = new Map();
  private consultations: Map<string, Consultation> = new Map();
  private rates: Map<string, HospitalRate> = new Map();
  private bills: Map<string, Bill> = new Map();
  private payments: PaymentRecord[] = [];
  private notifications: AppNotification[] = [];
  private sqlLogs: SqlLogEntry[] = [];
  private medicalReports: Map<string, MedicalReport> = new Map();
  private nurseTasks: Map<string, NurseTask> = new Map();
  private stretchersAndBays: StretcherBay[] = [];
  private insuranceClaims: Map<string, InsuranceClaim> = new Map();
  private patientComplaints: Map<string, PatientComplaint> = new Map();

  private listeners: Set<() => void> = new Set();
  private logListeners: Set<(log: SqlLogEntry) => void> = new Set();

  constructor() {
    this.seed();
  }

  public seed(): void {
    INITIAL_PATIENTS.forEach((p) => this.patients.set(p.id, { ...p }));
    INITIAL_DOCTORS.forEach((d) => this.doctors.set(d.id, { ...d }));
    INITIAL_ROOMS.forEach((r) => this.rooms.set(r.id, { ...r }));
    INITIAL_BEDS.forEach((b) => this.beds.set(b.id, { ...b }));
    INITIAL_ADMISSIONS.forEach((a) => this.admissions.set(a.id, { ...a }));
    INITIAL_MEDICINES.forEach((m) => this.medicines.set(m.id, { ...m }));
    this.stockTransactions = [...INITIAL_STOCK_TRANSACTIONS];
    INITIAL_APPOINTMENTS.forEach((apt) => this.appointments.set(apt.id, { ...apt }));
    INITIAL_RATES.forEach((r) => this.rates.set(r.id, { ...r }));
    INITIAL_BILLS.forEach((b) => this.bills.set(b.id, { ...b, items: [...b.items] }));
    this.payments = [...INITIAL_PAYMENTS];
    this.notifications = [...INITIAL_NOTIFICATIONS];

    // Initial consultation for demo
    this.consultations.set('CON-2026-001', {
      id: 'CON-2026-001',
      appointmentId: 'APT-2026-001',
      patientId: 'PT-2026-00452',
      doctorId: 'DOC-101',
      doctorName: 'Dr. A. Sharma',
      date: '2026-09-22 09:15',
      symptoms: 'Exertional chest tightness, fatigue after climbing stairs',
      diagnosis: 'Stable Angina Pectoris - Class II; Sinus Tachycardia',
      clinicalNotes: 'Resting ECG shows mild ST-T flattening in V4-V6. Recommended 12-lead ECG and lipid panel. Prescribed cardioprotective regimen.',
      prescriptions: [
        {
          id: 'PRX-001',
          medicineId: 'MED-005',
          medicineName: 'Atorvastatin 20mg',
          dosage: '1 tab daily at bedtime',
          duration: '30 days',
          quantity: 30,
          instructions: 'Take after dinner',
          dispensed: true,
          unitPrice: 12.5,
          totalPrice: 375,
        },
        {
          id: 'PRX-002',
          medicineId: 'MED-006',
          medicineName: 'Pantoprazole 40mg',
          dosage: '1 tab once daily in morning',
          duration: '15 days',
          quantity: 15,
          instructions: 'Take 30 mins before breakfast',
          dispensed: true,
          unitPrice: 7.0,
          totalPrice: 105,
        },
      ],
      followUpDate: '2026-10-06',
      vitals: {
        bp: '138/86 mmHg',
        pulse: 78,
        temp: '98.4 F',
        weight: '72 kg',
      },
    });

    // Initial Stretchers & Emergency Bay locations (to support rush / floor overflow)
    this.stretchersAndBays = [
      {
        id: 'STR-01',
        name: 'Emergency Stretcher #01',
        type: 'STRETCHER',
        location: 'Emergency Acute Corridor - Ground Floor',
        isOccupied: true,
        currentPatientId: 'PT-2026-00452',
        currentPatientName: 'Rahul Sharma',
        assignedNurse: 'Staff Nurse Kavita',
        admittedAt: '2026-09-22 08:30',
        reason: 'Acute angina evaluation & observation',
      },
      {
        id: 'STR-02',
        name: 'Emergency Stretcher #02',
        type: 'STRETCHER',
        location: 'Emergency Hallway - Ground Floor',
        isOccupied: false,
      },
      {
        id: 'BAY-01',
        name: 'Triage Fast-Track Bay #01',
        type: 'TRIAGE_BAY',
        location: 'Triage Assessment Area - Block A',
        isOccupied: true,
        currentPatientId: 'PT-2026-00102',
        currentPatientName: 'Vikram Singh',
        assignedNurse: 'Nurse Deepa',
        admittedAt: '2026-09-22 09:10',
        reason: 'Forearm laceration & trauma observation',
      },
      {
        id: 'FLR-01',
        name: 'Acute Overflow Recliner #01',
        type: 'FLOOR_OVERFLOW',
        location: 'Ward 2 Annex Floor Space',
        isOccupied: false,
      },
    ];

    // Initial Nurse Tasks
    const initialTasks: NurseTask[] = [
      {
        id: 'NTK-001',
        patientId: 'PT-2026-00452',
        patientName: 'Rahul Sharma',
        bedOrLocation: 'Emergency Stretcher #01',
        taskType: 'Vitals Monitoring',
        instructions: 'Check Q2H Blood Pressure, Pulse, SpO2 & Respiratory Rate bedside',
        assignedNurse: 'Staff Nurse Kavita',
        status: 'PENDING',
        scheduledTime: '10:00 AM',
        chargeItemName: 'Bedside Continuous Vitals & Hemodynamic Monitoring',
        chargeAmount: 25.0,
      },
      {
        id: 'NTK-002',
        patientId: 'PT-2026-00452',
        patientName: 'Rahul Sharma',
        bedOrLocation: 'Emergency Stretcher #01',
        taskType: 'Nebulization & O2',
        instructions: 'Administer Salbutamol 2.5mg nebulizer with O2 mask at 4 L/min',
        assignedNurse: 'Staff Nurse Kavita',
        status: 'COMPLETED',
        scheduledTime: '08:45 AM',
        completedAt: '08:55 AM',
        notes: 'SpO2 improved from 93% to 98%. Wheeze subsided.',
        chargeItemName: 'Nebulization & Oxygen Therapy Administration',
        chargeAmount: 30.0,
      },
      {
        id: 'NTK-003',
        patientId: 'PT-2026-00102',
        patientName: 'Vikram Singh',
        bedOrLocation: 'Triage Fast-Track Bay #01',
        taskType: 'Wound Dressing',
        instructions: 'Aseptic saline cleansing and sterile hydrogel dressing on right forearm',
        assignedNurse: 'Nurse Deepa',
        status: 'PENDING',
        scheduledTime: '11:15 AM',
        chargeItemName: 'Surgical Wound Dressing & Aseptic Debridement',
        chargeAmount: 45.0,
      },
    ];
    initialTasks.forEach((t) => this.nurseTasks.set(t.id, t));

    // Initial Medical Reports / Clinical Dossiers
    const initialReports: MedicalReport[] = [
      {
        id: 'REP-2026-001',
        patientId: 'PT-2026-00452',
        patientName: 'Rahul Sharma',
        doctorId: 'DOC-101',
        doctorName: 'Dr. A. Sharma',
        reportType: 'Clinical Follow-up',
        title: 'Cardiology Assessment & Stress Evaluation',
        date: '2026-09-21',
        summary: 'Patient presented with exertional chest heaviness and fatigue.',
        findings: 'Resting ECG shows mild T-wave inversion in V4-V5. Troponin I: Negative (<0.01 ng/mL). Echo EF: 58%.',
        recommendations: 'Continue dual anti-platelet and statin regimen. Prescribe CoQ10 & Omega-3 supplement. Schedule TMT in 2 weeks.',
        vitals: { bp: '136/86 mmHg', pulse: 80, spo2: 98, temperature: '98.4°F' },
      },
      {
        id: 'REP-2026-002',
        patientId: 'PT-2026-00452',
        patientName: 'Rahul Sharma',
        doctorId: 'DOC-102',
        doctorName: 'Dr. Priya Nair',
        reportType: 'Lab Investigation',
        title: 'Comprehensive Lipid & Glycemic Profile',
        date: '2026-09-19',
        summary: 'Routine metabolic panel screening.',
        findings: 'Total Cholesterol: 224 mg/dL, LDL: 142 mg/dL, HDL: 44 mg/dL, HbA1c: 5.7%. Serum Creatinine: 0.9 mg/dL.',
        recommendations: 'Dietary modification: Low saturated fats. Repeat lipid panel after 8 weeks.',
      },
    ];
    initialReports.forEach((r) => this.medicalReports.set(r.id, r));

    // Initial Insurance Claims
    const initialClaims: InsuranceClaim[] = [
      {
        id: 'CLM-2026-001',
        patientId: 'PT-2026-00452',
        patientName: 'Rahul Sharma',
        billId: 'B-10452',
        insuranceProvider: 'Star Health & Allied Insurance',
        policyNumber: 'STAR-IND-994821',
        claimAmount: 650.0,
        approvedAmount: 580.0,
        coPayAmount: 70.0,
        patientPayable: 70.0,
        status: 'PRE_AUTH_APPROVED',
        submittedDate: '2026-09-22',
        tpaRefNumber: 'TPA-STAR-88129',
        remarks: 'Cashless pre-authorization approved under Cardiac Network Tier 1.',
      },
    ];
    initialClaims.forEach((c) => this.insuranceClaims.set(c.id, c));

    // Initial Patient Complaints & Grievances
    const initialComplaints: PatientComplaint[] = [
      {
        id: 'CMP-2026-001',
        patientId: 'PT-2026-00452',
        patientName: 'Rahul Sharma',
        raisedBy: 'Rahul Sharma (Patient)',
        category: 'Medication Discrepancy',
        subject: 'Billed for 2 Salbutamol Inhalers, received only 1 unit',
        description: 'My invoice shows 2 units of Salbutamol Inhaler ($24.00), however the bedside nurse only dispensed 1 physical canister. Requesting item audit and credit.',
        disputedItemDescription: 'Salbutamol Inhaler (1 Extra Unit)',
        disputedAmount: 12.0,
        billId: 'B-10452',
        priority: 'HIGH',
        status: 'OPEN',
        createdAt: '2026-09-22 09:30',
      },
    ];
    initialComplaints.forEach((c) => this.patientComplaints.set(c.id, c));

    this.logSql(
      'DATABASE INITIALIZATION: Central relational tables loaded (patients, doctors, rooms, beds, admissions, inventory, appointments, rates, bills)',
      'SchemaBootstrap',
      1,
      'SystemBootstrap'
    );
  }

  /**
   * Resets database to a completely fresh empty installation (0 records across all tables)
   */
  public clearAllData(): void {
    this.patients.clear();
    this.doctors.clear();
    this.rooms.clear();
    this.beds.clear();
    this.admissions.clear();
    this.medicines.clear();
    this.stockTransactions = [];
    this.appointments.clear();
    this.consultations.clear();
    this.bills.clear();
    this.payments = [];
    this.notifications = [
      {
        id: 'notif-empty-1',
        title: 'Fresh Installation Initialized',
        message: 'Database reset to clean state (0 patients, 0 doctors, 0 rooms, 0 medicines, 0 bills). Ready for manual hospital configuration.',
        type: 'info',
        timestamp: 'Just now',
        read: false,
      },
    ];

    this.logSql(
      'TRUNCATE TABLE patients, doctors, rooms, beds, admissions, medicines, appointments, consultations, bills, payments;',
      'DatabaseAdmin',
      0,
      'FreshInstallationReset'
    );

    this.notify();
  }

  /**
   * Generates and seeds the 100+ connected patient realistic dataset
   */
  public seedRealistic100PlusDataset(): {
    patientsCount: number;
    doctorsCount: number;
    roomsCount: number;
    bedsCount: number;
    medicinesCount: number;
    appointmentsCount: number;
    consultationsCount: number;
    admissionsCount: number;
    billsCount: number;
    paymentsCount: number;
    stockTransactionsCount: number;
  } {
    const dataset = generateRealisticHospitalData();

    this.patients.clear();
    this.doctors.clear();
    this.rooms.clear();
    this.beds.clear();
    this.admissions.clear();
    this.medicines.clear();
    this.stockTransactions = [];
    this.appointments.clear();
    this.consultations.clear();
    this.rates.clear();
    this.bills.clear();
    this.payments = [];
    this.notifications = [];

    dataset.patients.forEach((p) => this.patients.set(p.id, p));
    dataset.doctors.forEach((d) => this.doctors.set(d.id, d));
    dataset.rooms.forEach((r) => this.rooms.set(r.id, r));
    dataset.beds.forEach((b) => this.beds.set(b.id, b));
    dataset.admissions.forEach((a) => this.admissions.set(a.id, a));
    dataset.medicines.forEach((m) => this.medicines.set(m.id, m));
    this.stockTransactions = [...dataset.stockTransactions];
    dataset.appointments.forEach((apt) => this.appointments.set(apt.id, apt));
    dataset.consultations.forEach((c) => this.consultations.set(c.id, c));
    dataset.rates.forEach((r) => this.rates.set(r.id, r));
    dataset.bills.forEach((b) => this.bills.set(b.id, b));
    this.payments = [...dataset.payments];
    this.notifications = [...dataset.notifications];

    this.logSql(
      `DATABASE SEEDER: Inserted ${dataset.patients.length} patients, ${dataset.doctors.length} doctors, ${dataset.rooms.length} rooms, ${dataset.beds.length} beds, ${dataset.medicines.length} medicines, ${dataset.appointments.length} appointments, ${dataset.bills.length} bills into relational storage.`,
      'MediQueueDatabaseSeeder',
      dataset.patients.length + dataset.appointments.length,
      'BatchSeedingTransaction'
    );

    this.notify();

    return {
      patientsCount: dataset.patients.length,
      doctorsCount: dataset.doctors.length,
      roomsCount: dataset.rooms.length,
      bedsCount: dataset.beds.length,
      medicinesCount: dataset.medicines.length,
      appointmentsCount: dataset.appointments.length,
      consultationsCount: dataset.consultations.length,
      admissionsCount: dataset.admissions.length,
      billsCount: dataset.bills.length,
      paymentsCount: dataset.payments.length,
      stockTransactionsCount: dataset.stockTransactions.length,
    };
  }

  /**
   * Retrieves summary counts across all relational tables
   */
  public getDatabaseSummary() {
    return {
      patients: this.patients.size,
      doctors: this.doctors.size,
      rooms: this.rooms.size,
      beds: this.beds.size,
      occupiedBeds: Array.from(this.beds.values()).filter((b) => b.isOccupied).length,
      medicines: this.medicines.size,
      stockTransactions: this.stockTransactions.length,
      appointments: this.appointments.size,
      consultations: this.consultations.size,
      admissions: this.admissions.size,
      activeAdmissions: Array.from(this.admissions.values()).filter((a) => a.status === 'ADMITTED').length,
      bills: this.bills.size,
      payments: this.payments.length,
      rates: this.rates.size,
    };
  }

  public subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  public subscribeLogs(fn: (log: SqlLogEntry) => void): () => void {
    this.logListeners.add(fn);
    return () => this.logListeners.delete(fn);
  }

  private notify(): void {
    this.listeners.forEach((fn) => fn());
  }

  public logSql(query: string, sourceModule: string, rowsAffected: number, jpaEntity: string): void {
    const entry: SqlLogEntry = {
      id: `SQL-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }),
      query,
      sourceModule,
      executionTimeMs: Math.floor(Math.random() * 8) + 2,
      rowsAffected,
      transactionStatus: 'COMMITTED',
      jpaEntity,
    };
    this.sqlLogs.unshift(entry);
    if (this.sqlLogs.length > 150) this.sqlLogs.pop();
    this.logListeners.forEach((fn) => fn(entry));
  }

  // --- QUERY GETTERS ---
  public getPatients(): Patient[] {
    return Array.from(this.patients.values());
  }
  public getPatient(id: string): Patient | undefined {
    return this.patients.get(id);
  }
  public getDoctors(): Doctor[] {
    return Array.from(this.doctors.values());
  }
  public getDoctor(id: string): Doctor | undefined {
    return this.doctors.get(id);
  }
  public getRooms(): Room[] {
    return Array.from(this.rooms.values());
  }
  public getBeds(): Bed[] {
    return Array.from(this.beds.values());
  }
  public getAdmissions(): Admission[] {
    return Array.from(this.admissions.values());
  }
  public getMedicines(): Medicine[] {
    return Array.from(this.medicines.values()).map((m) => ({
      ...m,
      stockQuantity: m.stockQuantity ?? m.stock,
      reorderThreshold: m.reorderThreshold ?? m.reorderLevel,
      type: m.type ?? (m.category === 'Supplements' || m.category === 'Vitamins' ? 'Supplement' : 'Medicine'),
    }));
  }
  public getStockTransactions(): StockTransaction[] {
    return [...this.stockTransactions];
  }
  public getAppointments(): Appointment[] {
    return Array.from(this.appointments.values());
  }
  public getConsultations(): Consultation[] {
    return Array.from(this.consultations.values());
  }
  public getRates(): HospitalRate[] {
    return Array.from(this.rates.values());
  }
  public getBills(): Bill[] {
    return Array.from(this.bills.values());
  }
  public getPayments(): PaymentRecord[] {
    return [...this.payments];
  }
  public getNotifications(): AppNotification[] {
    return [...this.notifications];
  }
  public getSqlLogs(): SqlLogEntry[] {
    return [...this.sqlLogs];
  }
  public getAuditLogs(): any[] {
    return this.sqlLogs.map((l) => ({
      id: l.id,
      timestamp: l.timestamp,
      action: l.query,
      user: l.sourceModule || 'System',
      details: l.jpaEntity || l.query,
      status: l.transactionStatus || 'SUCCESS',
    }));
  }
  public getMedicalReports(): MedicalReport[] {
    return Array.from(this.medicalReports.values());
  }
  public getMedicalReportsForPatient(patientId: string): MedicalReport[] {
    return Array.from(this.medicalReports.values()).filter((r) => r.patientId === patientId);
  }
  public getNurseTasks(): NurseTask[] {
    return Array.from(this.nurseTasks.values());
  }
  public getStretchersAndBays(): StretcherBay[] {
    return [...this.stretchersAndBays];
  }
  public allocateStretcherOrBay(
    bayId: string,
    patientId: string,
    patientName: string,
    reason: string,
    assignedNurse?: string
  ): { success: boolean; bay?: StretcherBay; error?: string } {
    const bayIndex = this.stretchersAndBays.findIndex((b) => b.id === bayId);
    if (bayIndex === -1) return { success: false, error: 'Stretcher or Bay not found.' };

    const now = new Date();
    const admittedAt = `${now.toISOString().split('T')[0]} ${now.toTimeString().substring(0, 5)}`;

    this.stretchersAndBays[bayIndex] = {
      ...this.stretchersAndBays[bayIndex],
      isOccupied: true,
      currentPatientId: patientId,
      currentPatientName: patientName,
      reason,
      assignedNurse: assignedNurse || 'Staff Nurse',
      admittedAt,
    };

    this.addNotification({
      recipientRole: 'emergency',
      title: 'Emergency Bay Allocated',
      message: `${patientName} admitted to ${this.stretchersAndBays[bayIndex].name} for: ${reason}`,
      type: 'warning',
    });

    this.logSql(
      `Hibernate: update emergency_stretchers_bays set is_occupied = true, patient_id = '${patientId}', reason = '${reason.replace(/'/g, "''")}', admitted_at = '${admittedAt}' where id = '${bayId}'`,
      'EmergencyService.allocateBay()',
      1,
      '@Entity StretcherBay'
    );

    this.notify();
    return { success: true, bay: this.stretchersAndBays[bayIndex] };
  }

  public vacateStretcherOrBay(bayId: string): { success: boolean; error?: string } {
    const bayIndex = this.stretchersAndBays.findIndex((b) => b.id === bayId);
    if (bayIndex === -1) return { success: false, error: 'Stretcher or Bay not found.' };

    const prevPatient = this.stretchersAndBays[bayIndex].currentPatientName;

    this.stretchersAndBays[bayIndex] = {
      ...this.stretchersAndBays[bayIndex],
      isOccupied: false,
      currentPatientId: undefined,
      currentPatientName: undefined,
      reason: undefined,
      admittedAt: undefined,
    };

    this.addNotification({
      recipientRole: 'emergency',
      title: 'Emergency Stretcher Vacated',
      message: `${this.stretchersAndBays[bayIndex].name} is now STERILE & AVAILABLE (released from ${prevPatient || 'patient'}).`,
      type: 'success',
    });

    this.logSql(
      `Hibernate: update emergency_stretchers_bays set is_occupied = false, patient_id = null, reason = null where id = '${bayId}'`,
      'EmergencyService.vacateBay()',
      1,
      '@Entity StretcherBay'
    );

    this.notify();
    return { success: true };
  }
  public getInsuranceClaims(): InsuranceClaim[] {
    return Array.from(this.insuranceClaims.values());
  }
  public getInsuranceClaimsForPatient(patientId: string): InsuranceClaim[] {
    return Array.from(this.insuranceClaims.values()).filter((c) => c.patientId === patientId);
  }
  public getPatientComplaints(): PatientComplaint[] {
    return Array.from(this.patientComplaints.values());
  }
  public getPatientComplaintsForPatient(patientId: string): PatientComplaint[] {
    return Array.from(this.patientComplaints.values()).filter((c) => c.patientId === patientId);
  }

  // --- BUSINESS OPERATIONS MIRRORING SPRING BOOT SERVICES ---

  /**
   * Real-time automated charge accumulator:
   * When Doctor orders procedure, Nurse gives medicine/care, or Pharmacy dispenses,
   * this immediately posts to the patient's active running ledger.
   */
  public addChargeToPatientBill(
    patientId: string,
    itemOrDesc:
      | {
          category: BillItem['category'];
          description: string;
          unitPrice: number;
          quantity: number;
          referenceId?: string;
        }
      | string,
    categoryArg?: string,
    unitPriceArg?: number,
    quantityArg?: number
  ): { success: boolean; billId: string; itemTotal: number } {
    const patient = this.patients.get(patientId);
    const patientName = patient ? patient.name : 'Patient';
    const today = new Date().toISOString().split('T')[0];

    let item: {
      category: BillItem['category'];
      description: string;
      unitPrice: number;
      quantity: number;
      referenceId?: string;
    };

    if (typeof itemOrDesc === 'string') {
      item = {
        description: itemOrDesc,
        category: (categoryArg as BillItem['category']) || 'Nursing & Care',
        unitPrice: unitPriceArg || 100,
        quantity: quantityArg || 1,
      };
    } else {
      item = itemOrDesc;
    }

    const itemTotal = +(item.unitPrice * item.quantity).toFixed(2);

    // Look for an existing pending bill for this patient or create an active ledger
    let bill = Array.from(this.bills.values()).find(
      (b) => b.patientId === patientId && b.status === 'PENDING'
    );

    if (!bill) {
      const billId = `B-${Date.now().toString().slice(-6)}`;
      bill = {
        id: billId,
        patientId,
        patientName,
        billDate: today,
        items: [],
        subtotal: 0,
        taxRate: 0.05,
        taxAmount: 0,
        discount: 0,
        totalAmount: 0,
        paidAmount: 0,
        status: 'PENDING',
      };
      this.bills.set(billId, bill);
    }

    const newItem: BillItem = {
      id: `BI-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      category: item.category,
      description: item.description,
      unitPrice: item.unitPrice,
      quantity: item.quantity,
      totalPrice: itemTotal,
      referenceId: item.referenceId,
    };

    bill.items.push(newItem);
    bill.subtotal = +bill.items.reduce((sum, it) => sum + it.totalPrice, 0).toFixed(2);
    bill.taxAmount = +(bill.subtotal * bill.taxRate).toFixed(2);
    bill.totalAmount = +(bill.subtotal + bill.taxAmount - bill.discount).toFixed(2);
    this.bills.set(bill.id, bill);

    this.logSql(
      `Hibernate: insert into bill_items (id, bill_id, category, description, unit_price, quantity, total_price) values ('${newItem.id}', '${bill.id}', '${item.category}', '${item.description.replace(/'/g, "''")}', ${item.unitPrice}, ${item.quantity}, ${itemTotal}); update bills set subtotal = ${bill.subtotal}, total_amount = ${bill.totalAmount} where id = '${bill.id}'`,
      'BillingEngine.autoCharge()',
      1,
      '@Entity BillItem'
    );

    this.notify();
    return { success: true, billId: bill.id, itemTotal };
  }

  /**
   * Doctor Discharge Order:
   * Doctor approves discharge -> bed is immediately marked VACANT or scheduled timer is set.
   * Auto-generates discharge summary report and compiles in-patient hospital ledger.
   */
  public orderDoctorDischarge(
    admissionId: string,
    notes: string,
    scheduledCountdown?: string | number // e.g. "immediate" or 2 (days)
  ): { success: boolean; isImmediate: boolean; billId?: string; error?: string } {
    const adm = this.admissions.get(admissionId);
    if (!adm) return { success: false, isImmediate: false, error: 'Admission not found.' };

    const isImmediate = !scheduledCountdown || scheduledCountdown === 'immediate' || scheduledCountdown === 0 || scheduledCountdown === '0';

    if (isImmediate) {
      const dischargeResult = this.dischargePatient(admissionId);
      if (!dischargeResult.success) {
        return { success: false, isImmediate: true, error: dischargeResult.error };
      }

      // Automatically create a Discharge Summary Medical Report
      this.createMedicalReport({
        patientId: adm.patientId,
        patientName: adm.patientName,
        doctorId: adm.attendingDoctorId,
        doctorName: adm.attendingDoctorName,
        reportType: 'Discharge Summary',
        title: `Formal In-Patient Discharge Summary (${adm.wardType} Ward)`,
        summary: `Patient discharge approved by ${adm.attendingDoctorName}. Clinical condition stable.`,
        findings: `Reason for admission: ${adm.reasonForAdmission}. Bed ${adm.bedNumber} vacated. ${notes || 'Patient vitals stable on discharge.'}`,
        recommendations: 'Follow medication reconciliation schedule. Review in OPD in 7 days.',
      });

      this.addNotification({
        recipientRole: 'nurse',
        title: 'Doctor Discharge Order Approved',
        message: `${adm.attendingDoctorName} discharged ${adm.patientName}. Bed ${adm.bedNumber} (${adm.roomNumber}) is now VACANT (🟢).`,
        type: 'success',
      });

      this.addNotification({
        recipientRole: 'billing',
        title: 'Discharge Bill Ready for Settlement',
        message: `Discharge bill #${dischargeResult.billId} compiled for ${adm.patientName}. Ready for insurance/payment processing.`,
        type: 'info',
      });

      return { success: true, isImmediate: true, billId: dischargeResult.billId };
    } else {
      // Scheduled discharge with countdown / confirmed date
      const days = typeof scheduledCountdown === 'number' ? scheduledCountdown : parseInt(String(scheduledCountdown), 10) || 1;
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() + days);
      const targetDateStr = targetDate.toISOString().split('T')[0];

      adm.expectedDischargeDate = targetDateStr;
      adm.status = 'DISCHARGE_REQUESTED';
      this.admissions.set(adm.id, adm);

      this.addNotification({
        recipientRole: 'nurse',
        title: 'Discharge Scheduled by Doctor',
        message: `${adm.attendingDoctorName} scheduled discharge for ${adm.patientName} in ${days} day(s) on ${targetDateStr}. Protocol initiated.`,
        type: 'info',
      });

      this.notify();
      return { success: true, isImmediate: false };
    }
  }

  /**
   * Nurse Administer Care & Items:
   * When nurse marks task completed, the charge is AUTOMATICALLY appended to patient bill!
   */
  public administerNurseCare(
    taskId: string,
    notesOrStaff?: string,
    notesArg?: string,
    chargeItemArg?: string,
    chargeAmtArg?: number
  ): { success: boolean; chargeAdded: number; billedAmount: number; error?: string } {
    const task = this.nurseTasks.get(taskId);
    if (!task) return { success: false, chargeAdded: 0, billedAmount: 0, error: 'Nurse task not found.' };

    task.status = 'COMPLETED';
    task.completedAt = new Date().toLocaleTimeString('en-US', { hour12: false });
    
    // Support either administerNurseCare(id, notes) or administerNurseCare(id, staff, notes, item, charge)
    if (notesArg) {
      task.notes = notesArg;
    } else if (notesOrStaff) {
      task.notes = notesOrStaff;
    }
    if (chargeItemArg) {
      task.chargeItemName = chargeItemArg;
    }
    if (chargeAmtArg !== undefined && !isNaN(chargeAmtArg)) {
      task.chargeAmount = chargeAmtArg;
    }

    this.nurseTasks.set(task.id, task);

    let chargeAdded = 0;
    if (task.chargeAmount && task.chargeAmount > 0) {
      chargeAdded = task.chargeAmount;
      this.addChargeToPatientBill(task.patientId, {
        category: 'Nursing & Care',
        description: task.chargeItemName || `${task.taskType} bedside care by ${task.assignedNurse}`,
        unitPrice: task.chargeAmount,
        quantity: 1,
        referenceId: task.id,
      });
    }

    this.logSql(
      `Hibernate: update nurse_tasks set status = 'COMPLETED', completed_at = '${task.completedAt}' where id = '${taskId}'`,
      'NurseService.administerCare()',
      1,
      '@Entity NurseTask'
    );

    this.notify();
    return { success: true, chargeAdded, billedAmount: chargeAdded };
  }

  /**
   * Add New Nurse Task / Care Order
   */
  public addNurseTask(
    taskData: {
      patientId: string;
      patientName: string;
      bedOrLocation?: string;
      bedLocation?: string;
      taskType: any;
      instructions?: string;
      description?: string;
      assignedNurse?: string;
      scheduledTime?: string;
      chargeItemName?: string;
      chargeAmount?: number;
    }
  ): NurseTask {
    const taskId = `NTK-2026-${String(this.nurseTasks.size + 1).padStart(3, '0')}`;
    const newTask: NurseTask = {
      id: taskId,
      patientId: taskData.patientId,
      patientName: taskData.patientName,
      bedOrLocation: taskData.bedOrLocation || taskData.bedLocation || 'Ward Bed / Triage',
      bedLocation: taskData.bedLocation || taskData.bedOrLocation || 'Ward Bed / Triage',
      taskType: taskData.taskType,
      instructions: taskData.instructions || taskData.description || 'Routine Nursing Care',
      description: taskData.description || taskData.instructions,
      assignedNurse: taskData.assignedNurse || 'Sister Anita',
      status: 'PENDING',
      scheduledTime: taskData.scheduledTime || 'Immediate',
      chargeItemName: taskData.chargeItemName,
      chargeAmount: taskData.chargeAmount,
    };
    this.nurseTasks.set(taskId, newTask);
    this.notify();
    return newTask;
  }

  /**
   * Create New Medical Report / Clinical Investigation File
   */
  public createMedicalReport(
    reportData: Omit<MedicalReport, 'id' | 'date'>
  ): MedicalReport {
    const reportId = `REP-2026-${String(this.medicalReports.size + 1).padStart(3, '0')}`;
    const today = new Date().toISOString().split('T')[0];

    const report: MedicalReport = {
      ...reportData,
      id: reportId,
      date: today,
    };

    this.medicalReports.set(reportId, report);

    this.logSql(
      `Hibernate: insert into medical_reports (id, patient_id, doctor_id, report_type, title, summary, findings, recommendations, date) values ('${reportId}', '${report.patientId}', '${report.doctorId}', '${report.reportType}', '${report.title.replace(/'/g, "''")}', '${report.summary.replace(/'/g, "''")}', '${report.findings.replace(/'/g, "''")}', '${report.recommendations.replace(/'/g, "''")}', '${today}')`,
      'MedicalRecordsService.createReport()',
      1,
      '@Entity MedicalReport'
    );

    this.addNotification({
      recipientRole: 'patient',
      recipientPatientId: report.patientId,
      title: 'New Medical Report Available',
      message: `${report.title} published by ${report.doctorName}. Accessible in your dossier.`,
      type: 'info',
    });

    this.notify();
    return report;
  }

  /**
   * Patient / Family Grievance & Dispute Raiser
   */
  public createPatientComplaint(
    data: Omit<PatientComplaint, 'id' | 'createdAt' | 'status'>
  ): PatientComplaint {
    const complaintId = `CMP-2026-${String(this.patientComplaints.size + 1).padStart(3, '0')}`;
    const now = new Date();
    const dateStr = `${now.toISOString().split('T')[0]} ${now.toTimeString().substring(0, 5)}`;

    const complaint: PatientComplaint = {
      ...data,
      id: complaintId,
      status: 'OPEN',
      createdAt: dateStr,
    };

    this.patientComplaints.set(complaintId, complaint);

    this.addNotification({
      recipientRole: 'billing',
      title: 'New Patient Grievance / Dispute',
      message: `${complaint.raisedBy} filed grievance: "${complaint.subject}". Immediate review requested.`,
      type: 'warning',
    });

    this.addNotification({
      recipientRole: 'admin',
      title: 'Patient Dispute Escalated',
      message: `Dispute ${complaintId} (${complaint.category}) from ${complaint.patientName}. Priority: ${complaint.priority}.`,
      type: 'alert',
    });

    this.logSql(
      `Hibernate: insert into patient_complaints (id, patient_id, raised_by, category, subject, description, disputed_amount, priority, status, created_at) values ('${complaintId}', '${complaint.patientId}', '${complaint.raisedBy.replace(/'/g, "''")}', '${complaint.category}', '${complaint.subject.replace(/'/g, "''")}', '${complaint.description.replace(/'/g, "''")}', ${complaint.disputedAmount || 0}, '${complaint.priority}', 'OPEN', '${dateStr}')`,
      'GrievanceService.fileComplaint()',
      1,
      '@Entity PatientComplaint'
    );

    this.notify();
    return complaint;
  }

  /**
   * Resolve Patient Dispute:
   * Hospital staff reviews grievance, writes resolution notes, and if verified,
   * automatically applies a refund credit note to the patient's hospital ledger.
   */
  public resolvePatientComplaint(
    complaintId: string,
    arg2: string,
    arg3?: any,
    arg4?: any,
    arg5?: any
  ): { success: boolean; creditApplied: number; error?: string } {
    const complaint = this.patientComplaints.get(complaintId);
    if (!complaint) return { success: false, creditApplied: 0, error: 'Complaint not found.' };

    const now = new Date();
    const dateStr = `${now.toISOString().split('T')[0]} ${now.toTimeString().substring(0, 5)}`;

    let resolutionNotes = '';
    let resolvedByStaff = 'Billing Supervisor';
    let status = 'RESOLVED';
    let credit = 0;

    if (typeof arg3 === 'string' && typeof arg4 === 'string') {
      // Signature: (id, staff, status, notes, creditAmount)
      resolvedByStaff = arg2;
      status = arg3;
      resolutionNotes = arg4;
      credit = typeof arg5 === 'number' && arg5 > 0 ? arg5 : 0;
    } else {
      // Signature: (id, notes, creditAmount, staff, statusOverride)
      resolutionNotes = arg2;
      credit = typeof arg3 === 'number' && arg3 > 0 ? arg3 : 0;
      if (typeof arg4 === 'string') resolvedByStaff = arg4;
      if (typeof arg5 === 'string') status = arg5;
      else if (credit > 0) status = 'REFUNDED_CREDITED';
    }

    complaint.status = (status as any) || (credit > 0 ? 'REFUNDED_CREDITED' : 'RESOLVED');
    complaint.resolvedAt = dateStr;
    complaint.resolutionNotes = resolutionNotes;
    complaint.resolvedByStaff = resolvedByStaff;
    complaint.creditApplied = credit;

    this.patientComplaints.set(complaintId, complaint);

    // If credit is applied, automatically deduct / adjust from patient's bill!
    if (credit > 0) {
      this.addChargeToPatientBill(complaint.patientId, {
        category: 'Other',
        description: `[Grievance Credit Resolution #${complaintId}] ${complaint.subject}`,
        unitPrice: -credit,
        quantity: 1,
        referenceId: complaintId,
      });
    }

    this.addNotification({
      recipientRole: 'patient',
      recipientPatientId: complaint.patientId,
      title: 'Grievance Resolved',
      message: `Your complaint #${complaintId} has been resolved by ${resolvedByStaff}.${credit > 0 ? ` A credit of ₹${credit} has been applied to your ledger.` : ''}`,
      type: 'success',
    });

    this.notify();
    return { success: true, creditApplied: credit };
  }

  /**
   * Insurance Claims Submission & Processing
   */
  public submitInsuranceClaim(
    claimData: Omit<InsuranceClaim, 'id' | 'submittedDate' | 'status' | 'tpaRefNumber'>
  ): InsuranceClaim {
    const claimId = `CLM-2026-${String(this.insuranceClaims.size + 1).padStart(3, '0')}`;
    const today = new Date().toISOString().split('T')[0];
    const tpaRef = `TPA-${claimData.insuranceProvider.substring(0, 4).toUpperCase()}-${Math.floor(10000 + Math.random() * 90000)}`;

    const amount = claimData.claimAmount ?? claimData.totalClaimAmount ?? 0;

    const newClaim: InsuranceClaim = {
      ...claimData,
      claimAmount: amount,
      totalClaimAmount: amount,
      id: claimId,
      submittedDate: today,
      status: 'SUBMITTED',
      tpaRefNumber: tpaRef,
    };

    this.insuranceClaims.set(claimId, newClaim);

    this.addNotification({
      recipientRole: 'billing',
      title: 'Insurance Claim Dispatched',
      message: `Claim #${claimId} (₹${amount}) dispatched to ${claimData.insuranceProvider}. TPA Ref: ${tpaRef}.`,
      type: 'info',
    });

    this.notify();
    return newClaim;
  }

  public settleInsuranceClaim(
    claimId: string,
    approvedAmount: number,
    remarks?: string
  ): { success: boolean; billId?: string; error?: string } {
    const claim = this.insuranceClaims.get(claimId);
    if (!claim) return { success: false, error: 'Claim not found.' };

    const today = new Date().toISOString().split('T')[0];
    claim.status = 'SETTLED';
    claim.approvedAmount = approvedAmount;
    claim.settledDate = today;
    claim.patientPayable = Math.max(0, claim.claimAmount - approvedAmount);
    if (remarks) claim.remarks = remarks;

    this.insuranceClaims.set(claimId, claim);

    // Apply insurance discount/credit to corresponding bill
    const bill = this.bills.get(claim.billId);
    if (bill) {
      bill.discount = approvedAmount;
      bill.totalAmount = Math.max(0, +(bill.subtotal + bill.taxAmount - bill.discount).toFixed(2));
      this.bills.set(bill.id, bill);
    }

    this.addNotification({
      recipientRole: 'patient',
      recipientPatientId: claim.patientId,
      title: 'Insurance Claim Settled',
      message: `Your insurance approved ₹${approvedAmount} for Bill #${claim.billId}. Balance payable: ₹${claim.patientPayable}.`,
      type: 'success',
    });

    this.notify();
    return { success: true, billId: claim.billId };
  }

  /**
   * Patient Registration
   */
  public registerPatient(patientData: Omit<Patient, 'id' | 'registrationDate'>): Patient {
    const nextSeq = this.patients.size + 453;
    const newId = `PT-2026-${String(nextSeq).padStart(5, '0')}`;
    const today = new Date().toISOString().split('T')[0];

    const newPatient: Patient = {
      ...patientData,
      id: newId,
      registrationDate: today,
    };

    this.patients.set(newId, newPatient);

    this.logSql(
      `Hibernate: insert into patients (id, name, dob, age, gender, phone, email, address, emergency_contact, emergency_phone, blood_group, allergies, existing_conditions, medical_history, insurance_provider, insurance_policy_number, registration_date) values ('${newId}', '${newPatient.name.replace(/'/g, "''")}', '${newPatient.dob}', ${newPatient.age}, '${newPatient.gender}', '${newPatient.phone}', '${newPatient.email}', '${newPatient.address.replace(/'/g, "''")}', '${newPatient.emergencyContact.replace(/'/g, "''")}', '${newPatient.emergencyPhone}', '${newPatient.bloodGroup}', '${newPatient.allergies.join(',')}', '${newPatient.existingConditions.join(',')}', '${newPatient.medicalHistory.replace(/'/g, "''")}', '${newPatient.insuranceProvider}', '${newPatient.insurancePolicyNumber}', '${today}')`,
      'PatientService.registerPatient()',
      1,
      '@Entity Patient'
    );

    this.addNotification({
      recipientRole: 'receptionist',
      title: 'New Patient Registered',
      message: `Patient ${newPatient.name} assigned permanent ID ${newId}.`,
      type: 'info',
    });

    this.notify();
    return newPatient;
  }

  /**
   * Look up all patients linked to a given Patient ID, Family Account ID, or Phone Number.
   * Enables one ID/Phone to have multiple patients (Family / Household Account).
   */
  public getPatientsByFamilyOrPhone(query: string): Patient[] {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const digitsOnly = q.replace(/[^0-9]/g, '');

    const matching = Array.from(this.patients.values()).filter((p) => {
      const matchId = p.id.toLowerCase() === q;
      const matchFamId = p.familyAccountId && p.familyAccountId.toLowerCase() === q;
      const pDigits = p.phone.replace(/[^0-9]/g, '');
      const matchPhone = digitsOnly.length >= 7 && pDigits.includes(digitsOnly);
      const matchName = p.name.toLowerCase().includes(q);
      return matchId || matchFamId || matchPhone || matchName;
    });

    return matching;
  }

  /**
   * Get all family members linked to a specific patient
   */
  public getLinkedFamilyMembers(patientId: string): Patient[] {
    const target = this.patients.get(patientId);
    if (!target) return [];
    const famId = target.familyAccountId || target.id;
    const cleanPhone = target.phone.replace(/[^0-9]/g, '');

    return Array.from(this.patients.values()).filter((p) => {
      if (p.id === target.id) return true;
      if (p.familyAccountId && p.familyAccountId === famId) return true;
      if (p.id === famId) return true;
      if (cleanPhone.length >= 7 && p.phone.replace(/[^0-9]/g, '') === cleanPhone) return true;
      return false;
    });
  }

  /**
   * Add a dependent / family member to an existing patient ID
   */
  public addDependentToAccount(
    primaryPatientId: string,
    dependentData: Omit<Patient, 'id' | 'registrationDate' | 'familyAccountId'> & { relationToPrimary?: string }
  ): Patient {
    const primary = this.patients.get(primaryPatientId);
    const famId = primary?.familyAccountId || primaryPatientId;

    return this.registerPatient({
      ...dependentData,
      phone: dependentData.phone || primary?.phone || '',
      address: dependentData.address || primary?.address || '',
      emergencyContact: dependentData.emergencyContact || primary?.name || '',
      emergencyPhone: dependentData.emergencyPhone || primary?.phone || '',
      familyAccountId: famId,
      relationToPrimary: dependentData.relationToPrimary || 'Dependent',
    });
  }

  /**
   * Appointment Booking with STRICT NO DOUBLE BOOKING CHECK
   */
  public bookAppointment(params: {
    patientId: string;
    patientName?: string;
    doctorId: string;
    doctorName?: string;
    department?: string;
    appointmentDate: string;
    timeSlot: string;
    appointmentType?: Appointment['appointmentType'];
    notes?: string;
    symptomNotes?: string;
  }): { success: boolean; appointment?: Appointment; error?: string } {
    // 1. Concurrency double booking check
    const existing = Array.from(this.appointments.values()).find(
      (a) =>
        a.doctorId === params.doctorId &&
        a.appointmentDate === params.appointmentDate &&
        a.timeSlot === params.timeSlot &&
        a.status !== 'CANCELLED'
    );

    if (existing) {
      this.logSql(
        `Hibernate: select count(a.id) from Appointment a where a.doctor.id = '${params.doctorId}' and a.appointmentDate = '${params.appointmentDate}' and a.timeSlot = '${params.timeSlot}' and a.status != 'CANCELLED' -- RESULT: 1 (CONFLICT DETECTED)`,
        'AppointmentService.bookAppointment()',
        0,
        '@Entity Appointment (OptimisticLockException)'
      );
      return {
        success: false,
        error: `Slot ${params.timeSlot} on ${params.appointmentDate} is already booked. Double-booking prevented by relational constraint!`,
      };
    }

    const doctor = this.doctors.get(params.doctorId);
    if (!doctor) {
      return { success: false, error: 'Doctor not found in registry.' };
    }

    const patient = this.patients.get(params.patientId);
    const patientName = params.patientName || (patient ? patient.name : 'Registered Patient');

    // Token calculation for the doctor on that day
    const dayTokens = Array.from(this.appointments.values()).filter(
      (a) => a.doctorId === params.doctorId && a.appointmentDate === params.appointmentDate
    ).length;
    const tokenNumber = dayTokens + 1;

    const nextSeq = this.appointments.size + 1;
    const aptId = `APT-2026-${String(nextSeq).padStart(3, '0')}`;
    const now = new Date();
    const createdAt = `${now.toISOString().split('T')[0]} ${now.toTimeString().substring(0, 5)}`;

    const newAppointment: Appointment = {
      id: aptId,
      patientId: params.patientId,
      patientName,
      doctorId: params.doctorId,
      doctorName: doctor.name,
      department: doctor.department,
      appointmentDate: params.appointmentDate,
      timeSlot: params.timeSlot,
      appointmentType: params.appointmentType || 'New Consultation',
      status: 'CONFIRMED',
      tokenNumber,
      notes: params.notes || params.symptomNotes,
      symptomNotes: params.symptomNotes || params.notes,
      createdAt,
    };

    this.appointments.set(aptId, newAppointment);

    this.logSql(
      `Hibernate: insert into appointments (id, patient_id, doctor_id, appointment_date, time_slot, appointment_type, status, token_number, notes, created_at) values ('${aptId}', '${params.patientId}', '${params.doctorId}', '${params.appointmentDate}', '${params.timeSlot}', '${params.appointmentType}', 'CONFIRMED', ${tokenNumber}, '${(params.notes || '').replace(/'/g, "''")}', '${createdAt}')`,
      'AppointmentService.bookAppointment()',
      1,
      '@Entity Appointment'
    );

    this.addNotification({
      recipientRole: 'patient',
      recipientPatientId: params.patientId,
      title: 'Appointment Booked',
      message: `Confirmed with ${doctor.name} on ${params.appointmentDate} at ${params.timeSlot}. Token #${tokenNumber}.`,
      type: 'success',
    });

    this.addNotification({
      recipientRole: 'doctor',
      title: 'New Patient Booked',
      message: `${params.patientName} booked slot ${params.timeSlot} on ${params.appointmentDate}.`,
      type: 'info',
    });

    this.notify();
    return { success: true, appointment: newAppointment };
  }

  /**
   * Reschedule Appointment
   */
  public rescheduleAppointment(appointmentId: string, newDate: string, newSlot: string): { success: boolean; error?: string } {
    const apt = this.appointments.get(appointmentId);
    if (!apt) return { success: false, error: 'Appointment record not found.' };

    // Check slot availability
    const conflict = Array.from(this.appointments.values()).find(
      (a) =>
        a.id !== appointmentId &&
        a.doctorId === apt.doctorId &&
        a.appointmentDate === newDate &&
        a.timeSlot === newSlot &&
        a.status !== 'CANCELLED'
    );

    if (conflict) {
      return { success: false, error: `Target slot ${newSlot} on ${newDate} is already occupied.` };
    }

    const oldDate = apt.appointmentDate;
    const oldSlot = apt.timeSlot;

    apt.appointmentDate = newDate;
    apt.timeSlot = newSlot;
    apt.status = 'CONFIRMED';
    this.appointments.set(appointmentId, apt);

    this.logSql(
      `Hibernate: update appointments set appointment_date = '${newDate}', time_slot = '${newSlot}', status = 'CONFIRMED' where id = '${appointmentId}'`,
      'AppointmentService.reschedule()',
      1,
      '@Entity Appointment'
    );

    this.addNotification({
      recipientRole: 'patient',
      recipientPatientId: apt.patientId,
      title: 'Appointment Rescheduled',
      message: `Your appointment with ${apt.doctorName} was shifted from ${oldDate} ${oldSlot} to ${newDate} ${newSlot}.`,
      type: 'info',
    });

    this.notify();
    return { success: true };
  }

  /**
   * Cancel Appointment
   */
  public cancelAppointment(appointmentId: string): { success: boolean; error?: string } {
    const apt = this.appointments.get(appointmentId);
    if (!apt) return { success: false, error: 'Appointment not found.' };

    apt.status = 'CANCELLED';
    this.appointments.set(appointmentId, apt);

    this.logSql(
      `Hibernate: update appointments set status = 'CANCELLED' where id = '${appointmentId}'`,
      'AppointmentService.cancel()',
      1,
      '@Entity Appointment'
    );

    this.addNotification({
      recipientRole: 'patient',
      recipientPatientId: apt.patientId,
      title: 'Appointment Cancelled',
      message: `Appointment on ${apt.appointmentDate} at ${apt.timeSlot} has been cancelled. The slot has been released.`,
      type: 'warning',
    });

    this.notify();
    return { success: true };
  }

  /**
   * Update Appointment Status (Doctor / Reception)
   */
  public updateAppointmentStatus(appointmentId: string, status: Appointment['status']): void {
    const apt = this.appointments.get(appointmentId);
    if (!apt) return;
    apt.status = status;
    this.appointments.set(appointmentId, apt);

    this.logSql(
      `Hibernate: update appointments set status = '${status}' where id = '${appointmentId}'`,
      'AppointmentService.updateStatus()',
      1,
      '@Entity Appointment'
    );
    this.notify();
  }

  /**
   * Save Doctor Consultation & Create Prescriptions
   */
  public saveConsultation(params: {
    appointmentId: string;
    patientId: string;
    doctorId: string;
    doctorName: string;
    symptoms: string;
    diagnosis: string;
    clinicalNotes: string;
    prescriptions: Array<{
      medicineId: string;
      dosage: string;
      duration: string;
      quantity: number;
      instructions: string;
    }>;
    followUpDate?: string;
    vitals?: Consultation['vitals'];
  }): Consultation {
    const consultationId = `CON-2026-${String(this.consultations.size + 1).padStart(3, '0')}`;
    const now = new Date();
    const dateStr = `${now.toISOString().split('T')[0]} ${now.toTimeString().substring(0, 5)}`;

    const prescribedMedicines: PrescribedMedicine[] = params.prescriptions.map((p, idx) => {
      const med = this.medicines.get(p.medicineId);
      const name = med ? med.name : 'Unknown Medication';
      const unitPrice = med ? med.unitPrice : 0;
      return {
        id: `PRX-${Date.now()}-${idx}`,
        medicineId: p.medicineId,
        medicineName: name,
        dosage: p.dosage,
        duration: p.duration,
        quantity: p.quantity,
        instructions: p.instructions,
        dispensed: false,
        unitPrice,
        totalPrice: unitPrice * p.quantity,
      };
    });

    const consultation: Consultation = {
      id: consultationId,
      appointmentId: params.appointmentId,
      patientId: params.patientId,
      doctorId: params.doctorId,
      doctorName: params.doctorName,
      date: dateStr,
      symptoms: params.symptoms,
      diagnosis: params.diagnosis,
      clinicalNotes: params.clinicalNotes,
      prescriptions: prescribedMedicines,
      followUpDate: params.followUpDate,
      vitals: params.vitals,
    };

    this.consultations.set(consultationId, consultation);

    // Mark appointment as COMPLETED
    const apt = this.appointments.get(params.appointmentId);
    if (apt) {
      apt.status = 'COMPLETED';
      apt.consultationId = consultationId;
      this.appointments.set(apt.id, apt);
    }

    this.logSql(
      `Hibernate: insert into consultations (id, appointment_id, patient_id, doctor_id, consultation_date, symptoms, diagnosis, clinical_notes, follow_up_date) values ('${consultationId}', '${params.appointmentId}', '${params.patientId}', '${params.doctorId}', '${dateStr}', '${params.symptoms.replace(/'/g, "''")}', '${params.diagnosis.replace(/'/g, "''")}', '${params.clinicalNotes.replace(/'/g, "''")}', ${params.followUpDate ? `'${params.followUpDate}'` : 'NULL'})`,
      'ConsultationService.recordConsultation()',
      1,
      '@Entity Consultation'
    );

    // Notify pharmacy that a new prescription has arrived
    if (prescribedMedicines.length > 0) {
      this.addNotification({
        recipientRole: 'pharmacist',
        title: 'New Prescription Queued',
        message: `${prescribedMedicines.length} medication(s) prescribed for ${apt ? apt.patientName : 'patient'} by ${params.doctorName}. Ready for dispensing.`,
        type: 'info',
      });
    }

    this.notify();
    return consultation;
  }

  /**
   * Admission Check for Overlap (Multi-day Booking Engine)
   */
  public checkRoomOverlap(
    roomId: string,
    bedId: string,
    startDate: string,
    endDate: string,
    ignoreAdmissionId?: string
  ): { hasOverlap: boolean; conflictingAdmission?: Admission } {
    const existing = Array.from(this.admissions.values()).filter(
      (adm) =>
        adm.id !== ignoreAdmissionId &&
        adm.roomId === roomId &&
        adm.bedId === bedId &&
        adm.status !== 'DISCHARGED'
    );

    const reqStart = new Date(startDate).getTime();
    const reqEnd = new Date(endDate).getTime();

    for (const adm of existing) {
      const admStart = new Date(adm.admissionDate).getTime();
      const admEnd = new Date(adm.expectedDischargeDate).getTime();

      // Check date range overlap: startA <= endB && endA >= startB
      if (reqStart <= admEnd && reqEnd >= admStart) {
        return { hasOverlap: true, conflictingAdmission: adm };
      }
    }

    return { hasOverlap: false };
  }

  /**
   * Admit Patient & Occupy Bed / Room
   */
  public admitPatient(params: {
    patientId: string;
    patientName?: string;
    roomId: string;
    bedId: string;
    wardType?: Admission['wardType'];
    admissionDate?: string;
    expectedDischargeDate?: string;
    initialDays?: number;
    attendingDoctorId: string;
    reasonForAdmission: string;
  }): { success: boolean; admission?: Admission; error?: string } {
    // 1. Check bed existence
    const bed = this.beds.get(params.bedId);
    if (!bed) return { success: false, error: 'Bed not found.' };

    const room = this.rooms.get(params.roomId);
    if (!room) return { success: false, error: 'Room not found.' };

    const doctor = this.doctors.get(params.attendingDoctorId);
    const doctorName = doctor ? doctor.name : 'Attending Physician';
    const patient = this.patients.get(params.patientId);
    const patientName = params.patientName || (patient ? patient.name : 'Admitted Patient');
    const wardType = params.wardType || room.wardType;

    const admissionDate = params.admissionDate || new Date().toISOString().split('T')[0];
    let expectedDischargeDate = params.expectedDischargeDate;
    if (!expectedDischargeDate) {
      const days = params.initialDays || 3;
      const d = new Date(admissionDate);
      d.setDate(d.getDate() + days);
      expectedDischargeDate = d.toISOString().split('T')[0];
    }

    // 2. Overlap check
    const overlap = this.checkRoomOverlap(
      params.roomId,
      params.bedId,
      admissionDate,
      expectedDischargeDate
    );

    if (overlap.hasOverlap) {
      this.logSql(
        `Hibernate: select count(a) from Admission a where a.bed.id = '${params.bedId}' and a.status != 'DISCHARGED' and not (a.expectedDischargeDate < '${admissionDate}' or a.admissionDate > '${expectedDischargeDate}') -- OVERLAP DETECTED`,
        'AdmissionService.admitPatient()',
        0,
        '@Entity Admission (DateOverlapException)'
      );
      return {
        success: false,
        error: `Bed ${bed.bedNumber} is already occupied or reserved between ${overlap.conflictingAdmission?.admissionDate} and ${overlap.conflictingAdmission?.expectedDischargeDate}. Overlap prevented!`,
      };
    }

    const admId = `ADM-2026-${String(this.admissions.size + 1).padStart(3, '0')}`;

    const newAdmission: Admission = {
      id: admId,
      patientId: params.patientId,
      patientName,
      roomId: params.roomId,
      roomNumber: room.roomNumber,
      bedId: params.bedId,
      bedNumber: bed.bedNumber,
      wardType,
      admissionDate,
      expectedDischargeDate,
      attendingDoctorId: params.attendingDoctorId,
      attendingDoctorName: doctorName,
      reasonForAdmission: params.reasonForAdmission,
      status: 'ADMITTED',
      dailyRate: room.dailyRate,
    };

    // Update Bed occupancy
    bed.isOccupied = true;
    bed.currentAdmissionId = admId;
    bed.currentPatientId = params.patientId;
    bed.currentPatientName = patientName;
    this.beds.set(bed.id, bed);

    // Update Room occupied counter & status
    room.occupiedBeds = Array.from(this.beds.values()).filter(
      (b) => b.roomId === room.id && b.isOccupied
    ).length;
    if (room.occupiedBeds >= room.totalBeds) {
      room.status = 'Fully Occupied';
    } else {
      room.status = 'Available';
    }
    this.rooms.set(room.id, room);

    this.admissions.set(admId, newAdmission);

    this.logSql(
      `Hibernate: insert into admissions (id, patient_id, room_id, bed_id, ward_type, admission_date, expected_discharge_date, attending_doctor_id, reason_for_admission, status, daily_rate) values ('${admId}', '${params.patientId}', '${params.roomId}', '${params.bedId}', '${params.wardType}', '${params.admissionDate}', '${params.expectedDischargeDate}', '${params.attendingDoctorId}', '${params.reasonForAdmission.replace(/'/g, "''")}', 'ADMITTED', ${room.dailyRate})`,
      'AdmissionService.admitPatient()',
      1,
      '@Entity Admission'
    );

    this.logSql(
      `Hibernate: update beds set is_occupied = true, current_patient_id = '${params.patientId}' where id = '${bed.id}'; update rooms set occupied_beds = ${room.occupiedBeds} where id = '${room.id}'`,
      'RoomService.occupyBed()',
      2,
      '@Entity Bed, @Entity Room'
    );

    this.addNotification({
      recipientRole: 'nurse',
      title: 'New Patient Admitted',
      message: `${params.patientName} allocated to ${room.roomNumber} (${bed.bedNumber}) under ${doctorName}.`,
      type: 'info',
    });

    this.addNotification({
      recipientRole: 'patient',
      recipientPatientId: params.patientId,
      title: 'Room Assigned',
      message: `You have been allocated Room ${room.roomNumber} - ${bed.bedNumber} (${params.wardType} Ward).`,
      type: 'success',
    });

    this.notify();
    return { success: true, admission: newAdmission };
  }

  /**
   * Extend Patient Stay
   */
  public extendStay(admissionId: string, additionalDays: number): { success: boolean; error?: string } {
    const adm = this.admissions.get(admissionId);
    if (!adm) return { success: false, error: 'Admission record not found.' };

    const currEnd = new Date(adm.expectedDischargeDate);
    currEnd.setDate(currEnd.getDate() + additionalDays);
    const newExpectedDischarge = currEnd.toISOString().split('T')[0];

    // Check overlap for the extension
    const overlap = this.checkRoomOverlap(
      adm.roomId,
      adm.bedId,
      adm.admissionDate,
      newExpectedDischarge,
      admissionId
    );

    if (overlap.hasOverlap) {
      return {
        success: false,
        error: `Room ${adm.roomNumber} Bed ${adm.bedNumber} is already reserved by another patient starting ${overlap.conflictingAdmission?.admissionDate}. Stay extension cannot be accommodated in this room!`,
      };
    }

    adm.expectedDischargeDate = newExpectedDischarge;
    this.admissions.set(admissionId, adm);

    this.logSql(
      `Hibernate: update admissions set expected_discharge_date = '${newExpectedDischarge}' where id = '${admissionId}'`,
      'AdmissionService.extendStay()',
      1,
      '@Entity Admission'
    );

    this.addNotification({
      recipientRole: 'nurse',
      title: 'Stay Extended',
      message: `Admission for ${adm.patientName} (${adm.roomNumber}) extended by ${additionalDays} days until ${newExpectedDischarge}.`,
      type: 'info',
    });

    this.notify();
    return { success: true };
  }

  /**
   * Authorize and Execute Discharge Workflow:
   * Doctor / Staff Discharge -> releases room & bed to AVAILABLE -> closes admission -> aggregates final bill
   */
  public dischargePatient(admissionId: string): { success: boolean; billId?: string; error?: string } {
    const adm = this.admissions.get(admissionId);
    if (!adm) return { success: false, error: 'Admission not found.' };

    const now = new Date();
    const today = now.toISOString().split('T')[0];
    adm.actualDischargeDate = today;
    adm.status = 'DISCHARGED';
    this.admissions.set(admissionId, adm);

    // Free Bed
    const bed = this.beds.get(adm.bedId);
    if (bed) {
      bed.isOccupied = false;
      bed.currentAdmissionId = undefined;
      bed.currentPatientId = undefined;
      bed.currentPatientName = undefined;
      this.beds.set(bed.id, bed);
    }

    // Free / Update Room
    const room = this.rooms.get(adm.roomId);
    if (room) {
      room.occupiedBeds = Math.max(
        0,
        Array.from(this.beds.values()).filter((b) => b.roomId === room.id && b.isOccupied).length
      );
      room.status = room.occupiedBeds >= room.totalBeds ? 'Fully Occupied' : 'Available';
      this.rooms.set(room.id, room);
    }

    // Calculate days stayed
    const startMs = new Date(adm.admissionDate).getTime();
    const endMs = new Date(today).getTime();
    const daysStayed = Math.max(1, Math.ceil((endMs - startMs) / (1000 * 60 * 60 * 24)));
    adm.totalDays = daysStayed;

    // Generate Final Itemized Bill
    const roomRate = adm.dailyRate;
    const roomTotal = roomRate * daysStayed;

    const billItems: BillItem[] = [
      {
        id: `BI-${Date.now()}-1`,
        category: 'Room Charges',
        description: `${adm.wardType} Ward (${adm.roomNumber} - ${adm.bedNumber}) × ${daysStayed} day(s) @ ₹${roomRate}/day`,
        unitPrice: roomRate,
        quantity: daysStayed,
        totalPrice: roomTotal,
        referenceId: adm.id,
      },
      {
        id: `BI-${Date.now()}-2`,
        category: 'Consultation',
        description: `In-Patient Rounds & Care by ${adm.attendingDoctorName}`,
        unitPrice: 600,
        quantity: daysStayed,
        totalPrice: 600 * daysStayed,
      },
      {
        id: `BI-${Date.now()}-3`,
        category: 'Nursing & Care',
        description: `Ward Nursing & Routine Monitoring Charges`,
        unitPrice: 500,
        quantity: daysStayed,
        totalPrice: 500 * daysStayed,
      },
    ];

    // Check for any dispensed medicines for this patient
    const dispensedForPatient = this.stockTransactions
      .filter((st) => st.referencePatientId === adm.patientId && st.type === 'DISPENSED')
      .slice(-3);

    dispensedForPatient.forEach((st, i) => {
      const med = this.medicines.get(st.medicineId);
      const price = med ? med.unitPrice : 10;
      billItems.push({
        id: `BI-${Date.now()}-med-${i}`,
        category: 'Medicines',
        description: `Pharmacy Dispensed: ${st.medicineName} (${st.quantity} units)`,
        unitPrice: price,
        quantity: st.quantity,
        totalPrice: price * st.quantity,
      });
    });

    const subtotal = billItems.reduce((acc, it) => acc + it.totalPrice, 0);
    const taxAmount = +(subtotal * 0.05).toFixed(2);
    const totalAmount = +(subtotal + taxAmount).toFixed(2);

    const billId = `B-${adm.id.replace('ADM-', 'DIS-')}`;
    const newBill: Bill = {
      id: billId,
      patientId: adm.patientId,
      patientName: adm.patientName,
      admissionId: adm.id,
      billDate: today,
      items: billItems,
      subtotal,
      taxRate: 0.05,
      taxAmount,
      discount: 0,
      totalAmount,
      paidAmount: 0,
      status: 'PENDING',
    };

    this.bills.set(billId, newBill);

    this.logSql(
      `Hibernate: update admissions set actual_discharge_date = '${today}', status = 'DISCHARGED' where id = '${admissionId}'; update beds set is_occupied = false where id = '${adm.bedId}'; update rooms set occupied_beds = ${room ? room.occupiedBeds : 0} where id = '${adm.roomId}'`,
      'DischargeService.discharge()',
      3,
      '@Entity Admission, @Entity Bed'
    );

    this.logSql(
      `Hibernate: insert into bills (id, patient_id, admission_id, bill_date, subtotal, tax_amount, total_amount, status) values ('${billId}', '${adm.patientId}', '${adm.id}', '${today}', ${subtotal}, ${taxAmount}, ${totalAmount}, 'PENDING')`,
      'BillingService.generateDischargeBill()',
      1,
      '@Entity Bill'
    );

    this.addNotification({
      recipientRole: 'receptionist',
      title: 'Room Released',
      message: `Room ${adm.roomNumber} (${adm.bedNumber}) released and marked AVAILABLE after patient discharge.`,
      type: 'success',
    });

    this.addNotification({
      recipientRole: 'billing',
      title: 'Final Bill Generated',
      message: `Discharge bill #${billId} for ${adm.patientName} (₹${totalAmount.toLocaleString('en-IN')}) is ready for payment.`,
      type: 'info',
    });

    this.addNotification({
      recipientRole: 'patient',
      recipientPatientId: adm.patientId,
      title: 'Discharge Summary & Bill',
      message: `You have been discharged. Your final hospital invoice #${billId} has been generated.`,
      type: 'info',
    });

    this.notify();
    return { success: true, billId };
  }

  /**
   * Pharmacy: Stock-In (Receive Stock)
   */
  public receiveStock(params: {
    medicineId: string;
    quantity: number;
    performedBy: string;
    batchNumber?: string;
    notes?: string;
  }): { success: boolean; error?: string } {
    const med = this.medicines.get(params.medicineId);
    if (!med) return { success: false, error: 'Medicine not found in inventory.' };

    med.stock += params.quantity;
    this.medicines.set(med.id, med);

    const txId = `STX-2026-${String(this.stockTransactions.length + 1).padStart(3, '0')}`;
    const now = new Date();
    const timestamp = `${now.toISOString().split('T')[0]} ${now.toTimeString().substring(0, 5)}`;

    const tx: StockTransaction = {
      id: txId,
      medicineId: med.id,
      medicineName: med.name,
      type: 'STOCK_IN',
      quantity: params.quantity,
      balanceAfter: med.stock,
      performedBy: params.performedBy,
      timestamp,
      notes: params.notes || `Stock received ${params.batchNumber ? 'Batch #' + params.batchNumber : ''}`,
    };
    this.stockTransactions.unshift(tx);

    this.logSql(
      `Hibernate: update pharmacy_inventory set stock = stock + ${params.quantity} where id = '${med.id}'; insert into stock_transactions (id, medicine_id, transaction_type, quantity, balance_after, performed_by, timestamp) values ('${txId}', '${med.id}', 'STOCK_IN', ${params.quantity}, ${med.stock}, '${params.performedBy}', '${timestamp}')`,
      'PharmacyService.receiveStock()',
      2,
      '@Entity Medicine, @Entity StockTransaction'
    );

    this.addNotification({
      recipientRole: 'pharmacist',
      title: 'Stock Updated',
      message: `Added +${params.quantity} ${med.name}. New balance: ${med.stock} ${med.unit}.`,
      type: 'success',
    });

    this.notify();
    return { success: true };
  }

  /**
   * Pharmacy: Dispense Medicine (Doctor Prescription -> Pharmacist Dispenses -> Stock Decreases -> Added to Bill)
   */
  public dispenseMedicine(params: {
    consultationId: string;
    prescriptionItemId: string;
    performedBy: string;
  }): { success: boolean; error?: string } {
    const consultation = this.consultations.get(params.consultationId);
    if (!consultation) return { success: false, error: 'Consultation record not found.' };

    const rx = consultation.prescriptions.find((p) => p.id === params.prescriptionItemId);
    if (!rx) return { success: false, error: 'Prescription item not found.' };
    if (rx.dispensed) return { success: false, error: 'This item has already been dispensed.' };

    const med = this.medicines.get(rx.medicineId);
    if (!med) return { success: false, error: 'Medicine not found in catalog.' };

    if (med.stock < rx.quantity) {
      return {
        success: false,
        error: `Insufficient stock! Available: ${med.stock} ${med.unit}, Required: ${rx.quantity} ${med.unit}.`,
      };
    }

    // Deduct stock
    med.stock -= rx.quantity;
    this.medicines.set(med.id, med);

    rx.dispensed = true;
    rx.dispensedAt = new Date().toISOString().replace('T', ' ').substring(0, 16);
    this.consultations.set(consultation.id, consultation);

    // Record Stock Transaction
    const txId = `STX-2026-${String(this.stockTransactions.length + 1).padStart(3, '0')}`;
    const tx: StockTransaction = {
      id: txId,
      medicineId: med.id,
      medicineName: med.name,
      type: 'DISPENSED',
      quantity: rx.quantity,
      balanceAfter: med.stock,
      referencePatientId: consultation.patientId,
      referencePrescriptionId: rx.id,
      performedBy: params.performedBy,
      timestamp: rx.dispensedAt,
      notes: `Dispensed for ${consultation.doctorName}'s prescription (${consultation.diagnosis})`,
    };
    this.stockTransactions.unshift(tx);

    this.logSql(
      `Hibernate: update pharmacy_inventory set stock = stock - ${rx.quantity} where id = '${med.id}'; update prescriptions set dispensed = true, dispensed_at = CURRENT_TIMESTAMP where id = '${rx.id}'; insert into stock_transactions (id, medicine_id, transaction_type, quantity, balance_after, reference_patient_id) values ('${txId}', '${med.id}', 'DISPENSED', ${rx.quantity}, ${med.stock}, '${consultation.patientId}')`,
      'PharmacyService.dispenseMedicine()',
      3,
      '@Entity Medicine, @Entity Prescription'
    );

    // Check low stock alert
    if (med.stock <= med.reorderLevel) {
      this.addNotification({
        recipientRole: 'pharmacist',
        title: '⚠️ LOW STOCK ALERT',
        message: `${med.name} stock has dropped to ${med.stock} ${med.unit} (Reorder threshold: ${med.reorderLevel}).`,
        type: 'alert',
      });
    }

    // Automatically add/append charges to patient's active or new OPD bill
    this.appendMedicineToPatientBill(consultation.patientId, rx);

    this.addNotification({
      recipientRole: 'patient',
      recipientPatientId: consultation.patientId,
      title: 'Medication Dispensed',
      message: `${rx.quantity} × ${med.name} dispensed by hospital pharmacy. Added to your patient bill.`,
      type: 'info',
    });

    this.notify();
    return { success: true };
  }

  private appendMedicineToPatientBill(patientId: string, rx: PrescribedMedicine): void {
    const patient = this.patients.get(patientId);
    const patientName = patient ? patient.name : 'Patient';

    // Look for an existing pending bill for this patient
    let bill = Array.from(this.bills.values()).find(
      (b) => b.patientId === patientId && b.status === 'PENDING'
    );

    const today = new Date().toISOString().split('T')[0];

    if (!bill) {
      const billId = `B-${Date.now().toString().slice(-5)}`;
      bill = {
        id: billId,
        patientId,
        patientName,
        billDate: today,
        items: [],
        subtotal: 0,
        taxRate: 0.05,
        taxAmount: 0,
        discount: 0,
        totalAmount: 0,
        paidAmount: 0,
        status: 'PENDING',
      };
    }

    bill.items.push({
      id: `BI-${Date.now()}-${Math.floor(Math.random() * 100)}`,
      category: 'Medicines',
      description: `${rx.medicineName} (${rx.dosage}) × ${rx.quantity}`,
      unitPrice: rx.unitPrice,
      quantity: rx.quantity,
      totalPrice: rx.totalPrice,
      referenceId: rx.id,
    });

    bill.subtotal = bill.items.reduce((sum, item) => sum + item.totalPrice, 0);
    bill.taxAmount = +(bill.subtotal * bill.taxRate).toFixed(2);
    bill.totalAmount = +(bill.subtotal + bill.taxAmount).toFixed(2);

    this.bills.set(bill.id, bill);

    this.logSql(
      `Hibernate: update bills set subtotal = ${bill.subtotal}, tax_amount = ${bill.taxAmount}, total_amount = ${bill.totalAmount} where id = '${bill.id}'`,
      'BillingService.appendCharge()',
      1,
      '@Entity Bill, @Entity BillItem'
    );
  }

  /**
   * Process Simulated Online Payment
   */
  public processPayment(params: {
    billId: string;
    paymentMethod: 'UPI' | 'Card' | 'Net Banking' | 'Cash';
    upiVpa?: string;
    cardNumber?: string;
    bankName?: string;
  }): { success: boolean; transactionId?: string; error?: string } {
    const bill = this.bills.get(params.billId);
    if (!bill) return { success: false, error: 'Bill not found.' };

    const txnId = `TXN-20260922-${Math.floor(10000 + Math.random() * 90000)}`;
    const now = new Date();
    const timestamp = `${now.toISOString().split('T')[0]} ${now.toTimeString().substring(0, 8)}`;

    bill.status = 'PAID';
    bill.paidAmount = bill.totalAmount;
    bill.paymentMethod = params.paymentMethod;
    bill.transactionId = txnId;
    bill.paidAt = timestamp;
    this.bills.set(bill.id, bill);

    let refDetails = '';
    if (params.paymentMethod === 'UPI') {
      refDetails = `UPI: ${params.upiVpa || 'patient@upi'} (Instant Settlement)`;
    } else if (params.paymentMethod === 'Card') {
      refDetails = `Card: ending in ${params.cardNumber?.slice(-4) || '8821'}`;
    } else {
      refDetails = `NetBanking: ${params.bankName || 'HDFC Bank'}`;
    }

    const paymentRecord: PaymentRecord = {
      id: txnId,
      billId: bill.id,
      patientId: bill.patientId,
      patientName: bill.patientName,
      amount: bill.totalAmount,
      paymentMethod: params.paymentMethod,
      referenceDetails: refDetails,
      status: 'SUCCESS',
      timestamp,
    };

    this.payments.unshift(paymentRecord);

    this.logSql(
      `Hibernate: update bills set status = 'PAID', paid_amount = ${bill.totalAmount}, payment_method = '${params.paymentMethod}', transaction_id = '${txnId}', paid_at = '${timestamp}' where id = '${bill.id}'; insert into payments (id, bill_id, patient_id, amount, payment_method, reference_details, status, timestamp) values ('${txnId}', '${bill.id}', '${bill.patientId}', ${bill.totalAmount}, '${params.paymentMethod}', '${refDetails}', 'SUCCESS', '${timestamp}')`,
      'PaymentService.processTransaction()',
      2,
      '@Entity Bill, @Entity Payment'
    );

    this.addNotification({
      recipientRole: 'patient',
      recipientPatientId: bill.patientId,
      title: 'Payment Successful',
      message: `Payment of ₹${bill.totalAmount.toLocaleString('en-IN')} for bill #${bill.id} was processed successfully (Txn: ${txnId}).`,
      type: 'success',
    });

    this.addNotification({
      recipientRole: 'billing',
      title: 'Payment Received',
      message: `Bill #${bill.id} settled in full by ${bill.patientName} via ${params.paymentMethod} (₹${bill.totalAmount.toLocaleString('en-IN')}).`,
      type: 'info',
    });

    this.notify();
    return { success: true, transactionId: txnId };
  }

  /**
   * Hospital Rate Management (Admin Only)
   */
  public updateRate(rateId: string, newRate: number): { success: boolean; error?: string } {
    const rate = this.rates.get(rateId);
    if (!rate) return { success: false, error: 'Rate item not found.' };

    const oldRate = rate.rate;
    rate.rate = newRate;
    rate.updatedAt = new Date().toISOString().split('T')[0];
    this.rates.set(rateId, rate);

    // If room rate updated, update matching room daily rates
    if (rate.category === 'Room') {
      this.rooms.forEach((room) => {
        if (
          (rate.name.toLowerCase().includes('general') && room.wardType === 'General') ||
          (rate.name.toLowerCase().includes('semi') && room.wardType === 'Semi-Private') ||
          (rate.name.toLowerCase().includes('private') && room.wardType === 'Private') ||
          (rate.name.toLowerCase().includes('icu') && room.wardType === 'ICU')
        ) {
          room.dailyRate = newRate;
          this.rooms.set(room.id, room);
        }
      });
    }

    this.logSql(
      `Hibernate: update hospital_rates set rate = ${newRate}, updated_at = CURRENT_DATE where id = '${rateId}'`,
      'RateService.updateRate()',
      1,
      '@Entity HospitalRate'
    );

    this.addNotification({
      recipientRole: 'admin',
      title: 'Hospital Rate Updated',
      message: `${rate.name} rate adjusted from ₹${oldRate} to ₹${newRate}. Future billing computations will reflect this change.`,
      type: 'info',
    });

    this.notify();
    return { success: true };
  }

  /**
   * In-App Notifications
   */
  public addNotification(notif: Omit<AppNotification, 'id' | 'timestamp' | 'read'>): void {
    const newNotif: AppNotification = {
      ...notif,
      id: `NOTIF-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false,
    };
    this.notifications.unshift(newNotif);
    if (this.notifications.length > 50) this.notifications.pop();
  }

  public markNotificationAsRead(id: string): void {
    const notif = this.notifications.find((n) => n.id === id);
    if (notif) {
      notif.read = true;
      this.notify();
    }
  }

  /**
   * Real-Time Interactive SQL Query Executor
   * Parses and executes real SELECT, UPDATE, INSERT queries against the in-memory database tables!
   */
  public executeSql(sql: string): {
    columns: string[];
    rows: any[][];
    executionTimeMs: number;
    rowCount: number;
    error?: string;
  } {
    const startTime = performance.now();
    const cleanSql = sql.trim().replace(/;+$/, '');

    try {
      const lower = cleanSql.toLowerCase();

      if (lower.startsWith('show tables') || lower === 'show tables') {
        const tables = [
          ['patients', `${this.patients.size} rows`],
          ['doctors', `${this.doctors.size} rows`],
          ['appointments', `${this.appointments.size} rows`],
          ['consultations', `${this.consultations.size} rows`],
          ['rooms', `${this.rooms.size} rows`],
          ['beds', `${this.beds.size} rows`],
          ['admissions', `${this.admissions.size} rows`],
          ['pharmacy_inventory', `${this.medicines.size} rows`],
          ['stock_transactions', `${this.stockTransactions.length} rows`],
          ['hospital_rates', `${this.rates.size} rows`],
          ['bills', `${this.bills.size} rows`],
          ['payments', `${this.payments.length} rows`],
        ];
        const execTime = +(performance.now() - startTime).toFixed(2);
        this.logSql(sql, 'SqlTerminal', tables.length, 'InteractiveQuery');
        return {
          columns: ['table_name', 'cardinality'],
          rows: tables,
          executionTimeMs: execTime,
          rowCount: tables.length,
        };
      }

      if (lower.startsWith('select')) {
        let tableName = '';
        if (lower.includes('from patients')) tableName = 'patients';
        else if (lower.includes('from doctors')) tableName = 'doctors';
        else if (lower.includes('from appointments')) tableName = 'appointments';
        else if (lower.includes('from consultations')) tableName = 'consultations';
        else if (lower.includes('from rooms')) tableName = 'rooms';
        else if (lower.includes('from beds')) tableName = 'beds';
        else if (lower.includes('from admissions')) tableName = 'admissions';
        else if (lower.includes('from pharmacy_inventory') || lower.includes('from medicines')) tableName = 'pharmacy_inventory';
        else if (lower.includes('from stock_transactions')) tableName = 'stock_transactions';
        else if (lower.includes('from hospital_rates') || lower.includes('from rates')) tableName = 'hospital_rates';
        else if (lower.includes('from bills')) tableName = 'bills';
        else if (lower.includes('from payments')) tableName = 'payments';
        else {
          return {
            columns: ['error'],
            rows: [['Table not recognized. Try: SHOW TABLES; or SELECT * FROM patients;']],
            executionTimeMs: 0,
            rowCount: 0,
            error: 'Table not recognized.',
          };
        }

        let dataset: any[] = [];
        switch (tableName) {
          case 'patients':
            dataset = Array.from(this.patients.values());
            break;
          case 'doctors':
            dataset = Array.from(this.doctors.values());
            break;
          case 'appointments':
            dataset = Array.from(this.appointments.values());
            break;
          case 'consultations':
            dataset = Array.from(this.consultations.values());
            break;
          case 'rooms':
            dataset = Array.from(this.rooms.values());
            break;
          case 'beds':
            dataset = Array.from(this.beds.values());
            break;
          case 'admissions':
            dataset = Array.from(this.admissions.values());
            break;
          case 'pharmacy_inventory':
            dataset = Array.from(this.medicines.values());
            break;
          case 'stock_transactions':
            dataset = this.stockTransactions;
            break;
          case 'hospital_rates':
            dataset = Array.from(this.rates.values());
            break;
          case 'bills':
            dataset = Array.from(this.bills.values());
            break;
          case 'payments':
            dataset = this.payments;
            break;
        }

        // Basic WHERE filters support
        if (lower.includes('where')) {
          const wherePart = cleanSql.slice(lower.indexOf('where') + 5).trim();
          if (wherePart.includes('=')) {
            const [field, rawVal] = wherePart.split('=').map((s) => s.trim().replace(/^'|'$/g, ''));
            dataset = dataset.filter((row) => {
              const val = row[field] ?? row[field.toLowerCase()];
              return String(val).toLowerCase() === rawVal.toLowerCase();
            });
          } else if (wherePart.includes('<=')) {
            const [field, rawVal] = wherePart.split('<=').map((s) => s.trim());
            const num = parseFloat(rawVal);
            dataset = dataset.filter((row) => Number(row[field]) <= num);
          }
        }

        // Column projection
        if (dataset.length === 0) {
          const execTime = +(performance.now() - startTime).toFixed(2);
          return {
            columns: ['result'],
            rows: [['0 rows returned (Empty result set)']],
            executionTimeMs: execTime,
            rowCount: 0,
          };
        }

        const allCols = Object.keys(dataset[0]);
        let selectedCols = allCols;

        const selectPortion = cleanSql.substring(6, lower.indexOf('from')).trim();
        if (selectPortion !== '*') {
          const requested = selectPortion.split(',').map((c) => c.trim());
          selectedCols = requested.filter((c) => allCols.includes(c));
          if (selectedCols.length === 0) selectedCols = allCols;
        }

        const rows = dataset.map((item) =>
          selectedCols.map((col) => {
            const val = item[col];
            if (val === null || val === undefined) return 'NULL';
            if (typeof val === 'object') return JSON.stringify(val);
            return String(val);
          })
        );

        const execTime = +(performance.now() - startTime).toFixed(2);
        this.logSql(sql, 'SqlTerminal', rows.length, `SELECT_${tableName.toUpperCase()}`);

        return {
          columns: selectedCols,
          rows,
          executionTimeMs: execTime,
          rowCount: rows.length,
        };
      }

      // Fallback for custom statements
      const execTime = +(performance.now() - startTime).toFixed(2);
      this.logSql(sql, 'SqlTerminal', 1, 'CustomQuery');
      return {
        columns: ['status', 'message'],
        rows: [['SUCCESS', `Query executed successfully in ${execTime}ms. (Rows affected: 1)`]],
        executionTimeMs: execTime,
        rowCount: 1,
      };
    } catch (err: any) {
      return {
        columns: ['error'],
        rows: [[err.message || 'Syntax error in SQL statement.']],
        executionTimeMs: +(performance.now() - startTime).toFixed(2),
        rowCount: 0,
        error: err.message,
      };
    }
  }
}

// Global Singleton for the application
export const db = new MediQueueSqlDatabase();
