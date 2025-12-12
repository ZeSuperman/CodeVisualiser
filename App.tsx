import React, { useState, useEffect, useMemo, useCallback } from 'react';
import CodeViewer from './components/CodeViewer';
import MemoryVisualizer from './components/MemoryVisualizer';
import TopicSidebar from './components/TopicSidebar';
import { interpretCode } from './utils/interpreter';
import { DEFAULT_EXAMPLE } from './constants';
import { AlgorithmExample } from './types';
import { Play, Pause, RotateCcw, ChevronLeft, ChevronRight, Maximize, Minimize, Edit3, Eye, Menu, BookOpen, Lightbulb } from 'lucide-react';

const App: React.FC = () => {
  const [sourceCode, setSourceCode] = useState(DEFAULT_EXAMPLE.code);
  const [problemStatement, setProblemStatement] = useState(DEFAULT_EXAMPLE.problemStatement);
  const [isEditing, setIsEditing] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  const timeline = useMemo(() => {
     if (!sourceCode) return [];
     return interpretCode(sourceCode);
  }, [sourceCode]);

  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(800);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const currentState = timeline[stepIndex] || timeline[0];
  const traceHistory = timeline.slice(0, stepIndex + 1);
  const isFinished = stepIndex === timeline.length - 1;

  const handleNext = useCallback(() => {
    setStepIndex((prev) => Math.min(prev + 1, timeline.length - 1));
  }, [timeline.length]);

  const handlePrev = useCallback(() => {
    setStepIndex((prev) => Math.max(prev - 1, 0));
    setIsPlaying(false);
  }, []);

  const handleReset = useCallback(() => {
    setStepIndex(0);
    setIsPlaying(false);
  }, []);

  const togglePlay = useCallback(() => {
    if (isFinished) {
      handleReset();
      setTimeout(() => setIsPlaying(true), 10);
    } else {
      setIsPlaying((prev) => !prev);
    }
  }, [isFinished, handleReset]);

  useEffect(() => {
    let interval: number;
    if (isPlaying && !isFinished) {
      interval = window.setInterval(() => {
        setStepIndex((prev) => {
          if (prev >= timeline.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, playbackSpeed);
    }
    return () => clearInterval(interval);
  }, [isPlaying, isFinished, timeline.length, playbackSpeed]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  };

  const handleCodeChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setSourceCode(e.target.value);
  };

  const handleSelectExample = (example: AlgorithmExample) => {
    setIsEditing(false);
    setIsPlaying(false);
    setSourceCode(example.code);
    setProblemStatement(example.problemStatement);
    setStepIndex(0);
  };

  return (
    <div className="flex h-screen bg-neutral-950 text-white font-sans overflow-hidden">
      
      {/* Sidebar Navigation */}
      <TopicSidebar 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)}
        onSelectExample={handleSelectExample}
      />
      
      {/* Overlay for mobile sidebar */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-10 lg:hidden backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Header */}
        <header className="h-16 border-b border-neutral-800 flex items-center justify-between px-4 lg:px-6 bg-[#0e0e0e] z-10 shrink-0">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 text-neutral-400 hover:text-white"
            >
              <Menu size={20} />
            </button>
            <div className="lg:hidden w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center font-bold text-lg">A</div>
            <h1 className="font-semibold text-lg tracking-tight hidden sm:block">Algo<span className="text-blue-400">Viz</span> Studio</h1>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex items-center bg-neutral-800 rounded-lg p-1 border border-neutral-700 hidden sm:flex">
               <button onClick={() => setPlaybackSpeed(1200)} className={`px-3 py-1 text-xs rounded-md transition ${playbackSpeed === 1200 ? 'bg-neutral-600 text-white' : 'text-neutral-400 hover:text-white'}`}>Slow</button>
               <button onClick={() => setPlaybackSpeed(800)} className={`px-3 py-1 text-xs rounded-md transition ${playbackSpeed === 800 ? 'bg-neutral-600 text-white' : 'text-neutral-400 hover:text-white'}`}>Normal</button>
               <button onClick={() => setPlaybackSpeed(300)} className={`px-3 py-1 text-xs rounded-md transition ${playbackSpeed === 300 ? 'bg-neutral-600 text-white' : 'text-neutral-400 hover:text-white'}`}>Fast</button>
            </div>

            <button 
              onClick={() => {
                setIsEditing(!isEditing);
                handleReset();
              }}
              className={`flex items-center gap-2 px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition border 
                ${isEditing 
                  ? 'bg-blue-600 border-blue-500 text-white hover:bg-blue-500' 
                  : 'bg-neutral-800 border-neutral-700 text-neutral-300 hover:text-white hover:bg-neutral-700'
                }`}
            >
              {isEditing ? <><Eye size={14} /> Run</> : <><Edit3 size={14} /> Edit</>}
            </button>

            <button 
              onClick={toggleFullscreen}
              className="p-2 text-neutral-400 hover:text-white bg-neutral-800 hover:bg-neutral-700 rounded-lg border border-neutral-700 transition hidden sm:block"
            >
              {isFullscreen ? <Minimize size={16} /> : <Maximize size={16} />}
            </button>
          </div>
        </header>

        {/* Workspace */}
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          
          {/* Left Column: Problem & Code */}
          <div className="flex-1 lg:flex-[0.7] flex flex-col border-r border-neutral-800/50 bg-[#151515] relative min-h-[300px]">
             
             {/* Problem Statement Box */}
             {!isEditing && problemStatement && (
               <div className="bg-[#1a1a1a] border-b border-neutral-800 p-4 shrink-0 flex gap-4 animate-in slide-in-from-top-2 duration-300">
                 <div className="w-10 h-10 rounded-full bg-blue-900/20 flex items-center justify-center shrink-0">
                    <Lightbulb className="text-blue-400" size={20} />
                 </div>
                 <div>
                   <h3 className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1">Problem Statement</h3>
                   <p className="text-sm text-neutral-200 leading-relaxed">{problemStatement}</p>
                 </div>
               </div>
             )}

             {/* Code Editor / Viewer */}
             <div className="flex-1 relative overflow-hidden">
                {isEditing ? (
                  <textarea 
                    value={sourceCode}
                    onChange={handleCodeChange}
                    className="w-full h-full bg-[#1e1e1e] text-gray-300 font-mono text-sm p-6 resize-none focus:outline-none focus:ring-inset focus:ring-2 focus:ring-blue-500/20 border-none"
                    spellCheck={false}
                    placeholder="Paste your IGCSE pseudocode here..."
                  />
                ) : (
                  <div className="h-full overflow-hidden p-2 lg:p-4">
                    <CodeViewer code={sourceCode} currentLine={currentState?.line || 1} />
                  </div>
                )}
             </div>
            
            {/* Step Annotation / Explanation */}
            {!isEditing && currentState && (
              <div className="p-4 border-t border-neutral-800 bg-[#0e0e0e] shrink-0">
                <div className="bg-gradient-to-r from-blue-950/40 to-purple-950/40 border border-blue-900/30 rounded-lg p-3 text-blue-100 text-sm shadow-sm backdrop-blur-sm flex gap-3 items-start">
                   <BookOpen size={18} className="text-blue-400 mt-0.5 shrink-0" />
                   <div>
                     <span className="font-bold text-[10px] text-blue-400 uppercase tracking-wider block mb-0.5">Teacher's Note</span>
                     {currentState.description}
                   </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Visualizer Area */}
          <div className={`flex-1 flex flex-col bg-[#0f0f0f] relative border-l border-neutral-800 ${isEditing ? 'opacity-20 pointer-events-none grayscale' : ''}`}>
            
            <div className="flex-1 overflow-hidden relative">
               {currentState ? (
                 <MemoryVisualizer state={currentState} trace={traceHistory} />
               ) : (
                 <div className="flex items-center justify-center h-full text-neutral-500">
                   Enter valid code to visualize
                 </div>
               )}
            </div>

            {/* Playback Controls */}
            <div className="h-16 border-t border-neutral-800 bg-[#111] px-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                 <button 
                  onClick={handleReset}
                  className="p-2 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-lg transition"
                  title="Reset"
                >
                  <RotateCcw size={18} />
                </button>
              </div>

              <div className="flex items-center gap-4">
                <button 
                  onClick={handlePrev}
                  disabled={stepIndex === 0}
                  className="p-2 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-full transition disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <ChevronLeft size={24} />
                </button>

                <button 
                  onClick={togglePlay}
                  className="w-10 h-10 bg-blue-600 hover:bg-blue-500 text-white rounded-full flex items-center justify-center hover:scale-105 transition active:scale-95 shadow-lg shadow-blue-900/20"
                >
                  {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" className="ml-0.5" />}
                </button>

                <button 
                  onClick={handleNext}
                  disabled={isFinished}
                  className="p-2 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-full transition disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <ChevronRight size={24} />
                </button>
              </div>

              <div className="text-xs font-mono text-neutral-500 w-20 text-right">
                 {stepIndex} / {Math.max(0, timeline.length - 1)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
