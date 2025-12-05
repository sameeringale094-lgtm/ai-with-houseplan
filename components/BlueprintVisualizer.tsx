import React, { useState } from 'react';

export type ViewType3D = 'isometric' | 'cutaway' | 'exterior';

interface BlueprintVisualizerProps {
  blueprintUrl: string | null;
  renderUrl: string | null;
  isBlueprintLoading: boolean;
  isRenderLoading: boolean;
  onGenerateBlueprint: () => void;
  onGenerateRender: (type: ViewType3D) => void;
  hasPlan: boolean;
}

type ViewMode = '2d' | '3d';

export const BlueprintVisualizer: React.FC<BlueprintVisualizerProps> = ({ 
  blueprintUrl, 
  renderUrl, 
  isBlueprintLoading, 
  isRenderLoading, 
  onGenerateBlueprint, 
  onGenerateRender,
  hasPlan 
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>('2d');
  const [viewType3D, setViewType3D] = useState<ViewType3D>('isometric');

  if (!hasPlan && !isBlueprintLoading && !isRenderLoading && !blueprintUrl && !renderUrl) {
    return (
      <div className="h-96 w-full rounded-xl blueprint-grid flex flex-col items-center justify-center text-white/50 border-4 border-white/10 p-8 text-center bg-slate-900">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
        <p className="text-lg">Enter dimensions to start planning</p>
      </div>
    );
  }

  const currentUrl = viewMode === '2d' ? blueprintUrl : renderUrl;
  const isLoading = viewMode === '2d' ? isBlueprintLoading : isRenderLoading;
  
  const handleGenerate = () => {
    if (viewMode === '2d') {
      onGenerateBlueprint();
    } else {
      onGenerateRender(viewType3D);
    }
  };
  
  const label = viewMode === '2d' ? "2D Blueprint" : "3D Visualization";
  const buttonText = viewMode === '2d' ? "Generate Blueprint" : "Generate 3D Render";

  return (
    <div className="bg-slate-900 rounded-xl overflow-hidden shadow-2xl border border-slate-700 flex flex-col h-full">
      <div className="bg-slate-800 px-4 py-3 flex flex-wrap gap-3 justify-between items-center border-b border-slate-700">
        <div className="flex space-x-2 bg-slate-900 p-1 rounded-lg">
          <button
            onClick={() => setViewMode('2d')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
              viewMode === '2d' 
                ? 'bg-blue-600 text-white shadow' 
                : 'text-slate-400 hover:text-white hover:bg-slate-700'
            }`}
          >
            2D Blueprint
          </button>
          <button
            onClick={() => setViewMode('3d')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
              viewMode === '3d' 
                ? 'bg-purple-600 text-white shadow' 
                : 'text-slate-400 hover:text-white hover:bg-slate-700'
            }`}
          >
            3D Model
          </button>
        </div>

        {viewMode === '3d' && (
           <select 
             value={viewType3D}
             onChange={(e) => setViewType3D(e.target.value as ViewType3D)}
             className="bg-slate-700 text-white text-xs rounded border border-slate-600 px-2 py-1.5 outline-none focus:ring-1 focus:ring-purple-500"
           >
             <option value="isometric">Isometric Floor Plan (Walls Up)</option>
             <option value="cutaway">Interior Cutaway</option>
             <option value="exterior">Exterior Facade</option>
           </select>
        )}

        {hasPlan && !currentUrl && !isLoading && (
          <button 
            onClick={handleGenerate}
            className={`text-xs px-3 py-1 rounded transition-colors text-white ${
               viewMode === '2d' ? 'bg-blue-600 hover:bg-blue-500' : 'bg-purple-600 hover:bg-purple-500'
            }`}
          >
            {buttonText}
          </button>
        )}
      </div>
      
      <div className={`flex-1 relative min-h-[400px] flex items-center justify-center ${viewMode === '2d' ? 'blueprint-grid' : 'bg-gradient-to-br from-slate-900 to-slate-800'}`}>
        {isLoading ? (
          <div className="flex flex-col items-center justify-center">
             <div className={`w-12 h-12 border-4 border-t-transparent rounded-full animate-spin mb-4 ${viewMode === '2d' ? 'border-blue-400' : 'border-purple-400'}`}></div>
             <p className={`animate-pulse ${viewMode === '2d' ? 'text-blue-400' : 'text-purple-400'}`}>
               {viewMode === '2d' ? 'Drafting Blueprint...' : 'Rendering 3D Model...'}
             </p>
          </div>
        ) : currentUrl ? (
          <div className="relative w-full h-full group">
            <img 
              src={currentUrl} 
              alt={label} 
              className="w-full h-full object-contain p-2"
            />
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
               <button 
                 onClick={handleGenerate}
                 className="bg-white/10 backdrop-blur text-white px-4 py-2 rounded-full font-semibold hover:bg-white/20 transition border border-white/20"
               >
                 Regenerate
               </button>
               <a 
                 href={currentUrl} 
                 download={`house-${viewMode}.png`}
                 className="bg-white text-slate-900 px-4 py-2 rounded-full font-semibold hover:bg-slate-200 transition shadow-lg"
               >
                 Download
               </a>
            </div>
            {viewMode === '3d' && (
              <div className="absolute bottom-4 left-4 bg-black/60 text-white text-xs px-2 py-1 rounded backdrop-blur-md">
                View: {viewType3D.charAt(0).toUpperCase() + viewType3D.slice(1)}
              </div>
            )}
          </div>
        ) : (
          <div className="text-center p-8">
             <div className="w-16 h-16 mx-auto bg-slate-800/50 rounded-full flex items-center justify-center mb-4 text-slate-500 border border-slate-700">
               {viewMode === '2d' ? (
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                 </svg>
               ) : (
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                 </svg>
               )}
             </div>
             <p className="text-slate-400 max-w-xs mx-auto mb-4">
               {viewMode === '2d' 
                 ? "The text plan is ready. Would you like to generate a schematic blueprint?" 
                 : "Visualize your plan in 3D. Choose a perspective (Isometric, Cutaway, Exterior) to see every detail."}
             </p>
             <button 
               onClick={handleGenerate}
               className={`text-white px-6 py-2 rounded-lg font-medium transition-all shadow-lg ${
                 viewMode === '2d' 
                   ? 'bg-blue-600 hover:bg-blue-500 hover:shadow-blue-500/25' 
                   : 'bg-purple-600 hover:bg-purple-500 hover:shadow-purple-500/25'
               }`}
             >
               {buttonText}
             </button>
          </div>
        )}
      </div>
    </div>
  );
};
