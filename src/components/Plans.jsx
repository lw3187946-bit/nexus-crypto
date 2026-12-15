import React from 'react';
import { Link } from 'react-router-dom';
import { Check, ArrowRight } from 'lucide-react';

const plans = [
  {
    id: 'starter',
    name: 'Starter Plan',
    min: 100,
    max: 1000,
    rate: '4%',
    color: 'from-blue-500 to-cyan-500',
    shadow: 'shadow-blue-500/20',
    borderColor: 'border-blue-500/30'
  },
  {
    id: 'growth',
    name: 'Growth Plan',
    min: 1001,
    max: 5000,
    rate: '4.5%',
    color: 'from-purple-500 to-pink-500',
    shadow: 'shadow-purple-500/20',
    borderColor: 'border-purple-500/30'
  },
  {
    id: 'elite',
    name: 'Elite Plan',
    min: 5001,
    max: Infinity,
    rate: '5%',
    color: 'from-yellow-400 to-orange-500',
    shadow: 'shadow-yellow-500/20',
    borderColor: 'border-yellow-500/30'
  }
];

const Plans = () => {
  return (
    <section id="plans" className="py-20 relative">
       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">Choose Your Path</h2>
          <p className="mt-4 text-slate-400">Select a plan that fits your financial goals.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {plans.map((plan) => (
            <div key={plan.id} className={`relative group rounded-2xl bg-slate-900 border ${plan.borderColor} p-8 hover:-translate-y-2 transition-transform duration-300 ${plan.shadow} shadow-lg`}>
              {/* Glow Effect */}
              <div className={`absolute inset-0 bg-gradient-to-r ${plan.color} opacity-0 group-hover:opacity-10 rounded-2xl transition-opacity`} />
              
              <h3 className="text-xl font-semibold text-white mb-4">{plan.name}</h3>
              <div className="mb-6">
                <span className="text-4xl font-bold text-white">{plan.rate}</span>
                <span className="text-slate-400 ml-2">Daily Interest</span>
              </div>
              
              <ul className="space-y-4 mb-8">
                <li className="flex items-center text-slate-300"><Check size={18} className="text-green-400 mr-2" /> Duration: 4 Days</li>
                <li className="flex items-center text-slate-300"><Check size={18} className="text-green-400 mr-2" /> Principal Returned</li>
                <li className="flex items-center text-slate-300"><Check size={18} className="text-green-400 mr-2" /> Instant Withdrawals</li>
              </ul>

              <div className="mb-6 text-sm text-slate-500">
                Min: ${plan.min.toLocaleString()} | Max: {plan.max === Infinity ? 'Unlimited' : `$${plan.max.toLocaleString()}`}
              </div>

              <Link 
                to="/login" 
                state={{ selectedPlan: plan }}
                className={`block w-full py-3 text-center rounded-lg font-bold bg-gradient-to-r ${plan.color} text-white hover:brightness-110 transition-all shadow-lg`}>
                Select Plan
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Plans;
