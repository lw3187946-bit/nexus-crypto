import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer'; // Import the Footer
import Hero from './components/Hero';
import LiveActivity from './components/LiveActivity';
import Plans from './components/Plans';
import Dashboard from './components/Dashboard';
import Login from './components/Login';
import Register from './components/Register';
import Legal from './components/Legal';
import AdminPanel from './components/AdminPanel';
import { supabase } from './utils/supabase';

// Protected Route for Regular Users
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

// Admin Protected Route
const AdminProtectedRoute = ({ children }) => {
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAdmin = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session && session.user.id) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', session.user.id)
          .single();
        
        if (profile && profile.role === 'admin') {
          setIsAdmin(true);
        } else {
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
      }
      setLoading(false);
    };
    checkAdmin();
  }, []);

  if (loading) return <div className="flex h-screen items-center justify-center text-white">Loading Admin Check...</div>;
  if (!isAdmin) return <Navigate to="/" />;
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
    <div className="min-h-screen flex flex-col bg-slate-950 text-white font-sans selection:bg-cyan-500 selection:text-black">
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

        {/* Footer included here */}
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
