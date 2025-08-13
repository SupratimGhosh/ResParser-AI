import React, { useState, useEffect } from 'react';
import { getSetupStatus, setupOllama } from '../utils/ollamaSetup.js';
import Button from './Realism.jsx';
import Loader2 from './Loader2.jsx';

const OllamaSetup = ({ onSetupComplete }) => {
  const [status, setStatus] = useState('checking');
  const [instructions, setInstructions] = useState('');
  const [isSettingUp, setIsSettingUp] = useState(false);

  useEffect(() => {
    checkSetup();
  }, []);

  const checkSetup = async () => {
    try {
      setStatus('checking');
      const { status: setupStatus, instructions: setupInstructions } = await getSetupStatus();
      setStatus(setupStatus);
      setInstructions(setupInstructions);
      
      if (setupStatus === 'ready' && onSetupComplete) {
        onSetupComplete();
      }
    } catch (error) {
      console.error('Setup check failed:', error);
      setStatus('error');
      setInstructions('Failed to check setup status. Please refresh the page.');
    }
  };

  const handleSetup = async () => {
    setIsSettingUp(true);
    try {
      const result = await setupOllama();
      if (result.success) {
        setStatus('ready');
        setInstructions(result.message);
        if (onSetupComplete) {
          onSetupComplete();
        }
      } else {
        setStatus('error');
        setInstructions(result.message);
      }
    } catch (error) {
      console.error('Setup failed:', error);
      setStatus('error');
      setInstructions('Setup failed. Please try again.');
    } finally {
      setIsSettingUp(false);
    }
  };

  const handleProceed = async () => {
    setIsSettingUp(true);
    try {
      // Try to setup directly without checking first
      const result = await setupOllama();
      if (result.success) {
        setStatus('ready');
        setInstructions(result.message);
        if (onSetupComplete) {
          onSetupComplete();
        }
      } else {
        setStatus('error');
        setInstructions(result.message);
      }
    } catch (error) {
      console.error('Proceed failed:', error);
      setStatus('error');
      setInstructions('Setup failed. Please ensure Ollama is running and try again.');
    } finally {
      setIsSettingUp(false);
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'ready': return 'text-green-400';
      case 'error': return 'text-red-400';
      case 'checking': return 'text-yellow-400';
      default: return 'text-yellow-400';
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'ready': return '✅';
      case 'error': return '❌';
      case 'checking': return '🔄';
      default: return '⚠️';
    }
  };

  if (status === 'ready') {
    return null; // Don't show setup if everything is ready
  }

  return (
    <div className="glass-box p-6 w-full mb-6">
      <div className="flex items-center gap-3 mb-4">
        <span className="text-2xl">{getStatusIcon()}</span>
        <h3 className="text-xl font-semibold">Ollama Setup</h3>
        <span className={`text-sm ${getStatusColor()}`}>
          {status === 'checking' && 'Checking...'}
          {status === 'not-installed' && 'Not Installed'}
          {status === 'models-missing' && 'Models Missing'}
          {status === 'ready' && 'Ready'}
          {status === 'error' && 'Error'}
        </span>
      </div>
      
      <div className="mb-4">
        <p className="text-sm text-gray-300 mb-2">{instructions}</p>
      </div>

      {status === 'models-missing' && (
        <div className="flex items-center gap-3">
          <Button onClick={handleSetup} disabled={isSettingUp}>
            {isSettingUp ? '🔄 Setting up...' : '🔧 Setup Ollama'}
          </Button>
          {isSettingUp && (
            <div style={{transform: 'scale(0.3)'}}>
              <Loader2 />
            </div>
          )}
        </div>
      )}

      {status === 'not-installed' && (
        <div className="space-y-4">
          <div className="bg-blue-900/20 p-4 rounded border border-blue-500/30">
            <h4 className="font-semibold mb-2">Installation Steps:</h4>
            <ol className="list-decimal list-inside text-sm space-y-1">
              <li>Visit <a href="https://ollama.ai" target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline">https://ollama.ai</a></li>
              <li>Download and install Ollama for your operating system</li>
              <li>Start Ollama (it should run in the background)</li>
              <li>Click "Proceed" below to continue</li>
            </ol>
          </div>
          
          <div className="flex items-center gap-3">
            <Button onClick={handleProceed} disabled={isSettingUp}>
              {isSettingUp ? '🔄 Checking...' : '➡️ Proceed'}
            </Button>
            {isSettingUp && (
              <div style={{transform: 'scale(0.3)'}}>
                <Loader2 />
              </div>
            )}
          </div>
        </div>
      )}

      {status === 'error' && (
        <div className="space-y-3">
          <div className="bg-red-900/20 p-4 rounded border border-red-500/30">
            <h4 className="font-semibold mb-2">Troubleshooting:</h4>
            <ul className="list-disc list-inside text-sm space-y-1">
              <li>Ensure Ollama is installed and running</li>
              <li>Check if Ollama is accessible at http://localhost:11434</li>
              <li>Try restarting Ollama if it's already running</li>
            </ul>
          </div>
          
          <div className="flex items-center gap-3">
            <Button onClick={checkSetup}>
              🔄 Retry Check
            </Button>
            <Button onClick={handleProceed}>
              ➡️ Try Proceed
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default OllamaSetup; 