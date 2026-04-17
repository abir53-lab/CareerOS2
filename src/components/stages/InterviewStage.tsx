import { useState } from 'react';
import { useStore } from '../../store/useStore';
import { aiJSON, SYS_PROMPT } from '../../lib/ai';

export function InterviewStage() {
  const { jdData, profile, setCurrentStage } = useStore();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    try {
      const prompt = `
Generate an interview prep brief based on JD and Profile.
JD:${JSON.stringify(jdData)}
Profile:${JSON.stringify(profile)}

CRITICAL: Pull STAR stories ONLY from candidate's actual resume experience. Do not invent.

Return JSON matching:
{
  "context": string, // 2-3 sentences what this is really about
  "questions": [{ "q": string, "framework": string }], // 8 items
  "stories": [{ "situation": "string", "task": "string", "action": "string", "result": "string", "mappedTo": "string" }], // 4 items pulled from resume
  "etiquette": string,
  "salaryNeg": string,
  "smartQ": string[], // 5 items
  "redFlags": string[] // 3 items
}
      `;
      const res = await aiJSON<any>(prompt, SYS_PROMPT);
      setData(res);
    } catch(e) {} finally { setLoading(false); }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      <h1 className="text-2xl font-heading font-extrabold text-text">09. Interview Prep</h1>
      <div className="bg-amber/10 border border-amber/30 text-amber p-4 rounded-lg flex gap-3 text-sm font-medium">
        <span className="text-xl">⚠</span>
        <p>Save this now — copy to your notes before the call, it will be gone when you close this tab (ephemeral pipeline).</p>
      </div>

      {!data && (
         <div className="flex justify-center py-10">
           <button onClick={generate} disabled={loading} className="bg-green text-white px-8 py-3 rounded-xl font-bold hover:bg-green-dark shadow-md">
             {loading ? 'Generating Brief...' : 'Generate Prep Brief'}
           </button>
         </div>
      )}

      {data && (
        <div className="space-y-6">
          <div className="card p-6">
             <h3 className="font-bold text-lg mb-2">Role Context</h3>
             <p className="text-sm text-text2 leading-relaxed">{data.context}</p>
          </div>
          
          <div className="grid grid-cols-2 gap-6">
             <div className="space-y-4">
               <h3 className="font-bold text-lg border-b pb-2">Predicted Questions</h3>
               {data.questions.map((q:any, i:number) => (
                 <div key={i} className="card p-4 bg-gray-50/50">
                    <p className="font-semibold text-sm mb-2">{i+1}. {q.q}</p>
                    <p className="text-xs text-text3 leading-relaxed">Framework: {q.framework}</p>
                 </div>
               ))}
             </div>
             <div className="space-y-4">
               <h3 className="font-bold text-lg border-b pb-2">Your STAR Stories (from Resume)</h3>
               {data.stories.map((s:any, i:number) => (
                 <div key={i} className="card p-4 bg-green-bg/30 border-green/20">
                    <span className="text-[10px] uppercase font-bold text-green-dark mb-1 block">Mapped to: {s.mappedTo}</span>
                    <p className="text-xs mb-1"><b>S/T:</b> {s.situation} {s.task}</p>
                    <p className="text-xs mb-1"><b>A:</b> {s.action}</p>
                    <p className="text-xs text-green-dark"><b>R:</b> {s.result}</p>
                 </div>
               ))}
             </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
             <div className="card p-4"><h4 className="font-bold mb-2">Etiquette ({jdData?.market})</h4><p className="text-xs text-text2">{data.etiquette}</p></div>
             <div className="card p-4"><h4 className="font-bold mb-2">Salary Strategy</h4><p className="text-xs text-text2">{data.salaryNeg}</p></div>
             <div className="card p-4"><h4 className="font-bold mb-2 break-all">Red Flags to Watch</h4>
               <ul className="text-xs text-text2 list-disc pl-3">
                 {data.redFlags.map((r:string, i:number) => <li key={i}>{r}</li>)}
               </ul>
             </div>
          </div>

          <div className="card p-6 border-blue/20 bg-blue/5">
             <h3 className="font-bold text-lg mb-3 text-blue">Smart Questions to Ask</h3>
             <ul className="text-sm list-disc pl-5 space-y-2 text-text2">
                {data.smartQ.map((q:string, i:number) => <li key={i}>{q}</li>)}
             </ul>
          </div>

          <div className="flex justify-end pt-4">
             <button onClick={() => setCurrentStage('tracker')} className="bg-text text-white px-8 py-3 rounded-xl font-bold">Go to Tracker →</button>
          </div>
        </div>
      )}
    </div>
  );
}
