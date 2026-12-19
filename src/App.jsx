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
import Footer from './components/Footer'; // Added Footer
import { supabase } from './utils/supabase';

// Protected Route Component (for regular users)
const ProtectedRoute = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  
  useEffect(() => {
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setIsAuthenticated(!!session);
    };
    checkSession();
    
    const { data: listener } = supabase.auth.onAuthStateChange((_, session) => {
      setIsAuthenticated(!!session);
    });

    return () => listener?.subscription.unsubscribe();
  }, []);

  if (!isAuthenticated) return <Navigate to="/login" />;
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
                <AdminProtectedRoute>
                  <AdminPanel />
                </AdminProtectedRoute>
              } 
            />
          </Routes>
        </main>

        {/* Footer with Telegram Link */}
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

// Simple Admin Check (For demo purposes, usually you'd check a role in DB)
const AdminProtectedRoute = ({ children }) => {
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    // Replace 'your-email@example.com' with your actual email
    const checkAdmin = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session && session.user.email === 'your-email@example.com') {
        setIsAdmin(true);
      } else {
        setIsAdmin(false);
      }
    };
    checkAdmin();
  }, []);

  if (!isAdmin) return <Navigate to="/" />;
  return children;
};

export default App;
