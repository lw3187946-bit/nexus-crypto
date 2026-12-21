import React, { useState, useEffect } from 'react';
import { supabase } from '../utils/supabase';
import { 
  Users, DollarSign, Activity, Check, X, 
  Loader2, AlertCircle, Shield, Wallet, UserX
} from 'lucide-react';

const AdminPanel = () => {
  const [users, setUsers] = useState([]);
  const [pendingDeposits, setPendingDeposits] = useState([]);
  const [pendingWithdrawals, setPendingWithdrawals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null); // ID of row being processed

  // Fetch all data on load
  const loadData = async () => {
    try {
      // Fetch Users
      const { data: u } = await supabase.from('profiles').select('*');
      
      // Fetch Pending Deposits
      const { data: d } = await supabase.from('deposits').select('*').eq('status', 'pending').order('created_at', { ascending: false });
      
      // Fetch Pending Withdrawals
      const { data: w } = await supabase.from('withdrawals').select('*').eq('status', 'pending').order('created_at', { ascending: false });

      setUsers(u || []);
      setPendingDeposits(d || []);
      setPendingWithdrawals(w || []);
    } catch (error) {
      console.error("Error loading admin data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { 
    loadData(); 
    // Refresh every 30 seconds for "live" feel
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, []);

  // Helper to update status
  const updateStatus = async (table, id, newStatus, extra = {}) => {
    setActionLoading(id);
    try {
      const { error } = await supabase.from(table).update({ status: newStatus, ...extra }).eq('id', id);
      if (error) throw error;
      
      // Optimistic UI update
      if (table === 'deposits') {
        setPendingDeposits(prev => prev.filter(item => item.id !== id));
        // If approved, add to user balance
        if (newStatus === 'approved' && extra.amount) {
           // Note: In a real app, you'd trigger a function to update profile balance here
           // For this structure, we assume the DB handles it or you do it in a separate step
        }
      } else if (table === 'withdrawals') {
        setPendingWithdrawals(prev => prev.filter(item => item.id !== id));
      }
    } catch (err) {
      alert("Failed to update status: " + err.message);
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) return (
    <div className="flex h-screen items-center justify-center bg-slate-950">
      <Loader2 className="animate-spin text-cyan-500" size={48} />
    </div>
  );

  return (
    <div className="pt-24 pb-12 px-4 max-w-7xl mx-auto min-h-screen">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-white flex items-center gap-3">
          <Shield className="text-cyan-400" /> Admin Control Center
        </h1>
        <button onClick={loadData} className="text-sm text-slate-400 hover:text-white flex items-center gap-2">
          <Activity size={16} /> Refresh Data
        </button>
      </div>
      
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <StatCard icon={<Users />} label="Total Users" value={users.length} color="blue" />
        <StatCard icon={<DollarSign />} label="Pending Deposits" value={pendingDeposits.length} color="green" />
        <StatCard icon={<Wallet />} label="Pending Withdrawals" value={pendingWithdrawals.length} color="purple" />
        <StatCard icon={<AlertCircle />} label="System Status" value="Operational" color="cyan" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Pending Deposits */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2 border-b border-slate-800 pb-4">
            <Check className="text-green-400"/> Incoming Payments
          </h2>
          
          {pendingDeposits.length === 0 ? (
            <EmptyState message="No pending deposits." />
          ) : (
            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
              {pendingDeposits.map(dep => (
                <DepositRow 
                  key={dep.id} 
                  dep={dep} 
                  loading={actionLoading === dep.id}
                  onApprove={() => updateStatus('deposits', dep.id, 'approved')}
                  onReject={() => updateStatus('deposits', dep.id, 'rejected')}
                />
              ))}
            </div>
          )}
        </div>

        {/* Pending Withdrawals */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2 border-b border-slate-800 pb-4">
            <Activity className="text-purple-400"/> Outgoing Payouts
          </h2>
          
          {pendingWithdrawals.length === 0 ? (
            <EmptyState message="No pending withdrawals." />
          ) : (
            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
              {pendingWithdrawals.map(withd => (
                <WithdrawalRow 
                  key={withd.id} 
                  withd={withd} 
                  loading={actionLoading === withd.id}
                  onProcess={() => updateStatus('withdrawals', withd.id, 'paid')}
                  onFail={() => updateStatus('withdrawals', withd.id, 'failed')}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* User Management Section */}
      <div className="mt-8 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
          <Users className="text-blue-400"/> Registered Users ({users.length})
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="text-slate-400 text-sm border-b border-slate-800">
                <th className="p-3">Email</th>
                <th className="p-3">Full Name</th>
                <th className="p-3">Balance</th>
                <th className="p-3">Joined</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                  <td className="p-3 text-white font-mono text-sm">{u.email}</td>
                  <td className="p-3 text-slate-300 text-sm">{u.full_name || 'N/A'}</td>
                  <td className="p-3 text-green-400 font-bold">${(u.balance || 0).toFixed(2)}</td>
                  <td className="p-3 text-slate-500 text-xs">{new Date(u.created_at).toLocaleDateString()}</td>
                  <td className="p-3">
                    <button 
                      onClick={() => toggleSuspend(u.id)}
                      className={`p-2 rounded-lg transition-colors ${u.is_suspended ? 'bg-red-500/20 text-red-400' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
                      title={u.is_suspended ? "Unsuspend User" : "Suspend User"}
                    >
                      {u.is_suspended ? <UserX size={16} /> : <Shield size={16} />}
                    </button>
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

// --- Sub Components ---

const StatCard = ({ icon, label, value, color }) => {
  const colors = {
    blue: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    green: 'bg-green-500/10 text-green-400 border-green-500/20',
    purple: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    cyan: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
  };

  return (
    <div className={`p-6 rounded-xl border ${colors[color]} backdrop-blur-sm`}>
      <div className="flex items-center gap-4">
        <div className="p-3 bg-slate-900/50 rounded-lg">{icon}</div>
        <div>
          <p className="text-sm opacity-70">{label}</p>
          <p className="text-2xl font-bold">{value}</p>
        </div>
      </div>
    </div>
  );
};

const EmptyState = ({ message }) => (
  <div className="flex flex-col items-center justify-center py-12 text-slate-500">
    <div className="mb-2 opacity-50"><Activity size={32} /></div>
    <p>{message}</p>
  </div>
);

const DepositRow = ({ dep, loading, onApprove, onReject }) => (
  <div className="flex items-center justify-between p-4 bg-slate-800/50 rounded-xl border border-slate-700/50 hover:border-cyan-500/30 transition-all group">
    <div className="flex-1 min-w-0 mr-4">
      <div className="flex items-center gap-2 mb-1">
        <span className="font-bold text-white truncate">{dep.user_email || 'User ID: ' + dep.user_id}</span>
        <span className="px-2 py-0.5 rounded text-xs bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">Pending</span>
      </div>
      <div className="flex items-center gap-3 text-sm">
        <span className="text-slate-400">Amount:</span>
        <span className="font-mono text-white font-bold">${dep.amount}</span>
        <span className="text-slate-500">|</span>
        <span className="text-slate-400">Token:</span>
        <span className="text-cyan-400 font-bold">{dep.crypto_type}</span>
      </div>
      {dep.tx_hash && (
        <div className="mt-2 text-xs text-slate-500 font-mono break-all">
          TX: {dep.tx_hash}
        </div>
      )}
    </div>
    
    <div className="flex gap-2">
      <ActionButton onClick={onApprove} disabled={loading} variant="success" icon={<Check size={16} />} tooltip="Approve & Credit Balance" />
      <ActionButton onClick={onReject} disabled={loading} variant="danger" icon={<X size={16} />} tooltip="Reject Deposit" />
    </div>
  </div>
);

const WithdrawalRow = ({ withd, loading, onProcess, onFail }) => (
  <div className="flex items-center justify-between p-4 bg-slate-800/50 rounded-xl border border-slate-700/50 hover:border-purple-500/30 transition-all">
    <div className="flex-1 min-w-0 mr-4">
      <div className="flex items-center gap-2 mb-1">
        <span className="font-bold text-white truncate">{withd.user_email || 'User ID: ' + withd.user_id}</span>
        <span className="px-2 py-0.5 rounded text-xs bg-orange-500/20 text-orange-400 border border-orange-500/30">Processing</span>
      </div>
      <div className="flex items-center gap-3 text-sm">
        <span className="text-slate-400">To:</span>
        <code className="text-xs text-slate-300 bg-slate-900 px-1 rounded break-all max-w-[150px]">{withd.wallet_address}</code>
      </div>
      <div className="mt-1 text-xs text-slate-500">
        Requested: ${withd.amount}
      </div>
    </div>
    
    <div className="flex gap-2">
      <ActionButton onClick={onProcess} disabled={loading} variant="success" icon={<Wallet size={16} />} tooltip="Mark as Paid" />
      <ActionButton onClick={onFail} disabled={loading} variant="danger" icon={<X size={16} />} tooltip="Cancel/Pending" />
    </div>
  </div>
);

const ActionButton = ({ onClick, disabled, variant, icon, tooltip }) => {
  const styles = {
    success: "bg-green-600 hover:bg-green-500 text-white",
    danger: "bg-red-600 hover:bg-red-500 text-white",
  };

  return (
    <button 
      onClick={onClick}
      disabled={disabled}
      className={`p-2 rounded-lg transition-all ${styles[variant]} disabled:opacity-50 disabled:cursor-not-allowed`}
      title={tooltip}
    >
      {disabled ? <Loader2 size={16} className="animate-spin" /> : icon}
    </button>
  );
};

const toggleSuspend = async (userId) => {
  // Simple toggle logic - in production, you might want a more complex state
  const confirmToggle = window.confirm("Are you sure you want to change the suspension status for this user?");
  if (!confirmToggle) return;

  try {
    // First get current status
    const { data: currentUser } = await supabase.from('profiles').select('is_suspended').eq('id', userId).single();
    const newStatus = !currentUser?.is_suspended;
    
    await supabase.from('profiles').update({ is_suspended: newStatus }).eq('id', userId);
    alert(`User ${newStatus ? 'suspended' : 'unsuspended'}`);
    // Reload data
    window.location.reload(); 
  } catch (err) {
    alert("Error updating user");
  }
};

export default AdminPanel;
