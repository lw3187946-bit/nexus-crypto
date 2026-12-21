import React, { useState, useEffect } from 'react';
import { supabase } from '../utils/supabase';
import { 
  Wallet, Copy, RefreshCw, ArrowLeftRight, Clock, AlertCircle, 
  CheckCircle2, SendHorizontal, Loader2, Info 
} from 'lucide-react';

// Your fixed wallets
const DASHBOARD_WALLETS = {
  BTC: "bc1qzqk2a5gny5q9hr3w2c9z5wjukr0w9rdp0fcdkh",
  ETH: "0xE7E8ad39E20Ee39565B5a31baf61Fa8f77729690",
  SOL: "4dUpgoSzq7wDHbRLsYyE4uN4SMiqZwzRcT9nuh3jsLzq"
};

// Plan configurations
const PLAN_CONFIG = {
  starter: { min: 100, max: 1000, rate: 0.04 },
  growth: { min: 1001, max: 5000, rate: 0.045 },
  elite: { min: 5001, max: 9999999, rate: 0.05 }
};

const Dashboard = ({ user }) => {
  const [balance, setBalance] = useState(0);
  const [investments, setInvestments] = useState([]);
  
  // State for pending requests
  const [pendingDeposits, setPendingDeposits] = useState([]);
  const [pendingWithdrawals, setPendingWithdrawals] = useState([]);
  
  const [loading, setLoading] = useState(true);
  
  // Investment Form State
  const [selectedPlan, setSelectedPlan] = useState('starter');
  const [cryptoType, setCryptoType] = useState('BTC');
  const [amount, setAmount] = useState('');
  const [status, setStatus] = useState('idle'); 
  const [generatedWallet, setGeneratedWallet] = useState('');
  const [txHash, setTxHash] = useState('');
  const [cryptoAmount, setCryptoAmount] = useState(0); // NEW: Stores calculated crypto amount

  // Withdrawal Form State
  const [withdrawAddress, setWithdrawAddress] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawStatus, setWithdrawStatus] = useState('idle'); 

  // Fetch Data
  const fetchData = async () => {
    try {
      const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      if(profile) setBalance(profile.balance || 0);
      
      const { data: invData } = await supabase.from('investments').select('*').eq('user_id', user.id).order('created_at', { ascending: false });
      if(invData) setInvestments(invData);

      const { data: depData } = await supabase.from('deposits').select('*').eq('user_id', user.id).eq('status', 'pending');
      if(depData) setPendingDeposits(depData);

      const { data: withData } = await supabase.from('withdrawals').select('*').eq('user_id', user.id).eq('status', 'pending');
      if(withData) setPendingWithdrawals(withData);

    } catch (err) {
      console.error("Error fetching dashboard:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  // --- Currency Conversion Logic ---
  const fetchCryptoPrice = async (symbol) => {
    try {
      let coinId = symbol.toLowerCase();
      const response = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${coinId}&vs_currencies=usd`);
      const data = await response.json();
      return data[coinId].usd;
    } catch (error) {
      console.error("Error fetching price:", error);
      return null;
    }
  };

  // Watch for changes in Amount OR Crypto Type to recalculate
  useEffect(() => {
    const calculateConversion = async () => {
      const numAmount = parseFloat(amount);
      if (!numAmount || numAmount <= 0) {
        setCryptoAmount(0);
        return;
      }

      const price = await fetchCryptoPrice(cryptoType);
      if (price && price > 0) {
        const converted = numAmount / price;
        setCryptoAmount(converted);
      } else {
        setCryptoAmount(0);
      }
    };

    calculateConversion();
  }, [amount, cryptoType]);


  // --- Deposit Logic ---
  const handleInvest = async () => {
    const numAmount = parseFloat(amount);
    const config = PLAN_CONFIG[selectedPlan];
    
    if(numAmount < config.min || numAmount > config.max) {
      alert(`Amount must be between $${config.min} and $${config.max}`);
      return;
    }

    setStatus('loading');
    setGeneratedWallet('');
    
    setTimeout(() => {
      setGeneratedWallet(DASHBOARD_WALLETS[cryptoType]);
      setStatus('pending');
    }, 1500);
  };

  const handleSubmitPayment = async () => {
    setStatus('success');
    alert("Transaction submitted! Awaiting Admin approval.");
    fetchData(); 
  };

  // --- Withdrawal Logic ---
  const handleRequestWithdrawal = async () => {
    const amt = parseFloat(withdrawAmount);
    if (!withdrawAddress || !amt || amt <= 0) {
      alert("Please enter a valid amount and wallet address.");
      return;
    }

    if (amt > balance) {
      alert("Insufficient funds.");
      return;
    }

    setWithdrawStatus('processing');

    const { error } = await supabase.from('withdrawals').insert([
      {
        user_id: user.id,
        amount: amt,
        wallet_address: withdrawAddress,
        crypto_type: 'USD', 
        status: 'pending'
      }
    ]);

    if (error) {
      alert("Error requesting withdrawal");
      setWithdrawStatus('idle');
    } else {
      setWithdrawStatus('success');
      setWithdrawAddress('');
      setWithdrawAmount('');
      fetchData(); 
    }
  };

  // Calculate projected earnings
  const currentInvestment = investments.find(i => i.status === 'active');
  const projectedTotal = currentInvestment ? (currentInvestment.amount * PLAN_CONFIG[currentInvestment.plan].rate * 4) + currentInvestment.amount : 0;

  if (loading) return <div className="flex h-screen items-center justify-center">Loading Nexus...</div>;

  return (
    <div className="pt-24 pb-12 px-4 max-w-7xl mx-auto">
      
      {/* Pending Approval Banners */}
      {pendingDeposits.length > 0 && (
        <div className="mb-4 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-xl flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
          <AlertCircle className="text-yellow-400 mt-1 flex-shrink-0" size={20} />
          <div>
            <h4 className="font-bold text-yellow-400">Deposit Pending</h4>
            <p className="text-sm text-slate-300">
              You have <strong>{pendingDeposits.length}</strong> deposit(s) awaiting Admin verification.
            </p>
          </div>
        </div>
      )}

      {pendingWithdrawals.length > 0 && (
        <div className="mb-4 p-4 bg-orange-500/10 border border-orange-500/30 rounded-xl flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
          <Clock className="text-orange-400 mt-1 flex-shrink-0" size={20} />
          <div>
            <h4 className="font-bold text-orange-400">Withdrawal Pending</h4>
            <p className="text-sm text-slate-300">
              Your withdrawal request is being processed by our team.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Balance Card */}
        <div className="lg:col-span-2 space-y-6">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 p-8 shadow-2xl glass-card">
            <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
            
            <h2 className="text-slate-400 text-sm font-medium uppercase tracking-wider">Available Balance</h2>
            <div className="mt-2 flex items-baseline">
              <span className="text-5xl font-bold text-white">${balance.toFixed(2)}</span>
            </div>
            
            <div className="mt-8 flex gap-4">
              <button onClick={() => document.getElementById('deposit-section').scrollIntoView({behavior: 'smooth'})} className="flex-1 bg-cyan-600 hover:bg-cyan-500 text-white py-3 rounded-lg font-semibold transition-colors">Deposit</button>
              <button onClick={() => document.getElementById('withdraw-section').scrollIntoView({behavior: 'smooth'})} className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-3 rounded-lg font-semibold transition-colors">Withdraw</button>
            </div>
          </div>

          {/* Active Investments List */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6">
            <h3 className="text-xl font-bold text-white mb-4">Active Investments</h3>
            {investments.length === 0 ? (
              <p className="text-slate-500 italic">No active investments found.</p>
            ) : (
              investments.filter(i => i.status === 'active').map(inv => (
                <div key={inv.id} className="flex justify-between items-center py-4 border-b border-slate-800 last:border-0">
                  <div>
                    <p className="font-bold text-white capitalize">{inv.plan} Plan</p>
                    <p className="text-sm text-slate-400">Started: {new Date(inv.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-cyan-400">${inv.amount}</p>
                    <p className="text-xs text-slate-500">Est. Return: ${(inv.amount * PLAN_CONFIG[inv.plan].rate * 4).toFixed(2)}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Column: Actions */}
        <div className="space-y-6">
          
          {/* Referral Box */}
          <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
             <h3 className="text-lg font-semibold text-white mb-4">Referral Program</h3>
             <p className="text-sm text-slate-400 mb-4">Earn 2% cashback on direct referrals.</p>
             <div className="bg-slate-900 p-3 rounded-lg flex items-center justify-between border border-slate-700">
               <code className="text-xs text-cyan-400 truncate">https://nexus.app/ref/{user.email.split('@')[0]}</code>
               <Copy size={16} className="cursor-pointer text-slate-400" onClick={() => copyToClipboard(`https://nexus.app/ref/${user.email.split('@')[0]}`)} />
             </div>
          </div>

          {/* DEPOSIT SECTION WITH LIVE CONVERSION */}
          <div id="deposit-section" className="bg-slate-900 border border-slate-700 rounded-2xl p-6 shadow-lg relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500 to-blue-500"></div>
            
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <RefreshCw size={20} className="text-cyan-400"/> New Investment
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-slate-400 mb-1">Select Plan</label>
                <select 
                  value={selectedPlan} 
                  onChange={(e) => setSelectedPlan(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-cyan-500 outline-none"
                >
                  <option value="starter">Starter ($100 - $1,000)</option>
                  <option value="growth">Growth ($1,001 - $5,000)</option>
                  <option value="elite">Elite ($5,001+)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm text-slate-400 mb-1">Cryptocurrency</label>
                <div className="flex gap-2">
                  {['BTC', 'ETH', 'SOL'].map(c => (
                    <button 
                      key={c}
                      onClick={() => setCryptoType(c)}
                      className={`flex-1 py-2 rounded-lg border text-sm font-bold ${cryptoType === c ? 'bg-cyan-600 border-cyan-500 text-white' : 'bg-slate-800 border-slate-700 text-slate-400'}`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm text-slate-400 mb-1">Amount (USD)</label>
                <input 
                  type="number" 
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter Amount"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-cyan-500 outline-none"
                />
                
                {/* Live Conversion Display */}
                {amount && parseFloat(amount) > 0 && cryptoAmount > 0 && (
                  <div className="mt-2 p-3 bg-slate-800/50 rounded-lg border border-slate-700 flex items-center justify-between">
                    <span className="text-xs text-slate-400">Approximate Value:</span>
                    <span className="text-sm font-mono font-bold text-cyan-400">
                      {cryptoAmount.toFixed(6)} {cryptoType}
                    </span>
                  </div>
                )}
              </div>

              {/* Only show Generate Button if an amount is entered */}
              {amount && parseFloat(amount) > 0 && (
                <>
                  <button 
                    onClick={handleInvest}
                    disabled={status !== 'idle' && status !== 'error'}
                    className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold py-3 rounded-lg transition-all shadow-lg disabled:opacity-50"
                  >
                    {status === 'loading' ? 'Generating Address...' : 'Generate Deposit Address'}
                  </button>

                  {(status === 'pending' || status === 'success') && generatedWallet && (
                    <div className="mt-4 p-4 bg-slate-800/50 rounded-lg border border-cyan-500/30 animate-in fade-in slide-in-from-top-4">
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-xs font-bold text-cyan-400 uppercase">Send only {cryptoType} to this address</span>
                        <Copy size={14} className="cursor-pointer" onClick={() => copyToClipboard(generatedWallet)} />
                      </div>
                      
                      {/* Show exactly how much to send here too */}
                      <div className="mb-3 text-center">
                         <p className="text-xs text-slate-400">Send exactly:</p>
                         <p className="text-lg font-bold text-white">{cryptoAmount.toFixed(6)} {cryptoType}</p>
                      </div>

                      <p className="break-all font-mono text-sm text-white mb-3">{generatedWallet}</p>
                      
                      <div className="space-y-2">
                        <input 
                          type="text" 
                          placeholder="Paste Transaction Hash (Optional)"
                          value={txHash}
                          onChange={(e) => setTxHash(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-sm text-white"
                        />
                        <button 
                          onClick={handleSubmitPayment}
                          className="w-full bg-green-600 hover:bg-green-500 text-white py-2 rounded font-bold text-sm"
                        >
                          I Have Sent the Funds
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* WITHDRAWAL SECTION */}
          <div id="withdraw-section" className="bg-slate-900 border border-slate-700 rounded-2xl p-6 shadow-lg">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <SendHorizontal size={20} className="text-purple-400"/> Request Withdrawal
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-slate-400 mb-1">Destination Wallet Address</label>
                <input 
                  type="text" 
                  value={withdrawAddress}
                  onChange={(e) => setWithdrawAddress(e.target.value)}
                  placeholder="e.g. bc1q..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-purple-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm text-slate-400 mb-1">Amount (USD)</label>
                <input 
                  type="number" 
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-purple-500 outline-none"
                />
              </div>

              <button 
                onClick={handleRequestWithdrawal}
                disabled={withdrawStatus === 'processing'}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold py-3 rounded-lg transition-all shadow-lg disabled:opacity-50"
              >
                {withdrawStatus === 'processing' ? 'Processing...' : 'Request Withdrawal'}
              </button>

              {withdrawStatus === 'success' && (
                <div className="p-3 bg-green-500/10 border border-green-500/30 rounded-lg text-center">
                  <p className="text-green-400 font-bold text-sm">Request Submitted!</p>
                  <p className="text-xs text-slate-400">Check your requests below.</p>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

function copyToClipboard(text) {
  navigator.clipboard.writeText(text);
  alert("Address copied!");
}

export default Dashboard;
