import React from 'react';
import { Telegram } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-slate-900 border-t border-slate-800 py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4">
        
        {/* Logo / Brand */}
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center">
            <span className="font-bold text-xs">N</span>
          </div>
          <span className="text-sm font-semibold text-slate-300">NexusCrypto © 2026</span>
        </div>

        {/* Navigation Links */}
        <div className="flex gap-6 text-sm text-slate-400">
          <a href="/legal" className="hover:text-white transition-colors">Privacy Policy</a>
          <a href="/legal" className="hover:text-white transition-colors">Terms of Service</a>
          <a href="#plans" className="hover:text-white transition-colors">Plans</a>
        </div>

        {/* Telegram Link */}
        <a 
          href="YOUR_TELEGRAM_LINK" 
          target="_blank" 
          rel="noopener noreferrer"
          className="flex items-center gap-2 bg-[#0088cc] hover:bg-[#0077b5] text-white px-4 py-2 rounded-full text-sm font-medium transition-all shadow-lg hover:shadow-cyan-500/20"
        >
          <Telegram size={18} />
          <span>Contact Support</span>
        </a>

      </div>
    </footer>
  );
};

export default Footer;
