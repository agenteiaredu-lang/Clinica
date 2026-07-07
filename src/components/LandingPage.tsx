import { useState, useEffect } from 'react';
import { 
  Heart, 
  Baby, 
  Brain, 
  Sparkles, 
  Clock, 
  Users, 
  Award, 
  ChevronRight, 
  MapPin, 
  Phone, 
  Mail, 
  FileCheck,
  Send,
  CalendarDays,
  ShieldCheck
} from 'lucide-react';
import { db } from '../firebase';
import { collection, addDoc, getDocs } from 'firebase/firestore';
import { Doctor } from '../types';

interface LandingPageProps {
  onOpenPortal: () => void;
}

export default function LandingPage({ onOpenPortal }: LandingPageProps) {
  // Doctors State
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "doctors"));
        const docsList: Doctor[] = [];
        querySnapshot.forEach((docSnap) => {
          docsList.push({ id: docSnap.id, ...docSnap.data() } as Doctor);
        });
        setDoctors(docsList);
      } catch (err) {
        console.error("Error fetching doctors in landing page:", err);
      } finally {
        setLoadingDoctors(false);
      }
    };
    fetchDoctors();
  }, []);

  // Contact Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [specialty, setSpecialty] = useState('Seleccionar especialidad');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await addDoc(collection(db, "contactMessages"), {
        name,
        email,
        specialty,
        message,
        createdAt: new Date().toISOString()
      });
      setSubmitted(true);
      setName('');
      setEmail('');
      setSpecialty('Seleccionar especialidad');
      setMessage('');
    } catch (err) {
      console.error("Error submitting contact form:", err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50 text-slate-800 min-h-screen">
      {/* Top Navbar */}
      <nav className="fixed top-0 left-0 w-full z-40 bg-white border-b border-slate-200">
        <div className="flex justify-between items-center px-6 py-4 w-full max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-sm rotate-45 flex items-center justify-center">
              <div className="w-4 h-4 bg-white rounded-full -rotate-45"></div>
            </div>
            <span className="font-sans font-bold text-xl tracking-tight text-[#0f172a]">
              Clínica Modena
            </span>
          </div>

          {/* Nav Links */}
          <div className="hidden md:flex items-center gap-8 text-xs font-bold uppercase tracking-wider text-slate-500">
            <a href="#inicio" className="text-blue-600 hover:text-blue-700 transition-colors">Inicio</a>
            <a href="#sobre-nosotros" className="hover:text-blue-600 transition-colors">Sobre Nosotros</a>
            <a href="#especialidades" className="hover:text-blue-600 transition-colors">Especialidades</a>
            <a href="#equipo" className="hover:text-blue-600 transition-colors">Nuestro Equipo</a>
            <a href="#contacto" className="hover:text-blue-600 transition-colors">Contacto</a>
          </div>

          <div>
            <button 
              onClick={onOpenPortal}
              className="bg-[#0f172a] hover:bg-slate-800 text-white px-5 py-2 border border-slate-800 text-[10px] font-bold uppercase tracking-widest transition-all active:scale-[0.98] flex items-center gap-1.5"
            >
              Acceso Portal
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="inicio" className="pt-28 pb-20 px-6 bg-[#f0f4f8] relative overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center max-w-7xl mx-auto w-full">
          <div className="lg:col-span-7 space-y-8 text-left">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-blue-600/10 text-blue-600 border border-blue-500/20 text-[10px] font-bold uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4 text-blue-600" />
              Líderes en Medicina de Precisión
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-[#0f172a] leading-tight tracking-tight">
              Cuidamos de tu Salud con <span className="text-blue-600 font-black italic underline decoration-blue-300">Excelencia</span> y Empatía.
            </h1>
            
            <p className="text-sm md:text-base text-slate-600 max-w-2xl leading-relaxed">
              Tecnología de vanguardia y un equipo humano dedicado a proporcionarte la mejor experiencia asistencial en cada etapa de tu vida.
            </p>
            
            <div className="flex flex-wrap gap-4 pt-2">
              <button 
                onClick={onOpenPortal}
                className="bg-[#0f172a] hover:bg-slate-800 text-white px-6 py-3 rounded-none text-xs font-bold uppercase tracking-widest flex items-center gap-2 shadow-md transition-all active:scale-[0.98]"
              >
                Solicitar Cita
                <CalendarDays className="w-4 h-4" />
              </button>
              <a 
                href="#especialidades"
                className="border border-slate-300 hover:border-[#0f172a] text-slate-700 hover:bg-white px-6 py-3 rounded-none text-xs font-bold uppercase tracking-widest transition-all active:scale-[0.98]"
              >
                Nuestras Especialidades
              </a>
            </div>
          </div>

          <div className="hidden lg:block lg:col-span-5 relative">
            <div className="relative rounded-none overflow-hidden border border-slate-200 aspect-square bg-slate-100 shadow-md">
              <img 
                className="w-full h-full object-cover" 
                alt="Médicos de Clínica Modena en recepción"
                src="https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=600&q=80"
              />
            </div>
            
            {/* Floating Stats Card */}
            <div className="absolute -bottom-6 -left-6 bg-white p-5 rounded-none border border-slate-200 shadow-xl flex gap-4 items-center border-l-4 border-l-blue-600">
              <div className="bg-blue-50 p-3 rounded-none text-blue-600">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <p className="text-2xl font-black text-slate-900">+15,000</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Pacientes Atendidos</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sobre Nosotros */}
      <section id="sobre-nosotros" className="py-24 bg-white px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            {/* Left Column grid images */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-4 pt-12">
                <div className="h-64 rounded-none overflow-hidden shadow-sm border border-slate-200">
                  <img 
                    className="w-full h-full object-cover" 
                    alt="Equipamiento médico moderno"
                    src="https://images.unsplash.com/photo-1579684389782-64d84b5e901a?auto=format&fit=crop&w=300&q=80"
                  />
                </div>
                <div className="h-44 rounded-none overflow-hidden bg-[#0f172a] flex items-center justify-center p-8 text-white text-center shadow-sm border-l-4 border-l-blue-600">
                  <p className="font-bold text-sm uppercase tracking-wider leading-snug">Innovación Constante</p>
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="h-44 rounded-none overflow-hidden shadow-sm border border-slate-200">
                  <img 
                    className="w-full h-full object-cover" 
                    alt="Doctores discutiendo"
                    src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=300&q=80"
                  />
                </div>
                <div className="h-64 rounded-none overflow-hidden shadow-sm border border-slate-200">
                  <img 
                    className="w-full h-full object-cover" 
                    alt="Doctor con tablet"
                    src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=300&q=80"
                  />
                </div>
              </div>
            </div>

            {/* Right Column details */}
            <div className="space-y-8 text-left">
              <h2 className="text-3xl md:text-4xl font-black text-slate-900 leading-tight">
                Comprometidos con tu <br/>
                <span className="text-blue-600 font-bold uppercase tracking-wide">Bienestar Integral</span>
              </h2>
              
              <p className="text-slate-600 leading-relaxed font-light text-sm">
                En Clínica Modena, entendemos que la salud no es solo la ausencia de enfermedad, sino un estado de equilibrio físico y emocional. Desde nuestra fundación, hemos trabajado para integrar la calidez humana con los diagnósticos más precisos de la región.
              </p>
              
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-blue-50 text-blue-600 rounded-none shrink-0 border border-slate-200">
                    <FileCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm uppercase tracking-wider">Diagnóstico Avanzado</h4>
                    <p className="text-xs text-slate-500 mt-1">Equipos de última generación para resultados en tiempo récord.</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="p-3 bg-blue-50 text-blue-600 rounded-none shrink-0 border border-slate-200">
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm uppercase tracking-wider">Excelencia Certificada</h4>
                    <p className="text-xs text-slate-500 mt-1">Acreditaciones internacionales que avalan nuestros protocolos clínicos.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Especialidades Bento Grid */}
      <section id="especialidades" className="py-24 bg-[#f0f4f8] px-6">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-4">
            <h2 className="text-3xl md:text-4xl font-black text-[#0f172a]">Nuestras Especialidades</h2>
            <p className="text-slate-500 font-light text-sm">
              Contamos con más de 20 áreas médicas especializadas para brindarte una atención 360º de primer nivel.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {/* Cardiología - Large Bento */}
            <div className="md:col-span-2 bg-white p-8 rounded-none border border-slate-200 flex flex-col justify-between hover:translate-y-[-4px] transition-all duration-300 border-l-4 border-l-blue-600">
              <div className="flex justify-between items-start">
                <div className="bg-blue-50 p-4 rounded-none text-blue-600">
                  <Heart className="w-8 h-8 fill-blue-500" />
                </div>
                <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-3 py-1 rounded-none uppercase tracking-widest">Alta Complejidad</span>
              </div>
              <div className="text-left mt-12">
                <h3 className="text-lg font-bold text-slate-800 mb-2 uppercase tracking-wide">Cardiología</h3>
                <p className="text-xs text-slate-500 leading-relaxed font-light">
                  Prevención, diagnóstico y tratamiento de patologías cardiovasculares con tecnología Doppler color y mapeo cardíaco avanzado.
                </p>
              </div>
            </div>

            {/* Pediatría */}
            <div className="bg-[#0f172a] p-8 rounded-none text-white flex flex-col justify-between hover:translate-y-[-4px] transition-all duration-300 border-l-4 border-l-emerald-600">
              <div className="bg-white/10 p-4 rounded-none w-fit">
                <Baby className="w-8 h-8" />
              </div>
              <div className="text-left mt-12">
                <h3 className="text-lg font-bold mb-2 uppercase tracking-wide text-white">Pediatría</h3>
                <p className="text-xs text-slate-300 font-light leading-relaxed">
                  Cuidamos el crecimiento y desarrollo sano de tus hijos desde el nacimiento con amor y medicina de precisión.
                </p>
              </div>
            </div>

            {/* Neurología */}
            <div className="bg-white p-8 rounded-none border border-slate-200 flex flex-col justify-between hover:translate-y-[-4px] transition-all duration-300 border-l-4 border-l-amber-600">
              <div className="bg-amber-50 p-4 rounded-none text-amber-600 w-fit">
                <Brain className="w-8 h-8" />
              </div>
              <div className="text-left mt-12">
                <h3 className="text-lg font-bold text-slate-800 mb-2 uppercase tracking-wide">Neurología</h3>
                <p className="text-xs text-slate-500 leading-relaxed font-light">
                  Expertos en el sistema nervioso central, tratamiento de migrañas, trastornos del sueño y neurorehabilitación.
                </p>
              </div>
            </div>

            {/* Ginecología y Obstetricia */}
            <div className="lg:col-span-2 bg-white p-8 rounded-none border border-slate-200 flex flex-col justify-between hover:translate-y-[-4px] transition-all duration-300 border-l-4 border-l-purple-600">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                <div className="text-left space-y-4">
                  <div className="bg-purple-50 p-4 rounded-none text-purple-600 w-fit">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 uppercase tracking-wide">Ginecología</h3>
                  <p className="text-xs text-slate-500 font-light leading-relaxed">
                    Acompañamiento integral en todas las etapas reproductivas de la mujer con consultorios cálidos y ecografía 4D.
                  </p>
                </div>
                <div className="h-40 rounded-none overflow-hidden bg-slate-50 border border-slate-200">
                  <img 
                    className="w-full h-full object-cover" 
                    alt="Sala de Ginecología"
                    src="https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=300&q=80"
                  />
                </div>
              </div>
            </div>

            {/* Dermatología */}
            <div className="bg-white p-8 rounded-none border border-slate-200 flex flex-col justify-between hover:translate-y-[-4px] transition-all duration-300 border-l-4 border-l-blue-500">
              <div className="bg-blue-50 p-4 rounded-none text-blue-600 w-fit">
                <Heart className="w-8 h-8" />
              </div>
              <div className="text-left mt-12">
                <h3 className="text-lg font-bold text-slate-800 mb-2 uppercase tracking-wide">Dermatología</h3>
                <p className="text-xs text-slate-500 leading-relaxed font-light">
                  Cuidado clínico y estético para la salud de tu piel. Tratamientos láser y prevención de lesiones cutáneas.
                </p>
              </div>
            </div>

            {/* Acceso portal CTA bento */}
            <div 
              onClick={onOpenPortal}
              className="bg-blue-50 p-8 rounded-none flex flex-col justify-center items-center text-center cursor-pointer hover:bg-blue-100 transition-all duration-300 group border border-slate-200"
            >
              <div className="text-center space-y-2">
                <p className="font-bold text-slate-800 text-xs uppercase tracking-widest group-hover:text-blue-600 transition-colors">
                  Ver todas las especialidades
                </p>
                <div className="w-8 h-8 bg-white border border-slate-200 rounded-none flex items-center justify-center mx-auto text-blue-600 group-hover:translate-x-1.5 transition-transform shadow-sm">
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Equipo Médico */}
      <section id="equipo" className="py-24 bg-white px-6">
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="text-left space-y-4">
            <h2 className="text-3xl md:text-4xl font-black text-[#0f172a]">Expertos a tu Servicio</h2>
            <p className="text-slate-500 font-light text-sm max-w-xl">
              Profesionales médicos altamente cualificados con trayectoria e investigación de nivel internacional.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {doctors.map((docItem) => (
              <div key={docItem.id} className="group text-left">
                <div className="relative rounded-none overflow-hidden aspect-[4/5] mb-6 border border-slate-200 bg-slate-50">
                  <img 
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500" 
                    alt={docItem.name}
                    src={docItem.imageUrl || "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&q=80"}
                    referrerPolicy="no-referrer"
                  />
                </div>
                <h4 className="text-lg font-bold text-slate-800">{docItem.name}</h4>
                <p className="text-[10px] text-blue-600 font-bold uppercase tracking-widest mt-1">
                  {docItem.role}
                </p>
              </div>
            ))}
            {doctors.length === 0 && !loadingDoctors && (
              <p className="text-slate-500 text-xs italic col-span-3">No hay médicos registrados.</p>
            )}
          </div>
        </div>
      </section>

      {/* Contacto & Ubicación */}
      <section id="contacto" className="py-24 bg-[#f0f4f8] px-6 border-t border-slate-200">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
            
            {/* Left side details */}
            <div className="space-y-8 text-left">
              <div className="space-y-4">
                <h2 className="text-3xl md:text-4xl font-black text-[#0f172a]">Estamos Cerca de Ti</h2>
                <p className="text-slate-500 font-light text-sm">
                  Visítanos o agenda tu cita a través del portal. Ofrecemos respuesta las 24 horas para urgencias.
                </p>
              </div>

              <div className="grid gap-6">
                <div className="flex items-center gap-6 p-6 bg-white rounded-none border border-slate-200 shadow-sm border-l-4 border-l-blue-600">
                  <div className="bg-blue-50 p-4 rounded-none text-blue-600 border border-slate-200">
                    <MapPin className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Dirección</p>
                    <p className="text-slate-800 text-sm font-bold mt-1">Av. Médica 450, Centro de Especialidades, Madrid</p>
                  </div>
                </div>

                <div className="flex items-center gap-6 p-6 bg-white rounded-none border border-slate-200 shadow-sm border-l-4 border-l-emerald-600">
                  <div className="bg-emerald-50 p-4 rounded-none text-emerald-600 border border-slate-200">
                    <Phone className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Teléfono Emergencias</p>
                    <p className="text-slate-800 text-sm font-bold mt-1">+34 900 123 456</p>
                  </div>
                </div>

                <div className="flex items-center gap-6 p-6 bg-white rounded-none border border-slate-200 shadow-sm border-l-4 border-l-amber-600">
                  <div className="bg-amber-50 p-4 rounded-none text-amber-600 border border-slate-200">
                    <Mail className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Consultas Generales</p>
                    <p className="text-slate-800 text-sm font-bold mt-1">contacto@clinicamodena.com</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right side form */}
            <div className="bg-white p-8 md:p-10 rounded-none shadow-md border border-slate-200 text-left">
              <h3 className="text-xl font-bold text-[#0f172a] uppercase tracking-wide border-b border-slate-100 pb-4 mb-6">Déjanos un Mensaje</h3>
              
              {submitted ? (
                <div className="p-6 bg-emerald-50 border-l-4 border-l-emerald-500 text-emerald-800 rounded-none text-center space-y-3 shadow-sm">
                  <div className="w-12 h-12 bg-emerald-100 rounded-none border border-emerald-200 flex items-center justify-center mx-auto text-emerald-600">
                    <FileCheck className="w-6 h-6" />
                  </div>
                  <h4 className="font-bold text-sm uppercase tracking-wider">¡Mensaje Enviado con éxito!</h4>
                  <p className="text-xs text-emerald-600 leading-relaxed">
                    Tu consulta ha sido almacenada en nuestra base de datos. Nos comunicaremos contigo a la brevedad.
                  </p>
                  <button 
                    onClick={() => setSubmitted(false)}
                    className="mt-2 text-xs font-bold text-blue-600 hover:text-blue-800 uppercase tracking-widest underline"
                  >
                    Enviar otro mensaje
                  </button>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Nombre Completo</label>
                      <input 
                        type="text" 
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Ej. Juan Pérez" 
                        className="w-full rounded-none border border-slate-200 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600/20 p-3.5 text-xs"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Email</label>
                      <input 
                        type="email" 
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="juan@email.com" 
                        className="w-full rounded-none border border-slate-200 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600/20 p-3.5 text-xs"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Especialidad de Interés</label>
                    <select 
                      value={specialty}
                      onChange={(e) => setSpecialty(e.target.value)}
                      className="w-full rounded-none border border-slate-200 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600/20 p-3.5 text-xs bg-white"
                    >
                      <option>Seleccionar especialidad</option>
                      <option>Cardiología</option>
                      <option>Pediatría</option>
                      <option>Neurología</option>
                      <option>Ginecología y Obstetricia</option>
                      <option>Dermatología</option>
                      <option>Otros</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Mensaje o Consulta</label>
                    <textarea 
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      rows={4} 
                      placeholder="¿En qué podemos ayudarte?" 
                      className="w-full rounded-none border border-slate-200 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600/20 p-3.5 text-xs"
                    />
                  </div>

                  <button 
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-[#0f172a] hover:bg-slate-800 text-white py-3.5 rounded-none font-bold text-xs uppercase tracking-widest shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                    {submitting ? 'Enviando...' : 'Enviar Solicitud'}
                  </button>
                </form>
              )}
            </div>

          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="text-center md:text-left space-y-2">
            <h5 className="font-extrabold text-white text-lg tracking-tight">Clínica Modena</h5>
            <p className="text-xs">© 2026 Clínica Modena. Todos los derechos reservados. Excelencia Médica.</p>
          </div>
          <div className="flex gap-8 text-xs">
            <a href="#" className="hover:text-white transition-colors">Privacidad</a>
            <a href="#" className="hover:text-white transition-colors">Términos</a>
            <a href="#" className="hover:text-white transition-colors">Portal Transparencia</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
