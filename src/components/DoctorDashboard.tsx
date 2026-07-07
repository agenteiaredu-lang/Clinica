import { useState, useEffect } from 'react';
import { 
  db 
} from '../firebase';
import { 
  collection, 
  getDocs, 
  addDoc, 
  doc, 
  updateDoc, 
  query, 
  where,
  deleteDoc,
  setDoc
} from 'firebase/firestore';
import { 
  LayoutDashboard, 
  Calendar, 
  FileText, 
  Activity, 
  Users, 
  Plus, 
  LogOut, 
  Download, 
  Printer, 
  CheckCircle, 
  AlertTriangle, 
  MessageSquare,
  Sparkles,
  ClipboardList,
  Eye,
  Heart,
  Edit,
  X,
  Clock,
  UserCheck,
  Search,
  BadgeAlert,
  Stethoscope,
  Trash2
} from 'lucide-react';
import { Patient, Appointment, MedicalRecord, Doctor } from '../types';
import ChatbotWidget from './ChatbotWidget';

interface DoctorDashboardProps {
  user: any;
  onLogout: () => void;
  onSwitchRole?: () => void;
}

export default function DoctorDashboard({ user, onLogout, onSwitchRole }: DoctorDashboardProps) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'agenda' | 'patients' | 'doctors'>('dashboard');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [medicalRecords, setMedicalRecords] = useState<MedicalRecord[]>([]);
  const [doctorsList, setDoctorsList] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);

  // Selected patient for clinical history detail view
  const [selectedPatientId, setSelectedPatientId] = useState<string>("");
  
  // New Consult Modal State
  const [showAddRecordModal, setShowAddRecordModal] = useState(false);
  const [recordTitle, setRecordTitle] = useState('Consulta Seguimiento Hipertensión');
  const [recordType, setRecordType] = useState<'Visita' | 'Prueba'>('Visita');
  const [recordNotes, setRecordNotes] = useState('');
  const [taMetric, setTaMetric] = useState('120/80');
  const [pesoMetric, setPesoMetric] = useState('68kg');
  const [savingRecord, setSavingRecord] = useState(false);

  // Doctor Config State and Form variables
  const [showAddDoctorModal, setShowAddDoctorModal] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState<Doctor | null>(null);
  const [docName, setDocName] = useState('');
  const [docSpecialty, setDocSpecialty] = useState('Cardiología');
  const [docRole, setDocRole] = useState('Especialista');
  const [docImageUrl, setDocImageUrl] = useState('');
  const [docSchedule, setDocSchedule] = useState('Lunes a Viernes, 08:00 - 13:00');
  const [docWorkingHours, setDocWorkingHours] = useState('08:00, 09:00, 10:00, 11:00, 12:00, 13:00');
  const [savingDoctor, setSavingDoctor] = useState(false);

  // Search Filter for patient list
  const [searchQuery, setSearchQuery] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      // 1. Fetch appointments
      const apptsSnapshot = await getDocs(collection(db, "appointments"));
      const apptsList: Appointment[] = [];
      apptsSnapshot.forEach((docSnap) => {
        apptsList.push({ id: docSnap.id, ...docSnap.data() } as Appointment);
      });
      setAppointments(apptsList);

      // 2. Fetch patients
      const patientsSnapshot = await getDocs(collection(db, "patients"));
      const patientsList: Patient[] = [];
      patientsSnapshot.forEach((docSnap) => {
        patientsList.push({ id: docSnap.id, ...docSnap.data() } as Patient);
      });
      setPatients(patientsList);

      // 3. Fetch medical records
      const recordsSnapshot = await getDocs(collection(db, "medicalRecords"));
      const recordsList: MedicalRecord[] = [];
      recordsSnapshot.forEach((docSnap) => {
        recordsList.push({ id: docSnap.id, ...docSnap.data() } as MedicalRecord);
      });
      setMedicalRecords(recordsList);

      // 4. Fetch doctors
      const doctorsSnapshot = await getDocs(collection(db, "doctors"));
      const docsList: Doctor[] = [];
      doctorsSnapshot.forEach((docSnap) => {
        docsList.push({ id: docSnap.id, ...docSnap.data() } as Doctor);
      });
      setDoctorsList(docsList);

    } catch (err) {
      console.error("Error fetching admin data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recordNotes.trim()) return;

    setSavingRecord(true);
    try {
      const newRecord: Omit<MedicalRecord, 'id'> = {
        patientId: selectedPatientId,
        title: recordTitle,
        doctorName: user.displayName || 'Dr. Alejandro Modena',
        date: new Date().toISOString().split('T')[0],
        type: recordType,
        notes: recordNotes,
        metrics: recordType === 'Visita' ? { ta: taMetric, peso: pesoMetric } : undefined
      };

      await addDoc(collection(db, "medicalRecords"), newRecord);
      setShowAddRecordModal(false);
      setRecordNotes('');
      // Reload records
      fetchData();
    } catch (err) {
      console.error("Error saving medical record:", err);
    } finally {
      setSavingRecord(false);
    }
  };

  // Stats Counters
  const totalCompleted = appointments.filter(a => a.status === 'Confirmada').length;
  const activePatientsCount = patients.length;
  const selectedPatient = patients.find(p => p.id === selectedPatientId) || patients[0];
  const selectedPatientRecords = medicalRecords.filter(r => r.patientId === selectedPatientId);

  // Filtered Patients List
  const filteredPatients = patients.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="bg-slate-50 text-slate-800 h-screen flex overflow-hidden">
      
      {/* Admin Sidebar */}
      <aside className="hidden md:flex flex-col h-full w-64 bg-[#0f172a] text-slate-300 border-r border-slate-800 shrink-0 text-left z-20">
        <div className="px-6 py-6 border-b border-slate-850">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 bg-blue-600 rounded-sm rotate-45 flex items-center justify-center">
              <div className="w-3.5 h-3.5 bg-white rounded-full -rotate-45" />
            </div>
            <h1 className="font-sans font-bold text-lg text-white tracking-tight">
              Clínica Modena
            </h1>
          </div>
        </div>
 
        {/* Doctor Identity Card */}
        <div className="px-4 my-6">
          <div className="flex items-center gap-3 p-3 bg-slate-800/40 rounded-none border border-slate-700/60">
            <img 
              className="w-10 h-10 rounded-none object-cover border border-slate-600" 
              alt="Dr. Alejandro Modena" 
              src={user.photoURL || "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=100"} 
            />
            <div className="overflow-hidden">
              <p className="font-bold text-white text-xs truncate">
                {user.displayName || "Dr. Alejandro Modena"}
              </p>
              <p className="text-[9px] text-blue-400 font-bold uppercase tracking-wider mt-0.5">Cardiólogo Jefe</p>
            </div>
          </div>
        </div>
 
        {/* Navigation Tab Menu */}
        <nav className="flex-1 flex flex-col gap-1.5 px-3 text-xs">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center gap-3 px-4 py-3 rounded-none transition-all font-bold text-left uppercase tracking-wider text-[10px] ${
              activeTab === 'dashboard' 
                ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${activeTab === 'dashboard' ? 'bg-blue-400' : 'bg-slate-600'}`} />
            Panel de Control
          </button>
 
          <button 
            onClick={() => setActiveTab('agenda')}
            className={`flex items-center gap-3 px-4 py-3 rounded-none transition-all font-bold text-left uppercase tracking-wider text-[10px] ${
              activeTab === 'agenda' 
                ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${activeTab === 'agenda' ? 'bg-blue-400' : 'bg-slate-600'}`} />
            Agenda y Calendario
          </button>
 
          <button 
            onClick={() => setActiveTab('patients')}
            className={`flex items-center gap-3 px-4 py-3 rounded-none transition-all font-bold text-left uppercase tracking-wider text-[10px] ${
              activeTab === 'patients' 
                ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${activeTab === 'patients' ? 'bg-blue-400' : 'bg-slate-600'}`} />
            Historiales Clínicos
          </button>

          <button 
            onClick={() => setActiveTab('doctors')}
            className={`flex items-center gap-3 px-4 py-3 rounded-none transition-all font-bold text-left uppercase tracking-wider text-[10px] ${
              activeTab === 'doctors' 
                ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${activeTab === 'doctors' ? 'bg-blue-400' : 'bg-slate-600'}`} />
            Configurar Médicos
          </button>
        </nav>
 
        {/* Exit Option */}
        <div className="p-4 border-t border-slate-800">
          <button 
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-[10px] font-bold text-red-400 hover:bg-red-950/20 rounded-none transition-all text-left uppercase tracking-wider"
          >
            <LogOut className="w-4 h-4 text-red-500" />
            Cerrar Sesión Portal
          </button>
        </div>
      </aside>
 
      {/* Main Canvas Area */}
      <main className="flex-1 flex flex-col h-full overflow-y-auto">
        
        {/* Top Header */}
        <header className="sticky top-0 z-10 w-full bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex flex-col text-left">
              <h2 className="text-lg font-bold text-slate-900 tracking-tight uppercase">Consola Médica de Gestión</h2>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Clínica Modena • Agenda y Registros de Firebase</p>
            </div>
          </div>
 
          <div className="flex items-center gap-4">
            {onSwitchRole && (
              <button 
                onClick={onSwitchRole}
                className="bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold px-3.5 py-2.5 rounded-none uppercase tracking-widest flex items-center gap-1.5 shadow-sm transition-all"
              >
                Cambiar a Vista Paciente
              </button>
            )}
            <span className="text-[10px] bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold px-3 py-1.5 rounded-none uppercase tracking-widest flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
              Sincronizado
            </span>
          </div>
        </header>

        {/* View Selection */}
        <div className="p-6 max-w-7xl mx-auto w-full flex-1 space-y-6">
          
          {activeTab === 'dashboard' && (
            <div className="space-y-6 text-left">
              {/* Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-none border border-slate-200 shadow-sm flex items-center justify-between border-l-4 border-l-blue-600">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Citas Confirmadas</p>
                    <p className="text-3xl font-black text-slate-950">{totalCompleted}</p>
                  </div>
                  <div className="p-3 bg-blue-50 text-blue-600 rounded-none border border-slate-250">
                    <Calendar className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-white p-6 rounded-none border border-slate-200 shadow-sm flex items-center justify-between border-l-4 border-l-emerald-600">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Pacientes Totales</p>
                    <p className="text-3xl font-black text-slate-950">{activePatientsCount}</p>
                  </div>
                  <div className="p-3 bg-emerald-50 text-emerald-600 rounded-none border border-slate-250">
                    <Users className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-white p-6 rounded-none border border-slate-200 shadow-sm flex items-center justify-between border-l-4 border-l-amber-600">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Informes Guardados</p>
                    <p className="text-3xl font-black text-slate-950">{medicalRecords.length}</p>
                  </div>
                  <div className="p-3 bg-amber-50 text-amber-600 rounded-none border border-slate-250">
                    <ClipboardList className="w-5 h-5" />
                  </div>
                </div>
              </div>

              {/* Doctors Agenda Highlights & AI Diagnosis Suggester */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Active Pending Tests & Appointments */}
                <div className="lg:col-span-8 space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Resultados de Laboratorio & Consultas del Día</h3>
                    <button 
                      onClick={() => setActiveTab('agenda')}
                      className="text-[10px] font-bold text-blue-600 hover:text-blue-800 uppercase tracking-widest underline"
                    >
                      Ir a Agenda Semanal
                    </button>
                  </div>

                  <div className="bg-white rounded-none border border-slate-200 shadow-sm overflow-hidden text-xs">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-[9px] uppercase font-bold tracking-wider">
                          <th className="px-6 py-4">Paciente</th>
                          <th className="px-6 py-4">Servicio/Especialidad</th>
                          <th className="px-6 py-4">Fecha/Hora</th>
                          <th className="px-6 py-4 text-center">Prioridad</th>
                          <th className="px-6 py-4 text-right">Acción</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium">
                        {appointments.slice(0, 3).map((appt) => (
                          <tr key={appt.id} className="hover:bg-slate-50/50">
                            <td className="px-6 py-4 font-bold text-slate-800">{appt.patientName}</td>
                            <td className="px-6 py-4 text-slate-600">{appt.specialty}</td>
                            <td className="px-6 py-4 text-slate-500">{appt.date} • {appt.time} AM</td>
                            <td className="px-6 py-4 text-center">
                              <span className="px-2 py-0.5 bg-amber-50 text-amber-700 border border-amber-200 rounded-none font-bold uppercase text-[9px] tracking-wider">
                                Normal
                              </span>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <button 
                                onClick={() => {
                                  const matches = patients.find(p => p.name === appt.patientName);
                                  if (matches) {
                                    setSelectedPatientId(matches.id);
                                    setActiveTab('patients');
                                  } else {
                                    alert('Paciente temporal. Crea su ficha primero.');
                                  }
                                }}
                                className="text-blue-600 hover:text-blue-800 font-bold uppercase tracking-widest text-[10px]"
                              >
                                Revisar Ficha
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* AI Suggestions Companion Widget */}
                <div className="lg:col-span-4 space-y-4 flex flex-col h-[350px]">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-blue-600" />
                    Sugerencia IA & Asistente Clínico
                  </h3>
                  <div className="flex-1 min-h-0">
                    <ChatbotWidget 
                      role="doctor-assistant" 
                      patientContext={selectedPatient} 
                    />
                  </div>
                </div>

              </div>
            </div>
          )}

          {activeTab === 'agenda' && (
            <div className="space-y-6 text-left">
              <div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Agenda Semanal de Consultas</h3>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-1">Horarios y bloques asignados a especialidades médicas.</p>
              </div>

              {/* Weekly agenda calendar grid matching image */}
              <div className="bg-white rounded-none border border-slate-200 shadow-sm p-6 overflow-x-auto">
                <div className="min-w-[800px] grid grid-cols-6 gap-4 text-xs font-semibold">
                  <div className="bg-slate-50 p-3 rounded-none border border-slate-200 flex flex-col justify-center items-center">
                    <Clock className="w-4 h-4 text-slate-400 mb-1" />
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">HORA</span>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-none border border-slate-200 text-center">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Lunes</p>
                    <p className="font-bold text-slate-800 text-xs mt-0.5">16 Nov</p>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-none border border-slate-200 text-center">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Martes</p>
                    <p className="font-bold text-slate-800 text-xs mt-0.5">17 Nov</p>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-none border border-slate-200 text-center">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Miércoles</p>
                    <p className="font-bold text-slate-800 text-xs mt-0.5">18 Nov</p>
                  </div>
                  <div className="bg-blue-50/50 p-3 rounded-none border border-blue-200 text-center">
                    <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">Jueves</p>
                    <p className="font-bold text-blue-800 text-xs mt-0.5">19 Nov</p>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-none border border-slate-200 text-center">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Viernes</p>
                    <p className="font-bold text-slate-800 text-xs mt-0.5">20 Nov</p>
                  </div>

                  {/* Hour rows */}
                  {['08:00', '09:00', '10:00', '11:00', '12:00'].map((hour) => (
                    <div key={hour} className="contents">
                      <div className="flex items-center justify-center p-3 font-mono text-[10px] font-bold text-slate-500 border-r border-slate-200">
                        {hour} AM
                      </div>
                      
                      {/* Lunes to Viernes cells */}
                      {[1, 2, 3, 4, 5].map((dayIndex) => {
                        // Match with simulated appts or db appts
                        const cellAppt = appointments.find(a => a.time.startsWith(hour.substring(0, 2)) && a.status === 'Confirmada');
                        
                        return (
                          <div key={dayIndex} className="p-3 border border-slate-200 rounded-none min-h-[75px] bg-slate-50/30 flex flex-col justify-between">
                            {cellAppt && dayIndex === 3 ? (
                              <div className="bg-blue-50 text-slate-800 p-2.5 rounded-none text-[10px] space-y-1 text-left border-l-4 border-blue-600 border border-slate-200 shadow-sm">
                                <p className="font-bold truncate text-slate-900">{cellAppt.patientName}</p>
                                <p className="text-[9px] text-blue-600 font-bold uppercase tracking-wider">{cellAppt.specialty}</p>
                                <p className="text-[9px] italic text-slate-500 truncate">Motivo: {cellAppt.reason}</p>
                              </div>
                            ) : (
                              <span className="text-[9px] text-slate-300 italic font-medium uppercase tracking-wider">Disponible</span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ))}

                </div>
              </div>
            </div>
          )}

          {activeTab === 'patients' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-left">
              
              {/* Left Side: Patient Search/Select List */}
              <div className="lg:col-span-4 space-y-4">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                  <input 
                    className="w-full pl-9 pr-4 py-3 text-xs border border-slate-200 rounded-none focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600/20" 
                    placeholder="Buscar pacientes..." 
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                <div className="bg-white rounded-none border border-slate-200 shadow-sm overflow-hidden divide-y divide-slate-150">
                  {filteredPatients.map((pat) => (
                    <button
                      key={pat.id}
                      onClick={() => setSelectedPatientId(pat.id)}
                      className={`w-full p-4 text-left flex items-center justify-between transition-all rounded-none ${
                        selectedPatientId === pat.id ? 'bg-blue-50/70 border-l-4 border-l-blue-600' : 'hover:bg-slate-50/50'
                      }`}
                    >
                      <div>
                        <p className="font-bold text-xs text-slate-800">{pat.name}</p>
                        <p className="text-[10px] text-slate-400 font-semibold mt-0.5">{pat.email}</p>
                      </div>
                      <Eye className="w-4 h-4 text-blue-600 opacity-70" />
                    </button>
                  ))}
                  {filteredPatients.length === 0 && (
                    <div className="p-8 text-center text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                      No hay pacientes registrados.
                    </div>
                  )}
                </div>
              </div>

              {/* Right Side: Detailed Clinical History Screen matching Screen 5 */}
              <div className="lg:col-span-8 space-y-6">
                {selectedPatient ? (
                  <div className="space-y-6">
                    {/* Hero Header */}
                    <div className="bg-white p-6 rounded-none border border-slate-200 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div>
                        <div className="flex items-center gap-2.5">
                          <h3 className="text-lg font-bold text-slate-900 uppercase tracking-tight">{selectedPatient.name}</h3>
                          <span className="text-[9px] bg-slate-100 border border-slate-250 text-slate-800 font-bold px-2.5 py-0.5 rounded-none uppercase tracking-wider">
                            ID: {selectedPatient.id.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-1">
                          {selectedPatient.gender} • {selectedPatient.age} Años • F. Nacimiento: {selectedPatient.dob}
                        </p>
                      </div>

                      <div className="flex gap-2">
                        <button 
                          onClick={() => setShowAddRecordModal(true)}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-none text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5 shadow-sm transition-all"
                        >
                          <Plus className="w-4 h-4" />
                          Añadir Registro
                        </button>
                        <button 
                          onClick={() => window.print()}
                          className="border border-slate-250 hover:bg-slate-50 text-slate-600 p-2.5 rounded-none"
                          title="Imprimir Historia"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Critical Allergies & Current Meds banner row */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Critical Allergies Red Card */}
                      <div className="bg-red-50 border-l-4 border-l-red-600 border border-slate-200 p-5 rounded-none space-y-2">
                        <div className="flex items-center gap-2 text-red-700 font-bold text-[10px] uppercase tracking-wider">
                          <BadgeAlert className="w-5 h-5 text-red-500 shrink-0" />
                          Alergias Críticas
                        </div>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {selectedPatient.allergies?.map((allergy, i) => (
                            <span key={i} className="bg-red-100 border border-red-200 text-red-800 text-[9px] font-bold px-2.5 py-1 rounded-none uppercase tracking-wider">
                              {allergy}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Active Medications */}
                      <div className="bg-white border-l-4 border-l-blue-600 border border-slate-200 p-5 rounded-none space-y-2 shadow-sm">
                        <div className="flex items-center gap-2 text-blue-600 font-bold text-[10px] uppercase tracking-wider">
                          <Heart className="w-5 h-5 text-blue-600 shrink-0" />
                          Medicación Actual
                        </div>
                        <div className="space-y-1.5 pt-1 text-[11px] font-semibold text-slate-700">
                          {selectedPatient.medications?.map((med, i) => (
                            <div key={i} className="flex justify-between items-center bg-slate-50 px-2.5 py-1.5 rounded-none border border-slate-200 text-[10px]">
                              <span>{med.name} • <span className="text-slate-400 font-normal">{med.dose}</span></span>
                              <span className="text-[8px] bg-emerald-100 text-emerald-800 font-black uppercase px-1.5 rounded-none border border-emerald-200">
                                {med.status}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Contact Info & Address Card */}
                    <div className="bg-white p-5 rounded-none border border-slate-200 text-xs shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <p className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Teléfono</p>
                        <p className="text-slate-800 font-bold mt-1">{selectedPatient.phone}</p>
                      </div>
                      <div>
                        <p className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Dirección de Residencia</p>
                        <p className="text-slate-800 font-bold mt-1 truncate">{selectedPatient.address}</p>
                      </div>
                      <div>
                        <p className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Contacto de Emergencia</p>
                        <p className="text-slate-800 font-bold mt-1">
                          {selectedPatient.emergencyContact?.name} ({selectedPatient.emergencyContact?.relation}) • {selectedPatient.emergencyContact?.phone}
                        </p>
                      </div>
                    </div>

                    {/* Evolution timeline showing medical history records from DB */}
                    <div className="bg-white p-6 rounded-none border border-slate-200 shadow-sm space-y-6">
                      <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Evolución Clínica Completa</h4>
                      
                      <div className="relative ml-4 border-l-2 border-slate-200 space-y-8 pb-4">
                        {selectedPatientRecords.map((record) => (
                          <div key={record.id} className="relative pl-8 text-left">
                            {/* Dot as a small square box rotating 45deg */}
                            <span className={`absolute -left-[5px] top-1.5 w-2.5 h-2.5 rotate-45 ${
                              record.type === 'Prueba' ? 'bg-amber-500' : 'bg-blue-600'
                            }`} />

                            <div className="bg-slate-50/50 p-5 rounded-none border border-slate-200 space-y-3">
                              <div className="flex justify-between items-start">
                                <div>
                                  <h5 className="font-bold text-slate-900 text-xs uppercase tracking-wide">{record.title}</h5>
                                  <p className="text-[9px] text-slate-400 font-bold mt-1 uppercase tracking-wider">REGISTRADO POR: {record.doctorName}</p>
                                </div>
                                <span className="bg-white border border-slate-200 text-slate-500 text-[9px] px-2.5 py-1 rounded-none font-bold uppercase tracking-wider">
                                  {record.date}
                                </span>
                              </div>

                              <p className="text-xs text-slate-600 leading-relaxed font-light">{record.notes}</p>

                              {/* Metrics or Image attachments if present */}
                              {record.metrics && (
                                <div className="flex gap-4 text-[9px] font-bold text-blue-600 bg-blue-50 px-3 py-1.5 rounded-none border border-blue-200 w-fit">
                                  {record.metrics.ta && <span>TA: {record.metrics.ta}</span>}
                                  {record.metrics.peso && <span>PESO: {record.metrics.peso}</span>}
                                </div>
                              )}

                              {record.imageUrl && (
                                <div className="pt-2">
                                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-2">Imagen de Diagnóstico Adjunta:</p>
                                  <div className="relative rounded-none overflow-hidden max-w-sm aspect-video bg-slate-950 border border-slate-250 shadow-inner">
                                    <img 
                                      className="w-full h-full object-cover" 
                                      alt="Adjunto Radiografía"
                                      src={record.imageUrl} 
                                    />
                                    <div className="absolute bottom-2 right-2 bg-slate-900/90 border border-slate-700 text-white text-[9px] font-bold px-2.5 py-1.5 rounded-none flex items-center gap-1.5 uppercase tracking-wider">
                                      <Download className="w-3 h-3 text-blue-400" />
                                      Descargar Radiografía
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}

                        {selectedPatientRecords.length === 0 && (
                          <div className="p-8 text-center text-slate-500 text-xs font-semibold uppercase tracking-wider">
                            No hay registros clínicos guardados en Firebase para este paciente. Haz clic en "Añadir Registro" para registrar tu primera consulta.
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white p-12 text-center rounded-none border border-slate-200 text-slate-500 font-bold uppercase tracking-widest text-xs space-y-3">
                    <p>No hay pacientes registrados en la base de datos.</p>
                    <p className="text-[10px] text-slate-400 font-normal normal-case leading-relaxed">
                      Los pacientes se registran automáticamente en el sistema tan pronto como crean su cuenta de paciente o programan su primera cita en Clínica Modena.
                    </p>
                  </div>
                )}
              </div>

            </div>
          )}

          {activeTab === 'doctors' && (
            <div id="doctor-config-panel" className="space-y-8 animate-fade-in text-slate-800 text-left">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="space-y-1.5">
                  <h2 className="text-lg font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                    <Stethoscope className="w-5 h-5 text-blue-600" />
                    Configuración de Médicos
                  </h2>
                  <p className="text-xs text-slate-500 font-light">
                    Gestiona los perfiles del equipo médico de la clínica que se muestran públicamente en la página de inicio.
                  </p>
                </div>

                <button 
                  id="add-doctor-btn"
                  onClick={() => {
                    setEditingDoctor(null);
                    setDocName('');
                    setDocSpecialty('Cardiología');
                    setDocRole('Especialista');
                    setDocImageUrl('');
                    setDocSchedule('Lunes a Viernes, 08:00 - 13:00');
                    setDocWorkingHours('08:00, 09:00, 10:00, 11:00, 12:00, 13:00');
                    setShowAddDoctorModal(true);
                  }}
                  className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-3 rounded-none flex items-center gap-2 transition-all shadow-md uppercase tracking-wider"
                >
                  <Plus className="w-4 h-4" />
                  Añadir Médico
                </button>
              </div>

              {/* Doctors List */}
              <div className="bg-white border border-slate-200 rounded-none shadow-sm overflow-hidden">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
                  {doctorsList.map((docItem) => (
                    <div key={docItem.id} className="border border-slate-200 rounded-none overflow-hidden hover:shadow-md transition-all flex flex-col justify-between">
                      <div className="p-4 space-y-4">
                        <div className="aspect-[4/5] bg-slate-50 relative overflow-hidden border border-slate-100">
                          <img 
                            src={docItem.imageUrl || "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&q=80"}
                            alt={docItem.name}
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <div className="space-y-1.5 text-left">
                          <h4 className="font-bold text-slate-900 text-sm truncate">{docItem.name}</h4>
                          <div className="inline-block bg-blue-50 text-blue-700 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 border border-blue-100">
                            {docItem.specialty}
                          </div>
                          <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider truncate mt-1">
                            {docItem.role}
                          </p>
                          {docItem.schedule && (
                            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-1">
                              Horario: {docItem.schedule}
                            </p>
                          )}
                          {docItem.workingHours && (
                            <p className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider">
                              Horas: {docItem.workingHours}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="bg-slate-50 border-t border-slate-200 p-3 flex gap-2 justify-end">
                        <button 
                          onClick={() => {
                            setEditingDoctor(docItem);
                            setDocName(docItem.name);
                            setDocSpecialty(docItem.specialty);
                            setDocRole(docItem.role);
                            setDocImageUrl(docItem.imageUrl || '');
                            setDocSchedule(docItem.schedule || 'Lunes a Viernes, 08:00 - 13:00');
                            setDocWorkingHours(docItem.workingHours || '08:00, 09:00, 10:00, 11:00, 12:00, 13:00');
                            setShowAddDoctorModal(true);
                          }}
                          className="p-1.5 text-slate-500 hover:text-blue-600 border border-slate-200 hover:border-blue-200 bg-white hover:bg-blue-50 transition-colors flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider"
                        >
                          <Edit className="w-3.5 h-3.5" />
                          Editar
                        </button>
                        <button 
                          onClick={async () => {
                            if (confirm(`¿Estás seguro de que deseas eliminar al ${docItem.name}?`)) {
                              try {
                                await deleteDoc(doc(db, "doctors", docItem.id));
                                setDoctorsList(prev => prev.filter(d => d.id !== docItem.id));
                              } catch (err) {
                                console.error("Error deleting doctor:", err);
                                alert("Error al eliminar al médico.");
                              }
                            }
                          }}
                          className="p-1.5 text-slate-500 hover:text-red-600 border border-slate-200 hover:border-red-200 bg-white hover:bg-red-50 transition-colors flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Eliminar
                        </button>
                      </div>
                    </div>
                  ))}

                  {doctorsList.length === 0 && (
                    <div className="col-span-full py-12 text-center text-slate-400 text-xs font-semibold uppercase tracking-wider">
                      No hay médicos registrados. Añade uno con el botón superior.
                    </div>
                  )}
                </div>
              </div>

              {/* Add / Edit Doctor Modal */}
              {showAddDoctorModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                  <div className="bg-white rounded-none w-full max-w-md overflow-hidden shadow-2xl text-left border border-slate-200">
                    <div className="h-1.5 bg-blue-600" />
                    <div className="p-6">
                      <div className="flex justify-between items-center mb-6">
                        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest">
                          {editingDoctor ? 'Editar Perfil del Médico' : 'Registrar Nuevo Médico'}
                        </h3>
                        <button 
                          onClick={() => setShowAddDoctorModal(false)}
                          className="text-slate-400 hover:text-slate-600 p-1.5 rounded-none hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <form 
                        onSubmit={async (e) => {
                          e.preventDefault();
                          if (!docName.trim()) return;
                          setSavingDoctor(true);

                          try {
                            const docId = editingDoctor ? editingDoctor.id : "doc_" + Date.now();
                            const doctorData: Doctor = {
                              id: docId,
                              name: docName,
                              specialty: docSpecialty,
                              role: docRole,
                              imageUrl: docImageUrl || "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&q=80",
                              schedule: docSchedule,
                              workingHours: docWorkingHours
                            };

                            // Save to Firestore
                            await setDoc(doc(db, "doctors", docId), doctorData);

                            // Update local state
                            if (editingDoctor) {
                              setDoctorsList(prev => prev.map(d => d.id === docId ? doctorData : d));
                            } else {
                              setDoctorsList(prev => [...prev, doctorData]);
                            }

                            setShowAddDoctorModal(false);
                          } catch (err) {
                            console.error("Error saving doctor:", err);
                            alert("Error al guardar el perfil del médico.");
                          } finally {
                            setSavingDoctor(false);
                          }
                        }}
                        className="space-y-4 text-xs text-left"
                      >
                        <div>
                          <label className="block font-bold text-slate-500 uppercase tracking-wider text-[10px] mb-1.5">Nombre Completo</label>
                          <input 
                            type="text" 
                            required 
                            placeholder="Ej. Dr. Alejandro Modena"
                            value={docName}
                            onChange={(e) => setDocName(e.target.value)}
                            className="w-full p-3 rounded-none border border-slate-200 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600/20"
                          />
                        </div>

                        <div>
                          <label className="block font-bold text-slate-500 uppercase tracking-wider text-[10px] mb-1.5">Especialidad</label>
                          <select 
                            value={docSpecialty}
                            onChange={(e) => setDocSpecialty(e.target.value)}
                            className="w-full p-3 rounded-none border border-slate-200 bg-white focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600/20"
                          >
                            <option value="Cardiología">Cardiología</option>
                            <option value="Pediatría">Pediatría</option>
                            <option value="Neurología">Neurología</option>
                            <option value="Medicina General">Medicina General</option>
                            <option value="Ginecología">Ginecología</option>
                            <option value="Dermatología">Dermatología</option>
                            <option value="Traumatología">Traumatología</option>
                          </select>
                        </div>

                        <div>
                          <label className="block font-bold text-slate-500 uppercase tracking-wider text-[10px] mb-1.5">Rol / Subtítulo</label>
                          <input 
                            type="text" 
                            required 
                            placeholder="Ej. Cardiólogo Jefe / Administrador"
                            value={docRole}
                            onChange={(e) => setDocRole(e.target.value)}
                            className="w-full p-3 rounded-none border border-slate-200 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600/20"
                          />
                        </div>

                        <div>
                          <label className="block font-bold text-slate-500 uppercase tracking-wider text-[10px] mb-1.5">Horario de Atención (Días y Rango)</label>
                          <input 
                            type="text" 
                            placeholder="Ej. Lunes a Viernes, 08:00 - 13:00"
                            value={docSchedule}
                            onChange={(e) => setDocSchedule(e.target.value)}
                            className="w-full p-3 rounded-none border border-slate-200 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600/20"
                          />
                        </div>

                        <div>
                          <label className="block font-bold text-slate-500 uppercase tracking-wider text-[10px] mb-1.5">Horas de Consulta Disponibles (Separadas por comas)</label>
                          <input 
                            type="text" 
                            placeholder="Ej. 08:00, 09:00, 10:00, 11:00, 12:00, 13:00"
                            value={docWorkingHours}
                            onChange={(e) => setDocWorkingHours(e.target.value)}
                            className="w-full p-3 rounded-none border border-slate-200 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600/20"
                          />
                          <p className="text-[9px] text-slate-400 mt-1">Los pacientes seleccionarán estas horas exactas para programar citas.</p>
                        </div>

                        <div>
                          <label className="block font-bold text-slate-500 uppercase tracking-wider text-[10px] mb-1.5">URL de la Foto</label>
                          <input 
                            type="url" 
                            placeholder="Ej. https://images.unsplash.com/photo-..."
                            value={docImageUrl}
                            onChange={(e) => setDocImageUrl(e.target.value)}
                            className="w-full p-3 rounded-none border border-slate-200 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600/20"
                          />
                          <p className="text-[10px] text-slate-400 mt-1">Si se deja vacío, se asignará un avatar médico por defecto.</p>
                        </div>

                        <div className="pt-4 flex gap-3 justify-end">
                          <button 
                            type="button"
                            onClick={() => setShowAddDoctorModal(false)}
                            className="px-4 py-3 border border-slate-200 hover:bg-slate-50 text-slate-600 font-bold uppercase tracking-wider text-[10px]"
                          >
                            Cancelar
                          </button>
                          <button 
                            type="submit"
                            disabled={savingDoctor}
                            className="px-5 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold uppercase tracking-wider text-[10px] shadow-sm flex items-center gap-1.5"
                          >
                            {savingDoctor ? 'Guardando...' : (editingDoctor ? 'Actualizar Perfil' : 'Registrar Médico')}
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

        </div>
      </main>

      {/* Add Consultation Record Modal */}
      {showAddRecordModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-none w-full max-w-md overflow-hidden shadow-2xl text-left border border-slate-200">
            <div className="h-1.5 bg-blue-600" />
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest">Añadir Registro Clínico</h3>
                <button 
                  onClick={() => setShowAddRecordModal(false)}
                  className="text-slate-400 hover:text-slate-600 p-1.5 rounded-none hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-200"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateRecord} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-500 uppercase tracking-wider text-[10px] mb-1.5">Título de la Entrada</label>
                  <input 
                    type="text"
                    required
                    value={recordTitle}
                    onChange={(e) => setRecordTitle(e.target.value)}
                    className="w-full p-3 rounded-none border border-slate-200 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600/20"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-500 uppercase tracking-wider text-[10px] mb-1.5">Tipo de Registro</label>
                  <div className="flex gap-6">
                    <label className="flex items-center gap-1.5 cursor-pointer font-bold uppercase tracking-wider text-[10px] text-slate-700">
                      <input 
                        type="radio" 
                        name="type" 
                        checked={recordType === 'Visita'}
                        onChange={() => setRecordType('Visita')}
                        className="text-blue-600 focus:ring-blue-600"
                      />
                      <span>Visita de Consulta</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer font-bold uppercase tracking-wider text-[10px] text-slate-700">
                      <input 
                        type="radio" 
                        name="type" 
                        checked={recordType === 'Prueba'}
                        onChange={() => setRecordType('Prueba')}
                        className="text-blue-600 focus:ring-blue-600"
                      />
                      <span>Prueba Diagnóstica</span>
                    </label>
                  </div>
                </div>

                {recordType === 'Visita' && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold text-slate-500 uppercase tracking-wider text-[10px] mb-1.5">Tensión Arterial (TA)</label>
                      <input 
                        type="text"
                        value={taMetric}
                        onChange={(e) => setTaMetric(e.target.value)}
                        placeholder="Ej. 130/80"
                        className="w-full p-3 rounded-none border border-slate-200 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600/20"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-500 uppercase tracking-wider text-[10px] mb-1.5">Peso (kg)</label>
                      <input 
                        type="text"
                        value={pesoMetric}
                        onChange={(e) => setPesoMetric(e.target.value)}
                        placeholder="Ej. 68kg"
                        className="w-full p-3 rounded-none border border-slate-200 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600/20"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block font-bold text-slate-500 uppercase tracking-wider text-[10px] mb-1.5">Evolución y Notas Médicas</label>
                  <textarea 
                    rows={4}
                    required
                    value={recordNotes}
                    onChange={(e) => setRecordNotes(e.target.value)}
                    placeholder="Escribe el reporte completo del estado del paciente..."
                    className="w-full p-3 rounded-none border border-slate-200 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600/20"
                  />
                </div>

                <button 
                  type="submit"
                  disabled={savingRecord}
                  className="w-full bg-[#0f172a] hover:bg-slate-800 text-white py-3.5 rounded-none font-bold transition-all shadow-md disabled:opacity-50 uppercase tracking-widest text-[10px]"
                >
                  {savingRecord ? 'Guardando...' : 'Añadir a Historia en Firebase'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
