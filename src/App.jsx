// src/App.jsx
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer'; // <--- Import Footer here
import Hero from './components/Hero';
import LiveActivity from './components/LiveActivity';
import Plans from './components/Plans';
import Dashboard from './components/Dashboard';
import Login from './components/Login';
import Register from './components/Register';
import Legal from './components/Legal';
import AdminPanel from './components/AdminPanel';
import { supabase } from './utils/supabase';

// ... [Keep AuthCallback and ProtectedRoute exactly as they were in the previous step] ...

const AuthCallback = () => {
  const [status, setStatus] = useState('Verifying...');

  useEffect(() => {
    const checkSession = async () => {
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (session) {
        setStatus('Success! Redirecting...');
        setTimeout(() => {
          window.location.href = '/dashboard';
        }, 1000);
      } else {
        setStatus('Verification failed or expired.');
      }
    };
    checkSession();
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-4">{status}</h2>
        <p className="text-slate-400">Please wait while we confirm your identity.</p>
      </div>
    </div>
  );
};

const ProtectedRoute = ({ children }) => {
  const [session, setSession] = useState(null);
  
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => listener?.subscription.unsubscribe();
  }, []);

  if (!session) return <Navigate to="/login" />;
  return children;
};

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });
    
    const { data: listener } = supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user ?? null);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans selection:bg-cyan-500 selection:text-black flex flex-col">
      <Router>
        <Navbar user={user} />
        
        {/* Main Content Wrapper - allows footer to stick to bottom if content is short */}
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/legal" element={<Legal />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/callback" element={<AuthCallback />} />
            
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <Dashboard user={user} />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/admin" 
              element={
                <ProtectedRoute>
                  <AdminPanel />
                </ProtectedRoute>
              } 
            />
          </Routes>
        </main>

        {/* Render Footer Here */}
        <Footer />
      </Router>
    </div>
  );
}

// Home Page Composition
function Home() {
  return (
    <>
      <Hero />
      <LiveActivity />
      <Plans />
    </>
  );
}

export default App;
