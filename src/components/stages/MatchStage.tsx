import { useState } from 'react';
import { useStore, MatchData } from '../../store/useStore';
import { aiJSON, SYS_PROMPT } from '../../lib/ai';
import { Activity } from 'lucide-react';

export function MatchStage() {
  const { jdData, profile, matchData, setMatchData, setCurrentStage } = useStore();
  const [loading, setLoading] = useState(false);

  const runMatch = async () => {
    setLoading(true);
    try {
      const prompt = `
Calculate a precise ATS-style match score between this candidate and job.
Candidate Profile:
${JSON.stringify(profile)}

Job Metadata:
${JSON.stringify(jdData)}

Provide a score 0-100 overall, and component scores 0-100 for: skills, seniority, sector, tools, leadership, uaeFit (or deFit based on market).
Also provide strengths and gaps.

Return JSON matching:
{
  "score": number,
  "skills": number,
  "seniority": number,
  "sector": number,
  "tools": number,
  "leadership": number,
  "uaeFit": number,
  "recommendation": "APPLY" | "CAUTION" | "SKIP",
  "strengths": string[],
  "gaps": string[]
}`;

      const data = await aiJSON<MatchData>(prompt, SYS_PROMPT);
      setMatchData(data);
    } catch (e) {
      alert("Error: " + e);
    } finally {
      setLoading(false);
    }
  };

  const getRingColor = (score: number) => {
    if (score >= 75) return '#0d9f6e'; // green
    if (score >= 55) return '#c07c1a'; // amber
    return '#c0392b'; // red
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      <h1 className="text-2xl font-heading font-extrabold text-text">03. Match Score</h1>
      <p className="text-text2">Quantify fit across 6 dimensions before proceeding.</p>

      {!matchData && (
        <div className="flex justify-center py-10">
          <button disabled={loading} onClick={runMatch} className="bg-green hover:bg-green-dark text-white px-8 py-3 rounded-xl font-bold transition-all shadow-md flex items-center gap-2">
            {loading ? 'Calculating...' : <>Calculate Match <Activity size={18} /></>}
          </button>
        </div>
      )}

      {matchData && (
        <div className="grid grid-cols-3 gap-6">
          <div className="col-span-3 md:col-span-1 card p-6 flex flex-col items-center justify-center relative overflow-hidden">
             {/* Match Ring */}
             <div className="relative w-28 h-28 flex items-center justify-center">
               <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                 <circle cx="50" cy="50" r="45" fill="none" stroke="#f4f7f5" strokeWidth="8" />
                 <circle cx="50" cy="50" r="45" fill="none" stroke={getRingColor(matchData.score)} strokeWidth="8" strokeDasharray="283" strokeDashoffset={283 - (283 * matchData.score) / 100} style={{ transition: 'stroke-dashoffset 1s ease-in-out' }} strokeLinecap="round" />
               </svg>
               <div className="absolute inset-0 flex flex-col items-center justify-center">
                 <span className="font-heading font-extrabold text-3xl" style={{ color: getRingColor(matchData.score)}}>{matchData.score}</span>
               </div>
             </div>
             <p className="mt-4 text-xs font-bold uppercase tracking-widest text-text3">Match Score</p>
             <div className={`mt-2 px-3 py-1 rounded text-xs font-bold text-white`} style={{ backgroundColor: getRingColor(matchData.score)}}>
               {matchData.recommendation}
             </div>
          </div>

          <div className="col-span-3 md:col-span-2 card p-6">
            <h4 className="font-bold mb-4 font-heading">Dimensions</h4>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'Skills', val: matchData.skills },
                { label: 'Seniority', val: matchData.seniority },
                { label: 'Sector', val: matchData.sector },
                { label: 'Tools/Digital', val: matchData.tools },
                { label: 'Leadership', val: matchData.leadership },
                { label: `${jdData?.market || 'Market'} Fit`, val: matchData.uaeFit }
              ].map((dim, i) => (
                <div key={i}>
                  <div className="flex justify-between text-[10px] font-bold text-text3 uppercase mb-1">
                    <span>{dim.label}</span>
                    <span>{dim.val}/100</span>
                  </div>
                  <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${dim.val}%`, backgroundColor: getRingColor(dim.val) }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="col-span-3 md:col-span-1 border border-green/20 bg-green/5 rounded-2xl p-5">
            <h4 className="font-bold mb-3 text-green-dark">Strengths</h4>
            <ul className="list-disc pl-4 space-y-1 text-sm text-text2">
              {matchData.strengths.map((s, i) => <li key={i}>{s}</li>)}
            </ul>
          </div>
          
          <div className="col-span-3 md:col-span-2 border border-red/20 bg-red/5 rounded-2xl p-5">
            <h4 className="font-bold mb-3 text-red">Gaps Identified</h4>
            <ul className="list-disc pl-4 space-y-1 text-sm text-text2">
              {matchData.gaps.map((g, i) => <li key={i}>{g}</li>)}
            </ul>
          </div>

          <div className="col-span-3 flex justify-end pt-4">
            <button onClick={() => setCurrentStage('04')} className="bg-green hover:bg-green-dark text-white px-8 py-3 rounded-xl font-bold transition-all shadow-md">
              Proceed to Company Intel →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
