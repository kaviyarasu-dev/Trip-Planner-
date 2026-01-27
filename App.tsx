
import React, { useState } from 'react';
import { generateTripItinerary } from './services/gemini';
import { TripPlan, TripRequest } from './components/types';
import { ItineraryDisplay } from './components/ItineraryDisplay';
import { MapPin, Calendar, ArrowRight, Flag, Compass, Bike, ChevronLeft, Loader2, Sparkles, Map, Mountain } from 'lucide-react';

type Step = 'start' | 'end' | 'details' | 'loading' | 'result';

const App = () => {
  const [step, setStep] = useState<Step>('start');
  const [request, setRequest] = useState<TripRequest>({
    startLocation: '',
    destination: '',
    days: 3,
    isRoundTrip: false,
    preferences: ''
  });

  const [plan, setPlan] = useState<TripPlan | null>(null);
  const [groundingSources, setGroundingSources] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (request.startLocation.trim()) setStep('end');
  };

  const handleEnd = (e: React.FormEvent) => {
    e.preventDefault();
    if (request.destination.trim()) setStep('details');
  };

  const handleFinalize = async (e: React.FormEvent) => {
    e.preventDefault();
    setStep('loading');
    setLoading(true);
    setError(null);
    
    try {
      const result = await generateTripItinerary(
        request.startLocation,
        request.destination,
        request.days,
        request.isRoundTrip,
        request.preferences
      );
      setPlan(result.plan);
      setGroundingSources(result.groundingSources);
      setStep('result');
    } catch (err: any) {
      setError(err.message || "Failed to generate itinerary. Please try again.");
      setStep('details');
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setStep('start');
    setPlan(null);
    setRequest({
      startLocation: '',
      destination: '',
      days: 3,
      isRoundTrip: false,
      preferences: ''
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      <nav className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex justify-between items-center">
          <div className="flex items-center gap-3 cursor-pointer" onClick={reset}>
            <div className="bg-blue-600 p-2 rounded-xl">
              <Compass className="h-5 w-5 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight">VeloVenture</span>
          </div>
          {step === 'result' && (
            <button 
              onClick={reset}
              className="text-xs font-bold text-blue-600 bg-blue-50 px-4 py-2 rounded-full hover:bg-blue-100 transition-all uppercase tracking-widest"
            >
              Start New Plan
            </button>
          )}
        </div>
      </nav>

      <main className="py-12 px-6 max-w-7xl mx-auto">
        {(step === 'start' || step === 'end' || step === 'details') && (
          <div className="max-w-xl mx-auto">
            {/* Progress Bar */}
            <div className="flex gap-2 mb-12">
              <div className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${step === 'start' ? 'bg-blue-600' : 'bg-blue-200'}`} />
              <div className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${step === 'end' ? 'bg-blue-600' : 'bg-blue-200'}`} />
              <div className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${step === 'details' ? 'bg-blue-600' : 'bg-blue-200'}`} />
            </div>

            {step === 'start' && (
              <form onSubmit={handleStart} className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
                <div className="space-y-4">
                  <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-6">
                    <MapPin className="w-8 h-8" />
                  </div>
                  <h1 className="text-3xl font-black text-slate-900 tracking-tight">First, where are you starting your journey?</h1>
                  <p className="text-slate-500 font-medium">Enter a city, landmark, or specific coordinate for your origin.</p>
                </div>
                <input 
                  autoFocus
                  type="text"
                  placeholder="e.g. San Francisco, CA"
                  className="w-full bg-white border border-slate-200 rounded-2xl px-6 py-5 text-lg font-bold outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all shadow-sm"
                  value={request.startLocation}
                  onChange={(e) => setRequest({...request, startLocation: e.target.value})}
                />
                <button 
                  type="submit"
                  disabled={!request.startLocation.trim()}
                  className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black text-lg flex items-center justify-center gap-3 hover:bg-slate-800 transition-all active:scale-[0.98] disabled:opacity-20 shadow-xl shadow-slate-900/10"
                >
                  Next Step <ArrowRight className="w-5 h-5" />
                </button>
              </form>
            )}

            {step === 'end' && (
              <form onSubmit={handleEnd} className="space-y-8 animate-in fade-in slide-in-from-right-4">
                <button onClick={() => setStep('start')} className="flex items-center gap-2 text-slate-400 font-bold text-sm hover:text-slate-600 transition-colors">
                  <ChevronLeft className="w-4 h-4" /> Go Back
                </button>
                <div className="space-y-4">
                  <div className="w-16 h-16 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center mb-6">
                    <Flag className="w-8 h-8" />
                  </div>
                  <h1 className="text-3xl font-black text-slate-900 tracking-tight">Where is your final objective?</h1>
                  <p className="text-slate-500 font-medium">Tell us where you want to end your expedition.</p>
                </div>
                <input 
                  autoFocus
                  type="text"
                  placeholder="e.g. Los Angeles, CA"
                  className="w-full bg-white border border-slate-200 rounded-2xl px-6 py-5 text-lg font-bold outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all shadow-sm"
                  value={request.destination}
                  onChange={(e) => setRequest({...request, destination: e.target.value})}
                />
                <button 
                  type="submit"
                  disabled={!request.destination.trim()}
                  className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black text-lg flex items-center justify-center gap-3 hover:bg-slate-800 transition-all active:scale-[0.98] disabled:opacity-20 shadow-xl shadow-slate-900/10"
                >
                  Continue <ArrowRight className="w-5 h-5" />
                </button>
              </form>
            )}

            {step === 'details' && (
              <form onSubmit={handleFinalize} className="space-y-8 animate-in fade-in slide-in-from-right-4">
                <button onClick={() => setStep('end')} className="flex items-center gap-2 text-slate-400 font-bold text-sm hover:text-slate-600 transition-colors">
                  <ChevronLeft className="w-4 h-4" /> Go Back
                </button>
                <div className="space-y-4">
                  <div className="w-16 h-16 bg-green-50 text-green-600 rounded-2xl flex items-center justify-center mb-6">
                    <Calendar className="w-8 h-8" />
                  </div>
                  <h1 className="text-3xl font-black text-slate-900 tracking-tight">Finalizing Mission Parameters</h1>
                  <p className="text-slate-500 font-medium">How many days do you have, and what's your riding style?</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Duration (Days)</label>
                    <input 
                      type="number"
                      min="1"
                      max="30"
                      className="w-full bg-white border border-slate-200 rounded-2xl px-6 py-4 font-bold outline-none focus:border-blue-500 transition-all"
                      value={request.days}
                      onChange={(e) => setRequest({...request, days: parseInt(e.target.value) || 1})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Round Trip?</label>
                    <div className="flex gap-2">
                      <button 
                        type="button"
                        onClick={() => setRequest({...request, isRoundTrip: false})}
                        className={`flex-1 py-4 rounded-2xl font-bold transition-all ${!request.isRoundTrip ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}`}
                      >
                        One-Way
                      </button>
                      <button 
                        type="button"
                        onClick={() => setRequest({...request, isRoundTrip: true})}
                        className={`flex-1 py-4 rounded-2xl font-bold transition-all ${request.isRoundTrip ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}`}
                      >
                        Loop
                      </button>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Preferences & Terrain</label>
                  <textarea 
                    placeholder="e.g. Scenic coastline, gravel paths, low traffic, historical sights..."
                    className="w-full bg-white border border-slate-200 rounded-2xl px-6 py-4 font-medium h-32 outline-none focus:border-blue-500 transition-all resize-none"
                    value={request.preferences}
                    onChange={(e) => setRequest({...request, preferences: e.target.value})}
                  />
                </div>

                {error && <p className="text-red-500 text-sm font-bold bg-red-50 p-4 rounded-xl border border-red-100">{error}</p>}

                <button 
                  type="submit"
                  className="w-full bg-blue-600 text-white py-5 rounded-2xl font-black text-lg flex items-center justify-center gap-3 hover:bg-blue-700 transition-all active:scale-[0.98] shadow-xl shadow-blue-600/20 group"
                >
                  Generate Professional Itinerary <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                </button>
              </form>
            )}
          </div>
        )}

        {step === 'loading' && (
          <div className="max-w-lg mx-auto py-20 text-center space-y-12 animate-in fade-in zoom-in-95">
            <div className="relative inline-block">
              <div className="absolute inset-0 bg-blue-500 blur-[80px] opacity-20 animate-pulse"></div>
              <div className="bg-slate-900 p-12 rounded-[3rem] shadow-2xl relative z-10">
                <Compass className="w-24 h-24 text-white animate-[spin_8s_linear_infinite]" />
              </div>
            </div>
            <div className="space-y-4">
              <h2 className="text-4xl font-black tracking-tight">Analyzing Terrain...</h2>
              <p className="text-slate-400 font-bold uppercase tracking-[0.4em] text-xs">Assembling Your Solo Adventure</p>
            </div>
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm max-w-sm mx-auto space-y-3">
              {[
                'Searching coastal bike networks',
                'Identifying historical supply points',
                'Evaluating elevation profiles',
                'Finalizing tactical map'
              ].map((text, i) => (
                <div key={i} className="flex items-center gap-3 text-slate-500 font-medium text-sm animate-in fade-in slide-in-from-bottom-2" style={{ animationDelay: `${i * 0.5}s` }}>
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                  {text}...
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 'result' && plan && (
          <div className="animate-in fade-in slide-in-from-bottom-10 duration-1000">
            <ItineraryDisplay 
              plan={plan} 
              groundingSources={groundingSources} 
              userStart={request.startLocation}
              userEnd={request.destination}
            />
          </div>
        )}
      </main>

      {/* Decorative BG element */}
      <div className="fixed top-0 right-0 w-[600px] h-[600px] bg-blue-500/5 blur-[120px] rounded-full pointer-events-none -z-10 translate-x-1/2 -translate-y-1/2"></div>
      <div className="fixed bottom-0 left-0 w-[400px] h-[400px] bg-purple-500/5 blur-[120px] rounded-full pointer-events-none -z-10 -translate-x-1/2 translate-y-1/2"></div>
    </div>
  );
};

export default App;
