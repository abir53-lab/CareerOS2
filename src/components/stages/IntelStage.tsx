import { useState } from 'react';
import { useStore, IntelData } from '../../store/useStore';
import { aiJSON, SYS_PROMPT } from '../../lib/ai';
import { BookOpen, Lightbulb } from 'lucide-react';

export function IntelStage() {
  const { jdData, intelData, setIntelData, setCurrentStage } = useStore();
  const [loading, setLoading] = useState(false);

  const runIntel = async () => {
    setLoading(true);
    try {
      const prompt = `
Analyze ${jdData?.company} and the role of ${jdData?.role} in ${jdData?.market}.
Provide context for a cover letter and interview. We need:
- Company overview
- AI/digital strategy or typical transformation info for this kind of co.
- Culture and values
- Hiring signals from JD
- Communication style to use
- Recent news context
- A specific 'hook' sentence we can inject into the cover letter opener.

Return JSON matching:
{
  "overview": string,
  "digitalStrategy": string,
  "culture": string,
  "hiringSignals": string,
  "communicationStyle": string,
  "recentNews": string,
  "hook": string
}`;

      const data = await aiJSON<IntelData>(prompt, SYS_PROMPT);
      setIntelData(data);
    } catch (e) {
      alert("Error: " + e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      <h1 className="text-2xl font-heading font-extrabold text-text">04. Company Intel</h1>
      <p className="text-text2">Generate research-backed context before formulating materials.</p>

      {!intelData && (
        <div className="flex justify-center py-10">
          <button disabled={loading} onClick={runIntel} className="bg-green hover:bg-green-dark text-white px-8 py-3 rounded-xl font-bold transition-all shadow-md flex items-center gap-2">
            {loading ? 'Synthesizing Intel...' : <>Synthesize Intel <BookOpen size={18} /></>}
          </button>
        </div>
      )}

      {intelData && (
        <div className="space-y-6">
          <div className="card p-6 bg-gradient-to-r from-green-bg to-white border-l-4 border-l-green">
            <div className="flex items-start gap-3">
              <Lightbulb className="text-green mt-1 shrink-0" />
              <div>
                <h4 className="font-bold text-green-dark mb-1">Extracted Cover Letter Hook</h4>
                <p className="font-serif italic text-text2 text-sm leading-relaxed">"{intelData.hook}"</p>
                <p className="text-[10px] text-text3 mt-2 uppercase font-bold tracking-wider">This will be auto-injected into Stage 06</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {[
              { title: 'Overview', text: intelData.overview },
              { title: 'Digital Strategy', text: intelData.digitalStrategy },
              { title: 'Culture', text: intelData.culture },
              { title: 'Hiring Signals', text: intelData.hiringSignals },
              { title: 'Communication Style', text: intelData.communicationStyle },
              { title: 'Context / News', text: intelData.recentNews },
            ].map((d, i) => (
              <div key={i} className="card p-5">
                <h4 className="font-bold mb-2 font-heading text-sm text-text">{d.title}</h4>
                <p className="text-sm text-text2 leading-relaxed">{d.text}</p>
              </div>
            ))}
          </div>

          <div className="flex justify-end pt-4">
            <button onClick={() => setCurrentStage('05')} className="bg-green hover:bg-green-dark text-white px-8 py-3 rounded-xl font-bold transition-all shadow-md">
              Generate Resume →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
