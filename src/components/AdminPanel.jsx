import React, { useState, useEffect } from 'react';
import { supabase } from '../utils/supabase';
import { Check, X, Users, DollarSign, Activity, CreditCard } from 'lucide-react';

const AdminPanel = () => {
  const [users, setUsers] = useState([]);
  const [pendingDeposits, setPendingDeposits] = useState([]);
  const [pendingWithdrawals, setPendingWithdrawals] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const { data: u } = await supabase.from('profiles').select('*');
      const { data: d } = await supabase.from('deposits').select('*').eq('status', 'pending');
      const { data: w } = await supabase.from('withdrawals').select('*').eq('status', 'pending');
      
      setUsers(u || []);
      setPendingDeposits(d || []);
      setPendingWithdrawals(w || []);
    } catch (error) {
      console.error("Error loading admin data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const updateStatus = async (table, id, status, extra = {}) => {
    try {
      await supabase.from(table).update({ status, ...extra }).eq('id', id);
      loadData(); // Refresh data
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  if (loading) return <div className="pt-32 flex justify-center"><p>Loading Admin Panel...</p></div>;

  return (
    <div className="pt-24 pb-12 px-4 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold text-white mb-8 border-b border-slate-800 pb-4">Admin Control Center</h1>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 flex items-center gap-4 shadow-lg">
          <div className="p-3 bg-blue-500/20 text-blue-400 rounded-lg"><Users /></div>
          <div><p className="text-slate-400 text-sm">Total Users</p><p className="text-2xl font-bold">{users.length}</p></div>
        </div>
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 flex items-center gap-4 shadow-lg">
          <div className="p-3 bg-green-500/20 text-green-400 rounded-lg"><DollarSign /></div>
          <div><p className="text-slate-400 text-sm">Pending Deposits</p><p className="text-2xl font-bold">{pendingDeposits.length}</p></div>
        </div>
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 flex items-center gap-4 shadow-lg">
          <div className="p-3 bg-purple-500/20 text-purple-400 rounded-lg"><CreditCard /></div>
          <div><p className="text-slate-400 text-sm">Pending Withdrawals</p><p className="text-2xl font-bold">{pendingWithdrawals.length}</p></div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Pending Deposits */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Check className="text-green-400"/> Approve Deposits
          </h2>
          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
            {pendingDeposits.length === 0 && <p className="text-slate-500 text-sm italic">No pending deposits.</p>}
            {pendingDeposits.map(dep => (
              <div key={dep.id} className="flex justify-between items-center bg-slate-800 p-4 rounded-lg border border-slate-700 hover:border-slate-600 transition-colors">
                <div>
                  <p className="text-sm font-bold text-white truncate max-w-[150px]">{dep.user_email || dep.user_id.slice(0,8) + '...'}</p>
                  <p className="text-xs text-slate-400 mt-1">${dep.amount} in {dep.crypto_type}</p>
                  <p className="text-[10px] text-slate-500 mt-1">Hash: {dep.tx_hash ? dep.tx_hash.slice(0, 10) + '...' : 'N/A'}</p>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => updateStatus('deposits', dep.id, 'approved')} 
                    className="p-2 bg-green-600 rounded hover:bg-green-500 transition-colors"
                    title="Approve"
                  >
                    <Check size={16}/>
                  </button>
                  <button 
                    onClick={() => updateStatus('deposits', dep.id, 'rejected')} 
                    className="p-2 bg-red-600 rounded hover:bg-red-500 transition-colors"
                    title="Reject"
                  >
                    <X size={16}/>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Pending Withdrawals */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <CreditCard className="text-purple-400"/> Process Withdrawals
          </h2>
          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
            {pendingWithdrawals.length === 0 && <p className="text-slate-500 text-sm italic">No pending withdrawals.</p>}
            {pendingWithdrawals.map(withd => (
              <div key={withd.id} className="flex justify-between items-center bg-slate-800 p-4 rounded-lg border border-slate-700 hover:border-slate-600 transition-colors">
                <div>
                  <p className="text-sm font-bold text-white truncate max-w-[150px]">{withd.user_email || withd.user_id.slice(0,8) + '...'}</p>
                  <p className="text-xs text-slate-400 mt-1">Amount: ${withd.amount}</p>
                  <p className="text-[10px] text-slate-500 mt-1 break-all">Wallet: {withd.wallet_address}</p>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => updateStatus('withdrawals', withd.id, 'paid')} 
                    className="p-2 bg-green-600 rounded hover:bg-green-500 transition-colors"
                    title="Mark as Paid"
                  >
                    <Check size={16}/>
                  </button>
                  <button 
                    onClick={() => updateStatus('withdrawals', withd.id, 'failed')} 
                    className="p-2 bg-red-600 rounded hover:bg-red-500 transition-colors"
                    title="Fail/Refund"
                  >
                    <X size={16}/>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      {/* User List (Simplified) */}
      <div className="mt-8 bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl">
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Users className="text-blue-400"/> Registered Users
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-400">
            <thead className="bg-slate-800 text-xs uppercase text-slate-200">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Balance</th>
                <th className="px-4 py-3">Joined</th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user.id} className="border-b border-slate-800 hover:bg-slate-800/50">
                  <td className="px-4 py-3 text-white">{user.full_name}</td>
                  <td className="px-4 py-3">{user.email}</td>
                  <td className="px-4 py-3 text-green-400">${(user.balance || 0).toFixed(2)}</td>
                  <td className="px-4 py-3">{new Date(user.created_at).toLocaleDateString()}</td>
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
