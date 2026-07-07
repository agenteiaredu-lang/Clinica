import { useState, useEffect } from 'react';
import { 
  auth, 
  db 
} from '../firebase';
import { 
  collection, 
  query, 
  where, 
  getDocs, 
  addDoc, 
  doc, 
  updateDoc, 
  deleteDoc 
} from 'firebase/firestore';
import { 
  LayoutDashboard, 
  Users, 
  Calendar, 
  FileText, 
  Settings, 
  Plus, 
  HelpCircle, 
  LogOut, 
  Bell, 
  Search, 
  Download, 
  QrCode, 
  X,
  Stethoscope,
  Clock,
  MapPin,
  CalendarDays,
  FileCheck2,
  Sparkles
} from 'lucide-react';
import ChatbotWidget from './ChatbotWidget';
import { Appointment, Doctor } from '../types';

interface PatientPortalProps {
  user: any;
  onLogout: () => void;
  onSwitchRole?: () => void;
}

export default function PatientPortal({ user, onLogout, onSwitchRole }: PatientPortalProps) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'appointments' | 'history'>('dashboard');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [doctorsList, setDoctorsList] = useState<Doctor[]>([]);
  
  // New Appointment Modal/Form state
  const [showNewApptModal, setShowNewApptModal] = useState(false);
  const [doctor, setDoctor] = useState('Dr. Alejandro Modena');
  const [specialty, setSpecialty] = useState('Cardiología');
  const [date, setDate] = useState('2026-11-23');
  const [time, setTime] = useState('10:30');
  const [reason, setReason] = useState('');
  const [type, setType] = useState<'Presencial' | 'Telemedicina'>('Presencial');
  const [modalError, setModalError] = useState<string | null>(null);

  // QR Code triggers
  const [showQR, setShowQR] = useState<string | null>(null);

  // Fetch doctors from Firestore
  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "doctors"));
        const docsList: Doctor[] = [];
        querySnapshot.forEach((docSnap) => {
          docsList.push({ id: docSnap.id, ...docSnap.data() } as Doctor);
        });
        setDoctorsList(docsList);
        if (docsList.length > 0) {
          setDoctor(docsList[0].name);
          setSpecialty(docsList[0].specialty);
        }
      } catch (err) {
        console.error("Error fetching doctors in PatientPortal:", err);
      }
    };
    fetchDoctors();
  }, []);

  // Fetch appointments for this user from Firestore
  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const q = query(
        collection(db, "appointments"),
        where("patientEmail", "==", user.email || "")
      );
      const querySnapshot = await getDocs(q);
      const apptsList: Appointment[] = [];
      querySnapshot.forEach((docSnap) => {
        apptsList.push({ id: docSnap.id, ...docSnap.data() } as Appointment);
      });
      setAppointments(apptsList);
    } catch (err) {
      console.error("Error fetching appointments:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [user.email]);

  // Update specialties automatically when doctor changes
  useEffect(() => {
    const matched = doctorsList.find(d => d.name === doctor);
    if (matched) {
      setSpecialty(matched.specialty);
      if (matched.workingHours) {
        const hours = matched.workingHours.split(',').map(h => h.trim()).filter(Boolean);
        if (hours.length > 0) {
          setTime(hours[0]);
        }
      }
    } else {
      if (doctor === 'Dr. Alejandro Modena') setSpecialty('Cardiología');
      else if (doctor === 'Dra. Elena Ruiz') setSpecialty('Pediatría');
      else if (doctor === 'Dr. Carlos Mendoza') setSpecialty('Neurología');
      else if (doctor === 'Dra. Marta Silva') setSpecialty('Medicina General');
    }
  }, [doctor, doctorsList]);

  const selectedDocItem = doctorsList.find(d => d.name === doctor);
  const availableHours = selectedDocItem?.workingHours 
    ? selectedDocItem.workingHours.split(',').map(h => h.trim()).filter(Boolean) 
    : ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'];

  const handleCreateAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);

    if (!reason.trim()) {
      setModalError('Por favor describe el motivo de tu consulta.');
      return;
    }

    try {
      const newAppt: Omit<Appointment, 'id'> = {
        patientId: user.uid || 'guest_user',
        patientName: user.displayName || 'Carlos García',
        patientEmail: user.email || 'carlos.ruiz@email.com',
        doctorName: doctor,
        specialty: specialty,
        date: date,
        time: time,
        reason: reason,
        status: 'Confirmada',
        type: type,
        room: type === 'Presencial' ? 'Cons. 104' : 'Remoto'
      };

      await addDoc(collection(db, "appointments"), newAppt);
      setShowNewApptModal(false);
      setReason('');
      fetchAppointments();
    } catch (err: any) {
      console.error("Error creating appointment:", err);
      setModalError('Error al guardar la cita en la base de datos de Firebase.');
    }
  };

  const handleCancelAppointment = async (id: string) => {
    if (!window.confirm('¿Estás seguro de que deseas cancelar esta cita médica?')) return;
    try {
      // Direct Firestore update
      const docRef = doc(db, "appointments", id);
      await updateDoc(docRef, { status: 'Cancelada' });
      fetchAppointments();
    } catch (err) {
      console.error("Error updating appointment status:", err);
    }
  };

  return (
    <div className="bg-slate-50 text-slate-800 h-screen flex overflow-hidden">
      
      {/* Sidebar Anchor */}
      <aside className="hidden md:flex flex-col h-full w-64 bg-white border-r border-slate-200 shrink-0 text-left z-20">
        <div className="px-6 py-6 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 bg-blue-600 rounded-sm rotate-45 flex items-center justify-center">
              <div className="w-3.5 h-3.5 bg-white rounded-full -rotate-45" />
            </div>
            <h1 className="font-sans font-bold text-lg text-slate-900 tracking-tight">
              Clínica Modena
            </h1>
          </div>
        </div>

        {/* User Card */}
        <div className="px-4 my-6">
          <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-none border border-slate-200">
            <img 
              className="w-10 h-10 rounded-none object-cover border border-slate-200" 
              alt={user.displayName || "Paciente"} 
              src={user.photoURL || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100"} 
            />
            <div className="overflow-hidden">
              <p className="font-bold text-slate-850 text-xs truncate">
                {user.displayName || "Carlos García"}
              </p>
              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Paciente Registrado</p>
            </div>
          </div>
        </div>

        {/* Nav list */}
        <nav className="flex-1 flex flex-col gap-1.5 px-3">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center gap-3 px-4 py-3 rounded-none transition-all font-bold text-[10px] uppercase tracking-wider text-left ${
              activeTab === 'dashboard' 
                ? 'bg-blue-50 text-blue-600 border border-blue-200' 
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${activeTab === 'dashboard' ? 'bg-blue-500' : 'bg-slate-300'}`} />
            Dashboard
          </button>

          <button 
            onClick={() => setActiveTab('appointments')}
            className={`flex items-center gap-3 px-4 py-3 rounded-none transition-all font-bold text-[10px] uppercase tracking-wider text-left ${
              activeTab === 'appointments' 
                ? 'bg-blue-50 text-blue-600 border border-blue-200' 
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${activeTab === 'appointments' ? 'bg-blue-500' : 'bg-slate-300'}`} />
            Mis Citas Médicas
          </button>

          <button 
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-3 px-4 py-3 rounded-none transition-all font-bold text-[10px] uppercase tracking-wider text-left ${
              activeTab === 'history' 
                ? 'bg-blue-50 text-blue-600 border border-blue-200' 
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${activeTab === 'history' ? 'bg-blue-500' : 'bg-slate-300'}`} />
            Mi Historial Clínico
          </button>
        </nav>

        {/* CTA Banner & Bottom Options */}
        <div className="p-4 mt-auto border-t border-slate-200 bg-slate-50/50">
          <button 
            onClick={() => setShowNewApptModal(true)}
            className="w-full bg-[#0f172a] hover:bg-slate-800 text-white font-bold text-[10px] uppercase tracking-widest py-3.5 rounded-none flex justify-center items-center gap-1.5 transition-all"
          >
            <Plus className="w-4 h-4" />
            Agendar Nueva Cita
          </button>

          <div className="mt-4 space-y-1">
            <button className="w-full flex items-center gap-3 px-4 py-2.5 text-[9px] font-bold text-slate-500 hover:text-slate-850 hover:bg-slate-100 rounded-none transition-all text-left uppercase tracking-wider border border-transparent hover:border-slate-200">
              <HelpCircle className="w-4 h-4" />
              Ayuda y Soporte
            </button>
            <button 
              onClick={onLogout}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-[9px] font-bold text-red-600 hover:bg-red-50 rounded-none transition-all text-left uppercase tracking-wider border border-transparent hover:border-red-100"
            >
              <LogOut className="w-4 h-4 text-red-500" />
              Cerrar Sesión
            </button>
          </div>
        </div>
      </aside>

      {/* Main Canvas */}
      <main className="flex-1 flex flex-col h-full overflow-y-auto">
        
        {/* Top Header */}
        <header className="sticky top-0 z-10 w-full bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex flex-col text-left">
              <h2 className="text-lg font-bold text-slate-900 uppercase tracking-tight">Portal del Paciente</h2>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">
                Bienvenido, {user.displayName || "Carlos García"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {onSwitchRole && (
              <button 
                onClick={onSwitchRole}
                className="bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold px-3.5 py-2.5 rounded-none uppercase tracking-widest flex items-center gap-1.5 shadow-sm transition-all animate-pulse"
              >
                Cambiar a Vista Médico
              </button>
            )}
            <div className="hidden sm:flex items-center bg-slate-50 rounded-none px-3 py-1.5 border border-slate-200">
              <Search className="w-4 h-4 text-slate-400 mr-2" />
              <input 
                className="bg-transparent border-none focus:outline-none text-[10px] font-medium w-44 uppercase tracking-wider" 
                placeholder="Buscar recetas, análisis..." 
                type="text"
              />
            </div>

            <button className="text-blue-600 p-2 hover:bg-slate-50 rounded-none relative border border-transparent hover:border-slate-200">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-500 rounded-full"></span>
            </button>
            
            <button 
              onClick={onLogout}
              className="md:hidden text-slate-500 p-2 hover:bg-red-50 hover:text-red-600 rounded-none"
              title="Cerrar sesión"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

         {/* Tab View Render */}
        <div className="p-6 max-w-7xl mx-auto w-full flex-1 space-y-6">
          
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* Bento Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Appointments Summary Card */}
                <div className="lg:col-span-8 space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest flex items-center gap-2">
                      <span className="w-1.5 h-3 bg-blue-600 block" />
                      Próximas Citas Médicas
                    </h3>
                    <button 
                      onClick={() => setActiveTab('appointments')}
                      className="text-blue-600 font-bold text-[10px] uppercase tracking-wider hover:underline"
                    >
                      Ver todas ({appointments.length})
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {loading ? (
                      <div className="sm:col-span-2 p-12 text-center bg-white rounded-none border border-slate-200 flex flex-col justify-center items-center gap-3">
                        <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Sincronizando con Firestore...</p>
                      </div>
                    ) : appointments.filter(a => a.status !== 'Cancelada').length === 0 ? (
                      <div className="sm:col-span-2 p-10 text-center bg-white rounded-none border border-slate-200 flex flex-col justify-center items-center gap-3">
                        <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">No tienes citas programadas.</p>
                        <button 
                          onClick={() => setShowNewApptModal(true)}
                          className="bg-blue-50 text-blue-700 border border-blue-200 px-4 py-2.5 rounded-none text-[10px] font-bold uppercase tracking-widest hover:bg-blue-100 transition-all"
                        >
                          Solicitar Nueva Cita
                        </button>
                      </div>
                    ) : (
                      appointments
                        .filter(a => a.status !== 'Cancelada')
                        .slice(0, 2)
                        .map((appt) => (
                          <div 
                            key={appt.id}
                            className="bg-white p-5 rounded-none border border-slate-200 border-l-4 border-l-blue-600 shadow-sm flex flex-col justify-between hover:shadow-md transition-all text-left"
                          >
                            <div className="flex justify-between items-start">
                              <div className="bg-slate-50 border border-slate-200 p-2 text-center min-w-[55px] rounded-none">
                                <p className="text-[8px] uppercase tracking-wider text-slate-400 font-bold">DÍA</p>
                                <p className="text-xs font-black text-slate-800 mt-0.5">{appt.date.substring(8, 10)}</p>
                              </div>
                              <span className="bg-emerald-50 text-emerald-700 text-[8px] px-2.5 py-1 rounded-none font-bold uppercase tracking-widest border border-emerald-150">
                                {appt.status}
                              </span>
                            </div>
                            
                            <div className="mt-4">
                              <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wide">{appt.specialty}</h4>
                              <p className="text-[10px] text-slate-500 font-bold mt-1 uppercase tracking-wider">{appt.doctorName}</p>
                              <div className="flex items-center gap-3 mt-3 text-[9px] text-slate-500 font-bold bg-slate-50 px-2.5 py-1.5 rounded-none border border-slate-200 w-fit uppercase tracking-wider">
                                <span className="flex items-center gap-1"><Clock className="w-3 h-3 text-blue-600" /> {appt.time} AM</span>
                                <span className="w-1.5 h-1.5 bg-slate-300"></span>
                                <span className="flex items-center gap-1"><MapPin className="w-3 h-3 text-blue-600" /> {appt.room || 'Remoto'}</span>
                              </div>
                            </div>

                            <button 
                              onClick={() => handleCancelAppointment(appt.id)}
                              className="mt-4 w-full border border-red-100 text-red-600 hover:bg-red-50 py-2.5 rounded-none text-[9px] font-bold uppercase tracking-widest transition-all"
                            >
                              Cancelar Cita
                            </button>
                          </div>
                        ))
                    )}

                    {/* New Appointment Dash Block */}
                    <button 
                      onClick={() => setShowNewApptModal(true)}
                      className="border border-dashed border-slate-300 rounded-none p-5 flex flex-col items-center justify-center gap-2 text-slate-500 hover:bg-slate-50 hover:border-blue-600 hover:text-blue-600 transition-all group min-h-[220px]"
                    >
                      <div className="w-10 h-10 rounded-none border border-slate-200 flex items-center justify-center bg-slate-50 group-hover:bg-blue-50 group-hover:border-blue-350 transition-colors">
                        <Plus className="w-4 h-4 text-slate-400 group-hover:text-blue-600" />
                      </div>
                      <p className="font-bold text-[10px] uppercase tracking-widest text-slate-700">Solicitar Nueva Cita</p>
                      <p className="text-[9px] text-slate-400 uppercase tracking-wider">Disponibilidad en línea inmediata</p>
                    </button>
                  </div>
                </div>

                {/* Gemini AI Message Side Block */}
                <div className="lg:col-span-4 space-y-4 flex flex-col h-[400px]">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest flex items-center gap-2">
                    <span className="w-1.5 h-3 bg-blue-600 block" />
                    Asistente de Salud Virtual
                  </h3>
                  <div className="flex-1 min-h-0 border border-slate-200 bg-white">
                    <ChatbotWidget role="patient-assistant" />
                  </div>
                </div>

              </div>

              {/* Lab Results & Prescriptions Row */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
                
                {/* Lab Results */}
                <div className="lg:col-span-6 space-y-4 text-left">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest flex items-center gap-2">
                    <span className="w-1.5 h-3 bg-blue-600 block" />
                    Resultados de Pruebas Recientes
                  </h3>

                  <div className="space-y-2.5">
                    <div className="bg-white p-4 rounded-none border border-slate-200 flex items-center justify-between hover:border-blue-600 transition-all cursor-pointer group shadow-sm">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-none bg-blue-50 text-blue-600 border border-blue-200 flex items-center justify-center font-bold text-xs">
                          A
                        </div>
                        <div>
                          <p className="font-bold text-xs text-slate-900 uppercase tracking-wide">Analítica de Sangre Completa</p>
                          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-1">Fecha: 15 Oct, 2024 • Laboratorio Central</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => alert('Descargando archivo Analítica_Sangre_Modena.pdf...')}
                        className="text-slate-400 group-hover:text-blue-600 p-2 hover:bg-slate-50 border border-transparent hover:border-slate-200 rounded-none transition-all"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="bg-white p-4 rounded-none border border-slate-200 flex items-center justify-between hover:border-blue-600 transition-all cursor-pointer group shadow-sm">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-none bg-blue-50 text-blue-600 border border-blue-200 flex items-center justify-center font-bold text-xs">
                          R
                        </div>
                        <div>
                          <p className="font-bold text-xs text-slate-900 uppercase tracking-wide">Radiografía de Tórax</p>
                          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-1">Fecha: 02 Oct, 2024 • Unidad de Imágenes</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => alert('Descargando archivo Radiografia_Torax_Modena.pdf...')}
                        className="text-slate-400 group-hover:text-blue-600 p-2 hover:bg-slate-50 border border-transparent hover:border-slate-200 rounded-none transition-all"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Recetas */}
                <div className="lg:col-span-6 space-y-4 text-left">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest flex items-center gap-2">
                    <span className="w-1.5 h-3 bg-blue-600 block" />
                    Recetas Activas de Farmacia
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-white border border-slate-200 border-l-4 border-l-blue-600 p-4 rounded-none space-y-3 shadow-sm">
                      <div className="flex justify-between items-start">
                        <span className="font-bold text-xs text-slate-900 uppercase tracking-wide">Amoxicilina 500mg</span>
                        <span className="text-[8px] px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-none border border-emerald-200 font-bold uppercase tracking-wider">Activa</span>
                      </div>
                      <p className="text-[11px] text-slate-500 font-medium">1 cápsula cada 8 horas • Tratamiento de 7 días</p>
                      <div className="pt-2.5 border-t border-slate-200 flex justify-between items-center text-[9px] font-bold uppercase tracking-wider">
                        <span className="text-slate-400 italic">Quedan 3 dosis</span>
                        <button 
                          onClick={() => setShowQR('amoxicilina')}
                          className="text-blue-600 flex items-center gap-1 hover:underline"
                        >
                          <QrCode className="w-3.5 h-3.5 text-blue-550" />
                          Ver QR Receta
                        </button>
                      </div>
                    </div>

                    <div className="bg-white border border-slate-200 border-l-4 border-l-blue-600 p-4 rounded-none space-y-3 shadow-sm">
                      <div className="flex justify-between items-start">
                        <span className="font-bold text-xs text-slate-900 uppercase tracking-wide">Ibuprofeno 600mg</span>
                        <span className="text-[8px] px-2 py-0.5 bg-slate-100 text-slate-600 rounded-none border border-slate-200 font-bold uppercase tracking-wider">Puntual</span>
                      </div>
                      <p className="text-[11px] text-slate-500 font-medium">En caso de dolor • Máximo 3 cápsulas/día</p>
                      <div className="pt-2.5 border-t border-slate-200 flex justify-between items-center text-[9px] font-bold uppercase tracking-wider">
                        <span className="text-slate-400 italic">Hasta agotar</span>
                        <button 
                          onClick={() => setShowQR('ibuprofeno')}
                          className="text-blue-600 flex items-center gap-1 hover:underline"
                        >
                          <QrCode className="w-3.5 h-3.5 text-blue-550" />
                          Ver QR Receta
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

              </div>

              {/* Promo Prevention Banner */}
              <div className="relative w-full h-44 rounded-none overflow-hidden border border-slate-200 shadow-md">
                <img 
                  className="absolute inset-0 w-full h-full object-cover filter brightness-[0.25]" 
                  alt="Programa de Prevención"
                  src="https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=1000&q=80" 
                />
                <div className="absolute inset-0 flex items-center px-8 text-left z-10">
                  <div className="max-w-md text-white space-y-3">
                    <h4 className="text-sm font-bold uppercase tracking-widest text-blue-400">Programa de Prevención 2026</h4>
                    <p className="text-xs text-slate-300 font-light leading-relaxed">
                      Realiza tu chequeo anual gratuito incluido en tu suscripción y mantén tu salud bajo el control de nuestros especialistas de la salud.
                    </p>
                    <button 
                      onClick={() => alert('Se ha enviado una solicitud para tu chequeo preventivo anual al equipo médico.')}
                      className="mt-2 bg-white text-slate-900 hover:bg-slate-100 px-4 py-2.5 rounded-none font-bold text-[9px] uppercase tracking-widest transition-all"
                    >
                      Solicitar Chequeo Preventivo
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'appointments' && (
            <div className="space-y-6 text-left">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest">Historial de Citas Médicas</h3>
                  <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mt-1">Gestiona tus citas programadas y tu agenda histórica en Clínica Modena.</p>
                </div>
                <button 
                  onClick={() => setShowNewApptModal(true)}
                  className="bg-[#0f172a] hover:bg-slate-800 text-white px-4 py-2.5 rounded-none font-bold text-[10px] uppercase tracking-widest flex items-center gap-2 animate-none"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Agendar Cita
                </button>
              </div>

              <div className="bg-white rounded-none border border-slate-200 shadow-sm overflow-hidden">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[9px]">
                      <th className="px-6 py-4">Médico</th>
                      <th className="px-6 py-4">Especialidad</th>
                      <th className="px-6 py-4">Fecha y Hora</th>
                      <th className="px-6 py-4">Tipo</th>
                      <th className="px-6 py-4">Motivo</th>
                      <th className="px-6 py-4 text-center">Estado</th>
                      <th className="px-6 py-4 text-right">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {appointments.map((appt) => (
                      <tr key={appt.id} className="hover:bg-slate-50/50 transition-all font-medium text-slate-750">
                        <td className="px-6 py-4 font-bold text-slate-900">{appt.doctorName}</td>
                        <td className="px-6 py-4 text-slate-600 font-semibold uppercase tracking-wide text-[10px]">{appt.specialty}</td>
                        <td className="px-6 py-4">
                          <span className="bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-none text-slate-700 font-bold text-[10px] uppercase tracking-wider">{appt.date} • {appt.time} AM</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 rounded-none text-[8px] font-bold uppercase tracking-wider ${
                            appt.type === 'Presencial' ? 'bg-blue-50 text-blue-800 border border-blue-200' : 'bg-pink-50 text-pink-700 border border-pink-200'
                          }`}>
                            {appt.type}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-500 italic max-w-xs truncate">{appt.reason}</td>
                        <td className="px-6 py-4 text-center">
                          <span className={`px-2.5 py-1 rounded-none text-[8px] font-bold tracking-widest ${
                            appt.status === 'Confirmada' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'
                          }`}>
                            {appt.status.toUpperCase()}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          {appt.status === 'Confirmada' && (
                            <button 
                              onClick={() => handleCancelAppointment(appt.id)}
                              className="text-red-500 hover:text-red-700 font-bold text-[9px] uppercase tracking-widest hover:underline"
                            >
                              Cancelar
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                    {appointments.length === 0 && (
                      <tr>
                        <td colSpan={7} className="px-6 py-12 text-center text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                          No se han encontrado citas médicas registradas en Firebase para este correo electrónico.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="space-y-6 text-left">
              <div>
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest">Historial Clínico del Paciente</h3>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1">Evolución, recetas y registro médico guardados por tus doctores.</p>
              </div>

              {/* Patient Bio Summary */}
              <div className="bg-white rounded-none border border-slate-200 p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-sm">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-50 text-blue-600 border border-blue-200 rounded-none flex items-center justify-center font-bold text-lg shadow-inner">
                    {user.displayName?.substring(0, 1) || 'C'}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wide">{user.displayName || 'Carlos García'}</h4>
                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-1">ID Clínico: {user.uid?.substring(0, 8).toUpperCase()}</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 text-[10px] font-bold uppercase tracking-wider text-slate-600">
                  <div className="bg-slate-50 px-4 py-2.5 rounded-none border border-slate-200">
                    <p className="text-[8px] text-slate-400 font-bold">Alergias Conocidas</p>
                    <p className="text-slate-850 mt-1 font-extrabold text-xs">Penicilina</p>
                  </div>
                  <div className="bg-slate-50 px-4 py-2.5 rounded-none border border-slate-200">
                    <p className="text-[8px] text-slate-400 font-bold">Grupo Sanguíneo</p>
                    <p className="text-slate-850 mt-1 font-extrabold text-xs">O positivo (O+)</p>
                  </div>
                </div>
              </div>

              {/* Timeline layout matching Elena's but for mock Carlos */}
              <div className="bg-white p-6 rounded-none border border-slate-200 shadow-sm space-y-6">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Evolución Clínica Reciente</h4>
                
                <div className="relative ml-4 border-l-2 border-slate-200 space-y-6 pb-2">
                  <div className="relative pl-6">
                    <span className="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rotate-45 bg-blue-600"></span>
                    <div className="bg-slate-50 p-4 rounded-none border border-slate-200 border-l-4 border-l-blue-600">
                      <div className="flex justify-between items-start">
                        <h5 className="font-bold text-xs text-slate-900 uppercase tracking-wide">Chequeo General de Rutina</h5>
                        <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">18 de Nov, 2026</span>
                      </div>
                      <p className="text-[9px] text-blue-600 font-bold uppercase tracking-wider mt-1">Dr. Alejandro Modena</p>
                      <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                        Paciente estable con excelente evolución general. Se recomienda continuar con dieta baja en sodio y control cardíaco regular cada 6 meses.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      </main>

      {/* New Appointment Modal */}
      {showNewApptModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-none w-full max-w-md overflow-hidden shadow-2xl text-left border border-slate-200">
            <div className="h-1.5 bg-blue-600" />
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest">Agendar Cita Médica</h3>
                <button 
                  onClick={() => setShowNewApptModal(false)}
                  className="text-slate-400 hover:text-slate-600 p-1.5 rounded-none hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {modalError && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-none font-semibold uppercase tracking-wider">
                  {modalError}
                </div>
              )}

              <form onSubmit={handleCreateAppointment} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-500 uppercase tracking-wider text-[10px] mb-1.5">Médico Especialista</label>
                  <select 
                    value={doctor}
                    onChange={(e) => {
                      const selectedName = e.target.value;
                      setDoctor(selectedName);
                      const matched = doctorsList.find(d => d.name === selectedName);
                      if (matched) {
                        setSpecialty(matched.specialty);
                      }
                    }}
                    className="w-full p-3 rounded-none border border-slate-200 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600/20"
                  >
                    {doctorsList.map((d) => (
                      <option key={d.id} value={d.name}>
                        {d.name} ({d.specialty})
                      </option>
                    ))}
                    {doctorsList.length === 0 && (
                      <>
                        <option value="Dr. Alejandro Modena">Dr. Alejandro Modena (Cardiología)</option>
                        <option value="Dra. Elena Ruiz">Dra. Elena Ruiz (Pediatría)</option>
                        <option value="Dr. Carlos Mendoza">Dr. Carlos Mendoza (Neurología)</option>
                        <option value="Dra. Marta Silva">Dra. Marta Silva (Medicina General)</option>
                      </>
                    )}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-slate-500 uppercase tracking-wider text-[10px] mb-1.5">Fecha</label>
                    <input 
                      type="date"
                      required
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full p-3 rounded-none border border-slate-200 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600/20"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-500 uppercase tracking-wider text-[10px] mb-1.5">Hora de Cita</label>
                    <select 
                      required
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="w-full p-3 rounded-none border border-slate-200 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600/20"
                    >
                      {availableHours.map((h) => (
                        <option key={h} value={h}>
                          {h} AM/PM
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-500 uppercase tracking-wider text-[10px] mb-1.5">Tipo de Atención</label>
                  <div className="flex gap-6">
                    <label className="flex items-center gap-1.5 cursor-pointer font-bold uppercase tracking-wider text-[10px] text-slate-700">
                      <input 
                        type="radio" 
                        name="type" 
                        checked={type === 'Presencial'}
                        onChange={() => setType('Presencial')}
                        className="text-blue-600 focus:ring-blue-600"
                      />
                      <span>Presencial (Clínica)</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer font-bold uppercase tracking-wider text-[10px] text-slate-700">
                      <input 
                        type="radio" 
                        name="type" 
                        checked={type === 'Telemedicina'}
                        onChange={() => setType('Telemedicina')}
                        className="text-blue-600 focus:ring-blue-600"
                      />
                      <span>Telemedicina (Remoto)</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-500 uppercase tracking-wider text-[10px] mb-1.5">Motivo de Consulta</label>
                  <textarea 
                    rows={3}
                    required
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Describe brevemente tus síntomas o motivo del chequeo..."
                    className="w-full p-3 rounded-none border border-slate-200 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600/20"
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full bg-[#0f172a] hover:bg-slate-800 text-white py-3.5 rounded-none font-bold transition-all shadow-md uppercase tracking-widest text-[10px]"
                >
                  Guardar Cita en Firebase
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* QR Receta Modal */}
      {showQR && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-none p-6 w-full max-w-xs text-center border border-slate-200 shadow-2xl relative">
            <button 
              onClick={() => setShowQR(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 rounded-none border border-transparent hover:border-slate-200 p-1"
            >
              <X className="w-4 h-4" />
            </button>
            <h4 className="font-bold text-slate-900 text-xs mb-1 uppercase tracking-widest">Receta de Farmacia</h4>
            <p className="text-[9px] text-blue-600 font-bold uppercase tracking-wider">{showQR}</p>
            
            <div className="my-6 p-4 bg-slate-50 border border-slate-200 rounded-none inline-block shadow-inner">
              {/* Simulated pixel-perfect QR Code */}
              <div className="w-36 h-36 bg-slate-950 rounded-none p-2 flex flex-wrap gap-1 items-center justify-center">
                {Array.from({ length: 49 }).map((_, i) => (
                  <div 
                    key={i} 
                    className={`w-4 h-4 rounded-none ${
                      (i % 3 === 0 || i % 7 === 0 || i < 12 || i > 38) ? 'bg-white' : 'bg-transparent'
                    }`} 
                  />
                ))}
              </div>
            </div>

            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider leading-relaxed">
              Presenta este código QR en cualquier farmacia en convenio para retirar tus medicamentos cubiertos por el seguro.
            </p>
          </div>
        </div>
      )}

    </div>
  );
}
