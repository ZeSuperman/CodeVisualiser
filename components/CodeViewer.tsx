import React, { useEffect, useRef } from 'react';

interface CodeViewerProps {
  code: string;
  currentLine: number;
}

const CodeViewer: React.FC<CodeViewerProps> = ({ code, currentLine }) => {
  const lines = code.split('\n');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      const activeElement = scrollRef.current.querySelector(`[data-line="${currentLine}"]`);
      if (activeElement) {
        activeElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [currentLine]);

  return (
    <div className="flex flex-col h-full bg-[#1e1e1e] rounded-lg shadow-xl border border-neutral-800 overflow-hidden font-mono text-sm md:text-base">
      <div className="bg-[#252526] px-4 py-2 border-b border-black text-neutral-400 text-xs flex items-center gap-2">
        <div className="w-3 h-3 rounded-full bg-red-500"></div>
        <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
        <div className="w-3 h-3 rounded-full bg-green-500"></div>
        <span className="ml-2">pseudocode.algo</span>
      </div>
      <div className="flex-1 overflow-auto p-4" ref={scrollRef}>
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((line, idx) => {
              const lineNumber = idx + 1;
              const isActive = lineNumber === currentLine;
              
              // Simple syntax highlighting heuristic
              const highlightSyntax = (text: string) => {
                const keywords = ['DECLARE', 'ARRAY', 'OF', 'INTEGER', 'REAL', 'FOR', 'TO', 'IF', 'THEN', 'ELSE', 'ENDIF', 'NEXT', 'OUTPUT', 'INPUT', 'WHILE', 'ENDWHILE', 'REPEAT', 'UNTIL', 'CASE', 'ENDCASE'];
                const parts = text.split(/(\s+|[\[\]:,])/g);
                return parts.map((part, i) => {
                  if (keywords.includes(part)) return <span key={i} className="text-blue-400 font-bold">{part}</span>;
                  if (!isNaN(Number(part)) && part.trim() !== '') return <span key={i} className="text-green-300">{part}</span>;
                  if (part.startsWith('"')) return <span key={i} className="text-orange-300">{part}</span>;
                  if (part === '<--') return <span key={i} className="text-purple-400 font-bold">{part}</span>;
                  return <span key={i} className="text-gray-300">{part}</span>;
                });
              };

              return (
                <tr 
                  key={lineNumber} 
                  data-line={lineNumber}
                  className={`transition-colors duration-200 ${isActive ? 'bg-[#37373d]' : ''}`}
                >
                  <td className="pr-4 text-right select-none text-neutral-600 w-8 border-r border-neutral-800">
                    {lineNumber}
                  </td>
                  <td className="pl-4 whitespace-pre">
                    {highlightSyntax(line)}
                    {isActive && <span className="ml-2 text-yellow-500 opacity-50 animate-pulse">👈</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CodeViewer;
