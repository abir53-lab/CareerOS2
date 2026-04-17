import { useStore, StageId } from '../store/useStore';
import { Star, Lock, CheckCircle2 } from 'lucide-react';

const STAGES = [
  { id: '00', name: 'My Profile', section: 'SETUP' },
  { id: '01', name: 'Job Description', section: 'PIPELINE' },
  { id: '02', name: 'Eligibility Gate', section: 'PIPELINE' },
  { id: '03', name: 'Match Score', section: 'PIPELINE' },
  { id: '04', name: 'Company Intel', section: 'PIPELINE' },
  { id: '05', name: 'Resume', section: 'PIPELINE' },
  { id: '06', name: 'Cover Letter', section: 'PIPELINE' },
  { id: '07', name: 'Outreach + Send', section: 'PIPELINE' },
  { id: '08', name: 'ATS Simulation', section: 'PIPELINE' },
  { id: '09', name: 'Interview Prep', section: 'PIPELINE' },
  { id: 'tracker', name: 'Tracker', section: 'RECORDS' },
  { id: 'weekly', name: 'Weekly Review', section: 'RECORDS' }
] as const;

export function Sidebar() {
  const { currentStage, setCurrentStage, unlockedStages, profile, trackerApps } = useStore();

  const handleNav = (id: StageId) => {
    if (unlockedStages.includes(id)) {
      setCurrentStage(id);
    }
  };

  const getTargetRole = () => {
    if (!profile) return 'Setup Profile First';
    return profile.level || 'No level set';
  };

  return (
    <div className="bg-white border-r border-[rgba(13,159,110,0.1)] h-full flex flex-col relative z-10">
      {/* Logo */}
      <div className="p-5 flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-green rounded-lg flex items-center justify-center text-white">
            <Star size={18} fill="currentColor" />
          </div>
          <h1 className="font-heading font-bold text-lg text-text">CareerOS</h1>
        </div>
        <p className="text-[10px] text-text3 font-medium tracking-wide uppercase mt-1">UAE · Germany · AI-Powered</p>
      </div>

      {/* Goal Bar */}
      <div className="mx-4 mb-8 p-4 bg-green-bg border border-green/20 rounded-xl text-green-dark shadow-sm">
        <p className="text-[10px] font-bold uppercase tracking-wider mb-1">Active Target</p>
        <p className="text-[13px] font-heading font-bold leading-tight my-1 truncate">{getTargetRole()}</p>
        
        <div className="flex items-center gap-3 mt-2 pt-2 border-t border-green/20">
          <div>
            <span className="text-[11px]"><b>{trackerApps.length}</b> Apps</span>
          </div>
          <div>
            <span className="text-[11px]"><b>{trackerApps.length > 0 ? 
                Math.round((trackerApps.filter(a => ['Interview', 'Offer'].includes(a.status)).length / trackerApps.length) * 100) 
              : 0}%</b> Reply Rate</span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-2 custom-scrollbar">
        {['SETUP', 'PIPELINE', 'RECORDS'].map((section) => (
          <div key={section} className="mb-4 text-xs">
            <h3 className="px-4 py-2 text-[10px] font-bold text-text3 uppercase tracking-wider">{section}</h3>
            {STAGES.filter(s => s.section === section).map((stage) => {
              const isUnlocked = unlockedStages.includes(stage.id as StageId);
              const isActive = currentStage === stage.id;
              
              // We'll consider a stage "done" if the NEXT stage is unlocked. For a better UX we could track exact done status, but this is simple enough.
              const isDone = unlockedStages.indexOf(stage.id as StageId) < unlockedStages.length - 1 && isUnlocked && !isActive;

              return (
                <button
                  key={stage.id}
                  onClick={() => handleNav(stage.id as StageId)}
                  disabled={!isUnlocked}
                  className={`w-full text-left px-2 py-2 rounded-md flex items-center gap-2.5 transition-colors mb-0.5 border-l-[3px] border-transparent
                    ${isActive ? 'bg-green-bg !border-l-green text-green' : ''}
                    ${!isUnlocked ? 'opacity-45 cursor-not-allowed text-text3' : 'hover:bg-gray-50 text-text2'}
                  `}
                >
                  <div className={`w-[18px] flex items-center justify-center shrink-0`}>
                    {!isUnlocked ? (
                      <Lock size={12} className="text-text3" />
                    ) : isActive ? (
                      <div className="w-1.5 h-1.5 rounded-full bg-green" />
                    ) : (
                      <div className="w-1.5 h-1.5 rounded-full bg-text3/50" />
                    )}
                  </div>
                  
                  <span className={`mono text-[10px] font-medium opacity-60 ${isActive ? 'text-green-dark' : ''}`}>
                    {stage.id.includes('tracker') || stage.id.includes('weekly') ? '' : stage.id}
                  </span>
                  
                  <span className={`text-xs font-medium truncate ${isActive ? 'font-semibold text-green-dark' : ''}`}>
                    {stage.name}
                  </span>
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* User Footer */}
      <div className="p-4 border-t border-[#e2e8f0] flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green to-green-light flex items-center justify-center text-white font-bold text-xs shrink-0 box-shadow text-shadow">
          {profile?.name ? profile.name.charAt(0).toUpperCase() : '?'}
        </div>
        <div className="overflow-hidden">
          <p className="text-sm font-semibold text-text truncate">{profile?.name || 'Guest User'}</p>
          <p className="text-xs text-text3 truncate">{profile?.email || 'Set profile to start'}</p>
        </div>
      </div>
    </div>
  );
}
