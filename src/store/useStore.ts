import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type StageId = '00' | '01' | '02' | '03' | '04' | '05' | '06' | '07' | '08' | '09' | 'tracker' | 'weekly';

export interface UserProfile {
  name: string;
  role: string;
  loc: string;
  exp: string;
  email: string;
  phone: string;
  li: string;
  xing: string;
  resume: string;
  skills: string;
  tools: string;
  ind: string;
  level: string;
  sal_uae: string;
  sal_de: string;
  nat: string;
  de_lang: string;
  deg: string;
  apiKey: string;
}

export interface JDData {
  market: string;
  company: string;
  role: string;
  employerType: string;
  language: string;
  salaryMentioned: string;
  salaryAmount: string;
  requiresGerman: string;
  visaSponsorship: string;
  seniorityLevel: string;
  skills: string[];
  redFlags: string[];
  recruiterName: string;
  recruiterEmail: string;
  summary: string;
}

export interface GateData {
  verdict: 'yes' | 'caution' | 'no';
  blockers: string[];
  checks: Record<string, boolean | string>;
  visaPathway: string;
}

export interface MatchData {
  score: number;
  skills: number;
  seniority: number;
  sector: number;
  tools: number;
  leadership: number;
  uaeFit: number;
  recommendation: 'APPLY' | 'CAUTION' | 'SKIP';
  strengths: string[];
  gaps: string[];
}

export interface IntelData {
  overview: string;
  digitalStrategy: string;
  culture: string;
  hiringSignals: string;
  communicationStyle: string;
  recentNews: string;
  hook: string;
}

export interface ApplicationRecord {
  id: string;
  company: string;
  role: string;
  market: string;
  format: string;
  score: number;
  status: 'Saved' | 'Applied' | 'Interview' | 'Offer' | 'Rejected';
  date: string;
  jd: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

export interface AppState {
  currentStage: StageId;
  unlockedStages: StageId[];
  profile: UserProfile | null;
  jdText: string;
  jdSource: string;
  jdDate: string;
  jdData: JDData | null;
  gateData: GateData | null;
  matchData: MatchData | null;
  intelData: IntelData | null;
  resumeFormat: string;
  resumeText: string;
  coverVariants: Record<string, string>;
  trackerApps: ApplicationRecord[];
  chatHistory: ChatMessage[];
  isAssistantOpen: boolean;
  isMobileSidebarOpen: boolean;
  
  // Actions
  setCurrentStage: (stage: StageId) => void;
  setProfile: (profile: UserProfile) => void;
  setJDText: (text: string, source: string, date: string) => void;
  setJDData: (data: JDData) => void;
  setGateData: (data: GateData) => void;
  setMatchData: (data: MatchData) => void;
  setIntelData: (data: IntelData) => void;
  setResumeReady: (format: string, text: string) => void;
  setCoverVariant: (variant: string, text: string) => void;
  addAppRecord: (app: ApplicationRecord) => void;
  updateAppStatus: (id: string, status: ApplicationRecord['status']) => void;
  addChatMessage: (msg: ChatMessage) => void;
  toggleAssistant: () => void;
  setMobileSidebarOpen: (isOpen: boolean) => void;
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      currentStage: '00',
      unlockedStages: ['00', 'tracker', 'weekly'],
      profile: null,
      jdText: '',
      jdSource: 'LinkedIn',
      jdDate: new Date().toISOString().split('T')[0],
      jdData: null,
      gateData: null,
      matchData: null,
      intelData: null,
      resumeFormat: 'UAE Achievement',
      resumeText: '',
      coverVariants: {},
      trackerApps: [],
      chatHistory: [{ id: 'init', role: 'assistant', content: 'Welcome to CareerOS. Please complete your profile to get started.' }],
      isAssistantOpen: true,
      isMobileSidebarOpen: false,

      setCurrentStage: (stage) => set({ currentStage: stage, isMobileSidebarOpen: false }), // Close sidebar on nav in mobile
      setProfile: (profile) => set((state) => ({ 
        profile, 
        unlockedStages: Array.from(new Set([...state.unlockedStages, '01'])) 
      })),
      setJDText: (text, source, date) => set({ jdText: text, jdSource: source, jdDate: date }),
      setJDData: (data) => set((state) => ({ 
        jdData: data, 
        unlockedStages: Array.from(new Set([...state.unlockedStages, '02'])) 
      })),
      setGateData: (data) => set((state) => ({ 
        gateData: data, 
        unlockedStages: Array.from(new Set([...state.unlockedStages, '03'])) 
      })),
      setMatchData: (data) => set((state) => ({ 
        matchData: data, 
        unlockedStages: Array.from(new Set([...state.unlockedStages, '04', '09'])) 
      })),
      setIntelData: (data) => set((state) => ({ 
        intelData: data, 
        unlockedStages: Array.from(new Set([...state.unlockedStages, '05'])) 
      })),
      setResumeReady: (format, text) => set((state) => ({ 
        resumeFormat: format, 
        resumeText: text, 
        unlockedStages: Array.from(new Set([...state.unlockedStages, '06', '08'])) 
      })),
      setCoverVariant: (variant, text) => set((state) => ({ 
        coverVariants: { ...state.coverVariants, [variant]: text },
        unlockedStages: Array.from(new Set([...state.unlockedStages, '07'])) 
      })),
      addAppRecord: (app) => set((state) => ({ 
        trackerApps: [...state.trackerApps, app] 
      })),
      updateAppStatus: (id, status) => set((state) => ({
        trackerApps: state.trackerApps.map(a => a.id === id ? { ...a, status } : a)
      })),
      addChatMessage: (msg) => set((state) => ({
        chatHistory: [...state.chatHistory, msg]
      })),
      toggleAssistant: () => set((state) => ({ isAssistantOpen: !state.isAssistantOpen })),
      setMobileSidebarOpen: (isOpen) => set({ isMobileSidebarOpen: isOpen }),
    }),
    {
      name: 'careeros-storage',
      partialize: (state) => ({
        profile: state.profile,
        trackerApps: state.trackerApps,
      }) // We only persist profile and apps across sessions, as per PRD "cos_profile", "cos_apps". Others are ephemeral pipe.
    }
  )
);
