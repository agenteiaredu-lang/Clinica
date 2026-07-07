export interface Patient {
  id: string;
  name: string;
  email: string;
  phone: string;
  age: number;
  dob: string;
  gender: 'Mujer' | 'Hombre' | 'Otro';
  allergies: string[];
  medications: { name: string; dose: string; status: 'ACTIVO' | 'INACTIVO' }[];
  emergencyContact: { name: string; relation: string; phone: string };
  address: string;
  createdAt?: any;
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  patientEmail: string;
  doctorName: string;
  specialty: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  reason: string;
  status: 'Confirmada' | 'Pendiente' | 'Cancelada';
  type: 'Presencial' | 'Telemedicina';
  room?: string;
  createdAt?: any;
}

export interface MedicalRecord {
  id: string;
  patientId: string;
  title: string;
  doctorName: string;
  date: string;
  type: 'Visita' | 'Prueba';
  notes: string;
  metrics?: {
    ta?: string; // Tensión Arterial, e.g. "120/80"
    peso?: string; // Peso, e.g. "70kg"
  };
  imageUrl?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: string;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  role: string;
  imageUrl: string;
  schedule?: string;
  workingHours?: string;
  createdAt?: any;
}

