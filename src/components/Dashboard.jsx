import React, { useState, useEffect } from 'react';
import { supabase } from '../utils/supabase';
import { Wallet, Copy, RefreshCw, ArrowLeftRight, Clock, TrendingUp, ShieldCheck, Loader2 } from 'lucide-react';

// --- Configuration ---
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

// Helper to map CoinGecko IDs
const COIN_GECKO_IDS = {
  BTC: 'bitcoin',
  ETH: 'ethereum',
  SOL: 'solana'
};

// --- Main Component ---
const Dashboard = ({ user }) => {
  const [balance, setBalance] = useState(0);
  const [investments, setInvestments] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Investment Form State
  const [selectedPlan, setSelectedPlan] = useState('starter');
  const [cryptoType, setCryptoType] = useState('BTC');
  const [amountUSD, setAmountUSD] = useState('');
  const [cryptoAmount, setCryptoAmount] = useState(''); // The converted amount
  
  // Live Price State
  const [currentPrice, setCurrentPrice] = useState(0);
  const [priceLoading, setPriceLoading] = useState(false);
  
  // Status State
  const [status, setStatus] = useState('idle'); 
  const [generatedWallet, setGeneratedWallet] = useState('');
  const [txHash, setTxHash] = useState('');

  // Withdrawal State
  const [withdrawAddress, setWithdrawAddress] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [isWithdrawing, setIsWithdrawing] = useState(false);

  // Fetch Data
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

  // Live Price Converter Logic
  useEffect(() => {
    let isMounted = true;
    
    const fetchPrice = async () => {
      setPriceLoading(true);
      try {
        const response = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${COIN_GECKO_IDS[cryptoType]}&vs_currencies=usd`);
        const data = await response.json();
        
        if (isMounted && data[COIN_GECKO_IDS[cryptoType]]) {
          const price = data[COIN_GECKO_IDS[cryptoType]].usd;
          setCurrentPrice(price);
          
          // Auto-convert if user has typed an amount
          if (amountUSD) {
            const converted = parseFloat(amountUSD) / price;
            setCryptoAmount(converted.toFixed(8)); // High precision for crypto
          }
        }
      } catch (error) {
        console.error("Price fetch error:", error);
      } finally {
        if (isMounted) setPriceLoading(false);
      }
    };

    fetchPrice();
    const interval = setInterval(fetchPrice, 30000); // Update every 30s

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [cryptoType, amountUSD]); // Re-run when crypto type changes or amount changes

  // --- Handlers ---

  const handleInvest = async () => {
    const numAmount = parseFloat(amountUSD);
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
    if (!txHash) {
      alert("Please paste your Transaction Hash.");
      return;
    }

    setStatus('success');
    // Save to DB as Pending
    await supabase.from('deposits').insert([{
      user_id: user.id,
      amount_usd: parseFloat(amountUSD),
      amount_crypto: parseFloat(cryptoAmount),
      crypto_type: cryptoType,
      tx_hash: txHash,
      status: 'pending'
    }]);
    
    alert("Transaction submitted! Awaiting Admin approval.");
    // Reset form after short delay
    setTimeout(() => {
      setStatus('idle');
      setAmountUSD('');
      setCryptoAmount('');
      setTxHash('');
      setGeneratedWallet('');
    }, 2000);
  };

  const handleWithdraw = async () => {
    if (!withdrawAddress || !withdrawAmount) {
      alert("Please fill in wallet address and amount.");
      return;
    }

    setIsWithdrawing(true);
    // Simulate processing
    await new Promise(r => setTimeout(r, 1500));
    
    // Save to DB
    await supabase.from('withdrawals').insert([{
      user_id: user.id,
      amount: parseFloat(withdrawAmount),
      wallet_address: withdrawAddress,
      status: 'pending'
    }]);

    setIsWithdrawing(false);
    alert("Withdrawal request sent! Admin will process it shortly.");
    setWithdrawAddress('');
    setWithdrawAmount('');
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  if (loading) return <div className="flex h-screen items-center justify-center text-cyan-400">Loading Nexus...</div>;

  // Get the most recent active investment for UI convenience
  const activeInvestment = investments.find(i => i.status === 'active');
  const investmentStatus = activeInvestment ? getInvestmentStatus(activeInvestment) : null;

  // Helper to format numbers
  const formatUSD = (num) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(num);

  return (
    <div className="pt-24 pb-12 px-4 max-w-7xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Balance & Investments */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Main Balance Card */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 p-8 shadow-2xl glass-card">
            <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
            
            <h2 className="text-slate-400 text-sm font-medium uppercase tracking-wider">Total Balance</h2>
            <div className="mt-2 flex items-baseline">
              <span className="text-5xl font-bold text-white">{formatUSD(balance)}</span>
              <span className="ml-2 text-green-400 text-sm font-medium">+0.00% today</span>
            </div>
            
            <div className="mt-8 flex gap-4">
              <button 
                onClick={() => document.getElementById('deposit-section').scrollIntoView({ behavior: 'smooth' })}
                className="flex-1 bg-cyan-600 hover:bg-cyan-500 text-white py-3 rounded-lg font-semibold transition-colors"
              >
                Deposit
              </button>
              
              <button 
                onClick={() => {
                  if (!activeInvestment) {
                    alert("You have no active investments to withdraw from.");
                    return;
                  }
                  if (!investmentStatus.isDue) {
                     alert(`Your investment matures on ${investmentStatus.maturityDate}. You cannot withdraw until then.`);
                     return;
                  }
                  document.getElementById('withdraw-section').scrollIntoView({ behavior: 'smooth' });
                }}
                className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-3 rounded-lg font-semibold transition-colors"
              >
                Withdraw Funds
              </button>
            </div>
          </div>

          {/* Active Investments List */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6">
            <h3 className="text-xl font-bold text-white mb-4">Active Investments</h3>
            {investments.length === 0 ? (
              <p className="text-slate-500 italic">No active investments found.</p>
            ) : (
              investments.filter(i => i.status === 'active').map(inv => {
                const status = getInvestmentStatus(inv);
                return (
                  <div key={inv.id} className="flex justify-between items-center py-4 border-b border-slate-800 last:border-0">
                    <div>
                      <p className="font-bold text-white capitalize">{inv.plan} Plan</p>
                      <p className="text-sm text-slate-400">Started: {new Date(inv.created_at).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-cyan-400">{formatUSD(inv.amount_usd)}</p>
                      <p className="text-xs text-slate-500">Est. Return: {formatUSD(status.totalReturn)}</p>
                      <span className={`text-xs px-2 py-1 rounded-full mt-2 inline-block ${status.isDue ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                        {status.isDue ? 'Ready for Withdrawal' : `Matures: ${status.maturityDate}`}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Withdraw Section (Smart Logic) */}
          <div id="withdraw-section" className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Wallet size={20} className="text-purple-400"/> Request Withdrawal
            </h3>
            
            {!activeInvestment ? (
              <p className="text-slate-500 italic">Make an investment first to enable withdrawals.</p>
            ) : (
              <div className="space-y-4">
                <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-bold text-white">Current Investment</span>
                    <span className="text-sm text-slate-400">{activeInvestment.plan} Plan</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-300">Principal:</span>
                    <span className="font-bold text-white">{formatUSD(activeInvestment.amount_usd)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-300">Est. Total:</span>
                    <span className="font-bold text-green-400">{formatUSD(investmentStatus.totalReturn)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Destination Wallet Address</label>
                    <input 
                      type="text" 
                      placeholder="Enter your wallet address"
                      value={withdrawAddress}
                      onChange={(e) => setWithdrawAddress(e.target.value)}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:border-purple-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Amount to Withdraw</label>
                    <input 
                      type="number" 
                      placeholder="Max: $0.00"
                      value={withdrawAmount}
                      onChange={(e) => setWithdrawAmount(e.target.value)}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:border-purple-500 outline-none"
                    />
                  </div>
                </div>

                <button 
                  onClick={handleWithdraw}
                  disabled={isWithdrawing}
                  className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-3 rounded-lg transition-all shadow-lg disabled:opacity-50"
                >
                  {isWithdrawing ? 'Processing...' : 'Request Withdrawal'}
                </button>
              </div>
            )}
          </div>

        </div>

        {/* Right Column: Referral & Quick Actions */}
        <div className="space-y-6">
          
          {/* Referral Card */}
          <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
             <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
               <TrendingUp size={20} className="text-cyan-400"/> Referral Program
             </h3>
             <p className="text-sm text-slate-400 mb-4">Earn 2% cashback on direct referrals.</p>
             <div className="bg-slate-900 p-3 rounded-lg flex items-center justify-between border border-slate-700">
               <code className="text-xs text-cyan-400 truncate w-32 sm:w-48">https://nexus.app/ref/{user.email.split('@')[0]}</code>
               <Copy size={16} className="cursor-pointer text-slate-400 hover:text-white" onClick={() => copyToClipboard(`https://nexus.app/ref/${user.email.split('@')[0]}`)} />
             </div>
          </div>

          {/* Investment Generator with Live API */}
          <div id="deposit-section" className="bg-slate-900 border border-slate-700 rounded-2xl p-6 shadow-lg">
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

              {/* Input Fields with Live Conversion */}
              <div>
                <label className="block text-sm text-slate-400 mb-1">Amount (USD)</label>
                <div className="relative">
                  <input 
                    type="number" 
                    value={amountUSD}
                    onChange={(e) => setAmountUSD(e.target.value)}
                    placeholder="Enter Amount"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 pr-12 text-white focus:ring-2 focus:ring-cyan-500 outline-none"
                  />
                  <div className="absolute right-3 top-3 text-xs text-slate-500">USD</div>
                </div>
              </div>

              {/* Converted Crypto Amount Display */}
              <div>
                 <label className="block text-sm text-slate-400 mb-1">Equivalent ({cryptoType})</label>
                 <div className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 flex justify-between items-center">
                    <span className="text-white font-mono">{cryptoAmount || '0.00000000'}</span>
                    <span className="text-xs text-slate-500">@ {priceLoading ? 'Loading...' : formatUSD(currentPrice)}</span>
                 </div>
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

// Helper function for maturity calculation (needs to be defined outside or inside component)
function getInvestmentStatus(inv) {
  if (!inv || inv.status !== 'active') return { isDue: false, maturityDate: '', totalReturn: 0 };
  
  const startDate = new Date(inv.created_at);
  const maturityDate = new Date(startDate);
  maturityDate.setDate(maturityDate.getDate() + 4); // Add 4 days
  
  const now = new Date();
  const isDue = now >= maturityDate;
  
  return {
    isDue,
    maturityDate: maturityDate.toLocaleDateString(),
    totalReturn: inv.amount_usd + (inv.amount_usd * PLAN_CONFIG[inv.plan].rate * 4)
  };
}

export default Dashboard;
