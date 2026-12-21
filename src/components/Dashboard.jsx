import React, { useState, useEffect } from 'react';
import { supabase } from '../utils/supabase';
import { Wallet, Copy, RefreshCw, ArrowLeftRight, Clock, TrendingUp, Bitcoin, Globe, Cpu } from 'lucide-react';

// Your hardcoded receiving wallets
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
  const [loading, setLoading] = useState(true);
  
  // Investment Form State
  const [selectedPlan, setSelectedPlan] = useState('starter');
  const [cryptoType, setCryptoType] = useState('BTC');
  const [amount, setAmount] = useState('');
  const [status, setStatus] = useState('idle'); // idle, loading, pending, success, error
  
  // New State for Conversion Logic
  const [cryptoPrice, setCryptoPrice] = useState(null); // Price in USD
  const [convertedAmount, setConvertedAmount] = useState('');
  const [priceLoading, setPriceLoading] = useState(false);

  // Fetch User Data
  const fetchData = async () => {
    try {
      const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      if(profile) setBalance(profile.balance || 0);
      
      const { data: invData } = await supabase.from('investments').select('*').eq('user_id', user.id).order('created_at', { ascending: false });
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

  // Live Crypto Price & Conversion Logic
  useEffect(() => {
    const fetchPrice = async () => {
      if (!cryptoType) return;
      setPriceLoading(true);
      try {
        // Using CoinGecko API for live prices (Free, no key needed)
        const ids = cryptoType.toLowerCase() === 'sol' ? 'solana' : cryptoType.toLowerCase();
        const response = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd`);
        const data = await response.json();
        
        const price = data[ids]?.usd;
        if (price) {
          setCryptoPrice(price);
          updateConversion(amount, price);
        } else {
          setCryptoPrice(null);
          setConvertedAmount('');
        }
      } catch (error) {
        console.error("Failed to fetch price", error);
        setCryptoPrice(null);
      } finally {
        setPriceLoading(false);
      }
    };

    fetchPrice();
  }, [cryptoType]);

  // Update converted amount when USD amount changes
  const updateConversion = (val, price) => {
    const numVal = parseFloat(val);
    if (val && price && !isNaN(numVal)) {
      const converted = numVal / price;
      // Format nicely: 0.00000000 for BTC/SOL, 0.00 for ETH
      let decimals = 8;
      if (cryptoType === 'ETH') decimals = 6;
      if (cryptoType === 'SOL') decimals = 4; // Solana usually enough with 4-6
      
      setConvertedAmount(converted.toFixed(decimals));
    } else {
      setConvertedAmount('');
    }
  };

  const handleAmountChange = (e) => {
    const val = e.target.value;
    setAmount(val);
    if (cryptoPrice) {
      updateConversion(val, cryptoPrice);
    }
  };

  const handleInvest = async () => {
    const numAmount = parseFloat(amount);
    const config = PLAN_CONFIG[selectedPlan];
    
    if(numAmount < config.min || numAmount > config.max) {
      alert(`Amount must be between $${config.min} and $${config.max}`);
      return;
    }

    setStatus('loading');
    setGeneratedWallet('');
    
    // Simulate API Generation Delay
    setTimeout(() => {
      setGeneratedWallet(DASHBOARD_WALLETS[cryptoType]);
      setStatus('pending');
    }, 1500);
  };

  const handleSubmitPayment = async () => {
    setStatus('success');
    alert("Transaction submitted! Awaiting Admin approval.");
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert("Address copied!");
  };

  // Calculate projected earnings
  const currentInvestment = investments.find(i => i.status === 'active');
  const projectedTotal = currentInvestment ? (currentInvestment.amount * PLAN_CONFIG[currentInvestment.plan].rate * 4) + currentInvestment.amount : 0;

  if (loading) return <div className="flex h-screen items-center justify-center">Loading Nexus...</div>;

  return (
    <div className="pt-24 pb-12 px-4 max-w-7xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Balance Card */}
        <div className="lg:col-span-2 space-y-6">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 p-8 shadow-2xl glass-card">
            <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
            
            <h2 className="text-slate-400 text-sm font-medium uppercase tracking-wider">Total Balance</h2>
            <div className="mt-2 flex items-baseline">
              <span className="text-5xl font-bold text-white">${balance.toFixed(2)}</span>
              <span className="ml-2 text-green-400 text-sm font-medium">+0.00% today</span>
            </div>
            
            <div className="mt-8 flex gap-4">
              <button className="flex-1 bg-cyan-600 hover:bg-cyan-500 text-white py-3 rounded-lg font-semibold transition-colors">Deposit</button>
              <button className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-3 rounded-lg font-semibold transition-colors">Withdraw</button>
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

        {/* Right Column: Invest / Actions */}
        <div className="space-y-6">
          
          {/* Quick Stats */}
          <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
             <h3 className="text-lg font-semibold text-white mb-4">Referral Program</h3>
             <p className="text-sm text-slate-400 mb-4">Earn 2% cashback on direct referrals.</p>
             <div className="bg-slate-900 p-3 rounded-lg flex items-center justify-between border border-slate-700">
               <code className="text-xs text-cyan-400 truncate">https://nexus.app/ref/{user.email.split('@')[0]}</code>
               <Copy size={16} className="cursor-pointer text-slate-400" onClick={() => copyToClipboard(`https://nexus.app/ref/${user.email.split('@')[0]}`)} />
             </div>
          </div>

          {/* Investment Generator */}
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 shadow-lg relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500"></div>
            
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <RefreshCw size={20} className="text-cyan-400"/> New Investment
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-slate-400 mb-1">Select Plan</label>
                <select 
                  value={selectedPlan} 
                  onChange={(e) => setSelectedPlan(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-cyan-500 outline-none appearance-none"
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
                      className={`flex-1 py-2 rounded-lg border text-sm font-bold flex items-center justify-center gap-2 ${cryptoType === c ? 'bg-cyan-600 border-cyan-500 text-white' : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'}`}
                    >
                      {c === 'BTC' && <Bitcoin size={14} />}
                      {c === 'ETH' && <Globe size={14} />}
                      {c === 'SOL' && <Cpu size={14} />}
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
                  onChange={handleAmountChange}
                  placeholder="Enter Amount (e.g. 3500)"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-cyan-500 outline-none"
                />
                
                {/* NEW: Live Conversion Display */}
                {amount && cryptoPrice && (
                  <div className="mt-2 p-3 bg-slate-800/50 rounded-lg border border-slate-700/50 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <TrendingUp size={14} className="text-slate-500" />
                      <span className="text-xs text-slate-400">Equivalent to:</span>
                    </div>
                    <div className="text-right">
                      <span className="text-lg font-mono font-bold text-cyan-400 block leading-none">
                        {convertedAmount} {cryptoType}
                      </span>
                      <span className="text-[10px] text-slate-500">Rate: 1 {cryptoType} = ${cryptoPrice?.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                    </div>
                  </div>
                )}
              </div>

              <button 
                onClick={handleInvest}
                disabled={status !== 'idle' && status !== 'error'}
                className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold py-3 rounded-lg transition-all shadow-lg disabled:opacity-50"
              >
                {status === 'loading' ? 'Generating Address...' : 'Generate Deposit Address'}
              </button>

              {/* Generated Address Display */}
              {(status === 'pending' || status === 'success') && generatedWallet && (
                <div className="mt-4 p-4 bg-slate-800/50 rounded-lg border border-cyan-500/30 animate-in fade-in slide-in-from-top-4">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-bold text-cyan-400 uppercase">Send only {cryptoType} to this address</span>
                    <Copy size={14} className="cursor-pointer" onClick={() => copyToClipboard(generatedWallet)} />
                  </div>
                  
                  {/* Show conversion again in the final confirmation box */}
                  {amount && cryptoPrice && (
                    <div className="mb-3 text-center py-2 bg-slate-900/50 rounded border border-slate-700">
                      <span className="text-sm text-slate-300">Send exactly: </span>
                      <span className="text-md font-bold text-white ml-1">{convertedAmount} {cryptoType}</span>
                    </div>
                  )}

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

        </div>
      </div>
    </div>
  );
};

export default Dashboard;
