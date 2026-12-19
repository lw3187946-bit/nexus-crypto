import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../utils/supabase';
import { Menu, X, LogOut, Wallet, ShieldCheck } from 'lucide-react';

const Navbar = ({ user }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false); // Add state for admin status
  const navigate = useNavigate();

  // Check if current user is admin on load
  useEffect(() => {
    if (user) {
      const checkAdmin = async () => {
        const { data, error } = await supabase
          .from('profiles')
          .select('role')
          .eq('email', user.email)
          .single();
        
        if (data && data.role === 'admin') {
          setIsAdmin(true);
        } else {
          setIsAdmin(false);
        }
      };
      checkAdmin();
    } else {
      setIsAdmin(false);
    }
  }, [user]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
    window.location.reload();
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Legal', path: '/legal' },
  ];

  return (
    <nav className="fixed w-full z-50 bg-slate-900/80 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-[0_0_15px_rgba(34,211,238,0.5)]">
              <span className="font-bold text-xl">N</span>
            </div>
            <span className="font-bold text-xl tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">
              NexusCrypto
            </span>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-4">
              {navLinks.map((link) => (
                <Link key={link.name} to={link.path} className="hover:text-cyan-400 transition-colors px-3 py-2 rounded-md text-sm font-medium">
                  {link.name}
                </Link>
              ))}
              
              {user && (
                <>
                  <Link to="/dashboard" className="bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-full text-sm font-medium border border-slate-700 transition-all hover:border-cyan-500/50">
                    Dashboard
                  </Link>
                  
                  {/* ONLY SHOW ADMIN LINK IF USER IS ADMIN */}
                  {isAdmin && (
                    <Link to="/admin" className="text-yellow-400 hover:text-yellow-300 px-3 py-2 rounded-md text-sm font-bold border border-yellow-500/30 bg-yellow-500/10">
                      <ShieldCheck size={16} className="inline mr-1" /> Admin
                    </Link>
                  )}

                  <button onClick={handleLogout} className="text-red-400 hover:text-red-300 p-2">
                    <LogOut size={18} />
                  </button>
                </>
              )}
              
              {!user && (
                 <Link to="/login" className="bg-cyan-600 hover:bg-cyan-500 px-4 py-2 rounded-full text-sm font-bold shadow-[0_0_10px_rgba(8,145,178,0.4)]">
                   Get Started
                 </Link>
              )}
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="-mr-2 flex md:hidden">
            <button onClick={() => setIsOpen(!isOpen)} className="text-gray-300 hover:text-white p-2">
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-slate-900 border-b border-slate-800">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {navLinks.map((link) => (
              <Link key={link.name} to={link.path} onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium hover:bg-slate-800">
                {link.name}
              </Link>
            ))}
            {user ? (
               <div className="space-y-2 mt-4">
                 <p className="px-3 text-slate-400 text-sm">Welcome, {user.email}</p>
                 <Link to="/dashboard" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-cyan-400">Dashboard</Link>
                 
                 {/* Mobile Admin Link */}
                 {isAdmin && (
                   <Link to="/admin" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-yellow-400 bg-yellow-500/10">
                     Admin Panel
                   </Link>
                 )}

                 <button onClick={handleLogout} className="w-full text-left px-3 py-2 rounded-md text-base font-medium text-red-400">Logout</button>
               </div>
            ) : (
              <Link to="/login" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium bg-cyan-600 text-center">Login</Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
