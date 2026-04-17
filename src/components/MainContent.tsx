import { useStore } from '../store/useStore';
// Placeholders for now, will implement shortly
import { ProfileStage } from './stages/ProfileStage';
import { JDStage } from './stages/JDStage';
import { GateStage } from './stages/GateStage';
import { MatchStage } from './stages/MatchStage';
import { IntelStage } from './stages/IntelStage';
import { ResumeStage } from './stages/ResumeStage';
import { CoverStage } from './stages/CoverStage';
import { OutreachStage } from './stages/OutreachStage';
import { AstSimulationStage } from './stages/AstSimulationStage';
import { InterviewStage } from './stages/InterviewStage';
import { TrackerStage } from './stages/TrackerStage';
import { WeeklyReviewStage } from './stages/WeeklyReviewStage';

const PROGRESS_MAP: Record<string, number> = {
  '00': 3,
  '01': 12,
  '02': 22,
  '03': 32,
  '04': 42,
  '05': 52,
  '06': 62,
  '07': 72,
  '08': 80,
  '09': 88,
  'tracker': 94,
  'weekly': 100
};

export function MainContent() {
  const { currentStage } = useStore();

  const progress = PROGRESS_MAP[currentStage] || 0;

  return (
    <div className="flex flex-col h-full bg-transparent overflow-hidden relative min-w-0">
      {/* Progress Bar */}
      <div className="h-1 w-full bg-gray-200 absolute top-0 left-0 z-20">
        <div 
          className="h-full bg-gradient-to-r from-green to-green-light transition-all duration-800 ease-[cubic-bezier(0.25,1,0.5,1)]"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="flex-1 overflow-y-auto px-10 py-12 relative z-10 custom-scrollbar">
        {currentStage === '00' && <ProfileStage />}
        {currentStage === '01' && <JDStage />}
        {currentStage === '02' && <GateStage />}
        {currentStage === '03' && <MatchStage />}
        {currentStage === '04' && <IntelStage />}
        {currentStage === '05' && <ResumeStage />}
        {currentStage === '06' && <CoverStage />}
        {currentStage === '07' && <OutreachStage />}
        {currentStage === '08' && <AstSimulationStage />}
        {currentStage === '09' && <InterviewStage />}
        {currentStage === 'tracker' && <TrackerStage />}
        {currentStage === 'weekly' && <WeeklyReviewStage />}
      </div>
    </div>
  );
}
