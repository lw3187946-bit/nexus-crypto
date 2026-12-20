import React from 'react';
import { MessageCircle, Link, Code, Send } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-slate-900 border-t border-slate-800 pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          
          {/* Brand Column */}
          <div className="col-span-1 md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center">
                <span className="font-bold text-white">N</span>
              </div>
              <span className="font-bold text-xl text-white">NexusCrypto</span>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed">
              Secure, transparent, and automated crypto investments powered by advanced algorithmic trading strategies.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><a href="/" className="hover:text-cyan-400 transition-colors">Home</a></li>
              <li><a href="#plans" className="hover:text-cyan-400 transition-colors">Investment Plans</a></li>
              <li><a href="/legal" className="hover:text-cyan-400 transition-colors">Terms & Conditions</a></li>
              <li><a href="#" className="hover:text-cyan-400 transition-colors">Privacy Policy</a></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-white font-semibold mb-4">Support</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><a href="#" className="hover:text-cyan-400 transition-colors">Help Center</a></li>
              <li><a href="#" className="hover:text-cyan-400 transition-colors">Contact Us</a></li>
              <li><a href="#" className="hover:text-cyan-400 transition-colors">FAQ</a></li>
            </ul>
          </div>

          {/* Social / Telegram */}
          <div>
            <h3 className="text-white font-semibold mb-4">Join Our Community</h3>
            <div className="flex space-x-4">
              <a 
                href="https://t.me/YOUR_TELEGRAM_LINK_HERE" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-slate-400 hover:text-blue-400 transition-colors transform hover:scale-110"
              >
                <MessageCircle size={24} />
              </a>
              <a href="#" className="text-slate-400 hover:text-white transition-colors transform hover:scale-110"><Link size={24} /></a>
              <a href="#" className="text-slate-400 hover:text-white transition-colors transform hover:scale-110"><Code size={24} /></a>
            </div>
            <p className="mt-4 text-xs text-slate-500">
              Follow us on Telegram for daily updates and signals.
            </p>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-slate-500 text-sm">
            © {new Date().getFullYear()} NexusCrypto. All rights reserved.
          </p>
          <div className="flex space-x-6 mt-4 md:mt-0">
             <a href="#" className="text-slate-500 hover:text-white"><Link size={18} /></a>
             <a href="#" className="text-slate-500 hover:text-white"><Code size={18} /></a>
             <a href="#" className="text-slate-500 hover:text-white"><Send size={18} /></a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
