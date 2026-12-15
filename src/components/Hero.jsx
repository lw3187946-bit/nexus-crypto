import React from 'react';
import { ArrowRight, TrendingUp, Shield, Zap } from 'lucide-react';

const Hero = () => {
  return (
    <div className="relative pt-32 pb-20 sm:pt-40 overflow-hidden">
      {/* Background Glow Effects */}
      <div className="absolute top-0 left-1/2 w-full -translate-x-1/2 h-full z-0 pointer-events-none">
        <div className="absolute top-20 left-1/4 w-72 h-72 bg-purple-500/20 rounded-full blur-[100px]" />
        <div className="absolute bottom-20 right-1/4 w-96 h-96 bg-cyan-500/20 rounded-full blur-[100px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h1 className="text-5xl sm:text-7xl font-extrabold tracking-tight mb-6">
          <span className="block text-white mb-2">The Future of</span>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 drop-shadow-[0_0_25px_rgba(34,211,238,0.4)]">
            Crypto Intelligence
          </span>
        </h1>
        
        <p className="mt-4 max-w-2xl mx-auto text-xl text-slate-400 mb-10">
          Secure. Transparent. Automated. Join the elite platform generating consistent returns through advanced algorithmic trading strategies.
        </p>

        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <a href="#plans" className="group relative inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white transition-all duration-200 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-600 hover:scale-105 shadow-[0_0_20px_rgba(8,145,178,0.5)]">
            Start Investing Now
            <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
          </a>
          <a href="/legal" className="inline-flex items-center justify-center px-8 py-4 text-lg font-medium text-slate-300 border border-slate-700 rounded-full hover:bg-slate-800 transition-all">
            Learn More
          </a>
        </div>

        {/* Trust Indicators */}
        <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-3">
          {[
            { icon: <TrendingUp />, title: "High Yield", desc: "Up to 5% daily returns" },
            { icon: <Shield />, title: "Secure Storage", desc: "Cold wallet protection" },
            { icon: <Zap />, title: "Instant Payouts", desc: "Withdraw anytime" }
          ].map((item, idx) => (
            <div key={idx} className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 backdrop-blur-sm hover:border-cyan-500/30 transition-colors">
              <div className="mx-auto w-12 h-12 flex items-center justify-center rounded-full bg-slate-800 text-cyan-400 mb-4">
                {item.icon}
              </div>
              <h3 className="text-lg font-semibold text-white">{item.title}</h3>
              <p className="mt-2 text-slate-400">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Hero;
