import React, { useState, useEffect } from 'react';
import { supabase } from '../utils/supabase';
import { 
  Users, DollarSign, Activity, Check, X, ShieldCheck, 
  Plus, Minus, AlertTriangle, Loader2, Search, Filter 
} from 'lucide-react';

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState('users'); // users, deposits, withdrawals
  
  // Data States
  const [users, setUsers] = useState([]);
  const [deposits, setDeposits] = useState([]);
  const [withdrawals, setWithdrawals] = useState([]);
  
  // Modal State for User Actions
  const [selectedUser, setSelectedUser] = useState(null);
  const [adjustAmount, setAdjustAmount] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [notification, setNotification] = useState(null);

  // Fetch All Data
  const loadData = async () => {
    try {
      // 1. Get Users (Profiles)
      const { data: uData, error: uErr } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
      if (!uErr) setUsers(uData || []);

      // 2. Get Pending Deposits
      const { data: dData, error: dErr } = await supabase.from('deposits').select('*').eq('status', 'pending').order('created_at', { ascending: false });
      if (!dErr) setDeposits(dData || []);

      // 3. Get Pending Withdrawals
      const { data: wData, error: wErr } = await supabase.from('withdrawals').select('*').eq('status', 'pending').order('created_at', { ascending: false });
      if (!wErr) setWithdrawals(wData || []);

    } catch (err) {
      showNotification("Error loading data", "error");
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Helper: Show Notification
  const showNotification = (msg, type = 'success') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3000);
  };

  // --- Actions ---

  // Toggle User Suspension
  const toggleSuspend = async (userId, currentStatus) => {
    const newStatus = currentStatus === 'suspended' ? 'active' : 'suspended';
    const { error } = await supabase.from('profiles').update({ status: newStatus }).eq('id', userId);
    
    if (!error) {
      showNotification(`User ${newStatus === 'suspended' ? 'suspended' : 'unsuspended'}`);
      loadData();
    } else {
      showNotification("Failed to update user status", "error");
    }
  };

  // Approve Deposit (Credits Balance)
  const approveDeposit = async (depositId, amountUsd, userId) => {
    setIsProcessing(true);
    try {
      // 1. Update Deposit Status
      await supabase.from('deposits').update({ status: 'approved' }).eq('id', depositId);
      
      // 2. Update User Balance
      const { data: profile, error: fetchErr } = await supabase.from('profiles').select('balance').eq('id', userId).single();
      if (fetchErr) throw fetchErr;

      const newBalance = (parseFloat(profile.balance) + parseFloat(amountUsd)).toFixed(2);
      await supabase.from('profiles').update({ balance: newBalance }).eq('id', userId);

      showNotification("Deposit approved! Balance updated.");
      loadData();
    } catch (err) {
      showNotification("Error processing deposit", "error");
    } finally {
      setIsProcessing(false);
    }
  };

  // Reject Deposit
  const rejectDeposit = async (depositId) => {
    await supabase.from('deposits').update({ status: 'rejected' }).eq('id', depositId);
    showNotification("Deposit rejected.");
    loadData();
  };

  // Process Withdrawal (Pay User)
  const processWithdrawal = async (withdrawalId, amount, userId) => {
    setIsProcessing(true);
    try {
      // 1. Update Withdrawal Status
      await supabase.from('withdrawals').update({ status: 'paid' }).eq('id', withdrawalId);
      
      // 2. Deduct from User Balance
      const { data: profile } = await supabase.from('profiles').select('balance').eq('id', userId).single();
      const newBalance = Math.max(0, (parseFloat(profile.balance) - parseFloat(amount)).toFixed(2));
      await supabase.from('profiles').update({ balance: newBalance }).eq('id', userId);

      showNotification("Withdrawal marked as paid!");
      loadData();
    } catch (err) {
      showNotification("Error updating balance", "error");
    } finally {
      setIsProcessing(false);
    }
  };

  // Manual Balance Adjustment (Add/Remove Funds)
  const adjustUserBalance = async () => {
    if (!selectedUser || !adjustAmount) return;
    setIsProcessing(true);
    
    const amount = parseFloat(adjustAmount);
    const { data: profile } = await supabase.from('profiles').select('balance').eq('id', selectedUser.id).single();
    const newBalance = (parseFloat(profile.balance) + amount).toFixed(2);
    
    await supabase.from('profiles').update({ balance: newBalance }).eq('id', selectedUser.id);
    
    showNotification(`Balance adjusted by $${amount}`);
    setSelectedUser(null);
    setAdjustAmount('');
    loadData();
    setIsProcessing(false);
  };

  // --- Render Helpers ---

  const renderStats = () => (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
      {[
        { label: 'Total Users', value: users.length, icon: <Users />, color: 'text-blue-400', bg: 'bg-blue-500/10' },
        { label: 'Pending Deposits', value: deposits.length, icon: <DollarSign />, color: 'text-green-400', bg: 'bg-green-500/10' },
        { label: 'Pending Withdrawals', value: withdrawals.length, icon: <Activity />, color: 'text-purple-400', bg: 'bg-purple-500/10' },
        { label: 'System Health', value: 'Operational', icon: <ShieldCheck />, color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
      ].map((stat, idx) => (
        <div key={idx} className="bg-slate-800 p-6 rounded-xl border border-slate-700 flex items-center gap-4 hover:border-slate-600 transition-colors">
          <div className={`p-3 rounded-lg ${stat.bg} ${stat.color}`}>{stat.icon}</div>
          <div>
            <p className="text-slate-400 text-sm">{stat.label}</p>
            <p className="text-2xl font-bold text-white">{stat.value}</p>
          </div>
        </div>
      ))}
    </div>
  );

  const renderUsers = () => (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
      <div className="p-4 border-b border-slate-800 flex justify-between items-center">
        <h3 className="text-lg font-bold text-white">User Management</h3>
        <div className="relative">
          <Search size={16} className="absolute left-3 top-3 text-slate-500" />
          <input 
            type="text" 
            placeholder="Search users..." 
            className="bg-slate-800 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-sm text-white focus:ring-2 focus:ring-cyan-500 outline-none"
          />
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-400">
          <thead className="bg-slate-800/50 text-xs uppercase font-semibold text-slate-300">
            <tr>
              <th className="px-6 py-3">User</th>
              <th className="px-6 py-3">Email</th>
              <th className="px-6 py-3">Balance</th>
              <th className="px-6 py-3">Status</th>
              <th className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {users.map(user => (
              <tr key={user.id} className="hover:bg-slate-800/30 transition-colors">
                <td className="px-6 py-4 font-medium text-white">{user.full_name || 'N/A'}</td>
                <td className="px-6 py-4">{user.email}</td>
                <td className="px-6 py-4 font-mono text-cyan-400">${parseFloat(user.balance || 0).toFixed(2)}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-bold ${user.status === 'suspended' ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'}`}>
                    {user.status || 'active'}
                  </span>
                </td>
                <td className="px-6 py-4 text-right space-x-2">
                  <button 
                    onClick={() => toggleSuspend(user.id, user.status)}
                    className={`p-2 rounded-lg transition-colors ${user.status === 'suspended' ? 'bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}
                    title={user.status === 'suspended' ? "Unsuspend" : "Suspend"}
                  >
                    {user.status === 'suspended' ? <AlertTriangle size={16} /> : <ShieldCheck size={16} />}
                  </button>
                  <button 
                    onClick={() => { setSelectedUser(user); setAdjustAmount(''); }}
                    className="p-2 bg-cyan-600/20 text-cyan-400 rounded-lg hover:bg-cyan-600/30"
                    title="Adjust Balance"
                  >
                    <Plus size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderTransactions = (data, type) => (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
      <div className="p-4 border-b border-slate-800">
        <h3 className="text-lg font-bold text-white capitalize">{type} Management</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-400">
          <thead className="bg-slate-800/50 text-xs uppercase font-semibold text-slate-300">
            <tr>
              <th className="px-6 py-3">User</th>
              <th className="px-6 py-3">Amount</th>
              <th className="px-6 py-3">Details</th>
              <th className="px-6 py-3">TX Hash</th>
              <th className="px-6 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {data.length === 0 && <tr><td colSpan="5" className="px-6 py-8 text-center italic">No pending {type}</td></tr>}
            {data.map(item => (
              <tr key={item.id} className="hover:bg-slate-800/30">
                <td className="px-6 py-4 font-medium text-white">{item.user_email || item.user_id.slice(0,8)}</td>
                <td className="px-6 py-4 font-mono text-white">${item.amount_usd || item.amount}</td>
                <td className="px-6 py-4">{item.crypto_type || 'USD'}</td>
                <td className="px-6 py-4 max-w-xs truncate text-xs font-mono text-slate-500">{item.tx_hash || '-'}</td>
                <td className="px-6 py-4 text-right space-x-2">
                  {type === 'deposits' ? (
                    <>
                      <button onClick={() => approveDeposit(item.id, item.amount_usd, item.user_id)} className="p-2 bg-green-600 hover:bg-green-500 text-white rounded"><Check size={16}/></button>
                      <button onClick={() => rejectDeposit(item.id)} className="p-2 bg-red-600 hover:bg-red-500 text-white rounded"><X size={16}/></button>
                    </>
                  ) : (
                    <button onClick={() => processWithdrawal(item.id, item.amount, item.user_id)} className="p-2 bg-blue-600 hover:bg-blue-500 text-white rounded"><Check size={16}/></button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="pt-24 pb-12 px-4 max-w-7xl mx-auto min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Admin Control Center</h1>
        <p className="text-slate-400">Manage users, investments, and payouts.</p>
      </div>

      {renderStats()}

      {/* Tabs */}
      <div className="flex space-x-1 bg-slate-900 p-1 rounded-lg w-fit mb-6 border border-slate-800">
        {[
          { id: 'users', label: 'Users', icon: <Users size={16} /> },
          { id: 'deposits', label: 'Deposits', icon: <DollarSign size={16} /> },
          { id: 'withdrawals', label: 'Withdrawals', icon: <Activity size={16} /> },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
              activeTab === tab.id 
                ? 'bg-cyan-600 text-white shadow-lg' 
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="space-y-6">
        {activeTab === 'users' && renderUsers()}
        {activeTab === 'deposits' && renderTransactions(deposits, 'deposits')}
        {activeTab === 'withdrawals' && renderTransactions(withdrawals, 'withdrawals')}
      </div>

      {/* Notification Toast */}
      {notification && (
        <div className={`fixed bottom-4 right-4 px-6 py-3 rounded-lg shadow-xl border flex items-center gap-3 z-50 animate-in slide-in-from-bottom-5 ${
          notification.type === 'error' ? 'bg-red-900/90 border-red-700 text-red-100' : 'bg-green-900/90 border-green-700 text-green-100'
        }`}>
          {notification.type === 'error' ? <AlertTriangle size={18} /> : <Check size={18} />}
          <span className="font-medium">{notification.msg}</span>
        </div>
      )}

      {/* Balance Adjustment Modal */}
      {selectedUser && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 w-full max-w-md shadow-2xl">
            <h3 className="text-xl font-bold text-white mb-4">Adjust Balance</h3>
            <p className="text-slate-400 mb-4">User: <span className="text-white font-mono">{selectedUser.email}</span></p>
            
            <div className="flex gap-2 mb-4">
              <input 
                type="number" 
                value={adjustAmount}
                onChange={(e) => setAdjustAmount(e.target.value)}
                placeholder="Amount (+/-)"
                className="flex-1 bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-cyan-500 outline-none"
              />
              <button 
                onClick={() => setAdjustAmount(prev => prev === '' ? '-100' : '-'+Math.abs(parseFloat(prev)))}
                className="px-3 bg-slate-800 border border-slate-700 rounded-lg text-red-400 hover:bg-slate-700"
              >
                <Minus size={20} />
              </button>
            </div>

            <div className="flex gap-3">
              <button 
                onClick={() => setSelectedUser(null)}
                className="flex-1 bg-slate-800 hover:bg-slate-700 text-white py-3 rounded-lg font-medium transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={adjustUserBalance}
                disabled={isProcessing}
                className="flex-1 bg-cyan-600 hover:bg-cyan-500 text-white py-3 rounded-lg font-bold transition-colors flex justify-center items-center"
              >
                {isProcessing ? <Loader2 className="animate-spin" /> : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
