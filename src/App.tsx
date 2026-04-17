import { Sidebar } from './components/Sidebar';
import { MainContent } from './components/MainContent';
import { Assistant } from './components/Assistant';
import { useEffect } from 'react';
import { useStore } from './store/useStore';

export default function App() {
  const { isAssistantOpen } = useStore();

  return (
    <div 
      className={`grid h-screen overflow-hidden transition-all duration-300 ease-in-out`}
      style={{
        gridTemplateColumns: `232px 1fr ${isAssistantOpen ? '290px' : '48px'}`
      }}
    >
      <Sidebar />
      <MainContent />
      <Assistant />
    </div>
  );
}
