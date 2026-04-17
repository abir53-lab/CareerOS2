import { useStore } from '../../store/useStore';
import { Search } from 'lucide-react';
import { aiJSON, SYS_PROMPT } from '../../lib/ai';
import { useState } from 'react';

export function JDStage() {
  const { jdText, jdSource, jdDate, setJDText, setJDData, profile, setCurrentStage } = useStore();
  const [loading, setLoading] = useState(false);

  const analyzeJD = async () => {
    if (!jdText || jdText.length < 100) return alert('Please paste a full job description.');
    setLoading(true);
    try {
      const prompt = `
Analyze this job description:
${jdText}
Source: ${jdSource}
Date: ${jdDate}

User Profile Context: ${profile?.level} in ${profile?.loc}.

Return a JSON object matching this schema interface:
{
  "market": "UAE" | "Germany" | "Other",
  "company": string,
  "role": string,
  "employerType": "Multinational" | "Local" | "Public/Gov",
  "language": string,
  "salaryMentioned": string,
  "salaryAmount": string,
  "requiresGerman": string,
  "visaSponsorship": string,
  "seniorityLevel": string,
  "skills": string[],
  "redFlags": string[],
  "recruiterName": string,
  "recruiterEmail": string,
  "summary": string
}`;
      const data = await aiJSON<any>(prompt, SYS_PROMPT);
      setJDData(data);
      setCurrentStage('02');
    } catch (e) {
      alert("Error: " + e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      <h1 className="text-2xl font-heading font-extrabold text-text">01. Job Description</h1>
      <p className="text-text2">Paste the exact text of the job description. We'll extract the metadata.</p>
      
      <div className="card p-6 space-y-4">
        <textarea 
          placeholder="Paste Job Description here..." 
          value={jdText}
          onChange={(e) => setJDText(e.target.value, jdSource, jdDate)}
          className="w-full h-64 border border-gray-200 rounded-lg p-3 text-sm resize-none custom-scrollbar focus:ring-1 focus:ring-green focus:outline-none"
        />
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-[10px] font-bold text-text3 uppercase mb-1 block">Source Platform</label>
            <select value={jdSource} onChange={(e) => setJDText(jdText, e.target.value, jdDate)} className="w-full border border-gray-200 rounded-lg p-2 text-sm bg-white">
              {['LinkedIn', 'Bayt.com', 'Indeed', 'StepStone', 'XING', 'GulfTalent', 'Company Website', 'Referral', 'Other'].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="text-[10px] font-bold text-text3 uppercase mb-1 block">Date Posted</label>
            <input type="date" value={jdDate} onChange={(e) => setJDText(jdText, jdSource, e.target.value)} className="w-full border border-gray-200 rounded-lg p-2 text-sm" />
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-4">
        <button disabled={loading} onClick={analyzeJD} className="bg-green hover:bg-green-dark text-white px-8 py-3 rounded-xl font-bold transition-all shadow-md flex items-center gap-2">
          {loading ? 'Analyzing...' : <>Analyse JD <Search size={18} /></>}
        </button>
      </div>
    </div>
  );
}
