
import React from 'react';
import { Map, Flag, Compass, Zap, MapPin, Sparkles, Navigation } from 'lucide-react';
import { GroundingSources } from './GroundingSources';
import { PlaceCard } from './PlaceCard';

interface Props {
  plan: any;
  groundingSources: any[];
  userStart: string;
  userEnd: string;
}

export const ItineraryDisplay: React.FC<Props> = ({ plan, groundingSources, userStart, userEnd }) => {
  if (!plan) return null;

  const generateMapLink = () => {
    const outbound = plan.outbound_leg?.itinerary || [];
    const inbound = plan.return_leg?.itinerary || [];
    
    const stops = [
      userStart,
      ...outbound.map((s: any) => s.stopName),
      userEnd,
      ...inbound.map((s: any) => s.stopName),
      userStart
    ];

    const uniqueStops = Array.from(new Set(stops.filter(Boolean)));
    const baseUrl = "https://www.google.com/maps/dir/?api=1";
    const origin = encodeURIComponent(uniqueStops[0]);
    const destination = encodeURIComponent(uniqueStops[uniqueStops.length - 1]);
    const waypoints = uniqueStops.slice(1, -1).map(w => encodeURIComponent(w)).join('|');

    return `${baseUrl}&origin=${origin}&destination=${destination}&waypoints=${waypoints}&travelmode=motorcycle`;
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10 pb-20">
      {/* Header */}
      <div className="bg-slate-900 text-white rounded-[3rem] p-10 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/20 blur-[100px] rounded-full -mr-20 -mt-20"></div>
        <div className="relative z-10 space-y-6">
          <div className="flex items-center gap-3">
             <div className="bg-blue-500/20 border border-blue-500/30 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest text-blue-400 flex items-center gap-2">
                <Sparkles className="w-3 h-3" /> Geospatial Analysis Complete
             </div>
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter">{plan.tripName}</h1>
          <p className="text-slate-400 text-lg max-w-2xl font-medium leading-relaxed">{plan.summary}</p>
          
          <div className="flex flex-wrap gap-4 pt-4">
            <div className="bg-white/5 border border-white/10 px-6 py-4 rounded-2xl flex items-center gap-3 font-bold text-slate-200">
               <Zap className="w-5 h-5 text-yellow-400" />
               <div>
                  <p className="text-[10px] text-slate-500 uppercase tracking-tighter">Distance Profile</p>
                  <p className="text-sm">{plan.totalDistance}</p>
               </div>
            </div>
            <a 
              href={generateMapLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white text-slate-900 px-8 py-4 rounded-2xl font-black text-sm flex items-center gap-2 hover:bg-slate-100 transition-all active:scale-95 shadow-xl shadow-white/10"
            >
              <Map className="w-5 h-5" /> Launch Tactical Map
            </a>
          </div>

          <div className="pt-6 border-t border-white/5">
            <GroundingSources sources={groundingSources} title="Recon Intelligence" />
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Outbound - Scenic */}
        <div className="space-y-6">
           <div className="flex items-center gap-3 px-2">
              <div className="bg-blue-600 p-2 rounded-lg text-white">
                 <Compass className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">Phase I: Outbound Adventure</h2>
           </div>
           
           <div className="bg-blue-50/50 border border-blue-100 p-6 rounded-[2.5rem] mb-6">
              <p className="text-blue-900 text-sm font-medium italic">"{plan.outbound_leg?.description}"</p>
           </div>

           <div className="space-y-4 relative before:absolute before:left-8 before:top-4 before:bottom-4 before:w-0.5 before:bg-slate-200">
             {plan.outbound_leg?.itinerary?.map((stop: any, idx: number) => (
               <div key={idx} className="relative pl-16 group">
                  <div className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white border-4 border-blue-600 z-10 transition-transform group-hover:scale-125"></div>
                  <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm hover:shadow-md transition-all">
                     <div className="flex justify-between items-start mb-2">
                        <h3 className="font-bold text-slate-900">{stop.stopName}</h3>
                        <span className="text-[10px] font-black text-slate-400">KM {stop.distanceFromStart}</span>
                     </div>
                     <p className="text-slate-500 text-sm mb-3">{stop.description}</p>
                     <div className="flex flex-wrap gap-2">
                        {stop.tags?.map((t: string, i: number) => (
                          <span key={i} className="text-[10px] font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md uppercase tracking-tighter">{t}</span>
                        ))}
                     </div>
                     <div className="mt-3">
                       <PlaceCard name={stop.stopName} type="poi" label="Checkpoint" />
                     </div>
                  </div>
               </div>
             ))}
           </div>
        </div>

        {/* Return - Express */}
        <div className="space-y-6">
           <div className="flex items-center gap-3 px-2">
              <div className="bg-slate-900 p-2 rounded-lg text-white">
                 <Zap className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">Phase II: Express Return</h2>
           </div>

           <div className="bg-slate-100 border border-slate-200 p-6 rounded-[2.5rem] mb-6">
              <p className="text-slate-600 text-sm font-medium italic">"{plan.return_leg?.description}"</p>
           </div>

           <div className="space-y-4 relative before:absolute before:left-8 before:top-4 before:bottom-4 before:w-0.5 before:bg-slate-200">
             {plan.return_leg?.itinerary?.map((stop: any, idx: number) => (
               <div key={idx} className="relative pl-16 group">
                  <div className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white border-4 border-slate-900 z-10 group-hover:bg-slate-900 transition-colors"></div>
                  <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm opacity-80 hover:opacity-100 transition-all">
                     <h3 className="font-bold text-slate-900 mb-1">{stop.stopName}</h3>
                     <p className="text-slate-500 text-xs mb-3">{stop.description}</p>
                     {stop.isHighwayPoint && (
                       <span className="text-[10px] font-black text-blue-600 flex items-center gap-1">
                         <Navigation className="w-3 h-3" /> Strategic Highway Stop
                       </span>
                     )}
                  </div>
               </div>
             ))}
             <div className="relative pl-16">
                <div className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-green-500 z-10 border-4 border-white shadow-[0_0_10px_rgba(34,197,94,0.5)]"></div>
                <div className="p-4 bg-green-50 text-green-700 rounded-2xl text-xs font-black uppercase tracking-widest border border-green-100">
                  Mission Complete: Base Reached
                </div>
             </div>
           </div>
        </div>
      </div>
    </div>
  );
};
