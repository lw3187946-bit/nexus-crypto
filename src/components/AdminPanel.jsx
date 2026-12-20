import React, { useState, useEffect } from 'react';
import { supabase } from '../utils/supabase';
import { Check, X, Users, DollarSign, Activity, Shield, PlusCircle, Search } from 'lucide-react';

// Define admin emails here to match Navbar
const ADMIN_EMAILS = ['scottjessica1743@gmail.com']; // CHANGE THIS

const AdminPanel = () => {
  const [users, setUsers] = useState([]);
  const [pendingDeposits, setPendingDeposits] = useState([]);
  const [pendingWithdrawals, setPendingWithdrawals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const loadData = async () => {
    try {
      const { data: u } = await supabase.from('profiles').select('*');
      const { data: d } = await supabase.from('deposits').select('*').eq('status', 'pending');
      const { data: w } = await supabase.from('withdrawals').select('*').eq('status', 'pending');
      
      setUsers(u || []);
      setPendingDeposits(d || []);
      setPendingWithdrawals(w || []);
    } catch (e) {
      console.error("Error loading admin data", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const updateStatus = async (table, id, status, extra = {}) => {
    await supabase.from(table).update({ status, ...extra }).eq('id', id);
    loadData();
  };

  const handleManualCredit = async (userId, amount) => {
    if (!amount || amount <= 0) return alert("Enter a valid amount");
    
    const { error } = await supabase
      .from('profiles')
      .update({ balance: supabase.rpc('add_balance', { uid: userId, amt: parseFloat(amount) }) }) 
      // Note: Depending on your DB schema, you might need to fetch current balance + amount manually
      // For simplicity, let's assume we just update the balance field directly if you have a trigger
      // OR better yet, use a direct update:
      .is('balance', null) // Fallback logic
      
    // Simpler approach without RPC for immediate effect:
    const user = users.find(u => u.id === userId);
    const newBalance = (user.balance || 0) + parseFloat(amount);
    
    await supabase.from('profiles').update({ balance: newBalance }).eq('id', userId);
    alert(`Successfully credited $${amount} to user!`);
    loadData();
  };

  if (loading) return <div className="flex h-screen items-center justify-center">Loading Admin...</div>;

  const filteredUsers = users.filter(u => 
    u.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="pt-24 pb-12 px-4 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-white flex items-center gap-2">
          <Shield className="text-cyan-400"/> Admin Control Center
        </h1>
        <div className="bg-slate-800 px-4 py-2 rounded-lg border border-slate-700">
          <span className="text-sm text-slate-400">Logged in as:</span>
          <span className="ml-2 font-mono text-cyan-400 text-sm">admin@nexus.app</span>
        </div>
      </div>
      
      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 flex items-center gap-4">
          <div className="p-3 bg-blue-500/20 text-blue-400 rounded-lg"><Users /></div>
          <div><p className="text-slate-400 text-sm">Total Users</p><p className="text-2xl font-bold">{users.length}</p></div>
        </div>
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 flex items-center gap-4">
          <div className="p-3 bg-green-500/20 text-green-400 rounded-lg"><DollarSign /></div>
          <div><p className="text-slate-400 text-sm">Pending Deposits</p><p className="text-2xl font-bold">{pendingDeposits.length}</p></div>
        </div>
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 flex items-center gap-4">
          <div className="p-3 bg-purple-500/20 text-purple-400 rounded-lg"><Activity /></div>
          <div><p className="text-slate-400 text-sm">Pending Withdrawals</p><p className="text-2xl font-bold">{pendingWithdrawals.length}</p></div>
        </div>
         <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 flex items-center gap-4">
          <div className="p-3 bg-yellow-500/20 text-yellow-400 rounded-lg"><Search /></div>
          <div>
            <input 
              type="text" 
              placeholder="Search User..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-transparent outline-none text-white w-full"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Pending Deposits */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2"><Check className="text-green-400"/> Approve Deposits</h2>
          <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
            {pendingDeposits.length === 0 && <p className="text-slate-500 text-sm italic">No pending deposits.</p>}
            {pendingDeposits.map(dep => (
              <div key={dep.id} className="flex justify-between items-center bg-slate-800 p-3 rounded-lg border border-slate-700">
                <div>
                  <p className="text-sm font-bold text-white">{dep.user_email || dep.user_id}</p>
                  <p className="text-xs text-slate-400">${dep.amount} in {dep.crypto_type}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => updateStatus('deposits', dep.id, 'approved')} className="p-2 bg-green-600 rounded hover:bg-green-500"><Check size={16}/></button>
                  <button onClick={() => updateStatus('deposits', dep.id, 'rejected')} className="p-2 bg-red-600 rounded hover:bg-red-500"><X size={16}/></button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Pending Withdrawals */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2"><Activity className="text-purple-400"/> Process Withdrawals</h2>
          <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
            {pendingWithdrawals.length === 0 && <p className="text-slate-500 text-sm italic">No pending withdrawals.</p>}
            {pendingWithdrawals.map(withd => (
              <div key={withd.id} className="flex justify-between items-center bg-slate-800 p-3 rounded-lg border border-slate-700">
                <div>
                  <p className="text-sm font-bold text-white">{withd.user_email || withd.user_id}</p>
                  <p className="text-xs text-slate-400 break-all">To: {withd.wallet_address}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => updateStatus('withdrawals', withd.id, 'paid')} className="p-2 bg-green-600 rounded hover:bg-green-500"><Check size={16}/></button>
                  <button onClick={() => updateStatus('withdrawals', withd.id, 'failed')} className="p-2 bg-red-600 rounded hover:bg-red-500"><X size={16}/></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* User Management & Manual Credit */}
      <div className="mt-8 bg-slate-900 border border-slate-800 rounded-xl p-6">
        <h2 className="text-xl font-bold text-white mb-4">User Management & Manual Actions</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-400">
            <thead className="bg-slate-800 text-slate-200 uppercase font-medium">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Balance</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredUsers.slice(0, 10).map(u => (
                <tr key={u.id} className="hover:bg-slate-800/50">
                  <td className="px-4 py-3 font-medium text-white">{u.full_name}</td>
                  <td className="px-4 py-3">{u.email}</td>
                  <td className="px-4 py-3 text-cyan-400">${(u.balance || 0).toFixed(2)}</td>
                  <td className="px-4 py-3">
                    <div className="relative inline-block">
                      <button 
                        onClick={() => {
                          const amt = prompt("Enter amount to credit:");
                          if(amt) handleManualCredit(u.id, amt);
                        }}
                        className="flex items-center gap-1 text-xs bg-slate-700 hover:bg-slate-600 px-2 py-1 rounded text-green-400"
                      >
                        <PlusCircle size={12} /> Credit
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
