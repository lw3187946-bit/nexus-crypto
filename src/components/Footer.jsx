import React from 'react';
import { X, Globe, Mail, ExternalLink } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-slate-900 border-t border-slate-800 pt-12 pb-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          
          {/* Brand Column */}
          <div>
            <h3 className="text-xl font-bold text-white mb-4">NexusCrypto</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Secure, transparent, and automated crypto investment solutions. 
              Join thousands of investors growing their wealth daily.
            </p>
            <div className="mt-4 flex space-x-4">
              {/* Telegram Link */}
              <a 
                href="https://t.me/YourTelegramUsername" // Replace with your actual link
                target="_blank" 
                rel="noopener noreferrer"
                className="text-slate-400 hover:text-cyan-400 transition-colors"
              >
                <ExternalLink size={20} />
              </a>
              {/* Updated Icon for Twitter/X */}
              <a href="#" className="text-slate-400 hover:text-cyan-400 transition-colors">
                <X size={20} />
              </a>
              {/* Updated Icon for Web/GitHub equivalent */}
              <a href="#" className="text-slate-400 hover:text-cyan-400 transition-colors">
                <Globe size={20} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold text-white mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><a href="/" className="hover:text-cyan-400 transition-colors">Home</a></li>
              <li><a href="/dashboard" className="hover:text-cyan-400 transition-colors">Dashboard</a></li>
              <li><a href="/legal" className="hover:text-cyan-400 transition-colors">Privacy Policy</a></li>
              <li><a href="#plans" className="hover:text-cyan-400 transition-colors">Plans</a></li>
            </ul>
          </div>

          {/* Wallet Transparency (Builds Trust) */}
          <div>
            <h4 className="text-lg font-semibold text-white mb-4">Official Wallets</h4>
            <ul className="space-y-3 text-xs font-mono text-slate-500 bg-slate-950 p-4 rounded-lg border border-slate-800">
              <li className="flex justify-between items-center group cursor-pointer" onClick={() => navigator.clipboard.writeText("bc1qzqk2a5gny5q9hr3w2c9z5wjukr0w9rdp0fcdkh")}>
                <span className="text-cyan-500 font-bold">BTC:</span>
                <span className="truncate max-w-[150px] text-right group-hover:text-white">bc1qzqk2...0fcdkh</span>
              </li>
              <li className="flex justify-between items-center group cursor-pointer" onClick={() => navigator.clipboard.writeText("0xE7E8ad39E20Ee39565B5a31baf61Fa8f77729690")}>
                <span className="text-purple-500 font-bold">ETH:</span>
                <span className="truncate max-w-[150px] text-right group-hover:text-white">0xE7E8ad...9690</span>
              </li>
              <li className="flex justify-between items-center group cursor-pointer" onClick={() => navigator.clipboard.writeText("4dUpgoSzq7wDHbRLsYyE4uN4SMiqZwzRcT9nuh3jsLzq")}>
                <span className="text-blue-400 font-bold">SOL:</span>
                <span className="truncate max-w-[150px] text-right group-hover:text-white">4dUpgo...jsLzq</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-6 text-center">
          <p className="text-slate-500 text-sm">
            &copy; {new Date().getFullYear()} NexusCrypto. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
