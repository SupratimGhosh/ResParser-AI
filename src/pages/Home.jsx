import FolderInput from '../components/FolderInput';
import JDInput from '../components/JDInput';
import ResumeList from '../components/ResumeList';
import OllamaSetup from '../components/OllamaSetup';
import Pattern from '../components/Pattern';
import { useState, useEffect } from 'react';

import aiLogo from '../assets/ai.png';

const Home = () => {
  const [resumes, setResumes] = useState([]);
  const [parsedResumes, setParsedResumes] = useState([]);
  const [parsedJD, setParsedJD] = useState(null);
  const [loading, setLoading] = useState(false);
  const [setupComplete, setSetupComplete] = useState(false);

  return (
    <div className="min-h-screen flex flex-col items-center w-full relative">
      {/* Background Pattern */}
      <div className="fixed inset-0 z-0">
        <Pattern />
      </div>
      {/* Fixed header band at the very top left */}
      <header className="fixed top-0 left-0 w-full z-[100] bg-black flex items-center px-6 py-3 shadow-lg" style={{boxShadow: '0 4px 32px 0 #3fe9ff44'}}>
        <img src={aiLogo} alt="Resparser AI Logo" style={{height: '3rem', width: '3rem', filter: 'invert(1)'}} />
        <span className="ml-3 text-4xl font-bold text-white tracking-wide">ResParser AI</span>
      </header>
      {/* Spacer for header */}
      <div style={{height: '64px'}}></div>
      {/* Main content with dimmed neon glow */}
      <div className="w-full max-w-6xl flex-1 px-4 py-10 relative z-10" style={{
        borderRadius: '24px',
        background: 'radial-gradient(circle 400px at 10% 10%, #3fe9ff0a, transparent 80%)',
        boxShadow: '0 0 40px 0 #3fe9ff22, 0 0 120px 0 #3fe9ff11',
      }}>
        {/* Ollama Setup */}
        <OllamaSetup onSetupComplete={() => setSetupComplete(true)} />
        
        {/* Main functionality - only show when setup is complete */}

      {/* GRID SECTION */}
      <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-8">
        
        <div className="glass-box p-6 w-full h-full">
          <h2 className="text-2xl font-semibold mb-4">🧾 Job Description</h2>
                <JDInput setParsedJD={setParsedJD} loading={loading} />
        </div>
        
        <div className="glass-box p-6 w-full h-full">
          <h2 className="text-2xl font-semibold mb-4">📁 Folder Selection</h2>
                <FolderInput 
                  setLoading={setLoading} 
                  setResumes={setResumes} 
                  parsedJD={parsedJD} 
                />
        </div>
      </div>
      {/* RESULT SECTION */}
      {resumes.length > 0 && (
        <div className="glass-box p-6 w-full mt-8">
          <ResumeList resumes={resumes} />

        </div>
      )}

      </div>
    </div>
  );
};

export default Home;
