// src/App.jsx

import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import LiveActivity from './components/LiveActivity';
import Plans from './components/Plans';
import Dashboard from './components/Dashboard';
import Login from './components/Login';
import Register from './components/Register';
import Legal from './components/Legal';
import AdminPanel from './components/AdminPanel';
import { supabase } from './utils/supabase';
import { MessageCircle } from 'lucide-react';

// Protected Route Component with Loading State
const ProtectedRoute = ({ children }) => {
  const [session, setSession] = useState(null);
  const [isChecking, setIsChecking] = useState(true);
  
  useEffect(() => {
    // Check initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setIsChecking(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setIsChecking(false);
    });

    return () => listener?.subscription.unsubscribe();
  }, []);

  if (isChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400"></div>
      </div>
    );
  }

  if (!session) return <Navigate to="/login" replace />;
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
        
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/legal" element={<Legal />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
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

        {/* Global Footer with Telegram Support */}
        <footer className="bg-slate-900 border-t border-slate-800 py-8 mt-auto">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <p className="text-slate-400 text-sm mb-4">© 2026 NexusCrypto. All rights reserved.</p>
            
            <a 
              href="https://t.me/YOUR_TELEGRAM_USERNAME" 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-cyan-400 hover:text-cyan-300 transition-colors font-medium"
            >
              <MessageCircle size={20} />
              Need Help? Contact Support on Telegram
            </a>
          </div>
        </footer>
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
