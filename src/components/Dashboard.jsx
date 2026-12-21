import React, { useState, useEffect } from 'react';
import { supabase } from '../utils/supabase';
import { Wallet, Copy, RefreshCw, ArrowLeftRight, Clock, AlertCircle, Globe, TrendingUp } from 'lucide-react';

// --- CONFIGURATION ---
const DASHBOARD_WALLETS = {
  BTC: "bc1qzqk2a5gny5q9hr3w2c9z5wjukr0w9rdp0fcdkh",
  ETH: "0xE7E8ad39E20Ee39565B5a31baf61Fa8f77729690",
  SOL: "4dUpgoSzq7wDHbRLsYyE4uN4SMiqZwzRcT9nuh3jsLzq"
};

const PLAN_CONFIG = {
  starter: { min: 100, max: 1000, rate: 0.04 },
  growth: { min: 1001, max: 5000, rate: 0.045 },
  elite: { min: 5001, max: 9999999, rate: 0.05 }
};

const Dashboard = ({ user }) => {
  const [balance, setBalance] = useState(0);
  const [investments, setInvestments] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // State for Investment Form
  const [selectedPlan, setSelectedPlan] = useState('starter');
  const [cryptoType, setCryptoType] = useState('BTC');
  const [amountUSD, setAmountUSD] = useState('');
  const [status, setStatus] = useState('idle'); 
  const [generatedWallet, setGeneratedWallet] = useState('');
  const [cryptoAmount, setCryptoAmount] = useState(0);
  const [txHash, setTxHash] = useState('');
  const [referralLink, setReferralLink] = useState('');

  // Fetch Data & Prices
  const fetchData = async () => {
    try {
      const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      if(profile) setBalance(profile.balance || 0);
      
      // Generate a nice referral link format
      const shortId = Math.random().toString(36).substring(2, 8).toUpperCase();
      setReferralLink(`https://nexus.app/ref/${user.email.split('@')[0]}-${shortId}`);

      const { data: invData } = await supabase.from('investments').select('*')
        .eq('user_id', user.id)
        .eq('status', 'active')
        .order('created_at', { ascending: false });
        
      if(invData) setInvestments(invData);
    } catch (err) {
      console.error("Error fetching dashboard:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  // Live Currency Conversion Logic
  const convertCurrency = async () => {
    const numAmount = parseFloat(amountUSD);
    if (!numAmount || numAmount <= 0) return;

    setStatus('loading');
    
    try {
      // Fetch live price from CoinGecko
      const response = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${cryptoType.toLowerCase()},bitcoin&vs_currencies=usd`);
      const data = await response.json();
      
      let price = 0;
      if (cryptoType === 'BTC') price = data.bitcoin.usd;
      else if (cryptoType === 'ETH') price = data.ethereum.usd;
      else if (cryptoType === 'SOL') price = data.solana.usd;

      // Calculate Crypto Amount
      const calculatedCrypto = (numAmount / price).toFixed(8); // 8 decimals for safety
      setCryptoAmount(calculatedCrypto);
      setGeneratedWallet(DASHBOARD_WALLETS[cryptoType]);
      setStatus('pending');
      
    } catch (error) {
      console.error("API Error, using fallback prices");
      // Fallback prices if API fails
      const fallbackPrices = { BTC: 65000, ETH: 3500, SOL: 150 };
      const calcFallback = (numAmount / fallbackPrices[cryptoType]).toFixed(8);
      setCryptoAmount(calcFallback);
      setGeneratedWallet(DASHBOARD_WALLETS[cryptoType]);
      setStatus('pending');
    }
  };

  const handleInvest = () => {
    const numAmount = parseFloat(amountUSD);
    const config = PLAN_CONFIG[selectedPlan];
    
    if(numAmount < config.min || numAmount > config.max) {
      alert(`Amount must be between $${config.min} and $${config.max}`);
      return;
    }
    convertCurrency();
  };

  const handleSubmitPayment = async () => {
    setStatus('success');
    await supabase.from('deposits').insert([
      { 
        user_id: user.id, 
        amount: parseFloat(amountUSD), 
        crypto_type: cryptoType, 
        tx_hash: txHash,
        status: 'pending'
      }
    ]);
    alert("Transaction submitted! Awaiting Admin approval.");
    setTimeout(() => {
       setStatus('idle');
       setAmountUSD('');
       setTxHash('');
       setGeneratedWallet('');
       setCryptoAmount(0);
       fetchData(); 
    }, 2000);
  };

  const hasActiveInvestment = investments.length > 0;

  if (loading) return <div className="flex h-screen items-center justify-center text-cyan-400">Loading Nexus Intelligence...</div>;

  return (
    <div className="pt-24 pb-12 px-4 max-w-7xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Balance Card */}
        <div className="lg:col-span-2 space-y-6">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 p-8 shadow-2xl glass-card">
            <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
            
            <h2 className="text-slate-400 text-sm font-medium uppercase tracking-wider">Available Balance</h2>
            <div className="mt-2 flex items-baseline">
              <span className="text-5xl font-bold text-white">${balance.toFixed(2)}</span>
              <span className="ml-2 text-green-400 text-sm font-medium">Ready to Withdraw</span>
            </div>
            
            <div className="mt-8 flex gap-4">
              <button className="flex-1 bg-cyan-600 hover:bg-cyan-500 text-white py-3 rounded-lg font-semibold transition-colors">Deposit</button>
              <button className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-3 rounded-lg font-semibold transition-colors">Withdraw</button>
            </div>
          </div>

          {/* Active Investments List */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              Active Investments 
              {hasActiveInvestment && <span className="text-xs bg-green-500/20 text-green-400 px-2 py-1 rounded-full">Generating Yield</span>}
            </h3>
            
            {investments.length === 0 ? (
              <div className="text-center py-8">
                <div className="mx-auto w-12 h-12 bg-slate-800 rounded-full flex items-center justify-center mb-3">
                  <Clock size={24} className="text-slate-500" />
                </div>
                <p className="text-slate-400 font-medium">No active investments found.</p>
                <p className="text-slate-500 text-sm mt-1">Make a deposit to start earning daily returns.</p>
              </div>
            ) : (
              investments.map(inv => (
                <div key={inv.id} className="flex justify-between items-center py-4 border-b border-slate-800 last:border-0 animate-in fade-in slide-in-from-bottom-2">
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

        {/* Right Column: Invest / Actions */}
        <div className="space-y-6">
          
          {/* Professional Referral Link */}
          <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
             <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
               <Globe size={18} className="text-purple-400"/> Your Referral Link
             </h3>
             <p className="text-sm text-slate-400 mb-4">Earn 2% cashback instantly.</p>
             <div className="bg-slate-900 p-3 rounded-lg flex items-center justify-between border border-slate-700">
               <code className="text-xs text-cyan-400 truncate w-32 sm:w-auto">{referralLink}</code>
               <Copy size={16} className="cursor-pointer text-slate-400 hover:text-white" onClick={() => navigator.clipboard.writeText(referralLink)} />
             </div>
          </div>

          {/* Investment Generator with Live Conversion */}
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 shadow-lg">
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
                  value={amountUSD}
                  onChange={(e) => setAmountUSD(e.target.value)}
                  placeholder="Enter Amount"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-cyan-500 outline-none"
                />
              </div>

              <button 
                onClick={handleInvest}
                disabled={status !== 'idle' && status !== 'error'}
                className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold py-3 rounded-lg transition-all shadow-lg disabled:opacity-50"
              >
                {status === 'loading' ? 'Fetching Live Rates...' : 'Calculate & Get Address'}
              </button>

              {/* Generated Address Display */}
              {(status === 'pending' || status === 'success') && generatedWallet && (
                <div className="mt-4 p-4 bg-slate-800/50 rounded-lg border border-cyan-500/30 animate-in fade-in slide-in-from-top-4">
                  
                  {/* Conversion Info Box */}
                  <div className="bg-slate-900/80 p-3 rounded mb-3 border border-slate-700 flex justify-between items-center">
                    <span className="text-xs text-slate-400">You Send:</span>
                    <span className="font-mono font-bold text-yellow-400">{cryptoAmount} {cryptoType}</span>
                  </div>

                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-bold text-cyan-400 uppercase">Send only {cryptoType} to this address</span>
                    <Copy size={14} className="cursor-pointer" onClick={() => copyToClipboard(generatedWallet)} />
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
            </div>
          </div>

          {/* Withdrawal Status Indicator */}
          {!hasActiveInvestment && (
            <div className="bg-yellow-500/10 border border-yellow-500/30 p-4 rounded-xl flex items-start gap-3">
              <AlertCircle className="text-yellow-500 shrink-0 mt-1" size={20} />
              <div>
                <h4 className="text-yellow-500 font-bold text-sm">Withdrawals Locked</h4>
                <p className="text-yellow-500/70 text-xs mt-1">Make an investment first to enable withdrawals.</p>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default Dashboard;
