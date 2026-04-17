import { useState } from 'react';
import { useStore } from '../../store/useStore';
import { aiJSON, SYS_PROMPT } from '../../lib/ai';
import { Sparkles } from 'lucide-react';

export function WeeklyReviewStage() {
  const { trackerApps, profile } = useStore();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    try {
      const prompt = `
Analyze this candidate's application pipeline data. Be honest, no sugarcoating.
Profile: ${profile?.role} looking for ${profile?.level}.
Apps: ${JSON.stringify(trackerApps)}

Return JSON matching:
{
  "working": string, // What's working
  "notWorking": string, // What's not
  "action": string, // One concrete action this week
  "marketPerf": string, // Market performance
  "formatInsights": string, // Format insights
  "targets": string // Next week's targets
}`;
      const res = await aiJSON<any>(prompt, SYS_PROMPT);
      setData(res);
    } catch(e) {} finally { setLoading(false); }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      <h1 className="text-2xl font-heading font-extrabold text-text">Weekly Review</h1>
      
      {!data && (
         <div className="flex justify-center py-10">
           <button onClick={generate} disabled={loading} className="bg-[#0a1f13] hover:bg-black text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 shadow-xl transition-all hover:shadow-2xl">
             {loading ? 'Analyzing Pipeline...' : <>Generate Honest Review <Sparkles size={18} /></>}
           </button>
         </div>
      )}

      {data && (
        <div className="space-y-6">
          <div className="card p-8 bg-gradient-to-br from-green-bg to-white border-green/20 text-center">
            <h3 className="font-heading text-lg font-bold text-green-dark mb-4 drop-shadow-sm">High-Leverage Action for this Week</h3>
            <p className="text-xl font-medium leading-relaxed max-w-2xl mx-auto">"{data.action}"</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div className="card p-5 border-l-4 border-l-green">
               <h4 className="font-bold text-sm mb-2 uppercase tracking-wide">What's Working</h4>
               <p className="text-sm text-text2 leading-relaxed">{data.working}</p>
             </div>
             <div className="card p-5 border-l-4 border-l-red">
               <h4 className="font-bold text-sm mb-2 uppercase tracking-wide">What's Not Working</h4>
               <p className="text-sm text-text2 leading-relaxed">{data.notWorking}</p>
             </div>
             <div className="card p-5">
               <h4 className="font-bold text-sm mb-2 uppercase tracking-wide text-text3">Market Performance</h4>
               <p className="text-sm text-text2 leading-relaxed">{data.marketPerf}</p>
             </div>
             <div className="card p-5">
               <h4 className="font-bold text-sm mb-2 uppercase tracking-wide text-text3">Format Insights</h4>
               <p className="text-sm text-text2 leading-relaxed">{data.formatInsights}</p>
             </div>
          </div>

          <div className="card p-6 border border-amber/20 bg-amber/5">
             <h4 className="font-bold text-amber mb-2 flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-amber" /> Targets For Next Week</h4>
             <p className="text-sm text-text2 leading-relaxed">{data.targets}</p>
          </div>
        </div>
      )}
    </div>
  );
}
