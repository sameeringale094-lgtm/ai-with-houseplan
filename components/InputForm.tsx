import React, { useState, useEffect } from 'react';
import { Unit, UserInput } from '../types';

interface InputFormProps {
  onSubmit: (data: UserInput) => void;
  isLoading: boolean;
  initialValues?: UserInput | null;
}

const AVAILABLE_ROOMS = [
  "Master Bedroom",
  "Kitchen",
  "Hall",
  "Standard Bedroom",
  "Living Room",
  "Bathroom",
  "Dining Room",
  "Garage",
  "Study Room",
  "Balcony",
  "Pooja Room",
  "Store Room"
];

export const InputForm: React.FC<InputFormProps> = ({ onSubmit, isLoading, initialValues }) => {
  const [formData, setFormData] = useState<UserInput>({
    length: 40,
    width: 30,
    unit: Unit.FEET,
    floors: 1,
    style: 'Modern Minimalist',
    requirements: '',
    selectedRooms: ["Master Bedroom", "Kitchen", "Hall", "Bathroom"],
  });

  useEffect(() => {
    if (initialValues) {
      setFormData(initialValues);
    }
  }, [initialValues]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'length' || name === 'width' || name === 'floors' ? Number(value) : value
    }));
  };

  const handleRoomToggle = (room: string) => {
    setFormData(prev => {
      const currentRooms = prev.selectedRooms || [];
      if (currentRooms.includes(room)) {
        return { ...prev, selectedRooms: currentRooms.filter(r => r !== room) };
      } else {
        return { ...prev, selectedRooms: [...currentRooms, room] };
      }
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="bg-white p-8 rounded-2xl shadow-xl border border-slate-200">
      <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center border-b border-slate-100 pb-4">
        <span className="bg-indigo-100 text-indigo-600 p-2 rounded-lg mr-3">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
        </span>
        Project Parameters
      </h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">Length</label>
            <input
              type="number"
              name="length"
              value={formData.length}
              onChange={handleChange}
              min="10"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition font-medium text-slate-800"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">Width</label>
            <input
              type="number"
              name="width"
              value={formData.width}
              onChange={handleChange}
              min="10"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition font-medium text-slate-800"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-5">
            <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">Unit</label>
            <div className="relative">
                <select
                    name="unit"
                    value={formData.unit}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none appearance-none font-medium text-slate-800"
                >
                    <option value={Unit.FEET}>Feet (ft)</option>
                    <option value={Unit.METERS}>Meters (m)</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                </div>
            </div>
            </div>

            <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">Floors</label>
            <div className="relative">
                <select
                    name="floors"
                    value={formData.floors}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none appearance-none font-medium text-slate-800"
                >
                    <option value={1}>1 Story</option>
                    <option value={2}>2 Stories</option>
                    <option value={3}>3 Stories</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                </div>
            </div>
            </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">Architectural Style</label>
          <div className="relative">
            <select
                name="style"
                value={formData.style}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none appearance-none font-medium text-slate-800"
            >
                <option value="Modern Minimalist">Modern Minimalist</option>
                <option value="Contemporary">Contemporary</option>
                <option value="Traditional">Traditional</option>
                <option value="Ranch">Ranch</option>
                <option value="Colonial">Colonial</option>
                <option value="Industrial">Industrial</option>
                <option value="Mediterranean">Mediterranean</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-3">Required Rooms</label>
          <div className="grid grid-cols-2 gap-3">
            {AVAILABLE_ROOMS.map(room => (
              <label key={room} className={`flex items-center p-2 rounded-lg border cursor-pointer transition-all ${formData.selectedRooms.includes(room) ? 'bg-indigo-50 border-indigo-200' : 'bg-white border-slate-100 hover:bg-slate-50'}`}>
                <input
                  type="checkbox"
                  checked={formData.selectedRooms.includes(room)}
                  onChange={() => handleRoomToggle(room)}
                  className="w-4 h-4 text-indigo-600 bg-gray-100 border-gray-300 rounded focus:ring-indigo-500"
                />
                <span className={`ml-2 text-sm ${formData.selectedRooms.includes(room) ? 'text-indigo-900 font-medium' : 'text-slate-600'}`}>
                  {room}
                </span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">Specific Requirements</label>
          <textarea
            name="requirements"
            value={formData.requirements}
            onChange={handleChange}
            placeholder="E.g., Large north-facing windows, open kitchen layout..."
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition h-24 resize-none text-slate-800"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className={`w-full py-4 px-6 rounded-xl text-white font-bold text-lg shadow-lg shadow-indigo-500/30 transition-all duration-200 transform ${
            isLoading 
              ? 'bg-indigo-400 cursor-not-allowed' 
              : 'bg-indigo-600 hover:bg-indigo-700 hover:-translate-y-1'
          }`}
        >
          {isLoading ? (
            <span className="flex items-center justify-center">
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Architecting Plan...
            </span>
          ) : (
            'Generate House Plan'
          )}
        </button>
      </form>
    </div>
  );
};