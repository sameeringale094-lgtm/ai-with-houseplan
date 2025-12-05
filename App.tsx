import React, { useState, useEffect } from 'react';
import { InputForm } from './components/InputForm';
import { PlanDisplay } from './components/PlanDisplay';
import { BlueprintVisualizer, ViewType3D } from './components/BlueprintVisualizer';
import { PlanData, UserInput, LayoutVariation } from './types';
import { generateConstructionPlan, generateBlueprintImage, generate3DView } from './services/geminiService';

const STORAGE_KEY = 'house_plan_ai_data_v1';

const App: React.FC = () => {
  const [planData, setPlanData] = useState<PlanData | null>(null);
  
  // 2D Blueprint State
  const [blueprintImage, setBlueprintImage] = useState<string | null>(null);
  const [isBlueprintLoading, setIsBlueprintLoading] = useState(false);
  
  // 3D Render State
  const [threeDImage, setThreeDImage] = useState<string | null>(null);
  const [is3DLoading, setIs3DLoading] = useState(false);

  // General State
  const [isPlanLoading, setIsPlanLoading] = useState(false);
  const [lastInput, setLastInput] = useState<UserInput | null>(null);
  const [error, setError] = useState<string | null>(null);

  // UI State
  const [isInputModalOpen, setIsInputModalOpen] = useState(false);

  // Load from local storage on mount
  useEffect(() => {
    const savedData = localStorage.getItem(STORAGE_KEY);
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        if (parsed.planData) setPlanData(parsed.planData);
        if (parsed.lastInput) setLastInput(parsed.lastInput);
        if (parsed.blueprintImage) setBlueprintImage(parsed.blueprintImage);
        if (parsed.threeDImage) setThreeDImage(parsed.threeDImage);
      } catch (err) {
        console.error("Error loading saved plan:", err);
      }
    }
  }, []);

  // Save to local storage whenever main state changes
  useEffect(() => {
    if (planData || lastInput) {
      const dataToSave = {
        planData,
        lastInput,
        blueprintImage,
        threeDImage
      };
      
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
      } catch (e) {
        console.warn("Storage quota exceeded, trying to save without images", e);
        try {
           const { blueprintImage: _, threeDImage: __, ...textData } = dataToSave;
           localStorage.setItem(STORAGE_KEY, JSON.stringify(textData));
        } catch (e2) {
           console.error("Failed to save plan data", e2);
        }
      }
    }
  }, [planData, lastInput, blueprintImage, threeDImage]);

  const handleGeneratePlan = async (input: UserInput) => {
    setIsPlanLoading(true);
    setBlueprintImage(null);
    setThreeDImage(null);
    setPlanData(null);
    setError(null);
    setLastInput(input);
    setIsInputModalOpen(false); // Close modal if open

    try {
      const data = await generateConstructionPlan(input);
      setPlanData(data);
    } catch (err: any) {
      setError(err.message || "An error occurred while generating the plan.");
      console.error(err);
    } finally {
      setIsPlanLoading(false);
    }
  };

  const handleRegenerate = (variation: LayoutVariation) => {
    if (!lastInput) return;

    // Create a modified input object for the regeneration
    const modifiedInput: UserInput = {
      ...lastInput,
      requirements: `Focus on layout style: ${variation.name}. ${variation.description}. Previous requirements: ${lastInput.requirements}`
    };

    handleGeneratePlan(modifiedInput);
  };

  const handleGenerateBlueprint = async () => {
    if (!lastInput) return;
    
    setIsBlueprintLoading(true);
    setError(null);

    try {
      const imageUrl = await generateBlueprintImage(lastInput);
      setBlueprintImage(imageUrl);
    } catch (err: any) {
      setError(err.message || "Failed to generate blueprint image.");
      console.error(err);
    } finally {
      setIsBlueprintLoading(false);
    }
  };

  const handleGenerate3D = async (viewType: ViewType3D) => {
    if (!lastInput) return;

    setIs3DLoading(true);
    setError(null);

    try {
      const imageUrl = await generate3DView(lastInput, viewType);
      setThreeDImage(imageUrl);
    } catch (err: any) {
      setError(err.message || "Failed to generate 3D visualization.");
      console.error(err);
    } finally {
      setIs3DLoading(false);
    }
  };

  const handleNewProject = () => {
    if (window.confirm("Are you sure you want to start a new project? This will clear your current plan.")) {
      setPlanData(null);
      setBlueprintImage(null);
      setThreeDImage(null);
      setLastInput(null);
      setError(null);
      localStorage.removeItem(STORAGE_KEY);
      setIsInputModalOpen(false);
    }
  };

  // Props to pass to visualizer, bundled for cleaner passing
  const visualizerProps = {
    blueprintUrl: blueprintImage,
    renderUrl: threeDImage,
    isBlueprintLoading,
    isRenderLoading: is3DLoading,
    onGenerateBlueprint: handleGenerateBlueprint,
    onGenerateRender: handleGenerate3D,
    hasPlan: !!planData
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans flex flex-col">
      {/* --- App Header (Always Visible) --- */}
      <header className="bg-slate-900 text-white shadow-lg z-50">
        <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-600 p-2 rounded-lg shadow-indigo-500/50 shadow-md">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight leading-none">HousePlan <span className="text-indigo-400">AI</span></h1>
              <span className="text-[10px] text-slate-400 font-medium tracking-wider uppercase">Intelligent Construction Planner</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
             {planData ? (
                <>
                  <button 
                    onClick={() => setIsInputModalOpen(true)}
                    className="text-sm text-slate-300 hover:text-white transition-colors"
                  >
                    Edit Parameters
                  </button>
                  <button 
                    onClick={handleNewProject}
                    className="flex items-center space-x-2 bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded-lg border border-slate-700 transition-all text-sm font-medium"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    <span>New Project</span>
                  </button>
                </>
             ) : (
                <div className="text-xs text-slate-500 hidden sm:block">Powered by Gemini 2.5</div>
             )}
          </div>
        </div>
      </header>

      {/* --- Main Content --- */}
      <main className="flex-grow flex flex-col h-[calc(100vh-64px)] overflow-hidden">
        {error && (
          <div className="bg-red-50 border-b border-red-200 p-4">
            <div className="max-w-7xl mx-auto flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          </div>
        )}

        {!planData ? (
          // --- LANDING PAGE MODE ---
          <div className="flex-grow overflow-auto bg-slate-50">
             <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
                   {/* Left: Introduction & Form */}
                   <div className="space-y-8">
                      <div>
                        <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight sm:text-5xl mb-4">
                           Design your dream home <span className="text-indigo-600">in seconds.</span>
                        </h2>
                        <p className="text-lg text-slate-600 leading-relaxed">
                           Enter your land dimensions and requirements. Our AI architect will generate a comprehensive floor plan, 
                           structural analysis, material estimates, and 3D visualizations instantly.
                        </p>
                      </div>
                      
                      <InputForm 
                        onSubmit={handleGeneratePlan} 
                        isLoading={isPlanLoading} 
                        initialValues={lastInput}
                      />
                   </div>

                   {/* Right: Visualizer Placeholder / Hero Image */}
                   <div className="hidden lg:block relative sticky top-8">
                      <div className="absolute inset-0 bg-indigo-500 rounded-3xl transform rotate-3 opacity-10"></div>
                      <div className="relative bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200">
                          <BlueprintVisualizer {...visualizerProps} />
                      </div>
                      
                      <div className="mt-8 grid grid-cols-2 gap-4">
                         <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex items-center space-x-3">
                            <div className="bg-blue-100 p-2 rounded-lg text-blue-600">
                               <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                               </svg>
                            </div>
                            <div>
                               <div className="font-bold text-slate-800">Cost Estimates</div>
                               <div className="text-xs text-slate-500">Real-time Budgeting</div>
                            </div>
                         </div>
                         <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex items-center space-x-3">
                            <div className="bg-purple-100 p-2 rounded-lg text-purple-600">
                               <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                               </svg>
                            </div>
                            <div>
                               <div className="font-bold text-slate-800">Structural Specs</div>
                               <div className="text-xs text-slate-500">AI Engineering</div>
                            </div>
                         </div>
                      </div>
                   </div>
                </div>
             </div>
          </div>
        ) : (
          // --- DASHBOARD MODE ---
          <PlanDisplay 
             plan={planData} 
             floors={lastInput?.floors || 1} 
             visualizerProps={visualizerProps}
             onEditParams={() => setIsInputModalOpen(true)}
             onRegenerate={handleRegenerate}
          />
        )}
      </main>

      {/* Input Modal (Overlay for Dashboard Mode) */}
      {isInputModalOpen && planData && (
        <div className="fixed inset-0 z-[60] overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-slate-900 bg-opacity-75 transition-opacity" aria-hidden="true" onClick={() => setIsInputModalOpen(false)}></div>
            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
              <div className="absolute top-0 right-0 pt-4 pr-4">
                <button 
                  type="button" 
                  onClick={() => setIsInputModalOpen(false)}
                  className="bg-white rounded-md text-slate-400 hover:text-slate-500 focus:outline-none"
                >
                  <span className="sr-only">Close</span>
                  <svg className="h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="p-6">
                <InputForm 
                   onSubmit={handleGeneratePlan} 
                   isLoading={isPlanLoading} 
                   initialValues={lastInput} 
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
