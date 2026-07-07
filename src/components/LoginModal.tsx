import { useState } from 'react';
import { 
  auth, 
  googleProvider, 
  signInWithPopup, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  db
} from '../firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { LogIn, UserPlus, ShieldAlert, Chrome } from 'lucide-react';

interface LoginModalProps {
  onClose: () => void;
  onSuccess: (user: any, role: 'patient' | 'doctor') => void;
}

export default function LoginModal({ onClose, onSuccess }: LoginModalProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'patient' | 'doctor'>('patient');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isSignUp) {
        const credential = await createUserWithEmailAndPassword(auth, email, password);
        
        // Save the role preferences in Firestore
        await setDoc(doc(db, "users", credential.user.uid), {
          uid: credential.user.uid,
          name: name || credential.user.displayName || email.split('@')[0],
          email: credential.user.email || '',
          role: role,
          createdAt: new Date().toISOString()
        });

        onSuccess(credential.user, role);
      } else {
        const credential = await signInWithEmailAndPassword(auth, email, password);
        
        // Fetch saved role from Firestore
        const userRef = doc(db, "users", credential.user.uid);
        const userSnap = await getDoc(userRef);
        let finalRole = role;
        if (userSnap.exists()) {
          finalRole = userSnap.data().role || 'patient';
        } else {
          // Fallback: Save current selected role if document doesn't exist
          await setDoc(userRef, {
            uid: credential.user.uid,
            name: credential.user.displayName || email.split('@')[0],
            email: credential.user.email || '',
            role: role,
            createdAt: new Date().toISOString()
          });
        }

        onSuccess(credential.user, finalRole);
      }
      onClose();
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/operation-not-allowed' || (err.message && err.message.includes('operation-not-allowed'))) {
        setError('El método de inicio de sesión con Correo/Contraseña no está habilitado en tu consola de Firebase. Para habilitarlo:\n1. Abre la consola de Firebase.\n2. Ve a Authentication > Sign-in method.\n3. Habilita "Correo electrónico/Contraseña" como proveedor.\n4. Guarda los cambios.');
      } else if (err.code === 'auth/email-already-in-use') {
        setError('Este correo electrónico ya está registrado. Si ya tienes una cuenta de paciente o médico con este correo, haz clic en "Inicia Sesión" abajo en la parte inferior para entrar.');
      } else if (err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
        setError('Correo electrónico o contraseña incorrectos. Verifica tus datos de acceso e inténtalo de nuevo.');
      } else if (err.code === 'auth/weak-password') {
        setError('La contraseña es demasiado débil. Por favor introduce al menos 6 caracteres.');
      } else if (err.code === 'auth/invalid-email') {
        setError('El correo electrónico ingresado no tiene un formato válido.');
      } else {
        setError(err.message || 'Error en la autenticación. Inténtalo de nuevo.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      
      // Check if user document exists in Firestore, if not create it
      const userRef = doc(db, "users", result.user.uid);
      const userSnap = await getDoc(userRef);
      let finalRole = role;
      if (!userSnap.exists()) {
        await setDoc(userRef, {
          uid: result.user.uid,
          name: result.user.displayName || '',
          email: result.user.email || '',
          role: role,
          createdAt: new Date().toISOString()
        });
      } else {
        finalRole = userSnap.data().role || 'patient';
      }

      onSuccess(result.user, finalRole);
      onClose();
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/operation-not-allowed' || (err.message && err.message.includes('operation-not-allowed'))) {
        setError('El inicio de sesión con Google no está habilitado en tu consola de Firebase. Para habilitarlo:\n1. Abre la consola de Firebase.\n2. Ve a Authentication > Sign-in method.\n3. Haz clic en "Agregar nuevo proveedor" y selecciona "Google".\n4. Configura el correo de soporte, actívalo y guarda.');
      } else {
        setError('El inicio de sesión con Google falló o fue cancelado. Esto suele ocurrir cuando el navegador bloquea las ventanas emergentes (popups) dentro del iFrame del editor o por restricciones de redirección. Puedes intentar usar el registro por Correo electrónico.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="relative w-full max-w-md overflow-hidden bg-white rounded-none shadow-2xl border border-slate-200 flex flex-col">
        {/* Header Accent */}
        <div className="h-1.5 bg-blue-600" />
        
        <div className="p-8">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest">
                {isSignUp ? 'Crear Cuenta' : 'Acceso al Portal'}
              </h3>
              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-1">
                Clínica Modena • Excelencia y Empatía
              </p>
            </div>
            <button 
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 p-1.5 rounded-none hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-colors"
            >
              ✕
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-[10px] font-semibold uppercase tracking-wider rounded-none flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleEmailAuth} className="space-y-4">

            {isSignUp && (
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Nombre Completo</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Elena Rodríguez"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 text-xs rounded-none border border-slate-200 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600/20"
                />
              </div>
            )}

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Correo Electrónico</label>
              <input
                type="email"
                required
                placeholder="correo@ejemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 text-xs rounded-none border border-slate-200 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600/20"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Contraseña</label>
              <input
                type="password"
                required
                placeholder="Mínimo 6 caracteres"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 text-xs rounded-none border border-slate-200 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600/20"
              />
            </div>

            {/* Role selection on Signup */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Ingresar como:</label>
              <div className="flex gap-6">
                <label className="flex items-center gap-1.5 cursor-pointer text-[10px] font-bold uppercase tracking-wider text-slate-700">
                  <input
                    type="radio"
                    name="role"
                    checked={role === 'patient'}
                    onChange={() => setRole('patient')}
                    className="text-blue-600 focus:ring-blue-600"
                  />
                  <span>Paciente</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer text-[10px] font-bold uppercase tracking-wider text-slate-700">
                  <input
                    type="radio"
                    name="role"
                    checked={role === 'doctor'}
                    onChange={() => setRole('doctor')}
                    className="text-blue-600 focus:ring-blue-600"
                  />
                  <span>Personal Médico</span>
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-[#0f172a] hover:bg-slate-800 text-white font-bold rounded-none transition-all flex items-center justify-center gap-2 shadow-md disabled:opacity-50 uppercase tracking-widest text-[10px]"
            >
              {loading ? 'Cargando...' : isSignUp ? 'Registrarse' : 'Iniciar Sesión'}
            </button>
          </form>

          {/* Google Sign In */}
          <div className="relative my-6 text-center">
            <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 border-b border-slate-200"></span>
            <span className="relative bg-white px-3 text-[9px] text-slate-400 font-bold uppercase tracking-widest">O continuar con</span>
          </div>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full py-3 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold rounded-none transition-all flex items-center justify-center gap-2 shadow-sm text-[9px] uppercase tracking-widest"
          >
            <Chrome className="w-4 h-4 text-red-500" />
            Acceso con Google Sign-In
          </button>

          {/* Toggle Tab */}
          <p className="text-center text-[10px] text-slate-400 uppercase tracking-wider font-bold mt-6">
            {isSignUp ? '¿Ya tienes una cuenta?' : '¿No tienes una cuenta aún?'}
            <button
              type="button"
              onClick={() => setIsSignUp(!isSignUp)}
              className="ml-1 text-blue-600 font-bold hover:underline uppercase tracking-wider"
            >
              {isSignUp ? 'Inicia Sesión' : 'Regístrate'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
