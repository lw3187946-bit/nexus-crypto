import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bitcoin, DollarSign, ArrowUpCircle, ArrowDownCircle } from 'lucide-react';

const names = ["Alex M.", "Sarah J.", "Michael B.", "Jessica T.", "David K.", "Emily R.", "James W.", "Linda S."];
const actions = ["Deposited", "Withdrew"];
const tokens = ["BTC", "ETH", "SOL", "USDT"];

const LiveActivity = () => {
  const [activities, setActivities] = useState([]);

  const generateRandomActivity = () => {
    const randomName = names[Math.floor(Math.random() * names.length)];
    const randomAction = actions[Math.floor(Math.random() * actions.length)];
    const randomToken = tokens[Math.floor(Math.random() * tokens.length)];
    const randomAmount = (Math.random() * 5000 + 100).toFixed(2);
    
    return {
      id: Date.now(),
      name: randomName,
      action: randomAction,
      token: randomToken,
      amount: randomAmount,
      time: 'Just now'
    };
  };

  useEffect(() => {
    // Initial load
    setActivities([generateRandomActivity(), generateRandomActivity(), generateRandomActivity()]);

    const interval = setInterval(() => {
      setActivities(prev => {
        const newActivity = generateRandomActivity();
        return [newActivity, ...prev.slice(0, 4)]; // Keep last 4
      });
    }, 4000); // New activity every 4 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="py-12 bg-slate-900/50 border-y border-slate-800">
      <div className="max-w-7xl mx-auto px-4">
        <h2 className="text-center text-sm font-semibold text-slate-400 uppercase tracking-wider mb-6">Live Global Activity</h2>
        <div className="max-w-2xl mx-auto space-y-3">
          <AnimatePresence>
            {activities.map((activity) => (
              <motion.div
                key={activity.id}
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0 }}
                className="flex items-center justify-between p-4 rounded-xl bg-slate-800/50 border border-slate-700/50 backdrop-blur-sm"
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-full ${activity.action === 'Deposited' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                    {activity.action === 'Deposited' ? <ArrowUpCircle size={18} /> : <ArrowDownCircle size={18} />}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">{activity.name} <span className="text-slate-400 font-normal">{activity.action.toLowerCase()}</span></p>
                    <p className="text-xs text-slate-500">{activity.time}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-white flex items-center gap-1 justify-end">
                    {activity.token} {activity.amount}
                  </p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default LiveActivity;
