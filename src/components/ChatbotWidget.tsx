import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, RefreshCw, Sparkles, MessageSquare } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { ChatMessage } from '../types';

interface ChatbotWidgetProps {
  role?: 'patient-assistant' | 'doctor-assistant';
  patientContext?: any;
}

export default function ChatbotWidget({ role = 'patient-assistant', patientContext }: ChatbotWidgetProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      content: role === 'doctor-assistant'
        ? 'Hola Doctor, soy su asistente de Inteligencia Artificial para el personal de Clínica Modena. Puedo ayudarle a analizar el historial del paciente, sugerir diagnósticos diferenciales basados en síntomas o redactar notas de consulta. ¿Qué desea consultar hoy?'
        : '¡Hola! Eres bienvenido al Portal de Clínica Modena. Soy tu asistente virtual de salud. ¿Tienes alguna pregunta sobre nuestras especialidades, médicos, dudas de citas o consultas generales de bienestar?',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const threadEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    // Prepare contextual payload
    let finalInput = userMessage.content;
    if (role === 'doctor-assistant' && patientContext) {
      finalInput = `[CONTEXTO PACIENTE: Nombre: ${patientContext.name}, Edad: ${patientContext.age}, Alergias: ${patientContext.allergies?.join(', ')}, Medicamentos: ${JSON.stringify(patientContext.medications)}] PREGUNTA: ${userMessage.content}`;
    }

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: finalInput,
          history: messages.slice(-10), // Send last 10 messages for conversation history context
          role: role
        })
      });

      const data = await response.json();
      
      const botMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: data.reply || 'Lo siento, he tenido problemas para responder.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: 'model',
          content: '⚠️ No he podido conectar con el servidor de inteligencia artificial. Comprueba tu conexión o verifica que la clave GEMINI_API_KEY esté activa en tus variables de entorno.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        id: 'welcome',
        role: 'model',
        content: role === 'doctor-assistant'
          ? 'Historial de conversación reiniciado. ¿En qué puedo asistirte ahora, Doctor?'
          : 'Chat reiniciado. Hola, soy tu asistente de Clínica Modena. ¿Cómo puedo ayudarte hoy?',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  return (
    <div className="flex flex-col bg-white rounded-2xl border border-slate-100 shadow-sm h-full overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3.5 bg-slate-50 border-b border-slate-100 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[#d4e3ff] rounded-lg flex items-center justify-center text-[#005dac]">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1">
              {role === 'doctor-assistant' ? 'Asistente Clínico Inteligente' : 'Asistente de Salud Virtual'}
              <Sparkles className="w-3 h-3 text-[#005dac]" />
            </h4>
            <p className="text-[10px] text-slate-500 font-medium">Modena IA • Multi-turno</p>
          </div>
        </div>
        
        <button 
          onClick={clearChat}
          title="Reiniciar chat"
          className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200/50 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Message Thread */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3 min-h-0 bg-slate-50/20 text-left">
        {messages.map((msg) => (
          <div 
            key={msg.id}
            className={`flex gap-2.5 max-w-[85%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
          >
            {/* Avatar */}
            <div className={`w-7 h-7 rounded-full shrink-0 flex items-center justify-center text-xs font-bold shadow-sm ${
              msg.role === 'user' ? 'bg-[#d4e3ff] text-[#004786]' : 'bg-[#005dac] text-white'
            }`}>
              {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>

            {/* Bubble */}
            <div className={`p-3 rounded-2xl text-xs space-y-1 shadow-sm leading-relaxed ${
              msg.role === 'user' 
                ? 'bg-[#005dac] text-white rounded-tr-none' 
                : 'bg-white text-slate-800 rounded-tl-none border border-slate-100'
            }`}>
              <div className="markdown-body font-light">
                <ReactMarkdown>{msg.content}</ReactMarkdown>
              </div>
              <p className={`text-[9px] text-right block mt-1 ${msg.role === 'user' ? 'text-sky-200' : 'text-slate-400'}`}>
                {msg.timestamp}
              </p>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex gap-2.5 mr-auto max-w-[85%]">
            <div className="w-7 h-7 rounded-full bg-[#005dac] text-white flex items-center justify-center animate-pulse">
              <Bot className="w-4 h-4" />
            </div>
            <div className="p-3.5 bg-white text-slate-500 rounded-2xl rounded-tl-none border border-slate-100 shadow-sm flex items-center gap-2">
              <div className="flex gap-1">
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></span>
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
              </div>
              <span className="text-[10px] font-medium italic">Gemini está pensando...</span>
            </div>
          </div>
        )}

        <div ref={threadEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-100 bg-white flex gap-2 shrink-0">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={role === 'doctor-assistant' ? "Ej. 'Resume este historial' o 'analiza síntomas'..." : "Pregúntame sobre citas, doctores, recetas..."}
          className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#005dac] focus:ring-1 focus:ring-[#005dac]"
        />
        <button 
          type="submit"
          className="bg-[#005dac] hover:bg-[#1976d2] text-white p-2.5 rounded-xl flex items-center justify-center shadow-sm active:scale-95 transition-transform"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
