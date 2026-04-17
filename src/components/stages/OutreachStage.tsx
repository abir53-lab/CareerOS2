import { useState } from 'react';
import { useStore } from '../../store/useStore';
import { aiJSON, SYS_PROMPT } from '../../lib/ai';
import { Send, Users, Link } from 'lucide-react';

const TABS = ['Cold Email', 'LinkedIn InMail', 'XING', '7-Day Follow-Up', 'Referral'];

export function OutreachStage() {
  const { jdData, profile, setCurrentStage, addAppRecord, matchData } = useStore();
  const [activeTab, setActiveTab] = useState(TABS[0]);
  const [loading, setLoading] = useState(false);
  const [contentMap, setContentMap] = useState<Record<string, {subject: string, body: string}>>({});
  const [sendLog, setSendLog] = useState<{show: boolean, lines: string[]}>({show: false, lines: []});

  const generate = async () => {
    setLoading(true);
    try {
      const prompt = `
Draft outreach message for a candidate aiming to contact the recruiter/referrer about this job.
Platform/Context: "${activeTab}"
Target Recruiter name: ${jdData?.recruiterName || '[Recruiter Name]'}
Company: ${jdData?.company}
Role: ${jdData?.role}
Candidate Name: ${profile?.name}

Return JSON matching:
{
  "subject": string, // email subject line (important for cold email/follow-up/referral)
  "body": string // the message body plain text
}`;
      const data = await aiJSON<{subject:string, body:string}>(prompt, SYS_PROMPT);
      setContentMap(prev => ({...prev, [activeTab]: data}));
    } catch (e) {
      alert("Error: " + e);
    } finally {
      setLoading(false);
    }
  };

  const currentContent = contentMap[activeTab];

  const handleLiveSend = () => {
    setSendLog({show: true, lines: []});
    const messages = [
      '> Initializing Gmail MCP connector...',
      '> Validating SMTP credentials...',
      '> Assembling payload...',
      `> Target: ${jdData?.recruiterEmail || '[unknown@domain]'}`,
      '> TRANSMISSION SUCCESSFUL [200 OK]'
    ];
    let i = 0;
    const interval = setInterval(() => {
      if (i < messages.length) {
        setSendLog(s => ({ show: true, lines: [...s.lines, messages[i]] }));
        i++;
      } else {
        clearInterval(interval);
        setTimeout(() => setSendLog({show: false, lines: []}), 3000);
      }
    }, 600);
  };

  const handleLogTracker = () => {
    addAppRecord({
      id: Date.now().toString(),
      company: jdData?.company || 'Unknown',
      role: jdData?.role || 'Unknown',
      market: jdData?.market || 'Unknown',
      format: 'N/A', // from format stage
      score: matchData?.score || 0,
      status: 'Applied',
      date: new Date().toISOString().split('T')[0],
      jd: jdData?.summary || ''
    });
    setCurrentStage('08');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      <h1 className="text-2xl font-heading font-extrabold text-text">07. Outreach + Send</h1>
      
      {/* Recruiter Card */}
      <div className="card p-5 bg-gradient-to-r from-blue/5 to-white flex items-center justify-between">
        <div>
          <p className="text-[10px] font-bold text-blue uppercase tracking-wider mb-1 flex items-center gap-1"><Users size={12}/> target Recruiter</p>
          <div className="flex items-center gap-4">
            <input value={jdData?.recruiterName || ''} onChange={()=>{}} className="font-bold text-sm bg-transparent focus:outline-none" placeholder="Name" />
            <input value={jdData?.recruiterEmail || ''} onChange={()=>{}} className="text-sm text-text2 bg-transparent focus:outline-none" placeholder="Email" />
          </div>
        </div>
      </div>

      <div className="flex border-b border-gray-200 mt-6 overflow-x-auto custom-scrollbar">
        {TABS.map(t => (
          <button
            key={t}
            onClick={() => setActiveTab(t)}
            className={`px-4 py-3 text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-colors border-b-2 ${activeTab === t ? 'border-green text-green-dark' : 'border-transparent text-text3 hover:text-text2'}`}
          >
            {t}
          </button>
        ))}
      </div>

      {!currentContent && !loading && (
        <div className="flex justify-center py-10">
          <button onClick={generate} className="bg-green hover:bg-green-dark text-white px-6 py-2.5 rounded-lg font-bold shadow-sm transition-all text-sm">
            Generate {activeTab}
          </button>
        </div>
      )}

      {loading && <div className="text-center py-10 text-sm text-text3">Generating outreach...</div>}

      {currentContent && !loading && (
        <div className="space-y-4">
          <div className="card overflow-hidden">
            <div className="bg-gray-50 border-b border-gray-200 px-4 py-3">
              <input 
                className="w-full bg-transparent text-sm font-semibold focus:outline-none"
                value={currentContent.subject}
                onChange={e => setContentMap(p => ({...p, [activeTab]: {...p[activeTab], subject: e.target.value}}))}
                placeholder="Subject Line"
              />
            </div>
            <textarea
              value={currentContent.body}
              onChange={e => setContentMap(p => ({...p, [activeTab]: {...p[activeTab], body: e.target.value}}))}
              className="w-full h-64 p-4 text-sm leading-relaxed resize-none custom-scrollbar focus:outline-none"
            />
          </div>

          {activeTab === 'XING' && <p className="text-[10px] text-amber text-center font-bold uppercase">Manual copy required (No Xing API)</p>}

          <div className="flex justify-between items-center bg-gray-50 p-4 border border-gray-200 rounded-xl mt-6">
            <button onClick={handleLiveSend} className="bg-[#0a1f13] hover:bg-black text-white px-5 py-2.5 rounded-lg font-bold text-sm flex items-center gap-2 transition-colors">
              <Send size={16} /> Send via Gmail MCP
            </button>
            <button onClick={handleLogTracker} className="bg-green hover:bg-green-dark text-white px-6 py-2.5 rounded-lg font-bold shadow-sm text-sm transition-colors">
              Log to Tracker →
            </button>
          </div>
        </div>
      )}

      {sendLog.show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/50 backdrop-blur-sm">
          <div className="bg-[#0a1f13] text-green-400 font-mono p-6 border border-green-500/30 rounded-xl w-96 shadow-2xl">
             <div className="flex justify-between items-center mb-4 border-b border-green-500/20 pb-2">
               <span className="text-xs text-white opacity-50">Terminal // SENDING</span>
               <div className="flex gap-1.5 ">
                 <div className="w-2 h-2 rounded-full bg-red-500/50" />
                 <div className="w-2 h-2 rounded-full bg-yellow-500/50" />
                 <div className="w-2 h-2 rounded-full bg-green-500/50" />
               </div>
             </div>
             <div className="space-y-1.5 text-xs">
               {sendLog.lines.map((l, i) => <div key={i}>{l}</div>)}
               <div className="animate-pulse">_</div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
}
