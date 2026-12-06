// Sample records and helpers for the PMS Frontend local demonstration.
// All records are strictly fictional demonstration data held in browser state.

export const initialAccounts = [
  {
    id: "u-admin",
    name: "Avery Chen",
    role: "Admin",
    title: "Clinic Operations Administrator",
    email: "admin@pms-clinic.org",
    aliases: ["avery.chen@pms-clinic.org"],
    password: "Password123!",
    phone: "+1 (555) 019-2831",
    department: "Health Informatics & Clinical Administration",
    note: "Oversees clinic operations and patient records. Cannot create, finalize, or modify medical prescriptions.",
  },
  {
    id: "u-doc-priya",
    name: "Dr. Priya Nair, MD",
    role: "Doctor",
    title: "Attending Physician - Internal Medicine",
    specialty: "Internal Medicine",
    email: "dr.priya@pms-clinic.org",
    aliases: ["dr.priya.nair@pms-clinic.org"],
    password: "Password123!",
    phone: "+1 (555) 014-8820",
    department: "Department of Internal Medicine",
    note: "Has prescribing authority for assigned patients. Can create drafts, finalize, amend, and cancel with clinical justification.",
  },
  {
    id: "u-doc-sam",
    name: "Dr. Sam Okonkwo, MD",
    role: "Doctor",
    title: "Attending Physician - Cardiology & Family Medicine",
    specialty: "Cardiology & Family Medicine",
    email: "dr.sam@pms-clinic.org",
    aliases: ["dr.sam.okonkwo@pms-clinic.org"],
    password: "Password123!",
    phone: "+1 (555) 018-7734",
    department: "Cardiology & Primary Care",
    note: "Attending physician for assigned outpatient caseload.",
  },
  {
    id: "u-pat-jordan",
    name: "Jordan Hale",
    role: "Patient",
    title: "Registered Patient",
    patientId: "p-jordan",
    email: "patient.jordan@email.com",
    aliases: ["jordan.hale@email.com"],
    password: "Password123!",
    phone: "+1 (555) 012-4491",
    department: "Outpatient Services",
    note: "Can view personal active, finalized, and historical cancelled prescriptions. Has read-only access to clinical instructions.",
  },
]

export const demoUsers = {
  admin: initialAccounts[0],
  doctor: initialAccounts[1],
  patient: initialAccounts[3],
}

export const doctors = [
  {
    id: "u-doc-priya",
    name: "Dr. Priya Nair, MD",
    specialty: "Internal Medicine",
    email: "dr.priya.nair@pms-clinic.org",
    phone: "+1 (555) 014-8820",
  },
  {
    id: "u-doc-sam",
    name: "Dr. Sam Okonkwo, MD",
    specialty: "Cardiology & Family Medicine",
    email: "dr.sam.okonkwo@pms-clinic.org",
    phone: "+1 (555) 018-7734",
  },
]

export const initialPatients = [
  {
    id: "p-jordan",
    name: "Jordan Hale",
    dateOfBirth: "1994-03-12",
    phone: "+1 (555) 012-4491",
    email: "jordan.hale@email.com",
    assignedDoctorId: "u-doc-priya",
    accountStatus: "Active",
    address: "142 Maple Street, Springfield",
  },
  {
    id: "p-mina",
    name: "Mina Alvarez",
    dateOfBirth: "1988-11-02",
    phone: "+1 (555) 015-7723",
    email: "mina.alvarez@email.com",
    assignedDoctorId: "u-doc-priya",
    accountStatus: "Active",
    address: "88 Pine Avenue, Springfield",
  },
  {
    id: "p-leo",
    name: "Leo Mensah",
    dateOfBirth: "1976-07-19",
    phone: "+1 (555) 017-3310",
    email: "leo.mensah@email.com",
    assignedDoctorId: "u-doc-sam",
    accountStatus: "Active",
    address: "204 Oak Lane, Springfield",
  },
  {
    id: "p-sarah",
    name: "Sarah Jenkins",
    dateOfBirth: "2001-05-24",
    phone: "+1 (555) 019-9042",
    email: "sarah.j@email.com",
    assignedDoctorId: "u-doc-priya",
    accountStatus: "Active",
    address: "55 Cedar Boulevard, Springfield",
  },
]

export const initialPrescriptions = [
  {
    id: "RX-1001",
    patientId: "p-jordan",
    doctorId: "u-doc-priya",
    doctorName: "Dr. Priya Nair, MD",
    diagnosis: "Acute Bacterial Sinusitis",
    status: "Finalized",
    updatedAt: "2026-11-12",
    summary: "Amoxicillin 500 mg",
    cancellationReason: "",
    versions: [
      {
        version: 1,
        status: "Draft",
        at: "2026-11-10",
        by: "Dr. Priya Nair, MD",
        diagnosis: "Suspected Sinusitis",
        note: "Initial clinical draft prepared during outpatient consultation.",
        items: [
          {
            name: "Amoxicillin",
            strength: "500 mg",
            dosage: "1 capsule",
            route: "Oral",
            frequency: "Three times daily",
            duration: "7 days",
            instructions: "Take with food. Complete entire course even if symptoms resolve earlier.",
          },
        ],
      },
      {
        version: 2,
        status: "Finalized",
        at: "2026-11-12",
        by: "Dr. Priya Nair, MD",
        diagnosis: "Acute Bacterial Sinusitis",
        note: "Confirmed diagnosis based on symptomatic progression. Finalized for pharmacy dispensing.",
        items: [
          {
            name: "Amoxicillin",
            strength: "500 mg",
            dosage: "1 capsule",
            route: "Oral",
            frequency: "Three times daily",
            duration: "7 days",
            instructions: "Take with food. Complete entire course even if symptoms resolve earlier.",
          },
        ],
      },
    ],
  },
  {
    id: "RX-1002",
    patientId: "p-jordan",
    doctorId: "u-doc-priya",
    doctorName: "Dr. Priya Nair, MD",
    diagnosis: "Tension Headache & Mild Cervical Strain",
    status: "Draft",
    updatedAt: "2026-11-18",
    summary: "Ibuprofen 400 mg",
    cancellationReason: "",
    versions: [
      {
        version: 1,
        status: "Draft",
        at: "2026-11-18",
        by: "Dr. Priya Nair, MD",
        diagnosis: "Tension Headache & Mild Cervical Strain",
        note: "Draft prescription under review pending neurological assessment notes.",
        items: [
          {
            name: "Ibuprofen",
            strength: "400 mg",
            dosage: "1 tablet",
            route: "Oral",
            frequency: "Every 8 hours as needed",
            duration: "5 days",
            instructions: "Take with a glass of milk or food. Do not exceed 1200 mg in 24 hours.",
          },
        ],
      },
    ],
  },
  {
    id: "RX-1003",
    patientId: "p-jordan",
    doctorId: "u-doc-priya",
    doctorName: "Dr. Priya Nair, MD",
    diagnosis: "Seasonal Allergic Rhinitis",
    status: "Cancelled",
    updatedAt: "2026-11-08",
    summary: "Loratadine 10 mg",
    cancellationReason:
      "Patient reported allergic hives and dizziness. Discontinued medication immediately and switched treatment plan. Retained in permanent audit trail.",
    versions: [
      {
        version: 1,
        status: "Finalized",
        at: "2026-11-02",
        by: "Dr. Priya Nair, MD",
        diagnosis: "Seasonal Allergic Rhinitis",
        note: "Initial prescription finalized.",
        items: [
          {
            name: "Loratadine",
            strength: "10 mg",
            dosage: "1 tablet",
            route: "Oral",
            frequency: "Once daily",
            duration: "14 days",
            instructions: "Take in the morning with water. Non-drowsy formulation.",
          },
        ],
      },
      {
        version: 2,
        status: "Cancelled",
        at: "2026-11-08",
        by: "Dr. Priya Nair, MD",
        diagnosis: "Seasonal Allergic Rhinitis (Adverse Reaction)",
        note: "Cancelled due to reported adverse drug reaction. Preserved in history; cannot be reactivated.",
        items: [
          {
            name: "Loratadine",
            strength: "10 mg",
            dosage: "1 tablet",
            route: "Oral",
            frequency: "Once daily",
            duration: "14 days",
            instructions: "Discontinued by attending physician.",
          },
        ],
      },
    ],
  },
  {
    id: "RX-1004",
    patientId: "p-mina",
    doctorId: "u-doc-priya",
    doctorName: "Dr. Priya Nair, MD",
    diagnosis: "Bronchial Asthma (Mild Intermittent)",
    status: "Finalized",
    updatedAt: "2026-11-15",
    summary: "Albuterol Inhaler 90 mcg",
    cancellationReason: "",
    versions: [
      {
        version: 1,
        status: "Finalized",
        at: "2026-11-15",
        by: "Dr. Priya Nair, MD",
        diagnosis: "Bronchial Asthma (Mild Intermittent)",
        note: "Finalized for rescue bronchodilator therapy.",
        items: [
          {
            name: "Albuterol Inhaler",
            strength: "90 mcg/actuation",
            dosage: "2 puffs",
            route: "Inhalation",
            frequency: "Every 4 to 6 hours as needed for shortness of breath",
            duration: "30 days",
            instructions: "Inhale deeply. Rinse mouth after use. Always keep in pocket or handbag.",
          },
        ],
      },
    ],
  },
  {
    id: "RX-1005",
    patientId: "p-leo",
    doctorId: "u-doc-sam",
    doctorName: "Dr. Sam Okonkwo, MD",
    diagnosis: "Essential Hypertension (Stage 1)",
    status: "Finalized",
    updatedAt: "2026-11-09",
    summary: "Lisinopril 10 mg",
    cancellationReason: "",
    versions: [
      {
        version: 1,
        status: "Finalized",
        at: "2026-11-09",
        by: "Dr. Sam Okonkwo, MD",
        diagnosis: "Essential Hypertension (Stage 1)",
        note: "Initiated ACE-inhibitor regimen following blood pressure clinic review.",
        items: [
          {
            name: "Lisinopril",
            strength: "10 mg",
            dosage: "1 tablet",
            route: "Oral",
            frequency: "Once daily in the morning",
            duration: "30 days",
            instructions: "Monitor blood pressure weekly. Report any persistent dry cough.",
          },
        ],
      },
    ],
  },
  {
    id: "RX-1006",
    patientId: "p-sarah",
    doctorId: "u-doc-priya",
    doctorName: "Dr. Priya Nair, MD",
    diagnosis: "Iron Deficiency Anemia",
    status: "Draft",
    updatedAt: "2026-11-19",
    summary: "Ferrous Sulfate 325 mg",
    cancellationReason: "",
    versions: [
      {
        version: 1,
        status: "Draft",
        at: "2026-11-19",
        by: "Dr. Priya Nair, MD",
        diagnosis: "Iron Deficiency Anemia",
        note: "Draft prescription awaiting serum ferritin laboratory results.",
        items: [
          {
            name: "Ferrous Sulfate",
            strength: "325 mg (65 mg elemental iron)",
            dosage: "1 tablet",
            route: "Oral",
            frequency: "Once daily",
            duration: "60 days",
            instructions: "Take with citrus juice (Vitamin C) on an empty stomach for maximum absorption.",
          },
        ],
      },
    ],
  },
]

export const initialActivities = [
  {
    id: "act-1",
    time: "Today, 11:30 AM",
    type: "Prescription",
    badge: "Draft",
    desc: "Dr. Priya Nair prepared draft RX-1006 (Ferrous Sulfate) for Sarah Jenkins",
    actor: "Dr. Priya Nair, MD",
  },
  {
    id: "act-2",
    time: "Yesterday, 03:15 PM",
    type: "Admin",
    badge: "Audit",
    desc: "Clinic administrator verified demographic registry integrity (4 patients active)",
    actor: "Avery Chen",
  },
  {
    id: "act-3",
    time: "Nov 18, 2026",
    type: "Prescription",
    badge: "Draft",
    desc: "Dr. Priya Nair created draft RX-1002 (Ibuprofen 400 mg) for Jordan Hale",
    actor: "Dr. Priya Nair, MD",
  },
  {
    id: "act-4",
    time: "Nov 15, 2026",
    type: "Prescription",
    badge: "Finalized",
    desc: "Prescription RX-1004 finalized for Mina Alvarez",
    actor: "Dr. Priya Nair, MD",
  },
  {
    id: "act-5",
    time: "Nov 08, 2026",
    type: "Lifecycle",
    badge: "Cancelled",
    desc: "Prescription RX-1003 cancelled with logged clinical justification and preserved in audit trail",
    actor: "Dr. Priya Nair, MD",
  },
]

export function doctorName(doctorId) {
  const doctor = doctors.find((item) => item.id === doctorId)
  return doctor ? doctor.name : "Unassigned"
}

export function calculateAge(dateOfBirth) {
  if (!dateOfBirth) return "—"
  const birthDate = new Date(dateOfBirth)
  const today = new Date()
  let age = today.getFullYear() - birthDate.getFullYear()
  const monthDiff = today.getMonth() - birthDate.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--
  }
  return age >= 0 ? `${age} yrs` : "—"
}

export function formatDate(value) {
  if (!value) return "—"
  try {
    const date = new Date(`${value}T00:00:00`)
    return date.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })
  } catch {
    return value
  }
}

export function todayIso() {
  return new Date().toISOString().slice(0, 10)
}

const STORAGE_KEY = "pms_demo_data_v2"
const ACCOUNTS_STORAGE_KEY = "pms_demo_accounts_v1"

export function loadStoredAccounts() {
  try {
    const raw = localStorage.getItem(ACCOUNTS_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed) && parsed.length > 0) return parsed
  } catch {
    // safe fallback
  }
  return null
}

export function saveStoredAccounts(accounts) {
  try {
    localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts))
  } catch {
    // safe ignore
  }
}

export function loadStoredDemoState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (
      Array.isArray(parsed.patients) &&
      Array.isArray(parsed.prescriptions) &&
      Array.isArray(parsed.activities)
    ) {
      return parsed
    }
  } catch {
    // Malformed storage safe fallback
  }
  return null
}

export function saveStoredDemoState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // LocalStorage quota or access exception safe ignore
  }
}

export function clearStoredDemoState() {
  try {
    localStorage.removeItem(STORAGE_KEY)
    localStorage.removeItem(ACCOUNTS_STORAGE_KEY)
  } catch {
    // ignore
  }
}
