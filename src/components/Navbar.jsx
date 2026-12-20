import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '../utils/supabase';
import { Menu, X, LogOut, Wallet, ShieldCheck, MessageCircle } from 'lucide-react';

// Define who is an admin by email
const ADMIN_EMAILS = ['your-email@example.com']; // CHANGE THIS TO YOUR ACTUAL EMAIL

const Navbar = ({ user }) => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Check if current user is admin
  const isAdmin = user && ADMIN_EMAILS.includes(user.email.toLowerCase());

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
    window.location.reload();
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Plans', path: '#' }, 
    { name: 'Legal', path: '/legal' },
  ];

  return (
    <nav className="fixed w-full z-50 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-[0_0_15px_rgba(34,211,238,0.5)]">
              <span className="font-bold text-xl">N</span>
            </div>
            <span className="font-bold text-xl tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400 hidden sm:block">
              NexusCrypto
            </span>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link 
                key={link.name} 
                to={link.path} 
                className={`hover:text-cyan-400 transition-colors px-3 py-2 rounded-md text-sm font-medium ${location.pathname === link.path ? 'text-cyan-400' : 'text-slate-300'}`}
              >
                {link.name}
              </Link>
            ))}
            
            {user ? (
              <>
                <Link 
                  to="/dashboard" 
                  className="bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-full text-sm font-medium border border-slate-700 transition-all hover:border-cyan-500/50 flex items-center gap-2"
                >
                  <Wallet size={16} /> Dashboard
                </Link>
                
                {isAdmin && (
                  <Link 
                    to="/admin" 
                    className="bg-purple-900/50 hover:bg-purple-800/50 text-purple-300 px-4 py-2 rounded-full text-sm font-medium border border-purple-500/30 transition-all"
                  >
                    Admin
                  </Link>
                )}

                <button onClick={handleLogout} className="text-slate-400 hover:text-red-400 p-2 transition-colors" title="Logout">
                  <LogOut size={18} />
                </button>
              </>
            ) : (
               <Link to="/login" className="bg-cyan-600 hover:bg-cyan-500 px-5 py-2 rounded-full text-sm font-bold shadow-[0_0_10px_rgba(8,145,178,0.4)] transition-transform hover:scale-105">
                 Get Started
               </Link>
            )}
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
        <div className="md:hidden bg-slate-900 border-b border-slate-800 animate-in slide-in-from-top-5 fade-in duration-200">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {navLinks.map((link) => (
              <Link 
                key={link.name} 
                to={link.path} 
                onClick={() => setIsOpen(false)} 
                className="block px-3 py-2 rounded-md text-base font-medium hover:bg-slate-800 text-slate-300"
              >
                {link.name}
              </Link>
            ))}
            {user ? (
               <div className="space-y-2 mt-4 border-t border-slate-800 pt-4">
                 <p className="px-3 text-slate-400 text-sm truncate">{user.email}</p>
                 <Link to="/dashboard" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-cyan-400 bg-slate-800/50">Dashboard</Link>
                 {isAdmin && (
                   <Link to="/admin" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-purple-400 bg-purple-900/20">Admin Panel</Link>
                 )}
                 <button onClick={() => { setIsOpen(false); handleLogout(); }} className="w-full text-left px-3 py-2 rounded-md text-base font-medium text-red-400 hover:bg-slate-800">Logout</button>
               </div>
            ) : (
              <Link to="/login" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium bg-cyan-600 text-center text-white">Login</Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
