import { useState, useRef, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { Bot, PanelRightClose, PanelRightOpen, MessageSquare } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';

export function Assistant() {
  const { chatHistory, addChatMessage, currentStage, profile, jdData, resumeFormat, matchData, isAssistantOpen, toggleAssistant } = useStore();
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const endOfMessagesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isLoading]);

  const STAGE_LABELS: Record<string, string> = {
    '00': 'My Profile', '01': 'Job Description', '02': 'Eligibility Gate',
    '03': 'Match Score', '04': 'Company Intel', '05': 'Resume',
    '06': 'Cover Letter', '07': 'Outreach + Send', '08': 'ATS Simulation',
    '09': 'Interview Prep', 'tracker': 'Tracker', 'weekly': 'Weekly Review'
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg = input.trim();
    setInput('');
    addChatMessage({ id: Date.now().toString(), role: 'user', content: userMsg });
    
    setIsLoading(true);

    try {
      const apiKey = profile?.apiKey || process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("No API Key found. Please add it in My Profile.");
      }
      
      const ai = new GoogleGenAI({ apiKey });

      const context = `
Current Panel: ${STAGE_LABELS[currentStage]}
Profile Summary: ${profile ? `${profile.name}, ${profile.role}, ${profile.exp} years exp. Target: ${profile.level}` : 'Not fully set up'}
JD Summary: ${jdData ? `${jdData.role} at ${jdData.company} (${jdData.market})` : 'Not provided yet'}
Match Score: ${matchData ? matchData.score : 'N/A'}
Resume Format: ${resumeFormat}

You are the CareerOS Assistant, a specific honest career advisor helping this user. Keep answers very concise, direct, plain text. No markdown unless necessary for links.
      `;

      // We'll just pass the latest user message + context for simplicity in this demo.
      // In production, we'd pass the full chat history array to `ai.chats`.
      let response;
      try {
        response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: `SYSTEM: ${context}\n\nUSER: ${userMsg}`,
        });
      } catch (err: any) {
        if (err?.message?.includes('503') || err?.message?.includes('high demand') || err?.status === 503 || err?.status === 'UNAVAILABLE') {
          console.warn("2.5-flash unavailable, falling back to 2.0-flash...");
          response = await ai.models.generateContent({
            model: 'gemini-2.0-flash',
            contents: `SYSTEM: ${context}\n\nUSER: ${userMsg}`,
          });
        } else {
          throw err;
        }
      }

      if (response.text !== undefined) {
          addChatMessage({
            id: (Date.now() + 1).toString(),
            role: 'assistant',
            content: response.text as string,
          });
      }
    } catch (err: unknown) {
      console.error(err);
      addChatMessage({
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `Error: ${err instanceof Error ? err.message : String(err)}`,
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!isAssistantOpen) {
    return (
      <div className="bg-white border-l border-[rgba(13,159,110,0.1)] h-full flex flex-col relative z-10 w-full overflow-hidden items-center py-5 shadow-[-4px_0_15px_rgba(0,0,0,0.02)]">
        <button 
          onClick={toggleAssistant} 
          className="p-2 hover:bg-green-bg hover:text-green-dark rounded-xl text-text3 transition-colors"
          title="Expand Assistant"
        >
          <PanelRightOpen size={20} />
        </button>
        
        <div className="mt-8 flex flex-col items-center gap-4">
          <div className="w-6 h-6 rounded-full bg-[radial-gradient(circle_at_top_left,var(--color-green-light),var(--color-green-dark))] flex items-center justify-center text-white shadow-[0_0_10px_rgba(13,159,110,0.4)] relative">
            <div className="absolute -top-1 -right-1 w-2 h-2 bg-red rounded-full border border-white"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border-l border-[rgba(13,159,110,0.1)] h-full flex flex-col relative z-10 w-full overflow-hidden shadow-[-4px_0_15px_rgba(0,0,0,0.02)]">
      {/* Header */}
      <div className="p-5 border-b border-[rgba(0,0,0,0.05)] flex items-center justify-between z-10 bg-white min-h-[64px]">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-7 h-7 rounded-full bg-[radial-gradient(circle_at_top_left,var(--color-green-light),var(--color-green-dark))] flex items-center justify-center text-white shadow-[0_0_10px_rgba(13,159,110,0.3)]">
            </div>
            <div className="absolute 0 -right-0.5 -bottom-0.5 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white"></div>
          </div>
          <div>
            <h2 className="font-heading font-bold text-sm text-text leading-tight whitespace-nowrap">CareerOS AI</h2>
          </div>
        </div>
        <button 
          onClick={toggleAssistant}
          className="text-text3 hover:text-green-dark transition-colors p-1.5 rounded-lg hover:bg-green-bg"
          title="Collapse Assistant"
        >
          <PanelRightClose size={18} />
        </button>
      </div>

      {/* Context Card */}
      <div className="m-4 bg-bg p-3 rounded-lg text-[11px] border border-dashed border-text3">
        Currently Analyzing: <b>Stage {currentStage} ({STAGE_LABELS[currentStage]})</b>
      </div>

      {/* Chat History */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 custom-scrollbar">
        {chatHistory.map(msg => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'assistant' && (
              <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center shrink-0 mr-2 border border-gray-200 mt-1">
                <Bot size={12} className="text-gray-500" />
              </div>
            )}
            <div className={`text-sm px-3 py-2 rounded-2xl max-w-[85%] whitespace-pre-wrap ${msg.role === 'user' ? 'bg-green text-white rounded-br-none shadow-sm' : 'bg-gray-100 text-text rounded-tl-none border border-gray-200/60'}`}>
              {msg.content}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center shrink-0 mr-2 border border-gray-200 mt-1">
              <Bot size={12} className="text-gray-500" />
            </div>
            <div className="bg-gray-100 px-4 py-2 rounded-2xl rounded-tl-none border border-gray-200/60 flex items-center gap-1.5 h-[36px]">
              <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}
        <div ref={endOfMessagesRef} />
      </div>

      {/* Input */}
      <div className="p-5 border-t border-[#e2e8f0] bg-white">
        <div className="relative">
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Ask about this role..."
            className="w-full bg-bg border border-[#ddd] rounded-full pr-12 pl-4 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-green resize-none h-[40px] custom-scrollbar"
            rows={1}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="absolute right-1.5 top-1.5 w-7 h-7 bg-green text-white rounded-full flex items-center justify-center hover:bg-green-dark transition-colors disabled:opacity-50 disabled:bg-gray-300"
          >
            ↑
          </button>
        </div>
      </div>
    </div>
  );
}
