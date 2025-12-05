import React, { useState, useEffect } from 'react';

interface MaterialCalculatorProps {
  areaSqFt: number;
  currency?: string;
  onCurrencyChange?: (currency: string) => void;
}

// Factors based on standard civil engineering thumb rules for residential buildings
// Factors are "quantity per square foot of built-up area"
const MATERIALS = {
  cement: { name: 'Cement', factor: 0.4, unit: 'Bags (50kg)', defaultRate: 8.5 },
  steel: { name: 'Steel (Rebar)', factor: 2.5, unit: 'kg', defaultRate: 0.9 }, 
  sand: { name: 'Sand', factor: 1.8, unit: 'cu.ft', defaultRate: 0.6 },
  aggregate: { name: 'Aggregate', factor: 1.35, unit: 'cu.ft', defaultRate: 0.5 },
  bricks: { name: 'Bricks (Standard)', factor: 12, unit: 'Pcs', defaultRate: 0.2 },
  paint: { name: 'Paint', factor: 0.14, unit: 'Liters', defaultRate: 5 },
  tiles: { name: 'Flooring', factor: 1.05, unit: 'sq.ft', defaultRate: 2.5 },
};

export const MaterialCalculator: React.FC<MaterialCalculatorProps> = ({ 
  areaSqFt, 
  currency = '$', 
  onCurrencyChange 
}) => {
  const [rates, setRates] = useState<Record<string, number>>({});
  // If no external handler is provided, we can treat the prop as the initial value, 
  // but ideally this component should be controlled if onCurrencyChange is passed.
  // For simplicity in this mix, we use the prop directly for display.

  useEffect(() => {
    const initialRates: Record<string, number> = {};
    Object.keys(MATERIALS).forEach(k => {
      initialRates[k] = MATERIALS[k as keyof typeof MATERIALS].defaultRate;
    });
    setRates(initialRates);
  }, []);

  const calculateTotal = () => {
    return Object.entries(MATERIALS).reduce((acc, [key, mat]) => {
      const qty = Math.ceil(areaSqFt * mat.factor);
      const rate = rates[key] || 0;
      return acc + (qty * rate);
    }, 0);
  };

  const handleCurrencyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (onCurrencyChange) {
      onCurrencyChange(e.target.value);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-md border border-slate-200 relative overflow-hidden">
        {/* Decorative background element */}
        <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-indigo-50 rounded-full blur-xl opacity-70 pointer-events-none"></div>

        {/* Header & Controls */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 border-b border-slate-100 pb-4 relative z-10">
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <span className="bg-indigo-100 text-indigo-600 p-1.5 rounded-lg">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                </span>
                Material Calculator
            </h2>
            <div className="flex items-center mt-3 sm:mt-0 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-indigo-300 transition-colors">
                <label className="text-xs font-bold text-slate-400 mr-2 uppercase tracking-wide">Currency</label>
                <select 
                    value={currency} 
                    onChange={handleCurrencyChange}
                    className="bg-transparent text-sm font-bold text-slate-700 outline-none cursor-pointer w-full"
                >
                    <option value="$">USD ($)</option>
                    <option value="€">EUR (€)</option>
                    <option value="£">GBP (£)</option>
                    <option value="₹">INR (₹)</option>
                </select>
            </div>
        </div>

        {/* Summary Box */}
        <div className="bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-100 rounded-xl p-5 mb-6 flex flex-col md:flex-row justify-between items-center gap-6 shadow-sm">
            <div className="text-center md:text-left">
                <p className="text-indigo-600 text-xs font-bold uppercase tracking-wider mb-1">Built-up Area Basis</p>
                <p className="text-2xl font-bold text-slate-800 flex items-baseline gap-1 justify-center md:justify-start">
                    {Math.round(areaSqFt).toLocaleString()} 
                    <span className="text-sm font-medium text-slate-500">sq.ft</span>
                </p>
            </div>
            
            <div className="hidden md:block h-10 w-px bg-indigo-200"></div>
            <div className="md:hidden w-full h-px bg-indigo-200"></div>

            <div className="text-center md:text-right">
                <p className="text-indigo-600 text-xs font-bold uppercase tracking-wider mb-1">Total Estimated Cost</p>
                <p className="text-3xl font-bold text-green-600 drop-shadow-sm">
                    {currency}{calculateTotal().toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 0})}
                </p>
            </div>
        </div>

        {/* Calculator Table */}
        <div className="overflow-x-auto rounded-lg border border-slate-200 shadow-sm">
            <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                    <tr>
                        <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Material</th>
                        <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Required Qty</th>
                        <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Rate ({currency})</th>
                        <th className="px-5 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Amount</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white text-sm">
                    {Object.entries(MATERIALS).map(([key, item]) => {
                        const qty = Math.ceil(areaSqFt * item.factor);
                        const rate = rates[key] || 0;
                        const total = qty * rate;

                        return (
                            <tr key={key} className="hover:bg-slate-50 transition-colors group">
                                <td className="px-5 py-3.5">
                                    <div className="font-semibold text-slate-700">{item.name}</div>
                                </td>
                                <td className="px-5 py-3.5">
                                    <div className="flex flex-col">
                                        <span className="font-medium text-slate-800">{qty.toLocaleString()} <span className="text-slate-500 font-normal">{item.unit}</span></span>
                                        <span className="text-[10px] text-slate-400">Factor: {item.factor} / sq.ft</span>
                                    </div>
                                </td>
                                <td className="px-5 py-3.5">
                                    <input 
                                        type="number" 
                                        min="0"
                                        step="0.01"
                                        value={rates[key] === 0 ? '' : rates[key]}
                                        placeholder="0"
                                        onChange={(e) => setRates({...rates, [key]: parseFloat(e.target.value) || 0})}
                                        className="w-24 px-2 py-1.5 text-slate-700 bg-white border border-slate-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all shadow-sm group-hover:border-indigo-300"
                                    />
                                </td>
                                <td className="px-5 py-3.5 text-right font-bold text-slate-700">
                                    {currency}{total.toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 0})}
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
        <p className="text-xs text-slate-400 mt-4 text-center italic">
            * Quantities are calculated using standard civil engineering coefficients. Actual consumption may vary based on structural design, soil conditions, and wastage.
        </p>
    </div>
  );
};