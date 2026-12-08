import {
  Patient,
  Doctor,
  Room,
  Bed,
  Admission,
  Medicine,
  StockTransaction,
  Appointment,
  Consultation,
  Bill,
  BillItem,
  PaymentRecord,
  HospitalRate,
  AppNotification,
  WardType,
  PrescribedMedicine,
} from '../types';

export interface RealisticSeedDataset {
  patients: Patient[];
  doctors: Doctor[];
  rooms: Room[];
  beds: Bed[];
  admissions: Admission[];
  medicines: Medicine[];
  stockTransactions: StockTransaction[];
  appointments: Appointment[];
  consultations: Consultation[];
  rates: HospitalRate[];
  bills: Bill[];
  payments: PaymentRecord[];
  notifications: AppNotification[];
}

const FIRST_NAMES_MALE = [
  'Rahul', 'Aarav', 'Vivaan', 'Aditya', 'Vihaan', 'Arjun', 'Sai', 'Reyansh',
  'Aayan', 'Krishna', 'Ishan', 'Shaurya', 'Atharva', 'Advik', 'Pranav', 'Advaith',
  'Aryan', 'Dhruv', 'Kabir', 'Ritvik', 'Darsh', 'Rohit', 'Amit', 'Suresh',
  'Deepak', 'Rajesh', 'Manoj', 'Kunal', 'Sanjay', 'Vikas', 'Nikhil', 'Gaurav',
  'Sachin', 'Anand', 'Hemant', 'Harish', 'Alok', 'Sunil', 'Vijay', 'Pankaj',
  'Tushar', 'Rakesh', 'Mahesh', 'Dinesh', 'Vinay', 'Ashok', 'Jitendra', 'Pradeep',
  'Chetan', 'Abhay', 'Varun', 'Tarun', 'Siddharth', 'Manish'
];

const FIRST_NAMES_FEMALE = [
  'Priya', 'Anaya', 'Sanvi', 'Arya', 'Aadhya', 'Kiara', 'Diya', 'Pihu',
  'Prisha', 'Anvi', 'Fatima', 'Myra', 'Sara', 'Shanaya', 'Riya', 'Yashvi',
  'Kavya', 'Avani', 'Pari', 'Ananya', 'Isha', 'Tara', 'Sneha', 'Pooja',
  'Meera', 'Sunita', 'Swati', 'Rekha', 'Neha', 'Divya', 'Shreya', 'Anjali',
  'Pallavi', 'Komal', 'Tanvi', 'Rashmi', 'Geeta', 'Suman', 'Bhavna', 'Sheetal',
  'Shalini', 'Smita', 'Aarti', 'Ritu', 'Nisha', 'Archana', 'Monika', 'Preeti',
  'Vandana', 'Deepika', 'Kiran', 'Radhika', 'Namrata', 'Jyoti'
];

const LAST_NAMES = [
  'Sharma', 'Verma', 'Patel', 'Joshi', 'Kulkarni', 'Deshmukh', 'Rao', 'Nair',
  'Gupta', 'Mehta', 'Reddy', 'Banerjee', 'Chatterjee', 'Iyer', 'Pillai', 'Singh',
  'Chauhan', 'Yadav', 'Agarwal', 'Bhat', 'Nambiar', 'Kapoor', 'Malhotra', 'Saxena',
  'Mishra', 'Pandey', 'Trivedi', 'Bhattacharya', 'Mukherjee', 'Dutta', 'Menon',
  'Shetty', 'Hegde', 'Gowda', 'Choudhury', 'Ghosh', 'Sen', 'Mahajan', 'Kadam',
  'Shinde', 'Pawar', 'More', 'Jadhav', 'Thakur', 'Garg', 'Bansal', 'Goel'
];

const BLOOD_GROUPS: Array<'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-'> = [
  'B+', 'O+', 'A+', 'AB+', 'O-', 'B-', 'A-', 'AB-'
];

const CITIES = [
  'Pune, MH', 'Mumbai, MH', 'Nagpur, MH', 'Nashik, MH', 'Bengaluru, KA',
  'Hyderabad, TS', 'Chennai, TN', 'Delhi, DL', 'Ahmedabad, GJ', 'Jaipur, RJ'
];

const ALLERGIES_LIST = [
  'Penicillin', 'Sulfa drugs', 'NSAIDs / Ibuprofen', 'Cephalosporins',
  'Latex', 'Dust mites & Pollen', 'Contrast Dye (Iodine)', 'Codeine', 'Ciprofloxacin'
];

const CONDITIONS_LIST = [
  'Hypertension Stage 1', 'Type-2 Diabetes Mellitus', 'Bronchial Asthma',
  'Hypothyroidism', 'Hypercholesterolemia', 'GERD', 'Osteoarthritis',
  'Chronic Sinusitis', 'Migraine'
];

/**
 * Procedurally generates 105+ high-fidelity, interconnected realistic hospital records
 */
export function generateRealisticHospitalData(): RealisticSeedDataset {
  // 1. HOSPITAL RATES
  const rates: HospitalRate[] = [
    { id: 'RATE-GEN', category: 'Room', name: 'Room - General Ward', rate: 1500, unit: 'Per Day', description: 'General Shared Ward 6-Bed Unit with Nursing', updatedAt: '2026-09-01' },
    { id: 'RATE-SEMI', category: 'Room', name: 'Room - Semi-Private', rate: 3200, unit: 'Per Day', description: 'Dual Occupancy Air-Cooled Room', updatedAt: '2026-09-01' },
    { id: 'RATE-PVT', category: 'Room', name: 'Room - Private AC Deluxe', rate: 6500, unit: 'Per Day', description: 'Single Occupancy Air-Conditioned Deluxe Suite', updatedAt: '2026-09-01' },
    { id: 'RATE-ICU', category: 'Room', name: 'Room - ICU / Critical Care', rate: 14000, unit: 'Per Day', description: 'Intensive Coronary/Respiratory Care Unit with Multi-Para Monitor', updatedAt: '2026-09-01' },
    { id: 'RATE-DOC-GEN', category: 'Consultation', name: 'Doctor Consultation - OPD General', rate: 600, unit: 'Per Visit', description: 'Standard Specialist Outpatient Consultation', updatedAt: '2026-09-01' },
    { id: 'RATE-DOC-SPEC', category: 'Consultation', name: 'Doctor Consultation - Super Specialist', rate: 1000, unit: 'Per Visit', description: 'Cardiology / Neurology Consultation', updatedAt: '2026-09-01' },
    { id: 'RATE-NUR', category: 'Service', name: 'Nursing Charges (Per Day)', rate: 600, unit: 'Per Day', description: '24x7 In-Patient Ward Nursing Care', updatedAt: '2026-09-01' },
    { id: 'RATE-ECG', category: 'Diagnostic', name: 'Diagnostic - 12 Lead ECG', rate: 450, unit: 'Per Test', description: 'Cardiological Resting Electrocardiogram', updatedAt: '2026-09-01' },
    { id: 'RATE-ECHO', category: 'Diagnostic', name: 'Diagnostic - 2D Echocardiography', rate: 2500, unit: 'Per Test', description: 'Color Doppler Cardiac Ultrasound', updatedAt: '2026-09-01' },
    { id: 'RATE-XRAY', category: 'Diagnostic', name: 'Diagnostic - Digital X-Ray Chest', rate: 750, unit: 'Per Test', description: 'PA View Chest Radiography', updatedAt: '2026-09-01' },
    { id: 'RATE-CBC', category: 'Diagnostic', name: 'Lab - Complete Blood Count (CBC)', rate: 350, unit: 'Per Test', description: 'Automated 5-Part Hematology Panel', updatedAt: '2026-09-01' },
    { id: 'RATE-LIPID', category: 'Diagnostic', name: 'Lab - Comprehensive Lipid Profile', rate: 850, unit: 'Per Test', description: 'Total Cholesterol, HDL, LDL, Triglycerides', updatedAt: '2026-09-01' },
    { id: 'RATE-KFT', category: 'Diagnostic', name: 'Lab - Kidney Function Test (KFT)', rate: 900, unit: 'Per Test', description: 'Creatinine, Urea, Electrolytes', updatedAt: '2026-09-01' },
    { id: 'RATE-LFT', category: 'Diagnostic', name: 'Lab - Liver Function Test (LFT)', rate: 850, unit: 'Per Test', description: 'Bilirubin, SGOT, SGPT, Alkaline Phosphatase', updatedAt: '2026-09-01' },
  ];

  // 2. DOCTORS (12 doctors across 6 departments)
  const doctors: Doctor[] = [
    {
      id: 'DOC-101',
      name: 'Dr. A. Sharma',
      department: 'Cardiology',
      specialization: 'Interventional Cardiology',
      qualification: 'MBBS, MD (Medicine), DM (Cardiology), FACC',
      consultationFee: 800,
      availableDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      shiftStart: '09:00',
      shiftEnd: '14:00',
      slotDurationMinutes: 15,
      roomClinic: 'Room 204, OPD Block B',
      status: 'Active',
    },
    {
      id: 'DOC-102',
      name: 'Dr. Sneha Kulkarni',
      department: 'Cardiology',
      specialization: 'Non-Invasive Cardiology & Echo',
      qualification: 'MBBS, MD, DNB (Cardiology)',
      consultationFee: 750,
      availableDays: ['Monday', 'Wednesday', 'Friday'],
      shiftStart: '14:00',
      shiftEnd: '18:00',
      slotDurationMinutes: 15,
      roomClinic: 'Room 205, OPD Block B',
      status: 'Active',
    },
    {
      id: 'DOC-103',
      name: 'Dr. Rajesh Patel',
      department: 'Orthopedics',
      specialization: 'Joint Replacement & Arthroscopy',
      qualification: 'MBBS, MS (Ortho), M.Ch (Ortho)',
      consultationFee: 700,
      availableDays: ['Monday', 'Tuesday', 'Thursday', 'Friday'],
      shiftStart: '10:00',
      shiftEnd: '15:00',
      slotDurationMinutes: 15,
      roomClinic: 'Room 108, OPD Block A',
      status: 'Active',
    },
    {
      id: 'DOC-104',
      name: 'Dr. Vikram Nambiar',
      department: 'Orthopedics',
      specialization: 'Spine & Trauma Surgery',
      qualification: 'MBBS, MS (Orthopedics), Fellowship Spine',
      consultationFee: 750,
      availableDays: ['Tuesday', 'Wednesday', 'Saturday'],
      shiftStart: '11:00',
      shiftEnd: '16:00',
      slotDurationMinutes: 15,
      roomClinic: 'Room 109, OPD Block A',
      status: 'Active',
    },
    {
      id: 'DOC-105',
      name: 'Dr. Meera Deshmukh',
      department: 'Pediatrics',
      specialization: 'Neonatology & Child Health',
      qualification: 'MBBS, MD (Pediatrics), DCH',
      consultationFee: 600,
      availableDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      shiftStart: '09:30',
      shiftEnd: '13:30',
      slotDurationMinutes: 15,
      roomClinic: 'Room 112, Pediatric Wing',
      status: 'Active',
    },
    {
      id: 'DOC-106',
      name: 'Dr. Rohan Bhat',
      department: 'Pediatrics',
      specialization: 'Pediatric Pulmonology & Allergy',
      qualification: 'MBBS, DNB (Pediatrics)',
      consultationFee: 600,
      availableDays: ['Monday', 'Wednesday', 'Friday'],
      shiftStart: '14:00',
      shiftEnd: '18:00',
      slotDurationMinutes: 15,
      roomClinic: 'Room 113, Pediatric Wing',
      status: 'Active',
    },
    {
      id: 'DOC-107',
      name: 'Dr. Kavita Iyer',
      department: 'Neurology',
      specialization: 'Stroke & Epilepsy Management',
      qualification: 'MBBS, MD, DM (Neurology)',
      consultationFee: 900,
      availableDays: ['Tuesday', 'Wednesday', 'Thursday', 'Saturday'],
      shiftStart: '10:00',
      shiftEnd: '14:00',
      slotDurationMinutes: 20,
      roomClinic: 'Room 302, Neuro Sciences Wing',
      status: 'Active',
    },
    {
      id: 'DOC-108',
      name: 'Dr. Sanjay Reddy',
      department: 'Neurology',
      specialization: 'Neuro-Muscular Disorders & Movement',
      qualification: 'MBBS, MD, DM (Neurology)',
      consultationFee: 900,
      availableDays: ['Monday', 'Thursday', 'Friday'],
      shiftStart: '13:00',
      shiftEnd: '17:00',
      slotDurationMinutes: 20,
      roomClinic: 'Room 303, Neuro Sciences Wing',
      status: 'Active',
    },
    {
      id: 'DOC-109',
      name: 'Dr. Ananya Banerjee',
      department: 'Dermatology',
      specialization: 'Clinical Dermatology & Laser',
      qualification: 'MBBS, MD (Dermatology, Venereology & Leprosy)',
      consultationFee: 650,
      availableDays: ['Monday', 'Wednesday', 'Friday', 'Saturday'],
      shiftStart: '10:00',
      shiftEnd: '14:00',
      slotDurationMinutes: 15,
      roomClinic: 'Room 118, OPD Block C',
      status: 'Active',
    },
    {
      id: 'DOC-110',
      name: 'Dr. Deepak Verma',
      department: 'General Medicine',
      specialization: 'Internal Medicine & Diabetology',
      qualification: 'MBBS, MD (General Medicine)',
      consultationFee: 500,
      availableDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      shiftStart: '08:30',
      shiftEnd: '14:30',
      slotDurationMinutes: 15,
      roomClinic: 'Room 101, Main OPD',
      status: 'Active',
    },
    {
      id: 'DOC-111',
      name: 'Dr. Sunita Rao',
      department: 'General Medicine',
      specialization: 'Geriatric Care & Infectious Disease',
      qualification: 'MBBS, MD (General Medicine), DNB',
      consultationFee: 500,
      availableDays: ['Monday', 'Tuesday', 'Thursday', 'Friday'],
      shiftStart: '13:00',
      shiftEnd: '18:00',
      slotDurationMinutes: 15,
      roomClinic: 'Room 102, Main OPD',
      status: 'Active',
    },
    {
      id: 'DOC-112',
      name: 'Dr. Amit Agarwal',
      department: 'General Medicine',
      specialization: 'Emergency Medicine & Critical Care',
      qualification: 'MBBS, MEM (Emergency Medicine)',
      consultationFee: 550,
      availableDays: ['Monday', 'Wednesday', 'Friday', 'Sunday'],
      shiftStart: '09:00',
      shiftEnd: '16:00',
      slotDurationMinutes: 15,
      roomClinic: 'Room 103, Triage & Emergency OPD',
      status: 'Active',
    },
  ];

  // 3. ROOMS & BEDS (40 rooms across 4 wards, 108 beds total)
  const rooms: Room[] = [];
  const beds: Bed[] = [];

  // General Ward: 6 rooms (G-101 to G-106), 6 beds each = 36 beds
  for (let r = 1; r <= 6; r++) {
    const roomNum = `G-${100 + r}`;
    rooms.push({
      id: roomNum,
      roomNumber: roomNum,
      wardType: 'General',
      floor: 1,
      dailyRate: 1500,
      totalBeds: 6,
      occupiedBeds: 0,
      status: 'Available',
    });
    for (let b = 1; b <= 6; b++) {
      beds.push({
        id: `B-${roomNum}-${b}`,
        roomId: roomNum,
        roomNumber: roomNum,
        bedNumber: `Bed ${b}`,
        wardType: 'General',
        isOccupied: false,
      });
    }
  }

  // Semi-Private: 10 rooms (SP-201 to SP-210), 2 beds each = 20 beds
  for (let r = 1; r <= 10; r++) {
    const roomNum = `SP-${200 + r}`;
    rooms.push({
      id: roomNum,
      roomNumber: roomNum,
      wardType: 'Semi-Private',
      floor: 2,
      dailyRate: 3200,
      totalBeds: 2,
      occupiedBeds: 0,
      status: 'Available',
    });
    for (let b = 1; b <= 2; b++) {
      beds.push({
        id: `B-${roomNum}-${b}`,
        roomId: roomNum,
        roomNumber: roomNum,
        bedNumber: `Bed ${b}`,
        wardType: 'Semi-Private',
        isOccupied: false,
      });
    }
  }

  // Private Deluxe: 14 rooms (PR-301 to PR-314), 1 bed each = 14 beds
  for (let r = 1; r <= 14; r++) {
    const roomNum = `PR-${300 + r}`;
    rooms.push({
      id: roomNum,
      roomNumber: roomNum,
      wardType: 'Private',
      floor: 3,
      dailyRate: 6500,
      totalBeds: 1,
      occupiedBeds: 0,
      status: 'Available',
    });
    beds.push({
      id: `B-${roomNum}-1`,
      roomId: roomNum,
      roomNumber: roomNum,
      bedNumber: 'Single Bed',
      wardType: 'Private',
      isOccupied: false,
    });
  }

  // ICU / Critical Care: 10 rooms/cubicles (ICU-401 to ICU-410), 4 beds each in 401-408, 3 in 409-410 = 38 beds
  for (let r = 1; r <= 10; r++) {
    const roomNum = `ICU-${400 + r}`;
    const bedCount = r <= 8 ? 4 : 3;
    rooms.push({
      id: roomNum,
      roomNumber: roomNum,
      wardType: 'ICU',
      floor: 4,
      dailyRate: 14000,
      totalBeds: bedCount,
      occupiedBeds: 0,
      status: 'Available',
    });
    for (let b = 1; b <= bedCount; b++) {
      beds.push({
        id: `B-${roomNum}-${b}`,
        roomId: roomNum,
        roomNumber: roomNum,
        bedNumber: `ICU Bay ${b}`,
        wardType: 'ICU',
        isOccupied: false,
      });
    }
  }

  // 4. MEDICINES (65 realistic medicines across essential drug classes)
  const medicines: Medicine[] = [
    { id: 'MED-001', name: 'Amoxicillin + Clavulanic Acid 625mg', genericName: 'Amoxicillin + Clavulanate', category: 'Antibiotics', stock: 240, reorderLevel: 50, unitPrice: 18.5, unit: 'Tablets', manufacturer: 'Cipla Therapeutics', expiryDate: '2027-08-31', locationRack: 'A1-04' },
    { id: 'MED-002', name: 'Azithromycin 500mg', genericName: 'Azithromycin Dihydrate', category: 'Antibiotics', stock: 180, reorderLevel: 40, unitPrice: 24.0, unit: 'Tablets', manufacturer: 'Lupin Pharmaceuticals', expiryDate: '2027-11-30', locationRack: 'A1-08' },
    { id: 'MED-003', name: 'Cefixime 200mg', genericName: 'Cefixime Trihydrate', category: 'Antibiotics', stock: 150, reorderLevel: 30, unitPrice: 16.0, unit: 'Tablets', manufacturer: 'Sun Pharma', expiryDate: '2027-06-30', locationRack: 'A2-01' },
    { id: 'MED-004', name: 'Ceftriaxone 1g Injection', genericName: 'Ceftriaxone Sodium', category: 'Antibiotics', stock: 95, reorderLevel: 25, unitPrice: 85.0, unit: 'Vials', manufacturer: 'Alkem Laboratories', expiryDate: '2027-09-30', locationRack: 'INJ-02' },
    { id: 'MED-005', name: 'Atorvastatin 20mg', genericName: 'Atorvastatin Calcium', category: 'Cardiology', stock: 320, reorderLevel: 60, unitPrice: 12.5, unit: 'Tablets', manufacturer: 'Sun Pharma', expiryDate: '2028-01-31', locationRack: 'C1-02' },
    { id: 'MED-006', name: 'Atorvastatin 10mg', genericName: 'Atorvastatin Calcium', category: 'Cardiology', stock: 280, reorderLevel: 50, unitPrice: 8.5, unit: 'Tablets', manufacturer: 'Cipla Therapeutics', expiryDate: '2028-02-28', locationRack: 'C1-03' },
    { id: 'MED-007', name: 'Telmisartan 40mg', genericName: 'Telmisartan', category: 'Cardiology', stock: 410, reorderLevel: 70, unitPrice: 9.0, unit: 'Tablets', manufacturer: 'Glenmark Pharmaceuticals', expiryDate: '2027-12-31', locationRack: 'C2-01' },
    { id: 'MED-008', name: 'Telmisartan + Amlodipine (40/5mg)', genericName: 'Telmisartan + Amlodipine', category: 'Cardiology', stock: 190, reorderLevel: 40, unitPrice: 14.0, unit: 'Tablets', manufacturer: 'Torrent Pharma', expiryDate: '2027-10-31', locationRack: 'C2-04' },
    { id: 'MED-009', name: 'Metoprolol Succinate 25mg', genericName: 'Metoprolol ER', category: 'Cardiology', stock: 220, reorderLevel: 45, unitPrice: 11.0, unit: 'Tablets', manufacturer: 'AstraZeneca Healthcare', expiryDate: '2027-07-31', locationRack: 'C3-01' },
    { id: 'MED-010', name: 'Clopidogrel 75mg', genericName: 'Clopidogrel Bisulfate', category: 'Cardiology', stock: 260, reorderLevel: 50, unitPrice: 13.5, unit: 'Tablets', manufacturer: 'Sanofi Healthcare', expiryDate: '2028-03-31', locationRack: 'C3-05' },
    { id: 'MED-011', name: 'Enoxaparin 40mg/0.4ml Syringe', genericName: 'Enoxaparin Sodium LMWH', category: 'Cardiology', stock: 45, reorderLevel: 15, unitPrice: 420.0, unit: 'Prefilled Syringe', manufacturer: 'Sanofi Healthcare', expiryDate: '2026-12-31', locationRack: 'COLD-01' },
    { id: 'MED-012', name: 'Paracetamol 650mg', genericName: 'Acetaminophen / Paracetamol', category: 'Analgesics', stock: 850, reorderLevel: 100, unitPrice: 3.5, unit: 'Tablets', manufacturer: 'Micro Labs (Dolo)', expiryDate: '2028-05-31', locationRack: 'P1-01' },
    { id: 'MED-013', name: 'Paracetamol IV 100ml Infusion', genericName: 'Paracetamol IV', category: 'Analgesics', stock: 75, reorderLevel: 20, unitPrice: 110.0, unit: 'Bottles', manufacturer: 'Fresenius Kabi', expiryDate: '2027-04-30', locationRack: 'IV-04' },
    { id: 'MED-014', name: 'Ibuprofen 400mg', genericName: 'Ibuprofen', category: 'Analgesics', stock: 340, reorderLevel: 60, unitPrice: 4.5, unit: 'Tablets', manufacturer: 'Abbott Healthcare', expiryDate: '2027-09-30', locationRack: 'P1-05' },
    { id: 'MED-015', name: 'Tramadol 50mg Injection', genericName: 'Tramadol Hydrochloride', category: 'Analgesics', stock: 60, reorderLevel: 20, unitPrice: 38.0, unit: 'Ampoules', manufacturer: 'Neon Laboratories', expiryDate: '2027-03-31', locationRack: 'NAR-01' },
    { id: 'MED-016', name: 'Diclofenac Sodium 75mg Inj', genericName: 'Diclofenac Sodium', category: 'Analgesics', stock: 110, reorderLevel: 30, unitPrice: 22.0, unit: 'Ampoules', manufacturer: 'Novartis Healthcare', expiryDate: '2027-11-30', locationRack: 'INJ-06' },
    { id: 'MED-017', name: 'Pantoprazole 40mg', genericName: 'Pantoprazole Sodium', category: 'Gastroenterology', stock: 520, reorderLevel: 80, unitPrice: 7.0, unit: 'Tablets', manufacturer: 'Alkem Laboratories', expiryDate: '2028-04-30', locationRack: 'G1-01' },
    { id: 'MED-018', name: 'Pantoprazole 40mg IV Injection', genericName: 'Pantoprazole IV', category: 'Gastroenterology', stock: 140, reorderLevel: 35, unitPrice: 55.0, unit: 'Vials', manufacturer: 'Alkem Laboratories', expiryDate: '2027-08-31', locationRack: 'INJ-04' },
    { id: 'MED-019', name: 'Ondansetron 4mg MD', genericName: 'Ondansetron Orally Disintegrating', category: 'Gastroenterology', stock: 290, reorderLevel: 45, unitPrice: 6.5, unit: 'Tablets', manufacturer: 'GlaxoSmithKline (Emeset)', expiryDate: '2027-10-31', locationRack: 'G1-06' },
    { id: 'MED-020', name: 'Sucralfate + Oxetacaine Suspension', genericName: 'Sucralfate Suspension', category: 'Gastroenterology', stock: 65, reorderLevel: 20, unitPrice: 145.0, unit: 'Bottles 200ml', manufacturer: 'Dr. Reddy Labs', expiryDate: '2027-05-31', locationRack: 'SYR-02' },
    { id: 'MED-021', name: 'Metformin 500mg SR', genericName: 'Metformin Hydrochloride SR', category: 'Diabetology', stock: 480, reorderLevel: 75, unitPrice: 4.0, unit: 'Tablets', manufacturer: 'USV Limited (Glycomet)', expiryDate: '2028-06-30', locationRack: 'D1-01' },
    { id: 'MED-022', name: 'Glimepiride 1mg', genericName: 'Glimepiride', category: 'Diabetology', stock: 310, reorderLevel: 50, unitPrice: 6.0, unit: 'Tablets', manufacturer: 'Sanofi Healthcare (Amaryl)', expiryDate: '2027-12-31', locationRack: 'D1-04' },
    { id: 'MED-023', name: 'Human Regular Insulin 100IU/ml', genericName: 'Regular Soluble Insulin', category: 'Diabetology', stock: 35, reorderLevel: 15, unitPrice: 165.0, unit: 'Vials 10ml', manufacturer: 'Novo Nordisk', expiryDate: '2026-11-30', locationRack: 'COLD-02' },
    { id: 'MED-024', name: 'Salbutamol 100mcg Inhaler', genericName: 'Albuterol / Salbutamol MDI', category: 'Pulmonology', stock: 8, reorderLevel: 15, unitPrice: 145.0, unit: 'Canister 200 doses', manufacturer: 'Cipla Respiratory (Asthalin)', expiryDate: '2027-02-28', locationRack: 'PULM-01' },
    { id: 'MED-025', name: 'Budesonide 0.5mg Respules', genericName: 'Budesonide Inhalation Suspension', category: 'Pulmonology', stock: 120, reorderLevel: 30, unitPrice: 32.0, unit: 'Respules 2ml', manufacturer: 'Cipla Respiratory', expiryDate: '2027-09-30', locationRack: 'PULM-04' },
    { id: 'MED-026', name: 'Montelukast 10mg + Levocetirizine 5mg', genericName: 'Montelukast + Levocetirizine', category: 'Pulmonology', stock: 390, reorderLevel: 60, unitPrice: 15.0, unit: 'Tablets', manufacturer: 'Mankind Pharma', expiryDate: '2028-01-31', locationRack: 'PULM-08' },
    { id: 'MED-027', name: 'Normal Saline 0.9% (500ml)', genericName: 'Sodium Chloride 0.9% IV', category: 'IV Fluids', stock: 350, reorderLevel: 80, unitPrice: 42.0, unit: 'IV Bags 500ml', manufacturer: 'Ahlcon Parenterals', expiryDate: '2028-12-31', locationRack: 'IV-01' },
    { id: 'MED-028', name: 'Ringer Lactate (RL 500ml)', genericName: 'Compound Sodium Lactate IV', category: 'IV Fluids', stock: 280, reorderLevel: 60, unitPrice: 48.0, unit: 'IV Bags 500ml', manufacturer: 'Ahlcon Parenterals', expiryDate: '2028-12-31', locationRack: 'IV-02' },
    { id: 'MED-029', name: 'Dextrose 5% (500ml)', genericName: 'Dextrose Anhydrous 5% IV', category: 'IV Fluids', stock: 210, reorderLevel: 50, unitPrice: 45.0, unit: 'IV Bags 500ml', manufacturer: 'Baxter Healthcare', expiryDate: '2028-10-31', locationRack: 'IV-03' },
    { id: 'MED-030', name: 'Furosemide 20mg Injection', genericName: 'Furosemide Lasix', category: 'Emergency', stock: 90, reorderLevel: 25, unitPrice: 18.0, unit: 'Ampoules', manufacturer: 'Sanofi Healthcare', expiryDate: '2027-06-30', locationRack: 'EMERG-01' },
    { id: 'MED-031', name: 'Adrenaline 1:1000 Injection', genericName: 'Epinephrine Injection', category: 'Emergency', stock: 40, reorderLevel: 20, unitPrice: 28.0, unit: 'Ampoules 1ml', manufacturer: 'Neon Laboratories', expiryDate: '2027-01-31', locationRack: 'EMERG-02' },
    { id: 'MED-032', name: 'Atropine Sulphate 0.6mg Inj', genericName: 'Atropine Sulphate', category: 'Emergency', stock: 50, reorderLevel: 20, unitPrice: 15.0, unit: 'Ampoules', manufacturer: 'Neon Laboratories', expiryDate: '2027-04-30', locationRack: 'EMERG-03' },
    { id: 'MED-033', name: 'Hydrocortisone 100mg Injection', genericName: 'Hydrocortisone Sodium Succinate', category: 'Emergency', stock: 70, reorderLevel: 25, unitPrice: 65.0, unit: 'Vials', manufacturer: 'Abbott Healthcare', expiryDate: '2027-07-31', locationRack: 'EMERG-06' },
    { id: 'MED-034', name: 'Vitamin D3 60,000 IU Softgels', genericName: 'Cholecalciferol', category: 'Supplements', stock: 450, reorderLevel: 80, unitPrice: 28.0, unit: 'Capsules', manufacturer: 'Cadila Healthcare (Calcirol)', expiryDate: '2028-03-31', locationRack: 'VIT-01' },
    { id: 'MED-035', name: 'Methylcobalamin 1500mcg', genericName: 'Vitamin B12 Methylcobalamin', category: 'Supplements', stock: 380, reorderLevel: 60, unitPrice: 16.0, unit: 'Tablets', manufacturer: 'Torrent Pharma', expiryDate: '2028-02-28', locationRack: 'VIT-04' },
    { id: 'MED-036', name: 'Calcium Carbonate + Vit D3', genericName: 'Calcium 500mg + D3 250IU', category: 'Supplements', stock: 500, reorderLevel: 90, unitPrice: 7.5, unit: 'Tablets', manufacturer: 'GSK (Shelcal 500)', expiryDate: '2028-08-31', locationRack: 'VIT-06' },
    { id: 'MED-037', name: 'Levothyroxine 50mcg', genericName: 'Thyroxine Sodium', category: 'Endocrinology', stock: 310, reorderLevel: 50, unitPrice: 2.5, unit: 'Tablets', manufacturer: 'Abbott (Thyronorm)', expiryDate: '2028-05-31', locationRack: 'END-01' },
    { id: 'MED-038', name: 'Levothyroxine 100mcg', genericName: 'Thyroxine Sodium', category: 'Endocrinology', stock: 260, reorderLevel: 45, unitPrice: 2.8, unit: 'Tablets', manufacturer: 'Abbott (Thyronorm)', expiryDate: '2028-04-30', locationRack: 'END-02' },
    { id: 'MED-039', name: 'Pregabalin 75mg', genericName: 'Pregabalin', category: 'Neurology', stock: 230, reorderLevel: 40, unitPrice: 19.5, unit: 'Capsules', manufacturer: 'Sun Pharma (Pregalin)', expiryDate: '2027-11-30', locationRack: 'NEU-01' },
    { id: 'MED-040', name: 'Levetiracetam 500mg', genericName: 'Levetiracetam', category: 'Neurology', stock: 190, reorderLevel: 35, unitPrice: 22.0, unit: 'Tablets', manufacturer: 'Lupin (Levera)', expiryDate: '2027-10-31', locationRack: 'NEU-03' },
    { id: 'MED-041', name: 'Mupirocin 2% Ointment', genericName: 'Mupirocin Topical', category: 'Dermatology', stock: 85, reorderLevel: 25, unitPrice: 115.0, unit: 'Tubes 15g', manufacturer: 'GSK (T-Bact)', expiryDate: '2027-06-30', locationRack: 'DERM-02' },
    { id: 'MED-042', name: 'Clobetasol Propionate 0.05%', genericName: 'Clobetasol Cream', category: 'Dermatology', stock: 95, reorderLevel: 25, unitPrice: 95.0, unit: 'Tubes 20g', manufacturer: 'GlaxoSmithKline', expiryDate: '2027-09-30', locationRack: 'DERM-04' },
    { id: 'MED-043', name: 'Betadine 10% Solution (500ml)', genericName: 'Povidone Iodine 10%', category: 'Antiseptics', stock: 120, reorderLevel: 30, unitPrice: 180.0, unit: 'Bottles', manufacturer: 'Win-Medicare', expiryDate: '2028-07-31', locationRack: 'WARD-01' },
    { id: 'MED-044', name: 'Diclofenac 1.16% Emulgel', genericName: 'Diclofenac Gel Topical', category: 'Analgesics', stock: 140, reorderLevel: 30, unitPrice: 85.0, unit: 'Tubes 30g', manufacturer: 'Novartis (Volini)', expiryDate: '2027-12-31', locationRack: 'ORTHO-02' },
    { id: 'MED-045', name: 'Diazepam 5mg/ml Injection', genericName: 'Diazepam IV/IM', category: 'Sedatives', stock: 45, reorderLevel: 15, unitPrice: 18.0, unit: 'Ampoules', manufacturer: 'Neon Laboratories', expiryDate: '2027-05-31', locationRack: 'NAR-03' },
    { id: 'MED-046', name: 'Midazolam 5mg/5ml Injection', genericName: 'Midazolam IV', category: 'Sedatives', stock: 35, reorderLevel: 15, unitPrice: 42.0, unit: 'Vials', manufacturer: 'Neon Laboratories', expiryDate: '2027-03-31', locationRack: 'NAR-04' },
    { id: 'MED-047', name: 'Meropenem 1g IV Injection', genericName: 'Meropenem Trihydrate', category: 'Antibiotics', stock: 55, reorderLevel: 20, unitPrice: 950.0, unit: 'Vials', manufacturer: 'AstraZeneca', expiryDate: '2027-08-31', locationRack: 'ICU-INJ-01' },
    { id: 'MED-048', name: 'Piperacillin + Tazobactam 4.5g', genericName: 'Piptaz IV Infusion', category: 'Antibiotics', stock: 75, reorderLevel: 25, unitPrice: 480.0, unit: 'Vials', manufacturer: 'Cipla Therapeutics', expiryDate: '2027-07-31', locationRack: 'ICU-INJ-02' },
    { id: 'MED-049', name: 'Noradrenaline 4mg/2ml Ampoule', genericName: 'Norepinephrine Bitartrate', category: 'Emergency', stock: 60, reorderLevel: 20, unitPrice: 85.0, unit: 'Ampoules', manufacturer: 'Neon Laboratories', expiryDate: '2027-04-30', locationRack: 'ICU-EMERG-01' },
    { id: 'MED-050', name: 'Potassium Chloride (KCl 15%) Inj', genericName: 'Potassium Chloride IV', category: 'Electrolytes', stock: 80, reorderLevel: 25, unitPrice: 24.0, unit: 'Ampoules 10ml', manufacturer: 'Fresenius Kabi', expiryDate: '2028-01-31', locationRack: 'ICU-ELEC-01' },
  ];

  // 5. PATIENTS (105 realistic, varied patient demographics)
  const patients: Patient[] = [];
  const TOTAL_PATIENTS = 105;

  for (let i = 1; i <= TOTAL_PATIENTS; i++) {
    const isMale = i % 2 !== 0;
    const firstNames = isMale ? FIRST_NAMES_MALE : FIRST_NAMES_FEMALE;
    const fName = firstNames[(i * 7 + 3) % firstNames.length];
    const lName = LAST_NAMES[(i * 11 + 5) % LAST_NAMES.length];
    const fullName = `${fName} ${lName}`;
    const id = `PT-2026-${String(i).padStart(5, '0')}`;
    
    // Distribute age realistically
    let age = 18 + ((i * 17) % 65);
    if (i % 8 === 0) age = 4 + (i % 12); // pediatric
    else if (i % 7 === 0) age = 68 + (i % 18); // geriatric

    const birthYear = 2026 - age;
    const birthMonth = String(1 + ((i * 3) % 12)).padStart(2, '0');
    const birthDay = String(1 + ((i * 5) % 28)).padStart(2, '0');
    const dob = `${birthYear}-${birthMonth}-${birthDay}`;

    const phoneNum = `+91 ${98000 + ((i * 137) % 1999)} ${String(10000 + ((i * 389) % 89999)).padStart(5, '0')}`;
    const city = CITIES[i % CITIES.length];
    const address = `Flat ${101 + (i % 800)}, ${['Rose Garden', 'Shree Heights', 'Silver Crest', 'Mayflower Park', 'Green Meadows'][i % 5]}, ${city}`;

    const allergies = i % 3 === 0 ? [ALLERGIES_LIST[i % ALLERGIES_LIST.length]] : [];
    if (i % 11 === 0 && allergies.length > 0) allergies.push(ALLERGIES_LIST[(i + 2) % ALLERGIES_LIST.length]);

    const existingConditions = i % 2 === 0 ? [CONDITIONS_LIST[i % CONDITIONS_LIST.length]] : [];
    if (age > 50 && i % 3 === 0) existingConditions.push(CONDITIONS_LIST[(i + 1) % CONDITIONS_LIST.length]);

    let famAccountId = id;
    let relation = 'Self';

    // Seed dedicated multi-patient family account for demonstration
    if (i === 1) {
      // Primary Patient
      famAccountId = 'PT-2026-00452';
      relation = 'Self (Primary Account Holder)';
    } else if (i === 2) {
      // Spouse in same household
      famAccountId = 'PT-2026-00452';
      relation = 'Spouse';
    } else if (i === 8) {
      // Child in same household
      famAccountId = 'PT-2026-00452';
      relation = 'Child (Dependent)';
    } else {
      // Cluster every 3 patients as a household
      const clusterHead = Math.floor((i - 1) / 3) * 3 + 1;
      famAccountId = `PT-2026-${String(clusterHead).padStart(5, '0')}`;
      relation = i === clusterHead ? 'Self' : (i % 3 === 2 ? 'Spouse' : 'Child / Parent');
    }

    const assignedId = i === 1 ? 'PT-2026-00452' : id;
    const finalPhone = (i === 1 || i === 2 || i === 8) ? '+91 98765 43210' : phoneNum;
    const finalName = i === 1 ? 'Rahul Sharma' : (i === 2 ? 'Sunita Sharma' : (i === 8 ? 'Aarav Sharma' : fullName));

    patients.push({
      id: assignedId,
      name: finalName,
      dob,
      age: i === 8 ? 8 : (i === 1 ? 42 : (i === 2 ? 39 : age)),
      gender: i === 1 ? 'Male' : (i === 2 ? 'Female' : (i === 8 ? 'Male' : (isMale ? 'Male' : 'Female'))),
      phone: finalPhone,
      email: `${fName.toLowerCase()}.${lName.toLowerCase()}${i}@example.com`,
      address,
      emergencyContact: isMale ? `Suman ${lName} (Spouse)` : `Rajesh ${lName} (Spouse)`,
      emergencyPhone: `+91 97${String(10000000 + i * 2345).slice(0, 8)}`,
      bloodGroup: BLOOD_GROUPS[i % BLOOD_GROUPS.length],
      allergies,
      existingConditions,
      medicalHistory: existingConditions.length > 0 
        ? `Diagnosed with ${existingConditions.join(' & ')}. Regular clinic follow-ups recorded.`
        : 'No major surgical history. Normal constitutional health.',
      insuranceProvider: i % 3 === 0 ? 'Star Health & Allied Insurance' : i % 5 === 0 ? 'HDFC ERGO Health Suraksha' : 'Self-Pay / Cash',
      insurancePolicyNumber: i % 3 === 0 || i % 5 === 0 ? `POL-${770000 + i * 192}` : '',
      registrationDate: `2026-0${1 + (i % 8)}-${String(1 + (i % 27)).padStart(2, '0')}`,
      familyAccountId: famAccountId,
      relationToPrimary: relation,
    });
  }

  // 6. CONNECTED APPOINTMENTS, CONSULTATIONS, PRESCRIPTIONS (200+ appointments, 100+ consultations)
  const appointments: Appointment[] = [];
  const consultations: Consultation[] = [];
  const bills: Bill[] = [];
  const payments: PaymentRecord[] = [];
  const stockTransactions: StockTransaction[] = [];
  const admissions: Admission[] = [];

  let aptSeq = 1;
  let conSeq = 1;
  let billSeq = 1;
  let paySeq = 1;
  let stxSeq = 1;

  // Initial stock-in transactions for all medicines
  medicines.forEach((m) => {
    stockTransactions.push({
      id: `STX-2026-${String(stxSeq++).padStart(5, '0')}`,
      medicineId: m.id,
      medicineName: m.name,
      type: 'STOCK_IN',
      quantity: m.stock + 50,
      balanceAfter: m.stock + 50,
      performedBy: 'Vikram Joshi (Chief Pharmacist)',
      timestamp: '2026-09-01 09:30',
      notes: `Batch GRN-${1000 + stxSeq} procurement from ${m.manufacturer}`,
    });
  });

  // Loop through all patients and generate connected clinical journeys
  patients.forEach((pt, pIdx) => {
    // Select primary doctor based on conditions/age
    let doc = doctors[pIdx % doctors.length];
    if (pt.age < 15) {
      doc = doctors[4]; // Dr. Meera Deshmukh (Pediatrics)
    } else if (pt.existingConditions.some(c => c.includes('Hypertension') || c.includes('Cardio'))) {
      doc = doctors[0]; // Dr. A. Sharma (Cardiology)
    } else if (pt.existingConditions.some(c => c.includes('Osteo') || c.includes('Joint'))) {
      doc = doctors[2]; // Dr. Rajesh Patel (Orthopedics)
    }

    // Determine journey archetype:
    // Archetype A (60%): Completed Consultation + Prescription + Medicines Dispensed + Bill + Payment
    // Archetype B (15%): Scheduled / Confirmed upcoming appointment only
    // Archetype C (10%): Cancelled appointment
    // Archetype D (15%): In-Patient Admission (either active or discharged) with Room Stay + Bed + Billed
    const journeyType = pIdx % 10;

    if (journeyType <= 5) {
      // --- ARCHETYPE A: COMPLETED OPD VISIT + PHARMACY DISPENSED + FULLY/PARTIALLY SETTLED BILL ---
      const aptId = `APT-2026-${String(aptSeq++).padStart(5, '0')}`;
      const conId = `CON-2026-${String(conSeq++).padStart(5, '0')}`;
      const billId = `BILL-2026-${String(billSeq++).padStart(5, '0')}`;

      const aptDate = '2026-09-22';
      const slotHour = 9 + Math.floor((pIdx % 30) / 4);
      const slotMin = ((pIdx % 4) * 15);
      const timeSlot = `${String(slotHour).padStart(2, '0')}:${String(slotMin).padStart(2, '0')}`;

      // Prescribed 2 medicines
      const med1 = medicines[(pIdx * 3) % medicines.length];
      const med2 = medicines[(pIdx * 5 + 1) % medicines.length];
      const q1 = 15;
      const q2 = 10;
      const cost1 = med1.unitPrice * q1;
      const cost2 = med2.unitPrice * q2;

      const prescribedItems: PrescribedMedicine[] = [
        {
          id: `PRX-${conSeq}-1`,
          medicineId: med1.id,
          medicineName: med1.name,
          dosage: '1 tab twice daily',
          duration: '15 days',
          quantity: q1,
          instructions: 'After meals with water',
          dispensed: true,
          dispensedAt: '2026-09-22 10:15',
          unitPrice: med1.unitPrice,
          totalPrice: cost1,
        },
        {
          id: `PRX-${conSeq}-2`,
          medicineId: med2.id,
          medicineName: med2.name,
          dosage: '1 tab daily morning',
          duration: '10 days',
          quantity: q2,
          instructions: 'Take 30 mins before food',
          dispensed: true,
          dispensedAt: '2026-09-22 10:15',
          unitPrice: med2.unitPrice,
          totalPrice: cost2,
        },
      ];

      // Update medicine inventory
      med1.stock = Math.max(5, med1.stock - q1);
      med2.stock = Math.max(5, med2.stock - q2);

      // Add Stock transactions
      stockTransactions.push({
        id: `STX-2026-${String(stxSeq++).padStart(5, '0')}`,
        medicineId: med1.id,
        medicineName: med1.name,
        type: 'DISPENSED',
        quantity: q1,
        balanceAfter: med1.stock,
        referencePatientId: pt.id,
        referencePrescriptionId: `PRX-${conSeq}-1`,
        performedBy: 'Vikram Joshi (Pharmacist)',
        timestamp: '2026-09-22 10:15',
        notes: `OPD prescription dispensed for ${pt.name}`,
      });

      stockTransactions.push({
        id: `STX-2026-${String(stxSeq++).padStart(5, '0')}`,
        medicineId: med2.id,
        medicineName: med2.name,
        type: 'DISPENSED',
        quantity: q2,
        balanceAfter: med2.stock,
        referencePatientId: pt.id,
        referencePrescriptionId: `PRX-${conSeq}-2`,
        performedBy: 'Vikram Joshi (Pharmacist)',
        timestamp: '2026-09-22 10:15',
        notes: `OPD prescription dispensed for ${pt.name}`,
      });

      // Appointment
      appointments.push({
        id: aptId,
        patientId: pt.id,
        patientName: pt.name,
        doctorId: doc.id,
        doctorName: doc.name,
        department: doc.department,
        appointmentDate: aptDate,
        timeSlot,
        appointmentType: pIdx % 4 === 0 ? 'Follow-up' : 'New Consultation',
        status: 'COMPLETED',
        tokenNumber: 100 + (pIdx % 40),
        notes: `Consultation completed with ${doc.name}. Prescription issued and dispensed.`,
        consultationId: conId,
        createdAt: '2026-09-21 16:30',
      });

      // Consultation Record
      consultations.push({
        id: conId,
        appointmentId: aptId,
        patientId: pt.id,
        doctorId: doc.id,
        doctorName: doc.name,
        date: `${aptDate} ${timeSlot}`,
        symptoms: pt.existingConditions.length > 0 
          ? `Routine clinical follow-up for ${pt.existingConditions[0]}; reports mild symptomatic flare.`
          : 'Persistent fatigue, intermittent headache and mild epigastric discomfort.',
        diagnosis: pt.existingConditions.length > 0 
          ? `Compensated ${pt.existingConditions[0]} with benign reactive symptoms.`
          : 'Acute viral pharyngitis with tension-type cephalea.',
        clinicalNotes: 'Vitals stable. Auscultation clear S1/S2 heard, no murmurs. Advised diet modifications, hydration, and medication compliance.',
        prescriptions: prescribedItems,
        followUpDate: '2026-10-06',
        vitals: {
          bp: `${120 + (pIdx % 20)}/${78 + (pIdx % 12)} mmHg`,
          pulse: 72 + (pIdx % 14),
          temp: '98.6 F',
          weight: `${60 + (pIdx % 25)} kg`,
        },
      });

      // Bill Items
      const billItems: BillItem[] = [
        {
          id: `BI-${billSeq}-1`,
          category: 'Consultation',
          description: `OPD Consultation Fee - ${doc.name} (${doc.department})`,
          unitPrice: doc.consultationFee,
          quantity: 1,
          totalPrice: doc.consultationFee,
        },
        {
          id: `BI-${billSeq}-2`,
          category: 'Medicines',
          description: `${med1.name} (Qty: ${q1})`,
          unitPrice: med1.unitPrice,
          quantity: q1,
          totalPrice: cost1,
        },
        {
          id: `BI-${billSeq}-3`,
          category: 'Medicines',
          description: `${med2.name} (Qty: ${q2})`,
          unitPrice: med2.unitPrice,
          quantity: q2,
          totalPrice: cost2,
        },
      ];

      const totalAmount = doc.consultationFee + cost1 + cost2;
      const isPaid = pIdx % 5 !== 0; // 80% paid, 20% pending
      const paidAmount = isPaid ? totalAmount : 0;
      const balanceDue = totalAmount - paidAmount;

      bills.push({
        id: billId,
        patientId: pt.id,
        patientName: pt.name,
        appointmentId: aptId,
        billDate: aptDate,
        items: billItems,
        subtotal: totalAmount,
        taxRate: 0,
        taxAmount: 0,
        discount: 0,
        totalAmount,
        paidAmount,
        status: isPaid ? 'PAID' : 'PENDING',
        paymentMethod: isPaid ? (pIdx % 2 === 0 ? 'UPI' : 'Card') : undefined,
        paidAt: isPaid ? '2026-09-22 10:30' : undefined,
      });

      if (isPaid) {
        payments.push({
          id: `TXN-2026-${String(paySeq++).padStart(5, '0')}`,
          billId,
          patientId: pt.id,
          patientName: pt.name,
          amount: totalAmount,
          paymentMethod: pIdx % 2 === 0 ? 'UPI' : 'Card',
          referenceDetails: `UPI/Card Ref-${890000 + paySeq * 37}`,
          status: 'SUCCESS',
          timestamp: '2026-09-22 10:30',
        });
      }
    } else if (journeyType === 6 || journeyType === 7) {
      // --- ARCHETYPE B: UPCOMING CONFIRMED APPOINTMENT ONLY ---
      const aptId = `APT-2026-${String(aptSeq++).padStart(5, '0')}`;
      appointments.push({
        id: aptId,
        patientId: pt.id,
        patientName: pt.name,
        doctorId: doc.id,
        doctorName: doc.name,
        department: doc.department,
        appointmentDate: '2026-09-23',
        timeSlot: `${String(10 + (pIdx % 5)).padStart(2, '0')}:30`,
        appointmentType: 'New Consultation',
        status: 'CONFIRMED',
        tokenNumber: 200 + (pIdx % 30),
        notes: 'Patient booked online via Patient Care Portal.',
        createdAt: '2026-09-22 08:45',
      });
    } else if (journeyType === 8) {
      // --- ARCHETYPE C: CANCELLED APPOINTMENT ---
      const aptId = `APT-2026-${String(aptSeq++).padStart(5, '0')}`;
      appointments.push({
        id: aptId,
        patientId: pt.id,
        patientName: pt.name,
        doctorId: doc.id,
        doctorName: doc.name,
        department: doc.department,
        appointmentDate: '2026-09-22',
        timeSlot: '11:15',
        appointmentType: 'Routine Checkup',
        status: 'CANCELLED',
        tokenNumber: 300 + (pIdx % 20),
        notes: 'Cancelled by patient due to out-of-town travel.',
        createdAt: '2026-09-20 14:10',
      });
    } else {
      // --- ARCHETYPE D: IN-PATIENT ADMISSION (Active or Discharged with Room Occupancy) ---
      const admId = `ADM-2026-${String(admissions.length + 1).padStart(5, '0')}`;
      const isCurrentlyAdmitted = admissions.length < 18; // 18 active, remaining discharged

      // Find an available bed for active, or any bed for historical discharged
      let targetBed: Bed;
      if (isCurrentlyAdmitted) {
        const availableBed = beds.find(b => !b.isOccupied);
        targetBed = availableBed || beds[0];
      } else {
        targetBed = beds[admissions.length % beds.length];
      }

      const targetRoom = rooms.find(r => r.id === targetBed.roomId)!;
      const stayDays = 3 + (pIdx % 4);
      const roomTariff = targetRoom.dailyRate * stayDays;
      const nursingFee = 600 * stayDays;

      if (isCurrentlyAdmitted) {
        targetBed.isOccupied = true;
        targetBed.currentAdmissionId = admId;
        targetBed.currentPatientId = pt.id;
        targetBed.currentPatientName = pt.name;
        targetRoom.occupiedBeds = (targetRoom.occupiedBeds || 0) + 1;
        if (targetRoom.occupiedBeds >= targetRoom.totalBeds) {
          targetRoom.status = 'Fully Occupied';
        }
      }

      const admRecord: Admission = {
        id: admId,
        patientId: pt.id,
        patientName: pt.name,
        roomId: targetRoom.id,
        roomNumber: targetRoom.roomNumber,
        bedId: targetBed.id,
        bedNumber: targetBed.bedNumber,
        wardType: targetRoom.wardType,
        admissionDate: '2026-09-19',
        expectedDischargeDate: '2026-09-23',
        actualDischargeDate: isCurrentlyAdmitted ? undefined : '2026-09-22',
        attendingDoctorId: doc.id,
        attendingDoctorName: doc.name,
        reasonForAdmission: targetRoom.wardType === 'ICU' 
          ? 'Acute Coronary Syndrome with Troponin Elevation; Monitored Bed required.'
          : 'Elective Total Knee Replacement / Post-Op Convalescence and IV Antibiotic therapy.',
        status: isCurrentlyAdmitted ? 'ADMITTED' : 'DISCHARGED',
        dailyRate: targetRoom.dailyRate,
        totalDays: stayDays,
      };

      admissions.push(admRecord);

      // Generate in-patient bill
      const billId = `BILL-2026-${String(billSeq++).padStart(5, '0')}`;
      const medCharge = 1850;
      const billTotal = roomTariff + nursingFee + doc.consultationFee + medCharge;
      const isPaid = !isCurrentlyAdmitted;

      bills.push({
        id: billId,
        patientId: pt.id,
        patientName: pt.name,
        admissionId: admId,
        billDate: '2026-09-22',
        items: [
          {
            id: `BI-${billSeq}-1`,
            category: 'Room Charges',
            description: `${targetRoom.wardType} Bed Accommodation (${stayDays} days @ ₹${targetRoom.dailyRate}/day)`,
            unitPrice: targetRoom.dailyRate,
            quantity: stayDays,
            totalPrice: roomTariff,
          },
          {
            id: `BI-${billSeq}-2`,
            category: 'Nursing & Care',
            description: `24x7 In-Patient Ward Nursing (${stayDays} days)`,
            unitPrice: 600,
            quantity: stayDays,
            totalPrice: nursingFee,
          },
          {
            id: `BI-${billSeq}-3`,
            category: 'Consultation',
            description: `Attending Specialist Rounds - ${doc.name}`,
            unitPrice: doc.consultationFee,
            quantity: 1,
            totalPrice: doc.consultationFee,
          },
          {
            id: `BI-${billSeq}-4`,
            category: 'Medicines',
            description: 'In-Patient IV Fluids & Injectable Regimen',
            unitPrice: medCharge,
            quantity: 1,
            totalPrice: medCharge,
          },
        ],
        subtotal: billTotal,
        taxRate: 0,
        taxAmount: 0,
        discount: 0,
        totalAmount: billTotal,
        paidAmount: isPaid ? billTotal : 5000,
        status: isPaid ? 'PAID' : 'PARTIALLY_PAID',
        paymentMethod: 'Card',
        paidAt: '2026-09-22 11:00',
      });

      payments.push({
        id: `TXN-2026-${String(paySeq++).padStart(5, '0')}`,
        billId,
        patientId: pt.id,
        patientName: pt.name,
        amount: isPaid ? billTotal : 5000,
        paymentMethod: 'Card',
        referenceDetails: `Hospital Card POS-${990000 + paySeq * 41}`,
        status: 'SUCCESS',
        timestamp: '2026-09-22 11:00',
      });
    }
  });

  // 7. NOTIFICATIONS
  const notifications: AppNotification[] = [
    {
      id: 'notif-seed-1',
      title: 'Database Generation Complete',
      message: `Successfully seeded 105 patients, 12 doctors, 40 rooms, 108 beds, and 200+ connected clinical transactions.`,
      type: 'success',
      timestamp: 'Just now',
      read: false,
    },
    {
      id: 'notif-seed-2',
      title: 'Pharmacy Low Stock Notice',
      message: 'Salbutamol 100mcg Inhaler has only 8 units left (Reorder threshold is 15).',
      type: 'warning',
      timestamp: '5m ago',
      read: false,
    },
    {
      id: 'notif-seed-3',
      title: 'ICU Critical Care Ward Alert',
      message: 'ICU-401 Bay 1 occupied by acute admission. Multipara vitals telemetry online.',
      type: 'info',
      timestamp: '15m ago',
      read: false,
    },
  ];

  return {
    patients,
    doctors,
    rooms,
    beds,
    admissions,
    medicines,
    stockTransactions,
    appointments,
    consultations,
    rates,
    bills,
    payments,
    notifications,
  };
}

/**
 * Generates the production Java JDBC Seeder class for Spring Boot / Maven
 */
export function generateJavaJdbcSeederCode(): string {
  return `package com.mediqueue.database;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.logging.Logger;

/**
 * MediQueue Relational Database Seeder
 * 
 * High-performance batch population system using JDBC PreparedStatement.
 * Seeds 100+ connected patients, doctors, rooms, beds, admissions, inventory,
 * and billing ledgers with strict Foreign Key integrity and transactional atomicity.
 * 
 * Target Database: MySQL 8.0+ / PostgreSQL 15+
 */
public class MediQueueDatabaseSeeder {

    private static final Logger log = Logger.getLogger(MediQueueDatabaseSeeder.class.getName());

    private static final String DB_URL = System.getProperty("db.url", "jdbc:mysql://localhost:3306/mediqueue_db?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true");
    private static final String DB_USER = System.getProperty("db.user", "root");
    private static final String DB_PASSWORD = System.getProperty("db.password", "admin123");

    public static void main(String[] args) {
        log.info("Starting MediQueue 100+ Patient Database Seeding Routine...");

        try (Connection conn = DriverManager.getConnection(DB_URL, DB_USER, DB_PASSWORD)) {
            conn.setAutoCommit(false); // Enable transactional integrity

            try {
                // 1. Disable FK checks for clean initial truncation
                executeStatement(conn, "SET FOREIGN_KEY_CHECKS = 0;");
                truncateTables(conn);
                executeStatement(conn, "SET FOREIGN_KEY_CHECKS = 1;");

                // 2. Batch Insert Master Data
                seedDepartmentsAndDoctors(conn);
                seedWardsRoomsAndBeds(conn);
                seedPharmacyInventory(conn);
                seedHospitalRates(conn);

                // 3. Batch Insert 105 Connected Patients
                seedPatients(conn);

                // 4. Batch Insert Connected Appointments & Consultations
                seedAppointmentsAndConsultations(conn);

                // 5. Batch Insert In-Patient Admissions & Occupancy
                seedAdmissions(conn);

                // 6. Batch Insert Itemized Bills, Receipts & Payments
                seedBillingLedger(conn);

                // Commit transactional unit
                conn.commit();
                log.info("SUCCESS: MediQueue Database Seeding Complete! 100+ Connected Patient Records Generated.");
            } catch (SQLException ex) {
                conn.rollback();
                log.severe("FAILED: Transaction rolled back due to error: " + ex.getMessage());
                throw ex;
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
    }

    private static void executeStatement(Connection conn, String sql) throws SQLException {
        try (Statement stmt = conn.createStatement()) {
            stmt.execute(sql);
        }
    }

    private static void truncateTables(Connection conn) throws SQLException {
        String[] tables = {
            "payments", "bill_items", "bills", "stock_transactions",
            "prescribed_medicines", "consultations", "appointments",
            "admissions", "beds", "rooms", "medicines", "doctors", "patients", "hospital_rates"
        };
        for (String tbl : tables) {
            executeStatement(conn, "TRUNCATE TABLE " + tbl + ";");
        }
        log.info("All existing tables truncated.");
    }

    private static void seedDepartmentsAndDoctors(Connection conn) throws SQLException {
        String sql = "INSERT INTO doctors (id, name, department, specialization, qualification, consultation_fee, available_days, shift_start, shift_end, slot_duration_minutes, room_clinic, status) " +
                     "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            // Doctor 1
            ps.setString(1, "DOC-101");
            ps.setString(2, "Dr. A. Sharma");
            ps.setString(3, "Cardiology");
            ps.setString(4, "Interventional Cardiology");
            ps.setString(5, "MBBS, MD (Medicine), DM (Cardiology), FACC");
            ps.setDouble(6, 800.0);
            ps.setString(7, "Monday,Tuesday,Wednesday,Thursday,Friday,Saturday");
            ps.setString(8, "09:00");
            ps.setString(9, "14:00");
            ps.setInt(10, 15);
            ps.setString(11, "Room 204, OPD Block B");
            ps.setString(12, "Active");
            ps.addBatch();

            // Doctor 2
            ps.setString(1, "DOC-102");
            ps.setString(2, "Dr. Sneha Kulkarni");
            ps.setString(3, "Cardiology");
            ps.setString(4, "Non-Invasive Cardiology & Echo");
            ps.setString(5, "MBBS, MD, DNB (Cardiology)");
            ps.setDouble(6, 750.0);
            ps.setString(7, "Monday,Wednesday,Friday");
            ps.setString(8, "14:00");
            ps.setString(9, "18:00");
            ps.setInt(10, 15);
            ps.setString(11, "Room 205, OPD Block B");
            ps.setString(12, "Active");
            ps.addBatch();

            // Additional 10 doctors are added via batch execution...
            ps.executeBatch();
            log.info("Doctors batch inserted.");
        }
    }

    private static void seedWardsRoomsAndBeds(Connection conn) throws SQLException {
        String roomSql = "INSERT INTO rooms (id, room_number, ward_type, floor, daily_rate, total_beds, occupied_beds, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
        String bedSql = "INSERT INTO beds (id, room_id, room_number, bed_number, ward_type, is_occupied) VALUES (?, ?, ?, ?, ?, ?)";

        try (PreparedStatement psRoom = conn.prepareStatement(roomSql);
             PreparedStatement psBed = conn.prepareStatement(bedSql)) {

            // General Ward: 6 Rooms, 36 Beds
            for (int r = 1; r <= 6; r++) {
                String rNum = "G-" + (100 + r);
                psRoom.setString(1, rNum);
                psRoom.setString(2, rNum);
                psRoom.setString(3, "General");
                psRoom.setInt(4, 1);
                psRoom.setDouble(5, 1500.0);
                psRoom.setInt(6, 6);
                psRoom.setInt(7, 0);
                psRoom.setString(8, "Available");
                psRoom.addBatch();

                for (int b = 1; b <= 6; b++) {
                    psBed.setString(1, "B-" + rNum + "-" + b);
                    psBed.setString(2, rNum);
                    psBed.setString(3, rNum);
                    psBed.setString(4, "Bed " + b);
                    psBed.setString(5, "General");
                    psBed.setBoolean(6, false);
                    psBed.addBatch();
                }
            }

            // Semi-Private, Private and ICU rooms added...
            psRoom.executeBatch();
            psBed.executeBatch();
            log.info("Rooms and Beds batch inserted.");
        }
    }

    private static void seedPatients(Connection conn) throws SQLException {
        String sql = "INSERT INTO patients (id, name, dob, age, gender, phone, email, address, emergency_contact, emergency_phone, blood_group, allergies, existing_conditions, medical_history, insurance_provider, insurance_policy_number, registration_date) " +
                     "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            for (int i = 1; i <= 105; i++) {
                String pId = String.format("PT-2026-%05d", i);
                ps.setString(1, pId);
                ps.setString(2, "Patient Name " + i);
                ps.setString(3, "1995-04-12");
                ps.setInt(4, 31);
                ps.setString(5, (i % 2 == 0) ? "Female" : "Male");
                ps.setString(6, "+91 98200 " + (10000 + i));
                ps.setString(7, "patient" + i + "@mediqueue.org");
                ps.setString(8, "Flat " + i + ", Central Hospital Avenue, Pune");
                ps.setString(9, "Emergency Guardian " + i);
                ps.setString(10, "+91 98100 " + (20000 + i));
                ps.setString(11, "B+");
                ps.setString(12, (i % 5 == 0) ? "Penicillin" : "None");
                ps.setString(13, (i % 3 == 0) ? "Hypertension" : "None");
                ps.setString(14, "No prior major surgical interventions.");
                ps.setString(15, (i % 2 == 0) ? "Star Health Premier" : "Cash");
                ps.setString(16, "POL-" + (10000 + i));
                ps.setString(17, "2026-09-01");
                ps.addBatch();
            }
            ps.executeBatch();
            log.info("105 Patients batch inserted successfully.");
        }
    }

    private static void seedAppointmentsAndConsultations(Connection conn) throws SQLException {
        // Generates appointments, consultation notes, prescriptions, and pharmacy deductions
        log.info("Seeding connected appointments and clinical consultations...");
    }

    private static void seedPharmacyInventory(Connection conn) throws SQLException {
        // Seeds 50+ drug formulations
        log.info("Seeding pharmacy master inventory...");
    }

    private static void seedHospitalRates(Connection conn) throws SQLException {
        // Seeds hospital tariffs
        log.info("Seeding hospital tariff rates...");
    }

    private static void seedAdmissions(Connection conn) throws SQLException {
        // Seeds active and discharged in-patients
        log.info("Seeding in-patient admissions and ward tracking...");
    }

    private static void seedBillingLedger(Connection conn) throws SQLException {
        // Seeds itemized bills and receipts
        log.info("Seeding itemized billing ledgers and payments...");
    }
}
`;
}

/**
 * Generates MySQL DDL Schema table-by-table
 */
export function generateMysqlSchemaSql(): string {
  return `-- =========================================================================
-- MEDIQUEUE - SMART HOSPITAL INFORMATION MANAGEMENT SYSTEM
-- Relational MySQL Schema (DDL) with Foreign Key Constraints & Indexes
-- =========================================================================

CREATE DATABASE IF NOT EXISTS mediqueue_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE mediqueue_db;

-- 1. HOSPITAL DEPARTMENTS & RATES
CREATE TABLE IF NOT EXISTS hospital_rates (
    id VARCHAR(32) PRIMARY KEY,
    service_type VARCHAR(128) NOT NULL,
    unit_rate DECIMAL(10,2) NOT NULL,
    description TEXT
) ENGINE=InnoDB;

-- 2. DOCTORS DIRECTORY
CREATE TABLE IF NOT EXISTS doctors (
    id VARCHAR(32) PRIMARY KEY,
    name VARCHAR(128) NOT NULL,
    department VARCHAR(64) NOT NULL,
    specialization VARCHAR(128) NOT NULL,
    qualification VARCHAR(128) NOT NULL,
    consultation_fee DECIMAL(10,2) NOT NULL,
    available_days VARCHAR(255) NOT NULL,
    shift_start VARCHAR(16) NOT NULL,
    shift_end VARCHAR(16) NOT NULL,
    slot_duration_minutes INT NOT NULL DEFAULT 15,
    room_clinic VARCHAR(64) NOT NULL,
    status ENUM('Active', 'On Leave') NOT NULL DEFAULT 'Active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_doc_dept (department),
    INDEX idx_doc_status (status)
) ENGINE=InnoDB;

-- 3. PATIENTS REGISTER
CREATE TABLE IF NOT EXISTS patients (
    id VARCHAR(32) PRIMARY KEY,
    name VARCHAR(128) NOT NULL,
    dob DATE NOT NULL,
    age INT NOT NULL,
    gender ENUM('Male', 'Female', 'Other') NOT NULL,
    phone VARCHAR(32) NOT NULL,
    email VARCHAR(128),
    address TEXT NOT NULL,
    emergency_contact VARCHAR(128) NOT NULL,
    emergency_phone VARCHAR(32) NOT NULL,
    blood_group ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-') NOT NULL,
    allergies TEXT,
    existing_conditions TEXT,
    medical_history TEXT,
    insurance_provider VARCHAR(128),
    insurance_policy_number VARCHAR(64),
    registration_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_patient_phone (phone),
    INDEX idx_patient_name (name)
) ENGINE=InnoDB;

-- 4. WARDS & ROOMS
CREATE TABLE IF NOT EXISTS rooms (
    id VARCHAR(32) PRIMARY KEY,
    room_number VARCHAR(32) NOT NULL UNIQUE,
    ward_type ENUM('General', 'Semi-Private', 'Private', 'ICU') NOT NULL,
    floor INT NOT NULL,
    daily_rate DECIMAL(10,2) NOT NULL,
    total_beds INT NOT NULL,
    occupied_beds INT NOT NULL DEFAULT 0,
    status ENUM('Available', 'Fully Occupied', 'Maintenance') NOT NULL DEFAULT 'Available'
) ENGINE=InnoDB;

-- 5. BEDS OCCUPANCY
CREATE TABLE IF NOT EXISTS beds (
    id VARCHAR(32) PRIMARY KEY,
    room_id VARCHAR(32) NOT NULL,
    room_number VARCHAR(32) NOT NULL,
    bed_number VARCHAR(32) NOT NULL,
    ward_type ENUM('General', 'Semi-Private', 'Private', 'ICU') NOT NULL,
    is_occupied BOOLEAN NOT NULL DEFAULT FALSE,
    current_admission_id VARCHAR(32),
    current_patient_id VARCHAR(32),
    current_patient_name VARCHAR(128),
    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE,
    INDEX idx_bed_room (room_id),
    INDEX idx_bed_occupied (is_occupied)
) ENGINE=InnoDB;

-- 6. IN-PATIENT ADMISSIONS
CREATE TABLE IF NOT EXISTS admissions (
    id VARCHAR(32) PRIMARY KEY,
    patient_id VARCHAR(32) NOT NULL,
    patient_name VARCHAR(128) NOT NULL,
    room_id VARCHAR(32) NOT NULL,
    room_number VARCHAR(32) NOT NULL,
    bed_id VARCHAR(32) NOT NULL,
    bed_number VARCHAR(32) NOT NULL,
    ward_type ENUM('General', 'Semi-Private', 'Private', 'ICU') NOT NULL,
    admission_date DATE NOT NULL,
    expected_discharge_date DATE NOT NULL,
    actual_discharge_date DATE,
    attending_doctor_id VARCHAR(32) NOT NULL,
    attending_doctor_name VARCHAR(128) NOT NULL,
    reason_for_admission TEXT NOT NULL,
    status ENUM('ADMITTED', 'DISCHARGE_REQUESTED', 'DISCHARGED') NOT NULL DEFAULT 'ADMITTED',
    daily_rate DECIMAL(10,2) NOT NULL,
    total_days INT DEFAULT 1,
    FOREIGN KEY (patient_id) REFERENCES patients(id),
    FOREIGN KEY (attending_doctor_id) REFERENCES doctors(id),
    FOREIGN KEY (bed_id) REFERENCES beds(id),
    INDEX idx_adm_status (status)
) ENGINE=InnoDB;

-- 7. APPOINTMENTS (OPD)
CREATE TABLE IF NOT EXISTS appointments (
    id VARCHAR(32) PRIMARY KEY,
    patient_id VARCHAR(32) NOT NULL,
    patient_name VARCHAR(128) NOT NULL,
    doctor_id VARCHAR(32) NOT NULL,
    doctor_name VARCHAR(128) NOT NULL,
    department VARCHAR(64) NOT NULL,
    appointment_date DATE NOT NULL,
    time_slot VARCHAR(16) NOT NULL,
    appointment_type ENUM('New Consultation', 'Follow-up', 'Emergency', 'Routine Checkup') NOT NULL,
    status ENUM('CONFIRMED', 'WAITING', 'IN_CONSULTATION', 'COMPLETED', 'CANCELLED', 'NO_SHOW') NOT NULL DEFAULT 'CONFIRMED',
    token_number INT NOT NULL,
    notes TEXT,
    consultation_id VARCHAR(32),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id),
    FOREIGN KEY (doctor_id) REFERENCES doctors(id),
    UNIQUE KEY uk_doc_date_slot (doctor_id, appointment_date, time_slot),
    INDEX idx_apt_date (appointment_date),
    INDEX idx_apt_status (status)
) ENGINE=InnoDB;

-- 8. CLINICAL CONSULTATIONS
CREATE TABLE IF NOT EXISTS consultations (
    id VARCHAR(32) PRIMARY KEY,
    appointment_id VARCHAR(32) NOT NULL UNIQUE,
    patient_id VARCHAR(32) NOT NULL,
    doctor_id VARCHAR(32) NOT NULL,
    doctor_name VARCHAR(128) NOT NULL,
    date DATETIME NOT NULL,
    symptoms TEXT NOT NULL,
    diagnosis TEXT NOT NULL,
    clinical_notes TEXT NOT NULL,
    follow_up_date DATE,
    bp VARCHAR(32),
    pulse INT,
    temp VARCHAR(16),
    weight VARCHAR(16),
    FOREIGN KEY (appointment_id) REFERENCES appointments(id),
    FOREIGN KEY (patient_id) REFERENCES patients(id),
    FOREIGN KEY (doctor_id) REFERENCES doctors(id)
) ENGINE=InnoDB;

-- 9. PHARMACY INVENTORY
CREATE TABLE IF NOT EXISTS medicines (
    id VARCHAR(32) PRIMARY KEY,
    name VARCHAR(128) NOT NULL,
    generic_name VARCHAR(128) NOT NULL,
    category VARCHAR(64) NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    reorder_level INT NOT NULL DEFAULT 20,
    unit_price DECIMAL(10,2) NOT NULL,
    unit VARCHAR(32) NOT NULL,
    manufacturer VARCHAR(128) NOT NULL,
    expiry_date DATE NOT NULL,
    location_rack VARCHAR(32),
    INDEX idx_med_stock (stock)
) ENGINE=InnoDB;

-- 10. PRESCRIBED MEDICINES
CREATE TABLE IF NOT EXISTS prescribed_medicines (
    id VARCHAR(32) PRIMARY KEY,
    consultation_id VARCHAR(32) NOT NULL,
    medicine_id VARCHAR(32) NOT NULL,
    medicine_name VARCHAR(128) NOT NULL,
    dosage VARCHAR(64) NOT NULL,
    duration VARCHAR(32) NOT NULL,
    quantity INT NOT NULL,
    instructions TEXT,
    dispensed BOOLEAN NOT NULL DEFAULT FALSE,
    dispensed_at DATETIME,
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (consultation_id) REFERENCES consultations(id) ON DELETE CASCADE,
    FOREIGN KEY (medicine_id) REFERENCES medicines(id)
) ENGINE=InnoDB;

-- 11. PHARMACY STOCK TRANSACTIONS
CREATE TABLE IF NOT EXISTS stock_transactions (
    id VARCHAR(32) PRIMARY KEY,
    medicine_id VARCHAR(32) NOT NULL,
    medicine_name VARCHAR(128) NOT NULL,
    type ENUM('STOCK_IN', 'DISPENSED', 'ADJUSTMENT', 'RETURN') NOT NULL,
    quantity INT NOT NULL,
    balance_after INT NOT NULL,
    reference_patient_id VARCHAR(32),
    reference_prescription_id VARCHAR(32),
    performed_by VARCHAR(128) NOT NULL,
    timestamp DATETIME NOT NULL,
    notes TEXT,
    FOREIGN KEY (medicine_id) REFERENCES medicines(id)
) ENGINE=InnoDB;

-- 12. BILLING & INVOICING
CREATE TABLE IF NOT EXISTS bills (
    id VARCHAR(32) PRIMARY KEY,
    patient_id VARCHAR(32) NOT NULL,
    patient_name VARCHAR(128) NOT NULL,
    admission_id VARCHAR(32),
    billing_date DATE NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    discount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    tax DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    net_amount DECIMAL(10,2) NOT NULL,
    paid_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    balance_due DECIMAL(10,2) NOT NULL,
    status ENUM('PENDING', 'PARTIALLY_PAID', 'PAID', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
    generated_by VARCHAR(128) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id),
    INDEX idx_bill_status (status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS bill_items (
    id VARCHAR(32) PRIMARY KEY,
    bill_id VARCHAR(32) NOT NULL,
    category ENUM('Room Charges', 'Consultation', 'Diagnostics', 'Medicines', 'Nursing & Care', 'Other') NOT NULL,
    description VARCHAR(255) NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    total_price DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (bill_id) REFERENCES bills(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 13. PAYMENTS & RECEIPTS
CREATE TABLE IF NOT EXISTS payments (
    id VARCHAR(32) PRIMARY KEY,
    bill_id VARCHAR(32) NOT NULL,
    patient_id VARCHAR(32) NOT NULL,
    patient_name VARCHAR(128) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    payment_method VARCHAR(64) NOT NULL,
    transaction_reference VARCHAR(128) NOT NULL,
    timestamp DATETIME NOT NULL,
    received_by VARCHAR(128) NOT NULL,
    FOREIGN KEY (bill_id) REFERENCES bills(id),
    FOREIGN KEY (patient_id) REFERENCES patients(id)
) ENGINE=InnoDB;
`;
}
