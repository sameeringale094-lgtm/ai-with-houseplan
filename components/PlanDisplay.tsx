import React, { useState, useEffect } from 'react';
import { PlanData, Unit, LayoutVariation } from '../types';
import { MaterialCalculator } from './MaterialCalculator';
import { StructuralLoadCalculator } from './StructuralLoadCalculator';
import { CostEstimator } from './CostEstimator';
import { AdvancedEngineeringCalculator } from './AdvancedEngineeringCalculator';
import { BlueprintVisualizer, ViewType3D } from './BlueprintVisualizer';

interface VisualizerProps {
  blueprintUrl: string | null;
  renderUrl: string | null;
  isBlueprintLoading: boolean;
  isRenderLoading: boolean;
  onGenerateBlueprint: () => void;
  onGenerateRender: (type: ViewType3D) => void;
  hasPlan: boolean;
}

interface PlanDisplayProps {
  plan: PlanData;
  floors: number;
  visualizerProps: VisualizerProps;
  onEditParams: () => void;
  onRegenerate: (variation: LayoutVariation) => void;
}

// Helper to clean numeric strings
const parseValue = (val: string): number => {
  if (!val) return 0;
  const match = val.match(/[\d,.]+/);
  return match ? parseFloat(match[0].replace(/,/g, '')) : 0;
};

// Conversion utilities
const convertLength = (val: number, from: Unit, to: Unit): number => {
  if (from === to) return val;
  if (from === Unit.FEET && to === Unit.METERS) return val * 0.3048;
  if (from === Unit.METERS && to === Unit.FEET) return val / 0.3048;
  return val;
};

const convertArea = (val: number, from: Unit, to: Unit): number => {
  if (from === to) return val;
  if (from === Unit.FEET && to === Unit.METERS) return val * 0.092903;
  if (from === Unit.METERS && to === Unit.FEET) return val / 0.092903;
  return val;
};

type DashboardTab = 'overview' | 'materials' | 'structural' | 'cost' | 'engineering';

export const PlanDisplay: React.FC<PlanDisplayProps> = ({ plan, floors, visualizerProps, onEditParams, onRegenerate }) => {
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [displayUnit, setDisplayUnit] = useState<Unit>(plan.unit || Unit.FEET);
  const [editedRooms, setEditedRooms] = useState<Array<{ l: number; w: number }>>([]);
  const [customCosts, setCustomCosts] = useState<Record<number, string>>({});
  const [currency, setCurrency] = useState('$');

  // Initialize editedRooms when plan changes
  useEffect(() => {
    if (plan.rooms) {
      const parsed = plan.rooms.map((r) => {
        const parts = r.dimensions.toLowerCase().split('x');
        const l = parseValue(parts[0] || '0');
        const w = parseValue(parts[1] || '0');
        return { l, w };
      });
      setEditedRooms(parsed);
    }
    if (plan.unit) {
      setDisplayUnit(plan.unit);
    }
    setCustomCosts({});
    setActiveTab('overview'); // Reset tab on new plan
  }, [plan]);

  const toggleUnit = (unit: Unit) => {
    setDisplayUnit(unit);
  };

  const handleDimensionChange = (index: number, dimension: 'l' | 'w', value: string) => {
    const numVal = parseFloat(value);
    if (isNaN(numVal) && value !== "") return;
    const safeVal = value === "" ? 0 : numVal;

    setEditedRooms((prev) => {
      const newRooms = [...prev];
      const storedVal = convertLength(safeVal, displayUnit, plan.unit);
      newRooms[index] = { ...newRooms[index], [dimension]: storedVal };
      return newRooms;
    });
  };

  const handleCostChange = (index: number, value: string) => {
    if (value === '' || /^\d*\.?\d{0,2}$/.test(value)) {
      setCustomCosts(prev => ({ ...prev, [index]: value }));
    }
  };

  const getDisplayValue = (val: number) => {
      const v = convertLength(val, plan.unit, displayUnit);
      return Math.round(v * 100) / 100;
  };

  // Calculate areas
  const totalEditedArea = editedRooms.reduce((acc, room) => acc + (room.l * room.w), 0);
  const totalEditedAreaSqFt = convertArea(totalEditedArea, plan.unit, Unit.FEET);
  const displayTotalEditedArea = convertArea(totalEditedArea, plan.unit, displayUnit).toFixed(1);
  const unitLabel = displayUnit === Unit.FEET ? "ft" : "m";
  const areaLabel = displayUnit === Unit.FEET ? "sq.ft" : "m²";

  // Navigation Items
  const navItems: { id: DashboardTab; label: string; icon: React.ReactNode }[] = [
    { 
      id: 'overview', 
      label: 'Overview & Layout', 
      icon: <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
    },
    { 
      id: 'materials', 
      label: 'Material Calculator', 
      icon: <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
    },
    { 
      id: 'structural', 
      label: 'Structural Analysis', 
      icon: <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
    },
    { 
      id: 'cost', 
      label: 'Cost Estimator', 
      icon: <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
    },
    { 
      id: 'engineering', 
      label: 'Engineering Tools', 
      icon: <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
    }
  ];

  return (
    <div className="flex h-full bg-slate-100 overflow-hidden">
      
      {/* --- Sidebar Navigation --- */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col flex-shrink-0 transition-all duration-300">
         <div className="p-4 border-b border-slate-800">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Modules</h3>
            <nav className="space-y-1">
               {navItems.map(item => (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center px-3 py-3 text-sm font-medium rounded-lg transition-colors duration-150 ${
                       activeTab === item.id 
                       ? 'bg-indigo-600 text-white shadow-lg' 
                       : 'hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <span className="mr-3">{item.icon}</span>
                    {item.label}
                  </button>
               ))}
            </nav>
         </div>

         <div className="p-4 border-b border-slate-800">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Project Stats</h3>
            <div className="bg-slate-800 rounded-lg p-3 space-y-3">
                <div>
                   <div className="text-[10px] text-slate-400">Total Area</div>
                   <div className="text-lg font-bold text-white leading-tight">{displayTotalEditedArea} <span className="text-sm font-normal text-slate-400">{areaLabel}</span></div>
                </div>
                <div>
                   <div className="text-[10px] text-slate-400">Floors</div>
                   <div className="text-sm font-bold text-white">{floors} Story</div>
                </div>
            </div>
         </div>

         <div className="mt-auto p-4 border-t border-slate-800">
             <button 
                onClick={onEditParams}
                className="w-full flex items-center justify-center px-4 py-2 border border-slate-700 rounded-lg text-sm font-medium hover:bg-slate-800 transition-colors"
             >
                <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                Edit Project Params
             </button>
         </div>
      </aside>

      {/* --- Main Dashboard Content --- */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
         
         {/* Scrollable Content Area */}
         <div className="flex-1 overflow-y-auto p-6 md:p-8 scroll-smooth">
            <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
               
               {/* --- TAB: OVERVIEW --- */}
               {activeTab === 'overview' && (
                  <div className="space-y-8">
                     {/* Visualizer Hero */}
                     <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-2 h-[500px] bg-slate-900 rounded-2xl shadow-xl overflow-hidden border border-slate-700 relative">
                           <BlueprintVisualizer {...visualizerProps} />
                        </div>
                        <div className="lg:col-span-1 space-y-6">
                           <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                              <h3 className="text-lg font-bold text-slate-800 mb-2">Project Summary</h3>
                              <p className="text-slate-600 text-sm leading-relaxed mb-4">{plan.summary}</p>
                              <div className="space-y-2">
                                 <div className="flex justify-between text-sm py-1 border-b border-slate-100">
                                    <span className="text-slate-500">Style</span>
                                    <span className="font-medium text-slate-800">{plan.architecturalStyle}</span>
                                 </div>
                                 <div className="flex justify-between text-sm py-1 border-b border-slate-100">
                                    <span className="text-slate-500">Est. Cost</span>
                                    <span className="font-medium text-green-600">{plan.estimatedCostRange}</span>
                                 </div>
                              </div>
                           </div>

                           {/* Unit Toggle */}
                           <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
                              <label className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2 block">Display Units</label>
                              <div className="flex bg-slate-100 p-1 rounded-lg">
                                <button
                                  onClick={() => toggleUnit(Unit.FEET)}
                                  className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${
                                    displayUnit === Unit.FEET ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
                                  }`}
                                >
                                  Feet (ft)
                                </button>
                                <button
                                  onClick={() => toggleUnit(Unit.METERS)}
                                  className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${
                                    displayUnit === Unit.METERS ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
                                  }`}
                                >
                                  Meters (m)
                                </button>
                              </div>
                           </div>
                        </div>
                     </div>

                     {/* Room Editor */}
                     <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                           <h3 className="font-bold text-slate-800">Current Layout: Room Dimensions</h3>
                           <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded font-medium">Interactive Editor</span>
                        </div>
                        <div className="overflow-x-auto">
                          <table className="min-w-full divide-y divide-slate-100">
                            <thead className="bg-slate-50">
                              <tr>
                                <th className="px-6 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Room Name</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Length ({unitLabel})</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Width ({unitLabel})</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Area ({areaLabel})</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Usage Notes</th>
                              </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-slate-100">
                              {plan.rooms.map((room, index) => {
                                const edited = editedRooms[index] || { l: 0, w: 0 };
                                const currentArea = (edited.l * edited.w);
                                const displayArea = convertArea(currentArea, plan.unit, displayUnit).toFixed(2);

                                return (
                                  <tr key={index} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-800">{room.name}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                      <input 
                                        type="number" min="0" step="0.1"
                                        value={getDisplayValue(edited.l)}
                                        onChange={(e) => handleDimensionChange(index, 'l', e.target.value)}
                                        className="w-20 px-2 py-1 border border-slate-200 rounded focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                                      />
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                       <input 
                                        type="number" min="0" step="0.1"
                                        value={getDisplayValue(edited.w)}
                                        onChange={(e) => handleDimensionChange(index, 'w', e.target.value)}
                                        className="w-20 px-2 py-1 border border-slate-200 rounded focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                                      />
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-indigo-600">{displayArea}</td>
                                    <td className="px-6 py-4 text-xs text-slate-500 max-w-xs truncate" title={room.description}>{room.description}</td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                     </div>

                     {/* Alternative Layouts Section */}
                     {plan.layoutVariations && plan.layoutVariations.length > 0 && (
                        <div>
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-xl font-bold text-slate-800">Alternative Layout Concepts</h3>
                                <span className="bg-indigo-100 text-indigo-800 text-xs font-bold px-2 py-1 rounded">
                                    {plan.layoutVariations.length} Options Generated
                                </span>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                {plan.layoutVariations.map((variation, index) => (
                                    <div key={index} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col h-full group">
                                        <div className="mb-3">
                                            <h4 className="font-bold text-slate-800 text-lg mb-1 group-hover:text-indigo-600 transition-colors">{variation.name}</h4>
                                            <span className="inline-block bg-slate-100 text-slate-500 text-[10px] uppercase font-bold px-2 py-0.5 rounded">
                                                {variation.keyFeature}
                                            </span>
                                        </div>
                                        <p className="text-sm text-slate-600 mb-4 flex-grow">{variation.description}</p>
                                        <button 
                                            onClick={() => onRegenerate(variation)}
                                            className="w-full mt-auto py-2 px-3 bg-white border border-indigo-200 text-indigo-600 text-sm font-medium rounded-lg hover:bg-indigo-50 hover:border-indigo-300 transition-colors flex items-center justify-center"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                            </svg>
                                            Generate This Layout
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                     )}
                  </div>
               )}

               {/* --- TAB: MATERIALS --- */}
               {activeTab === 'materials' && (
                 <div className="space-y-6">
                    <MaterialCalculator 
                      areaSqFt={totalEditedAreaSqFt} 
                      currency={currency}
                      onCurrencyChange={setCurrency}
                    />
                    
                    {plan.materialRequirements && plan.materialRequirements.length > 0 && (
                      <div className="bg-white p-6 rounded-xl shadow-md border border-slate-200">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 border-b pb-2">
                           <h2 className="text-lg font-bold text-slate-800">AI Estimated Material Schedule</h2>
                           
                           {/* Currency Selector for AI Table */}
                           <div className="flex items-center mt-2 sm:mt-0">
                               <label className="text-xs font-bold text-slate-400 mr-2 uppercase">Custom Cost Currency:</label>
                               <select 
                                   value={currency} 
                                   onChange={(e) => setCurrency(e.target.value)}
                                   className="bg-slate-50 border border-slate-200 text-slate-700 text-sm rounded-lg p-1.5 font-bold outline-none cursor-pointer"
                               >
                                   <option value="$">USD ($)</option>
                                   <option value="€">EUR (€)</option>
                                   <option value="£">GBP (£)</option>
                                   <option value="₹">INR (₹)</option>
                               </select>
                           </div>
                        </div>
                        
                        <div className="overflow-x-auto">
                          <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-50">
                              <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Material</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Est. Quantity</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Custom Cost Note ({currency})</th>
                              </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-slate-200">
                              {plan.materialRequirements.map((item, index) => (
                                <tr key={index}>
                                  <td className="px-6 py-4 text-sm font-medium text-slate-900">{item.material}</td>
                                  <td className="px-6 py-4 text-sm text-slate-500">{item.quantity}</td>
                                  <td className="px-6 py-4">
                                    <div className="relative">
                                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                                        {currency}
                                      </span>
                                      <input 
                                        type="text"
                                        value={customCosts[index] || ''}
                                        onChange={(e) => handleCostChange(index, e.target.value)}
                                        className="w-full md:w-64 pl-8 pr-3 py-1.5 border border-slate-300 rounded focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                                        placeholder={item.estimatedCost.replace(/[^0-9.]/g, '') || "0.00"}
                                      />
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                 </div>
               )}

               {/* --- TAB: STRUCTURAL --- */}
               {activeTab === 'structural' && (
                 <div className="space-y-6">
                    <StructuralLoadCalculator areaSqFt={totalEditedAreaSqFt} floors={floors} />
                    
                    {plan.constructionTips && (
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {plan.constructionTips.map((tip, i) => (
                             <div key={i} className="bg-yellow-50 p-4 rounded-xl border border-yellow-100 flex gap-3">
                                <span className="text-xl">⚠️</span>
                                <div>
                                   <div className="font-bold text-yellow-800 text-sm">{tip.category}</div>
                                   <div className="text-yellow-700 text-xs mt-1">{tip.tip}</div>
                                </div>
                             </div>
                          ))}
                       </div>
                    )}
                 </div>
               )}

               {/* --- TAB: COST --- */}
               {activeTab === 'cost' && (
                  <CostEstimator areaSqFt={totalEditedAreaSqFt} />
               )}

               {/* --- TAB: ENGINEERING --- */}
               {activeTab === 'engineering' && (
                  <AdvancedEngineeringCalculator />
               )}

            </div>
         </div>
      </div>
    </div>
  );
};