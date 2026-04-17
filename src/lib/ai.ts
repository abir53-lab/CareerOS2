import { GoogleGenAI } from '@google/genai';
import { useStore } from '../store/useStore';

export async function aiText(prompt: string, sysContext: string): Promise<string> {
  const { profile } = useStore.getState();
  const apiKey = profile?.apiKey || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('No API Key configured. Please add one in the Profile stage.');
  }

  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `SYSTEM: ${sysContext}\n\nUSER: ${prompt}`,
  });

  return response.text || '';
}

export async function aiJSON<T>(prompt: string, sysContext: string): Promise<T> {
  const { profile } = useStore.getState();
  const apiKey = profile?.apiKey || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('No API Key configured. Please add one in the Profile stage.');
  }

  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `SYSTEM: ${sysContext}\n\nUSER: ${prompt}\n\nRESPOND ONLY WITH VALID JSON. NO MARKDOWN FENCES.`,
  });

  let raw = response.text || '{}';
  // Strip markdown fences if Gemini added them despite instructions
  raw = raw.replace(/^\\s*\\\`\\\`\\\`json\\n?/g, '').replace(/\\\n?\\\`\\\`\\\;?\\s*$/g, '');
  try {
    return JSON.parse(raw);
  } catch (err) {
    console.error("Failed to parse JSON:", raw);
    throw new Error("AI returned invalid JSON: " + (err instanceof Error ? err.message : String(err)));
  }
}

export const SYS_PROMPT = "You are an expert specific honest career advisor helping this candidate. Be precise, accurate, and follow instructions strictly. Do not hallucinate capabilities.";
