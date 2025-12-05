import React, { useState } from 'react';

interface CostEstimatorProps {
  areaSqFt: number;
}

const QUALITY_TIERS = [
  { 
    id: 'economy', 
    name: 'Economy', 
    rate: 1200, 
    color: 'bg-slate-100 border-slate-300', 
    desc: 'Basic finishes, standard fitments, local materials.' 
  },
  { 
    id: 'standard', 
    name: 'Standard', 
    rate: 1650, 
    color: 'bg-blue-50 border-blue-200', 
    desc: 'Quality tiles, branded fixtures, modular fittings.' 
  },
  { 
    id: 'premium', 
    name: 'Premium', 
    rate: 2400, 
    color: 'bg-purple-50 border-purple-200', 
    desc: 'Italian marble, teak wood, high-end automation, premium brands.' 
  }
];

const ADDONS = [
  { id: 'kitchen', name: 'Modular Kitchen', cost: 3500, icon: '🍳' },
  { id: 'solar', name: 'Solar Panels (5kW)', cost: 5500, icon: '☀️' },
  { id: 'automation', name: 'Home Automation', cost: 2500, icon: '🤖' },
  { id: 'hvac', name: 'Central HVAC / AC', cost: 4000, icon: '❄️' },
  { id: 'landscaping', name: 'Landscaping & Garden', cost: 1500, icon: '🌳' },
  { id: 'security', name: 'CCTV & Security', cost: 800, icon: '📷' },
  { id: 'false_ceiling', name: 'False Ceiling', cost: 1200, icon: '✨' }, // Simplified as fixed cost for avg size
  { id: 'rainwater', name: 'Rainwater Harvesting', cost: 600, icon: '💧' }
];

export const CostEstimator: React.FC<CostEstimatorProps> = ({ areaSqFt }) => {
  const [selectedTier, setSelectedTier] = useState('standard');
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [currency, setCurrency] = useState('$');

  // Assuming AreaSqFt is "Carpet Area", Built-up is usually +20% for walls/circulation
  const builtUpArea = Math.round(areaSqFt * 1.2); 
  const tier = QUALITY_TIERS.find(t => t.id === selectedTier) || QUALITY_TIERS[1];
  
  const baseCost = builtUpArea * tier.rate;
  
  const addonsCost = selectedAddons.reduce((acc, id) => {
    const addon = ADDONS.find(a => a.id === id);
    return acc + (addon ? addon.cost : 0);
  }, 0);

  const totalCost = baseCost + addonsCost;

  // Breakdown percentages (Approximate)
  const breakdown = {
    material: totalCost * 0.55,
    labor: totalCost * 0.35,
    services: totalCost * 0.10 // Architect, Approvals, etc.
  };

  const toggleAddon = (id: string) => {
    setSelectedAddons(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-md border border-slate-200 mt-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-6 border-b pb-4">
        <div className="flex items-center">
            <div className="bg-green-100 text-green-700 p-2 rounded-lg mr-3">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            </div>
            <div>
                <h2 className="text-xl font-bold text-slate-800">Project Budget & Feature Estimator</h2>
                <p className="text-xs text-slate-500">Comprehensive cost planning with feature add-ons</p>
            </div>
        </div>
        <select 
            value={currency} 
            onChange={(e) => setCurrency(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-slate-700 text-sm rounded-lg p-2 font-bold outline-none"
        >
            <option value="$">USD ($)</option>
            <option value="€">EUR (€)</option>
            <option value="£">GBP (£)</option>
            <option value="₹">INR (₹)</option>
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Col: Config */}
        <div className="lg:col-span-2 space-y-8">
            {/* Quality Tiers */}
            <div>
                <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide mb-3">1. Select Construction Quality</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {QUALITY_TIERS.map((t) => (
                        <div 
                            key={t.id}
                            onClick={() => setSelectedTier(t.id)}
                            className={`cursor-pointer p-4 rounded-xl border-2 transition-all duration-200 relative ${
                                selectedTier === t.id ? `${t.color} border-current ring-1 ring-offset-2 ring-blue-400` : 'bg-white border-slate-100 hover:border-slate-300'
                            }`}
                        >
                            <div className="flex justify-between items-center mb-1">
                                <span className="font-bold text-slate-800">{t.name}</span>
                                {selectedTier === t.id && (
                                    <span className="bg-blue-600 text-white rounded-full p-0.5">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                        </svg>
                                    </span>
                                )}
                            </div>
                            <div className="text-xs text-slate-500 mb-2">{t.desc}</div>
                            <div className="text-lg font-bold text-slate-700">{currency}{t.rate}<span className="text-xs font-normal text-slate-400">/sq.ft</span></div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Add-ons */}
            <div>
                <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide mb-3">2. Add Smart Features</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {ADDONS.map(addon => {
                        const isSelected = selectedAddons.includes(addon.id);
                        return (
                            <button
                                key={addon.id}
                                onClick={() => toggleAddon(addon.id)}
                                className={`flex flex-col items-center justify-center p-3 rounded-lg border transition-all ${
                                    isSelected 
                                    ? 'bg-blue-50 border-blue-400 text-blue-800 shadow-sm' 
                                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                                }`}
                            >
                                <span className="text-2xl mb-1">{addon.icon}</span>
                                <span className="text-xs font-semibold text-center leading-tight">{addon.name}</span>
                                <span className={`text-[10px] mt-1 ${isSelected ? 'text-blue-600 font-bold' : 'text-slate-400'}`}>
                                    +{currency}{addon.cost}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>

        {/* Right Col: Summary */}
        <div className="lg:col-span-1">
            <div className="bg-slate-900 text-white p-6 rounded-xl shadow-xl sticky top-6">
                <h3 className="text-lg font-bold mb-6 border-b border-slate-700 pb-2">Estimated Budget</h3>
                
                <div className="space-y-3 mb-6">
                    <div className="flex justify-between text-sm text-slate-400">
                        <span>Built-up Area (Approx)</span>
                        <span>{builtUpArea.toLocaleString()} sq.ft</span>
                    </div>
                    <div className="flex justify-between text-sm text-slate-400">
                        <span>Construction Rate</span>
                        <span>{currency}{tier.rate} / sq.ft</span>
                    </div>
                    <div className="h-px bg-slate-700 my-2"></div>
                    <div className="flex justify-between items-center">
                        <span className="text-slate-300">Base Cost</span>
                        <span className="font-mono">{currency}{baseCost.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="text-slate-300">Feature Add-ons</span>
                        <span className="font-mono text-yellow-400">+{currency}{addonsCost.toLocaleString()}</span>
                    </div>
                </div>

                <div className="bg-slate-800 p-4 rounded-lg mb-6">
                    <div className="text-xs text-slate-400 uppercase tracking-wider mb-1">Total Project Cost</div>
                    <div className="text-3xl font-bold text-white tracking-tight">
                        {currency}{totalCost.toLocaleString()}
                    </div>
                </div>

                {/* Breakdown Mini Chart */}
                <div className="space-y-2">
                    <div className="text-xs text-slate-500 font-semibold uppercase">Cost Breakdown Estimate</div>
                    <div className="flex h-2 rounded-full overflow-hidden">
                        <div className="bg-blue-500 w-[55%]"></div>
                        <div className="bg-orange-500 w-[35%]"></div>
                        <div className="bg-purple-500 w-[10%]"></div>
                    </div>
                    <div className="flex justify-between text-[10px] text-slate-400 px-1">
                        <div className="flex items-center"><div className="w-2 h-2 rounded-full bg-blue-500 mr-1"></div>Material</div>
                        <div className="flex items-center"><div className="w-2 h-2 rounded-full bg-orange-500 mr-1"></div>Labor</div>
                        <div className="flex items-center"><div className="w-2 h-2 rounded-full bg-purple-500 mr-1"></div>Services</div>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};
