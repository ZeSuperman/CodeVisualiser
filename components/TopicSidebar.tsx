import React, { useState } from 'react';
import { CATEGORIES } from '../constants';
import { AlgorithmExample } from '../types';
import { ChevronRight, Code2 } from 'lucide-react';

interface TopicSidebarProps {
  onSelectExample: (example: AlgorithmExample) => void;
  isOpen: boolean;
  onClose: () => void;
}

const TopicSidebar: React.FC<TopicSidebarProps> = ({ onSelectExample, isOpen, onClose }) => {
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);

  const toggleCategory = (id: string) => {
    setExpandedCategory(expandedCategory === id ? null : id);
  };

  return (
    <div className={`
      fixed inset-y-0 left-0 z-20 w-80 bg-[#111] border-r border-neutral-800 transform transition-transform duration-300 ease-in-out
      ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      lg:relative lg:translate-x-0 lg:w-72 flex flex-col shadow-2xl lg:shadow-none
    `}>
      <div className="h-16 flex items-center px-6 border-b border-neutral-800 bg-[#0a0a0a]">
        <h2 className="text-white font-bold text-lg flex items-center gap-2">
          <Code2 className="text-blue-500" />
          Library
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const isExpanded = expandedCategory === cat.id;

          return (
            <div key={cat.id} className="rounded-lg overflow-hidden border border-neutral-800/50">
              <button
                onClick={() => toggleCategory(cat.id)}
                className={`
                  w-full flex items-center justify-between p-3 text-left transition-colors
                  ${isExpanded ? 'bg-neutral-800 text-white' : 'bg-[#151515] text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/50'}
                `}
              >
                <div className="flex items-center gap-3">
                  <Icon size={18} className={isExpanded ? 'text-blue-400' : 'text-neutral-500'} />
                  <span className="font-medium text-sm">{cat.label}</span>
                </div>
                <ChevronRight size={14} className={`transform transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
              </button>

              {isExpanded && (
                <div className="bg-[#0a0a0a] p-2 space-y-1 animate-in slide-in-from-top-2 duration-200">
                  <p className="text-[10px] text-neutral-500 px-3 py-1 mb-2 border-b border-neutral-800/50 pb-2">
                    {cat.description}
                  </p>
                  {cat.examples.map((ex, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        onSelectExample(ex);
                        if (window.innerWidth < 1024) onClose();
                      }}
                      className="w-full text-left px-3 py-2 text-xs text-neutral-300 hover:text-blue-400 hover:bg-blue-500/10 rounded-md transition-colors flex items-center gap-2 group"
                    >
                      <div className="w-1.5 h-1.5 rounded-full bg-neutral-600 group-hover:bg-blue-400 transition-colors"></div>
                      {ex.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
      
      {/* Mobile close overlay */}
      <button 
        onClick={onClose}
        className="lg:hidden absolute top-4 right-4 p-2 text-neutral-500 hover:text-white"
      >
        ✕
      </button>
    </div>
  );
};

export default TopicSidebar;
