import React, { useState, useEffect } from 'react';

interface StructuralLoadCalculatorProps {
  areaSqFt: number;
  floors: number;
}

export const StructuralLoadCalculator: React.FC<StructuralLoadCalculatorProps> = ({ areaSqFt, floors }) => {
  // Default values based on standard residential construction (in pounds per square foot - psf)
  // Dead Load: 60 psf (Concrete slab, walls, finishes)
  // Live Load: 40 psf (Occupancy, furniture - standard residential code)
  const [deadLoadFactor, setDeadLoadFactor] = useState(60);
  const [liveLoadFactor, setLiveLoadFactor] = useState(40);

  const calculateLoads = () => {
    // Total footprint * floors gives gross floor area
    const totalFloorArea = areaSqFt * floors;
    
    // Calculate total lbs
    const totalDeadLoadLbs = totalFloorArea * deadLoadFactor;
    const totalLiveLoadLbs = totalFloorArea * liveLoadFactor;
    
    // Convert to Tons (1 US Ton = 2000 lbs)
    const deadLoadTons = totalDeadLoadLbs / 2000;
    const liveLoadTons = totalLiveLoadLbs / 2000;
    const totalLoadTons = deadLoadTons + liveLoadTons;

    return {
      totalFloorArea,
      deadLoadTons,
      liveLoadTons,
      totalLoadTons
    };
  };

  const { deadLoadTons, liveLoadTons, totalLoadTons } = calculateLoads();

  // Simple heuristic for foundation recommendation
  const getFoundationRecommendation = (tons: number) => {
    if (tons < 50) return { type: "Strip Footing", desc: "Standard shallow foundation suitable for lighter loads." };
    if (tons < 150) return { type: "Reinforced Strip & Pad", desc: "Combination of strip footings for walls and isolated pads for columns." };
    return { type: "Mat / Raft Foundation", desc: "A solid slab covering the entire footprint to distribute heavy loads evenly." };
  };

  // Detailed heuristics for structural analysis
  const getDetailedStructuralSpecs = (floorCount: number, loadTons: number) => {
    let specs = {
        column: { 
            size: "9\" x 9\"", 
            mainBars: "4 nos. 12mm Ø", 
            stirrups: "8mm Ø @ 7\" c/c",
            barCount: 4 
        },
        beam: { 
            size: "9\" x 12\"", 
            mainBars: "2 Top (10mm) + 3 Btm (12mm)", 
            stirrups: "8mm Ø @ 7\" c/c",
            type: "Regular Beam"
        },
        slab: { 
            thickness: "5 inches", 
            reinforcement: "8mm Ø @ 6\" c/c (Main & Dist.)" 
        }
    };

    if (floorCount >= 3 || loadTons > 180) {
       specs = {
            column: { 
                size: "12\" x 15\"", 
                mainBars: "6 nos. 16mm Ø", 
                stirrups: "8mm Ø @ 5\" c/c",
                barCount: 6
            },
            beam: { 
                size: "12\" x 15\"", 
                mainBars: "3 Top (12mm) + 4 Btm (16mm)", 
                stirrups: "8mm Ø @ 5\" c/c",
                type: "Heavy Beam"
            },
            slab: { 
                thickness: "6 inches", 
                reinforcement: "10mm Ø @ 5\" c/c (Main)" 
            }
        };
    } else if (floorCount === 2 || loadTons > 90) {
        specs = {
            column: { 
                size: "12\" x 12\"", 
                mainBars: "4 nos. 16mm Ø", 
                stirrups: "8mm Ø @ 6\" c/c",
                barCount: 4
            },
            beam: { 
                size: "9\" x 15\"", 
                mainBars: "2 Top (12mm) + 3 Btm (16mm)", 
                stirrups: "8mm Ø @ 6\" c/c",
                type: "Medium Beam"
            },
            slab: { 
                thickness: "5.5 inches", 
                reinforcement: "10mm Ø @ 6\" c/c (Main)" 
            }
        };
    }
    return specs;
  };

  const recommendation = getFoundationRecommendation(totalLoadTons);
  const specs = getDetailedStructuralSpecs(floors, totalLoadTons);

  // Helper component for visualization
  const CrossSectionPreview = ({ type, count }: { type: 'column' | 'beam', count: number }) => (
    <div className={`relative bg-slate-200 border-4 border-slate-600 mx-auto mb-2 flex items-center justify-center ${type === 'column' ? 'w-20 h-20' : 'w-20 h-28'}`}>
        <div className="absolute top-1 left-1 w-2.5 h-2.5 bg-slate-800 rounded-full"></div>
        <div className="absolute top-1 right-1 w-2.5 h-2.5 bg-slate-800 rounded-full"></div>
        <div className="absolute bottom-1 left-1 w-2.5 h-2.5 bg-slate-800 rounded-full"></div>
        <div className="absolute bottom-1 right-1 w-2.5 h-2.5 bg-slate-800 rounded-full"></div>
        {count > 4 && (
            <>
                <div className="absolute top-1/2 left-1 w-2.5 h-2.5 bg-slate-800 rounded-full transform -translate-y-1/2"></div>
                <div className="absolute top-1/2 right-1 w-2.5 h-2.5 bg-slate-800 rounded-full transform -translate-y-1/2"></div>
            </>
        )}
        <div className="absolute inset-0 border border-dashed border-slate-400 m-1.5 opacity-50"></div>
    </div>
  );

  return (
    <div className="bg-white p-6 rounded-xl shadow-md border border-slate-200 mt-8 relative overflow-hidden">
      {/* Header */}
      <div className="flex items-center mb-6 border-b pb-4">
        <div className="bg-slate-800 text-white p-2 rounded-lg mr-3">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-800">Structural Load Estimator</h2>
          <p className="text-xs text-slate-500">Estimating vertical gravity loads for foundation planning</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Controls */}
        <div className="space-y-6">
           <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
              <h3 className="text-sm font-semibold text-slate-700 mb-3 uppercase tracking-wider">Load Parameters (PSF)</h3>
              
              <div className="mb-4">
                <div className="flex justify-between mb-1">
                   <label className="text-sm font-medium text-slate-600">Dead Load (Structure)</label>
                   <span className="text-xs font-bold text-slate-500 bg-white px-2 py-0.5 rounded border">{deadLoadFactor} psf</span>
                </div>
                <input 
                  type="range" 
                  min="30" 
                  max="100" 
                  value={deadLoadFactor} 
                  onChange={(e) => setDeadLoadFactor(Number(e.target.value))}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <p className="text-[10px] text-slate-400 mt-1">Weight of walls, floors, roof, and permanent fixtures.</p>
              </div>

              <div>
                <div className="flex justify-between mb-1">
                   <label className="text-sm font-medium text-slate-600">Live Load (Occupancy)</label>
                   <span className="text-xs font-bold text-slate-500 bg-white px-2 py-0.5 rounded border">{liveLoadFactor} psf</span>
                </div>
                <input 
                  type="range" 
                  min="20" 
                  max="100" 
                  value={liveLoadFactor} 
                  onChange={(e) => setLiveLoadFactor(Number(e.target.value))}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-green-600"
                />
                <p className="text-[10px] text-slate-400 mt-1">Weight of people, furniture, and movable equipment.</p>
              </div>
           </div>

           <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-100">
              <h4 className="text-indigo-900 font-bold text-sm mb-1">Recommended Foundation:</h4>
              <p className="text-lg font-bold text-indigo-700">{recommendation.type}</p>
              <p className="text-xs text-indigo-600 mt-1">{recommendation.desc}</p>
           </div>
        </div>

        {/* Results Visualization (Enhanced) */}
        <div className="flex flex-col justify-center bg-slate-50 p-6 rounded-xl border border-slate-100">
            <h4 className="text-sm font-bold text-slate-700 mb-4 text-center uppercase tracking-wide">Load Distribution</h4>
            
            {/* Stacked Bar for Total Context */}
            <div className="mb-6">
               <div className="flex h-4 w-full rounded-full overflow-hidden bg-slate-200 shadow-inner">
                  <div style={{ width: `${(deadLoadTons / totalLoadTons) * 100}%` }} className="bg-blue-500 h-full transition-all duration-500 ease-out"></div>
                  <div style={{ width: `${(liveLoadTons / totalLoadTons) * 100}%` }} className="bg-green-500 h-full transition-all duration-500 ease-out"></div>
               </div>
               <div className="flex justify-between text-[10px] text-slate-500 mt-1 font-medium uppercase">
                  <div className="flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                      <span>Dead Load</span>
                  </div>
                  <div className="flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full bg-green-500"></div>
                      <span>Live Load</span>
                  </div>
               </div>
            </div>

            {/* Detailed Bars */}
            <div className="space-y-5">
                {/* Dead Load Item */}
                <div>
                    <div className="flex justify-between items-end mb-1">
                        <div>
                            <span className="text-xs font-bold text-blue-700 block">Dead Load</span>
                            <span className="text-[10px] text-slate-500">Structure Weight</span>
                        </div>
                        <div className="text-right">
                            <span className="text-lg font-bold text-slate-800">{deadLoadTons.toFixed(1)} <span className="text-xs font-normal text-slate-500">Tons</span></span>
                        </div>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
                        <div className="bg-blue-500 h-2.5 rounded-full transition-all duration-500 ease-out" style={{ width: `${(deadLoadTons / totalLoadTons) * 100}%` }}></div>
                    </div>
                    <div className="text-right mt-0.5">
                       <span className="text-[10px] text-slate-400">{Math.round((deadLoadTons / totalLoadTons) * 100)}% of total</span>
                    </div>
                </div>

                {/* Live Load Item */}
                <div>
                    <div className="flex justify-between items-end mb-1">
                        <div>
                            <span className="text-xs font-bold text-green-700 block">Live Load</span>
                            <span className="text-[10px] text-slate-500">Occupancy Weight</span>
                        </div>
                        <div className="text-right">
                            <span className="text-lg font-bold text-slate-800">{liveLoadTons.toFixed(1)} <span className="text-xs font-normal text-slate-500">Tons</span></span>
                        </div>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
                        <div className="bg-green-500 h-2.5 rounded-full transition-all duration-500 ease-out" style={{ width: `${(liveLoadTons / totalLoadTons) * 100}%` }}></div>
                    </div>
                    <div className="text-right mt-0.5">
                       <span className="text-[10px] text-slate-400">{Math.round((liveLoadTons / totalLoadTons) * 100)}% of total</span>
                    </div>
                </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-200 text-center">
                <p className="text-slate-400 text-xs uppercase font-semibold mb-1">Total Vertical Load</p>
                <div className="text-4xl font-black text-slate-800 tracking-tight">
                    {Math.round(totalLoadTons).toLocaleString()} <span className="text-lg text-slate-400 font-medium">Tons</span>
                </div>
                <p className="text-xs text-slate-400 mt-2">
                    For a {floors}-story building with {Math.round(areaSqFt).toLocaleString()} sq.ft footprint
                </p>
            </div>
        </div>
      </div>

      {/* Structural Analysis Feature */}
      <div className="mt-8 border-t border-slate-200 pt-6">
        <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-slate-800 flex items-center">
                <span className="bg-slate-100 p-1.5 rounded-lg mr-2 text-slate-600">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                </span>
                Structural Analysis & Sizing
            </h3>
            <span className="px-2 py-1 bg-red-50 text-red-600 text-xs font-bold rounded border border-red-100 uppercase">Estimates Only</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Column Specs */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-all">
                <div className="text-center mb-3">
                    <div className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">RC Column</div>
                    <div className="text-2xl font-extrabold text-slate-800">{specs.column.size}</div>
                </div>
                <CrossSectionPreview type="column" count={specs.column.barCount} />
                <div className="space-y-2 mt-4">
                    <div className="flex justify-between text-sm">
                        <span className="text-slate-500">Main Bars:</span>
                        <span className="font-semibold text-slate-700">{specs.column.mainBars}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-slate-500">Stirrups:</span>
                        <span className="font-semibold text-slate-700">{specs.column.stirrups}</span>
                    </div>
                </div>
            </div>

            {/* Beam Specs */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-all">
                <div className="text-center mb-3">
                    <div className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">RC Beam</div>
                    <div className="text-2xl font-extrabold text-slate-800">{specs.beam.size}</div>
                </div>
                <CrossSectionPreview type="beam" count={4} />
                <div className="space-y-2 mt-4">
                    <div className="flex justify-between text-sm">
                        <span className="text-slate-500">Reinforcement:</span>
                        <span className="font-semibold text-slate-700 text-right max-w-[120px] leading-tight">{specs.beam.mainBars}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-slate-500">Stirrups:</span>
                        <span className="font-semibold text-slate-700">{specs.beam.stirrups}</span>
                    </div>
                </div>
            </div>

            {/* Slab Specs */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
                <div>
                    <div className="text-center mb-3">
                        <div className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">RC Slab</div>
                        <div className="text-2xl font-extrabold text-slate-800">{specs.slab.thickness}</div>
                    </div>
                    <div className="h-20 bg-slate-100 border-t-4 border-b-4 border-slate-300 mx-auto w-full relative mb-4 flex items-center justify-center">
                        <div className="w-full border-t border-dashed border-slate-400"></div>
                        <span className="absolute bg-white px-2 text-xs text-slate-400 font-mono">Profile</span>
                    </div>
                </div>
                <div className="space-y-2">
                    <div className="text-sm border-t pt-2">
                        <span className="text-slate-500 block mb-1">Steel Mesh:</span>
                        <span className="font-semibold text-slate-700 block">{specs.slab.reinforcement}</span>
                    </div>
                </div>
            </div>
        </div>

        <div className="mt-6 bg-red-50 p-4 rounded-lg border border-red-100 flex items-start">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-500 mr-2 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <p className="text-xs text-red-700 leading-relaxed">
                <strong>Safety Disclaimer:</strong> The structural dimensions and reinforcement details provided above are <span className="underline">conceptual estimates only</span> based on general heuristic rules. They do <strong>NOT</strong> account for specific soil bearing capacity, seismic zones, wind loads, or local building codes. You must consult a licensed Structural Engineer for a certified design before commencing any construction work.
            </p>
        </div>
      </div>
    </div>
  );
};