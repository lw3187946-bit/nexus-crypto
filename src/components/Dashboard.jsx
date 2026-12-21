import React, { useState, useEffect } from 'react';
import { supabase } from '../utils/supabase';
import { Wallet, Copy, RefreshCw, ArrowLeftRight, Clock, Loader2 } from 'lucide-react';

// Your fixed wallets
const DASHBOARD_WALLETS = {
  BTC: "bc1qzqk2a5gny5q9hr3w2c9z5wjukr0w9rdp0fcdkh",
  ETH: "0xE7E8ad39E20Ee39565B5a31baf61Fa8f77729690",
  SOL: "4dUpgoSzq7wDHbRLsYyE4uN4SMiqZwzRcT9nuh3jsLzq"
};

// Plan Configurations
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
  const [usdAmount, setUsdAmount] = useState('');
  const [cryptoAmount, setCryptoAmount] = useState(null); // The calculated crypto amount
  const [status, setStatus] = useState('idle'); 
  const [generatedWallet, setGeneratedWallet] = useState('');
  const [txHash, setTxHash] = useState('');
  
  // Live Price State
  const [prices, setPrices] = useState({ BTC: 0, ETH: 0, SOL: 0 });
  const [priceLoading, setPriceLoading] = useState(true);

  // 1. Fetch User Data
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

  // 2. Fetch Live Crypto Prices (CoinGecko API)
  const fetchPrices = async () => {
    try {
      setPriceLoading(true);
      const response = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana&vs_currencies=usd');
      const data = await response.json();
      
      setPrices({
        BTC: data.bitcoin.usd,
        ETH: data.ethereum.usd,
        SOL: data.solana.usd
      });
    } catch (error) {
      console.error("Failed to fetch prices", error);
    } finally {
      setPriceLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    fetchPrices();
    
    // Refresh prices every 60 seconds
    const interval = setInterval(fetchPrices, 60000);
    return () => clearInterval(interval);
  }, []);

  // Calculate Crypto Amount when USD or Type changes
  useEffect(() => {
    if (!usdAmount || isNaN(usdAmount) || prices[cryptoType] === 0) {
      setCryptoAmount(null);
      return;
    }
    
    const amount = parseFloat(usdAmount);
    const price = prices[cryptoType];
    
    // Calculate crypto amount (e.g., $100 / $60000 per BTC = 0.00166 BTC)
    const cryptoVal = amount / price;
    setCryptoAmount(cryptoVal.toFixed(8)); // Adjust decimals based on coin later if needed
  }, [usdAmount, cryptoType, prices]);

  const handleInvest = async () => {
    const numAmount = parseFloat(usdAmount);
    const config = PLAN_CONFIG[selectedPlan];
    
    // Validation
    if(numAmount < config.min || numAmount > config.max) {
      alert(`Amount must be between $${config.min} and $${config.max}`);
      return;
    }

    if (!cryptoAmount) {
      alert("Please wait for price calculation.");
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
    // Here you would save the txHash to DB
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert("Address copied!");
  };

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

          {/* Investment Generator with Live API */}
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 shadow-lg">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <RefreshCw size={20} className="text-cyan-400"/> New Investment
            </h3>
            
            <div className="space-y-4">
              
              {/* Live Price Indicator */}
              <div className="bg-slate-800/50 p-3 rounded-lg border border-slate-700 flex justify-between items-center">
                 <span className="text-xs text-slate-400">Live Market Rate:</span>
                 <span className={`text-xs font-mono ${priceLoading ? 'text-yellow-500' : 'text-green-400'}`}>
                   {priceLoading ? 'Fetching...' : `$${prices[cryptoType]?.toLocaleString() || '...'} USD`}
                 </span>
              </div>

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
                  value={usdAmount}
                  onChange={(e) => setUsdAmount(e.target.value)}
                  placeholder="Enter Amount (e.g. 500)"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-cyan-500 outline-none"
                />
                
                {/* Live Conversion Display */}
                {cryptoAmount && usdAmount && (
                  <div className="mt-2 p-2 bg-cyan-900/20 border border-cyan-500/30 rounded text-center">
                    <p className="text-xs text-cyan-200">You will send approximately:</p>
                    <p className="text-lg font-bold text-white font-mono">{cryptoAmount} {cryptoType}</p>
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
                    <span className="text-xs font-bold text-cyan-400 uppercase">Send ONLY {cryptoType} to this address</span>
                    <Copy size={14} className="cursor-pointer" onClick={() => copyToClipboard(generatedWallet)} />
                  </div>
                  
                  {/* Highlight the exact amount to send */}
                  <div className="mb-3 p-2 bg-slate-900 rounded border border-slate-700">
                     <p className="text-xs text-slate-400">Exact Amount to Send:</p>
                     <p className="text-xl font-bold text-white break-all">{cryptoAmount} {cryptoType}</p>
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

        </div>
      </div>
    </div>
  );
};

export default Dashboard;
