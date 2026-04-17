import { useState, useEffect } from 'react';
import { useStore } from '../../store/useStore';
import { aiText, SYS_PROMPT } from '../../lib/ai';
import { FileEdit, Copy, Check } from 'lucide-react';

const FORMATS = [
  { id: 'UAE Achievement', desc: 'No photo, Dubai address format, achievement-led bullets, ATS-clean single column.' },
  { id: 'Lebenslauf (DE)', desc: 'Tabular layout, photo note, DOB, Nationality, reverse chronological, German headers.' },
  { id: 'Modern English CV', desc: 'No photo/DOB/nationality, 2-page max, for German multinationals.' },
  { id: 'Europass', desc: 'Standardised EU format, CEFR language grid, EQF degree mapping.' }
];

export function ResumeStage() {
  const { profile, jdData, resumeFormat, resumeText, setResumeReady, setCurrentStage } = useStore();
  const [loading, setLoading] = useState(false);
  const [format, setFormat] = useState(resumeFormat || FORMATS[0].id);
  const [text, setText] = useState(resumeText);
  const [copied, setCopied] = useState(false);
  const [atsPortalToggle, setAtsPortalToggle] = useState(false);

  useEffect(() => {
    // Auto select format based on JD Market
    if (!resumeText && jdData) {
      if (jdData.market === 'Germany') {
        if (jdData.employerType === 'Multinational') setFormat('Modern English CV');
        else if (jdData.employerType === 'Public/Gov') setFormat('Europass');
        else setFormat('Lebenslauf (DE)');
      } else {
        setFormat('UAE Achievement');
      }
    }
  }, [jdData, resumeText]);

  const generate = async () => {
    setLoading(true);
    try {
      const prompt = `
Write a highly tailored resume for the candidate below targeting this job description.
Format requested: ${format}
ATS Portal Optimization active?: ${atsPortalToggle ? 'Yes, rip out photo and strict columns' : 'No'}

Candidate Profile: ${JSON.stringify(profile)}
Target Job: ${JSON.stringify(jdData)}

Instructions:
- Write the resume strictly adhering to the "${format}" format rules.
- Ground ALL experience in the candidate's actual resume data. Do not hallucinate jobs or past employment! Use their real past jobs.
- Focus the bullets and summary on keywords from the JD.
- Use plain text formatting, well spaced, no markdown fences entirely if possible, or simple standard text block structure.
`;
      const res = await aiText(prompt, SYS_PROMPT);
      setText(res);
      setResumeReady(format, res);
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
      <h1 className="text-2xl font-heading font-extrabold text-text">05. AI Resume Tailoring</h1>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {FORMATS.map(f => (
          <button 
            key={f.id}
            onClick={() => setFormat(f.id)}
            className={`card p-3 text-left transition-all ${format === f.id ? 'border-green ring-1 ring-green bg-green/5' : 'hover:border-green/50 opacity-70'}`}
          >
            <h4 className="font-bold text-xs mb-1">{f.id}</h4>
            <p className="text-[10px] text-text3 leading-tight">{f.desc}</p>
          </button>
        ))}
      </div>

      {format === 'Lebenslauf (DE)' && (
        <label className="flex items-center gap-2 text-sm text-text2 mb-4 p-3 bg-gray-50 border border-gray-200 rounded-lg w-max">
          <input type="checkbox" checked={atsPortalToggle} onChange={e => setAtsPortalToggle(e.target.checked)} className="accent-green" />
          ATS Portal Mode (strips photo/signature line for raw text parsing)
        </label>
      )}

      {!text && (
        <div className="flex justify-center py-10">
          <button disabled={loading} onClick={generate} className="bg-green hover:bg-green-dark text-white px-8 py-3 rounded-xl font-bold transition-all shadow-md flex items-center gap-2">
            {loading ? 'Generating...' : <>Generate ${format} Resume <FileEdit size={18} /></>}
          </button>
        </div>
      )}

      {text && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-sm tracking-widest uppercase text-text3 flex items-center gap-2">
              Output <span className="w-2 h-2 rounded-full bg-green animate-pulse" />
            </h3>
            <div className="flex gap-2">
              <button onClick={generate} className="text-xs px-3 py-1.5 border border-gray-200 rounded hover:bg-gray-50" disabled={loading}>
                {loading ? 'Regenerating...' : 'Regenerate'}
              </button>
              <button onClick={handleCopy} className="text-xs px-3 py-1.5 bg-text text-white rounded hover:bg-black font-medium flex items-center gap-1">
                {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
          
          <textarea
            value={text}
            onChange={e => { setText(e.target.value); setResumeReady(format, e.target.value); }}
            className="w-full h-[500px] border border-gray-200 rounded-lg p-6 text-sm font-mono leading-relaxed resize-none custom-scrollbar focus:ring-1 focus:ring-green focus:outline-none"
          />

          <div className="flex justify-end pt-4">
            <button onClick={() => setCurrentStage('06')} className="bg-green hover:bg-green-dark text-white px-8 py-3 rounded-xl font-bold transition-all shadow-md">
              Draft Cover Letter →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
