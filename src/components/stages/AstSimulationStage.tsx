import { useState, useEffect } from 'react';
import { useStore } from '../../store/useStore';
import { aiJSON, SYS_PROMPT } from '../../lib/ai';

export function AstSimulationStage() {
  const { resumeText, jdData, setCurrentStage } = useStore();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    runSim();
  }, []);

  const runSim = async () => {
    setLoading(true);
    try {
      const prompt = `
Simulate an ATS parsing this resume against the JD.
Resume:${resumeText}
JD:${JSON.stringify(jdData)}

Return JSON matching:
{
  "score": number, // 0-100
  "matched": string[],
  "missing": string[],
  "fileTypeRec": string,
  "lengthAssesment": string,
  "fixes": string[],
  "europassWarning": string
}`;
      const res = await aiJSON<any>(prompt, SYS_PROMPT);
      setData(res);
    } catch (e) {
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      <h1 className="text-2xl font-heading font-extrabold text-text">08. ATS Simulation</h1>
      {loading && <p>Simulating parse...</p>}
      {data && (
        <div className="grid grid-cols-2 gap-6">
          <div className="card p-6 col-span-2">
             <div className="flex items-center gap-6">
               <div className="w-20 h-20 rounded-full border-4 border-green flex items-center justify-center font-heading text-2xl font-bold text-green-dark">
                 {data.score}
               </div>
               <div>
                  <h3 className="font-bold text-lg">ATS Parse Score</h3>
                  <p className="text-sm text-text2">Computed by testing JD keyword density vs raw text output.</p>
               </div>
             </div>
          </div>
          <div className="card p-5">
             <h4 className="font-bold text-green-dark mb-3 text-sm">Matched Keywords</h4>
             <div className="flex flex-wrap gap-2">
               {data.matched.map((k:string, i:number) => <span key={i} className="bg-green/10 text-green-dark px-2 py-1 rounded text-xs">{k}</span>)}
             </div>
          </div>
          <div className="card p-5">
             <h4 className="font-bold text-red mb-3 text-sm">Missing Keywords</h4>
             <div className="flex flex-wrap gap-2">
               {data.missing.map((k:string, i:number) => <span key={i} className="bg-red/10 text-red px-2 py-1 rounded text-xs">{k}</span>)}
             </div>
          </div>
          <div className="col-span-2 flex justify-end pt-4">
             <button onClick={() => setCurrentStage('09')} className="bg-green hover:bg-green-dark text-white px-8 py-3 rounded-xl font-bold">Proceed to Interview Prep →</button>
          </div>
        </div>
      )}
    </div>
  );
}
