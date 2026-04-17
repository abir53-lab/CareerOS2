import { useState } from 'react';
import { useStore, GateData } from '../../store/useStore';
import { aiJSON, SYS_PROMPT } from '../../lib/ai';
import { ShieldAlert, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';

export function GateStage() {
  const { jdData, profile, gateData, setGateData, setCurrentStage } = useStore();
  const [loading, setLoading] = useState(false);

  const runGate = async () => {
    setLoading(true);
    try {
      const prompt = `
You are evaluating if this candidate is eligible for this role based on market rules (UAE/Germany).
Candidate Profile:
${JSON.stringify(profile)}

Job Metadata:
${JSON.stringify(jdData)}

Evaluate eligibility based on:
1. Seniority match.
2. Market specific rules (e.g., German language requirements, Visa requirements, Degree recognition context for Germany).
3. If Germany: estimate Blue Card or Chancenkarte eligibility based on salary info (${jdData?.salaryAmount}).

Output JSON matching this interface:
{
  "verdict": "yes" | "caution" | "no",
  "blockers": string[], // Hard blockers preventing application
  "checks": { "Seniority": true/false/"info", "Visa": true/false/"info", ... }, 
  "visaPathway": "string explaining visa pathway if applicable"
}`;

      const data = await aiJSON<GateData>(prompt, SYS_PROMPT);
      setGateData(data);
    } catch (e) {
      alert("Error: " + e);
    } finally {
      setLoading(false);
    }
  };

  const getVerdictUi = () => {
    if (!gateData) return null;
    const { verdict } = gateData;
    if (verdict === 'yes') return { icon: <CheckCircle className="text-green" />, color: 'border-green bg-green/5 text-green-dark', title: 'Clear to Proceed' };
    if (verdict === 'caution') return { icon: <AlertTriangle className="text-amber" />, color: 'border-amber bg-amber/5 text-amber', title: 'Proceed with Caution' };
    return { icon: <XCircle className="text-red" />, color: 'border-red bg-red/5 text-red', title: 'Not Recommended' };
  };

  const vUi = getVerdictUi();

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      <h1 className="text-2xl font-heading font-extrabold text-text">02. Eligibility Gate</h1>
      <p className="text-text2">Verify legal and practical eligibility before investing time.</p>

      {!gateData && (
        <div className="flex justify-center py-10">
          <button disabled={loading} onClick={runGate} className="bg-green hover:bg-green-dark text-white px-8 py-3 rounded-xl font-bold transition-all shadow-md flex items-center gap-2">
            {loading ? 'Running Gate...' : <>Run Eligibility Gate <ShieldAlert size={18} /></>}
          </button>
        </div>
      )}

      {gateData && vUi && (
        <div className="space-y-6">
          <div className={`p-4 border-l-4 rounded-r-lg ${vUi.color} flex items-center gap-3`}>
            {vUi.icon}
            <h3 className="font-bold text-lg">{vUi.title}</h3>
          </div>

          {gateData.blockers.length > 0 && (
            <div className="p-4 border border-red/20 bg-red/5 rounded-lg text-red">
              <h4 className="font-bold mb-2">Hard Blockers</h4>
              <ul className="list-disc pl-5 space-y-1 text-sm">
                {gateData.blockers.map((b, i) => <li key={i}>{b}</li>)}
              </ul>
            </div>
          )}

          <div className="card p-6">
            <h4 className="font-bold mb-4 font-heading">Checks</h4>
            <div className="space-y-3">
              {Object.entries(gateData.checks).map(([key, val], i) => (
                <div key={i} className="flex justify-between items-center border-b border-gray-100 pb-2">
                  <span className="text-sm font-medium">{key}</span>
                  <span className={`text-xs font-bold px-2 py-1 rounded ${val === true ? 'bg-green/10 text-green' : val === false ? 'bg-red/10 text-red' : 'bg-gray-100 text-gray-600'}`}>
                    {String(val).toUpperCase()}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-6 border-blue/20 bg-blue/5">
            <h4 className="font-bold mb-2 font-heading text-blue">Visa Pathway</h4>
            <p className="text-sm text-text2">{gateData.visaPathway}</p>
          </div>

          {gateData.verdict !== 'no' && (
            <div className="flex justify-end pt-4">
              <button onClick={() => setCurrentStage('03')} className="bg-green hover:bg-green-dark text-white px-8 py-3 rounded-xl font-bold transition-all shadow-md">
                Continue to Match Score →
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
