import { Sidebar } from './components/Sidebar';
import { MainContent } from './components/MainContent';
import { Assistant } from './components/Assistant';
import { useStore } from './store/useStore';

export default function App() {
  const { isAssistantOpen, isMobileSidebarOpen, setMobileSidebarOpen } = useStore();

  return (
    <div className="flex h-[100dvh] overflow-hidden bg-bg relative w-full">
      {/* Mobile Sidebar Overlay */}
      {isMobileSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/40 z-40 md:hidden backdrop-blur-sm" 
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}
      
      {/* Sidebar - fixed on mobile, static on desktop */}
      <div 
        className={`fixed md:relative top-0 left-0 h-full z-50 md:z-0 bg-white shadow-2xl md:shadow-none transition-transform duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] w-[280px] md:w-[232px] shrink-0
          ${isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
      >
        <Sidebar />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full relative">
        <MainContent />
      </div>

      {/* Assistant */}
      <div 
        className={`fixed md:relative top-0 right-0 h-[100dvh] z-40 md:z-0 bg-white transition-all duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] shrink-0 shadow-2xl md:shadow-none
          ${isAssistantOpen 
            ? 'w-[90%] sm:w-[350px] md:w-[290px] translate-x-0' 
            : 'w-12 translate-x-0'
          }
        `}
      >
        <Assistant />
      </div>
    </div>
  );
}
