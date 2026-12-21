import React, { useState, useEffect } from 'react';
import { supabase } from '../utils/supabase';
import { ADMIN_EMAILS } from '../config';
import { Check, X, Users, DollarSign, Activity, ArrowRightLeft, Loader2, ChevronRight, Eye } from 'lucide-react';

const AdminPanel = () => {
  const [users, setUsers] = useState([]);
  const [pendingDeposits, setPendingDeposits] = useState([]);
  const [pendingWithdrawals, setPendingWithdrawals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null); // For viewing referral tree

  // Check if logged in user is admin
  useEffect(() => {
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user && ADMIN_EMAILS.includes(user.email)) {
        setIsAuthorized(true);
      } else {
        window.location.href = '/dashboard'; 
      }
    };
    checkAuth();
  }, []);

  const loadData = async () => {
    try {
      const { data: u } = await supabase.from('profiles').select('*');
      const { data: d } = await supabase.from('deposits').select('*').eq('status', 'pending');
      const { data: w } = await supabase.from('withdrawals').select('*').eq('status', 'pending');
      
      setUsers(u || []);
      setPendingDeposits(d || []);
      setPendingWithdrawals(w || []);
      setLoading(false);
    } catch (err) {
      console.error("Error loading admin data", err);
    }
  };

  useEffect(() => { 
    if (isAuthorized) loadData(); 
  }, [isAuthorized]);

  const updateStatus = async (table, id, status, extra = {}) => {
    await supabase.from(table).update({ status, ...extra }).eq('id', id);
    loadData();
  };

  const approveDeposit = async (deposit) => {
    await supabase.from('deposits').update({ status: 'approved' }).eq('id', deposit.id);
    await supabase.from('investments').insert([{
      user_id: deposit.user_id,
      plan: 'starter', 
      amount: deposit.amount,
      status: 'active',
      created_at: new Date().toISOString()
    }]);

    const { data: profile } = await supabase.from('profiles').select('balance').eq('id', deposit.user_id).single();
    const newBalance = (profile.balance || 0) + deposit.amount;
    await supabase.from('profiles').update({ balance: newBalance }).eq('id', deposit.user_id);

    loadData();
  };

  // Helper to get direct referrals for a specific user
  const getReferrals = async (userId) => {
    const { data } = await supabase.from('profiles').select('*').eq('referred_by', userId);
    return data || [];
  };

  const toggleUserView = async (user) => {
    if (selectedUser?.id === user.id) {
      setSelectedUser(null); // Close view
    } else {
      const referrals = await getReferrals(user.id);
      setSelectedUser({ ...user, referrals });
    }
  };

  if (!isAuthorized) return <div className="flex h-screen items-center justify-center text-white">Loading...</div>;
  if (loading) return <div className="flex h-screen items-center justify-center"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="pt-24 pb-12 px-4 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold text-white mb-8">Admin Control Center</h1>
      
      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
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
      </div>

      {/* Main User List & Referral Tree */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 mb-8">
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2"><Eye className="text-cyan-400"/> User Management & Referrals</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="text-slate-400 text-sm border-b border-slate-700">
                <th className="p-3">Name</th>
                <th className="p-3">Email</th>
                <th className="p-3">Referred By</th>
                <th className="p-3">Balance</th>
                <th className="p-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <React.Fragment key={user.id}>
                  <tr className={`border-b border-slate-800 hover:bg-slate-800/50 ${selectedUser?.id === user.id ? 'bg-slate-800' : ''}`}>
                    <td className="p-3 font-medium text-white">{user.full_name || 'N/A'}</td>
                    <td className="p-3 text-slate-300">{user.email}</td>
                    <td className="p-3 text-slate-400 text-xs">
                      {user.referred_by ? (
                        <span className="text-cyan-400 cursor-pointer hover:underline" onClick={() => toggleUserView(users.find(u => u.id === user.referred_by))}>
                          View Sponsor
                        </span>
                      ) : <span>-</span>}
                    </td>
                    <td className="p-3 text-green-400 font-mono">${(user.balance || 0).toFixed(2)}</td>
                    <td className="p-3">
                      <button 
                        onClick={() => toggleUserView(user)}
                        className="text-xs bg-slate-700 hover:bg-slate-600 px-2 py-1 rounded text-white"
                      >
                        {selectedUser?.id === user.id ? 'Close' : 'View Network'}
                      </button>
                    </td>
                  </tr>
                  
                  {/* Expanded Referral Tree */}
                  {selectedUser?.id === user.id && (
                    <tr className="bg-slate-800/80 animate-in slide-in-from-top-2">
                      <td colSpan="5" className="p-4">
                        <div className="ml-4 border-l-2 border-cyan-500 pl-4 space-y-2">
                          <h4 className="text-sm font-bold text-cyan-400 mb-2">Direct Referrals ({user.referrals?.length || 0})</h4>
                          {user.referrals && user.referrals.length > 0 ? (
                            user.referrals.map(ref => (
                              <div key={ref.id} className="flex items-center justify-between bg-slate-900 p-2 rounded border border-slate-700">
                                <div className="flex items-center gap-2">
                                  <ChevronRight size={14} className="text-slate-500"/>
                                  <span className="text-sm font-medium text-white">{ref.full_name}</span>
                                  <span className="text-xs text-slate-500 ml-2">{ref.email}</span>
                                </div>
                                <span className="text-xs bg-slate-700 px-2 py-1 rounded text-slate-300">
                                  Balance: ${(ref.balance || 0).toFixed(2)}
                                </span>
                              </div>
                            ))
                          ) : (
                            <p className="text-sm text-slate-500 italic">No direct referrals found.</p>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pending Deposits Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2"><Check className="text-green-400"/> Approve Deposits</h2>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {pendingDeposits.length === 0 && <p className="text-slate-500 text-sm">No pending deposits.</p>}
            {pendingDeposits.map(dep => (
              <div key={dep.id} className="flex justify-between items-center bg-slate-800 p-3 rounded-lg">
                <div>
                  <p className="text-sm font-bold text-white">{dep.user_id.substring(0, 8)}... <span className="text-xs text-slate-400">(ID)</span></p>
                  <p className="text-xs text-slate-400">${dep.amount} in {dep.crypto_type}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => approveDeposit(dep)} className="p-2 bg-green-600 rounded hover:bg-green-500" title="Approve & Invest"><Check size={16}/></button>
                  <button onClick={() => updateStatus('deposits', dep.id, 'rejected')} className="p-2 bg-red-600 rounded hover:bg-red-500"><X size={16}/></button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Pending Withdrawals */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2"><Activity className="text-purple-400"/> Process Withdrawals</h2>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {pendingWithdrawals.length === 0 && <p className="text-slate-500 text-sm">No pending withdrawals.</p>}
            {pendingWithdrawals.map(withd => (
              <div key={withd.id} className="flex justify-between items-center bg-slate-800 p-3 rounded-lg">
                <div>
                  <p className="text-sm font-bold text-white">{withd.user_id.substring(0, 8)}...</p>
                  <p className="text-xs text-slate-400">To: {withd.wallet_address}</p>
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
    </div>
  );
};

export default AdminPanel;
