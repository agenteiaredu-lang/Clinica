import { useState, useEffect } from 'react';
import { auth, db } from './firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import LandingPage from './components/LandingPage';
import PatientPortal from './components/PatientPortal';
import DoctorDashboard from './components/DoctorDashboard';
import LoginModal from './components/LoginModal';
import { seedDatabaseIfEmpty } from './utils/dbSeeder';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [role, setRole] = useState<'patient' | 'doctor'>('patient');
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loading, setLoading] = useState(true);

  // Seed default database values on application initialization
  useEffect(() => {
    const initializeAppDatabase = async () => {
      await seedDatabaseIfEmpty();
    };
    initializeAppDatabase();
  }, []);

  // Sync authentication state with Firebase Auth
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        
        let assignedRole: 'patient' | 'doctor' = 'patient';
        // 1. By default, check if email contains doctor/admin or hardcoded UID
        if (
          firebaseUser.email?.includes('doctor') || 
          firebaseUser.email?.includes('admin') || 
          firebaseUser.uid === 'doctor_modena_admin'
        ) {
          assignedRole = 'doctor';
        } else {
          // 2. Otherwise fetch the registered role from Firestore
          try {
            const userRef = doc(db, "users", firebaseUser.uid);
            const userSnap = await getDoc(userRef);
            if (userSnap.exists()) {
              assignedRole = userSnap.data().role || 'patient';
            }
          } catch (err) {
            console.error("Error fetching user role from Firestore:", err);
          }
        }
        setRole(assignedRole);
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleLoginSuccess = (authenticatedUser: any, selectedRole: 'patient' | 'doctor') => {
    setUser(authenticatedUser);
    setRole(selectedRole);
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setUser(null);
    } catch (err) {
      console.error("Error signing out:", err);
      setUser(null); // Force local reset if error
    }
  };

  const handleSwitchRole = () => {
    setRole(prev => prev === 'patient' ? 'doctor' : 'patient');
  };

  if (loading) {
    return (
      <div className="h-screen w-full flex flex-col justify-center items-center bg-slate-50 gap-4">
        <div className="w-12 h-12 border-4 border-[#005dac] border-t-transparent rounded-full animate-spin"></div>
        <p className="font-sans font-bold text-sm text-[#005dac] uppercase tracking-wider animate-pulse">
          Conectando con Clínica Modena en Firebase...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      {user ? (
        role === 'doctor' ? (
          <DoctorDashboard user={user} onLogout={handleLogout} onSwitchRole={handleSwitchRole} />
        ) : (
          <PatientPortal user={user} onLogout={handleLogout} onSwitchRole={handleSwitchRole} />
        )
      ) : (
        <LandingPage onOpenPortal={() => setShowLoginModal(true)} />
      )}

      {showLoginModal && (
        <LoginModal 
          onClose={() => setShowLoginModal(false)} 
          onSuccess={handleLoginSuccess} 
        />
      )}
    </div>
  );
}

