import { useState } from 'react';
import { useStore } from '../../store/useStore';
import { aiText, SYS_PROMPT } from '../../lib/ai';
import { PenTool, Copy, Check } from 'lucide-react';

const VARIANTS = ['UAE', 'Anschreiben (DE)', 'English Multinational', 'Europass'];

export function CoverStage() {
  const { profile, jdData, intelData, resumeText, coverVariants, setCoverVariant, setCurrentStage } = useStore();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState(VARIANTS[0]);
  const [copied, setCopied] = useState(false);

  // Default injection of the hook if cover variant is empty
  const text = coverVariants[activeTab] || '';

  const generate = async () => {
    setLoading(true);
    try {
      const prompt = `
Draft a highly tailored cover letter for the candidate applying to this job.
Variant style: ${activeTab} (e.g. Anschreiben DE means formal DIN 5008 German format, UAE means achievement focused).
If the variant is Anschreiben (DE), make sure to write it in German, and start with "Auf Ihre Stellenanzeige vom [date] auf [platform]...".
CRITICAL REQUIREMENT: Incorporate this exact 'hook' into the opening paragraph: "${intelData?.hook || ''}"

Candidate Resume Text:
${resumeText}

Target Job metadata:
${JSON.stringify(jdData)}

Output ONLY the plain text cover letter. No markdown wrappers.
`;
      const res = await aiText(prompt, SYS_PROMPT);
      setCoverVariant(activeTab, res);
    } catch (e) {
      alert("Error: " + e);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      <h1 className="text-2xl font-heading font-extrabold text-text">06. Cover Letter</h1>
      
      <div className="flex border-b border-gray-200 gap-6">
        {VARIANTS.map(v => (
          <button
            key={v}
            onClick={() => setActiveTab(v)}
            className={`pb-3 text-sm font-bold uppercase tracking-wider transition-colors border-b-2 ${activeTab === v ? 'border-green text-green-dark' : 'border-transparent text-text3 hover:text-text2'}`}
          >
            {v}
          </button>
        ))}
      </div>

      {!text && (
        <div className="flex flex-col items-center justify-center py-16 gap-4">
          <p className="text-sm text-text3 max-w-sm text-center">Generate a {activeTab} style cover letter tailored with Company Intel hooks.</p>
          <button disabled={loading} onClick={generate} className="bg-green hover:bg-green-dark text-white px-8 py-3 rounded-xl font-bold transition-all shadow-md flex items-center gap-2">
            {loading ? 'Writing...' : <>Write Cover Letter <PenTool size={18} /></>}
          </button>
        </div>
      )}

      {text && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
             <div className="flex items-center gap-2">
              <span className="text-[10px] bg-green/10 text-green-dark px-2 py-0.5 rounded font-bold uppercase tracking-wider">Intel Hook Injected</span>
            </div>
            <div className="flex gap-2">
              <button onClick={generate} className="text-xs px-3 py-1.5 border border-gray-200 rounded hover:bg-gray-50" disabled={loading}>
                {loading ? '...' : 'Regenerate'}
              </button>
              <button onClick={handleCopy} className="text-xs px-3 py-1.5 bg-text text-white rounded hover:bg-black font-medium flex items-center gap-1">
                {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
          
          <textarea
            value={text}
            onChange={e => setCoverVariant(activeTab, e.target.value)}
            className="w-full h-[400px] border border-gray-200 rounded-lg p-6 text-sm leading-relaxed resize-none custom-scrollbar focus:ring-1 focus:ring-green focus:outline-none"
          />

          <div className="flex justify-end pt-4">
            <button onClick={() => setCurrentStage('07')} className="bg-green hover:bg-green-dark text-white px-8 py-3 rounded-xl font-bold transition-all shadow-md">
              Prepare Outreach →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
