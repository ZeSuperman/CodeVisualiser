import React, { useMemo } from 'react';
import { SimulationState } from '../types';
import { ArrowDown, CheckCircle2, XCircle, ArrowRight, MousePointer2 } from 'lucide-react';

interface MemoryVisualizerProps {
  state: SimulationState;
  trace: SimulationState[];
}

const MemoryVisualizer: React.FC<MemoryVisualizerProps> = ({ state, trace }) => {
  const arrayEntries = Object.entries(state.arrays) as [string, (number | string | null)[]][];
  const variableEntries = Object.entries(state.variables);

  return (
    <div className="flex flex-col h-full bg-neutral-900 overflow-hidden">
      
      {/* Top Section: Visualization */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8 flex flex-col gap-8">
        
        {/* Action HUD / Logic Annotation */}
        <section className="bg-[#1a1a1a] rounded-xl border border-neutral-800 p-4 shadow-xl">
           <div className="flex items-center gap-3 mb-2">
             <MousePointer2 size={16} className="text-blue-400" />
             <span className="text-xs font-bold uppercase text-neutral-500 tracking-wider">Current Action</span>
           </div>
           
           <div className="min-h-[40px] flex items-center">
             {state.comparison ? (
               <div className="flex items-center gap-3 animate-in fade-in zoom-in-95 duration-200">
                  <span className="text-xl font-mono text-neutral-300">{state.comparison.leftVal}</span>
                  <span className={`text-2xl font-bold ${state.comparison.result ? 'text-green-400' : 'text-red-400'}`}>{state.comparison.operator}</span>
                  <span className="text-xl font-mono text-neutral-300">{state.comparison.rightVal}</span>
                  <ArrowRight className="text-neutral-600" size={16} />
                  <span className={`px-2 py-0.5 rounded text-sm font-bold ${state.comparison.result ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                    {state.comparison.result ? 'TRUE' : 'FALSE'}
                  </span>
               </div>
             ) : (
                <div className="text-lg text-neutral-300 font-medium">
                  {state.description.includes('Updating') || state.description.includes('Setting') 
                    ? <span className="text-blue-300">{state.description}</span>
                    : <span className="text-neutral-500 italic">{state.description}</span>
                  }
                </div>
             )}
           </div>
        </section>

        {/* Dynamic Arrays Section */}
        {arrayEntries.length > 0 && arrayEntries.map(([name, data]) => {
          const highlights = state.highlightIndices[name] || [];
          
          return (
            <section key={name} className="relative animate-in slide-in-from-left-2 duration-500">
              <h3 className="text-neutral-400 text-xs font-bold uppercase tracking-wider mb-4 pl-1">Array: {name}</h3>
              <div className="flex flex-wrap gap-3 md:gap-6 justify-center md:justify-start">
                {data.map((val, i) => {
                  const isHighlighted = highlights.includes(i);
                  // Heuristic for index pointers
                  const isCurrentIndex = (state.variables['index'] === i + 1) || (state.variables['i'] === i + 1);
                  
                  return (
                    <div key={i} className="flex flex-col items-center gap-2 relative group">
                      <div 
                        className={`
                          w-16 h-20 md:w-20 md:h-24 rounded-xl flex items-center justify-center text-2xl md:text-3xl font-bold border-2 transition-all duration-300 shadow-xl
                          ${isHighlighted 
                            ? 'bg-yellow-500/20 border-yellow-500 text-yellow-400 scale-110 shadow-yellow-500/30 z-10' 
                            : 'bg-neutral-800 border-neutral-700 text-neutral-300'}
                          ${isCurrentIndex ? 'ring-2 ring-blue-500 ring-offset-4 ring-offset-neutral-900' : ''}
                        `}
                      >
                        {val ?? <span className="text-neutral-600 text-lg opacity-30">?</span>}
                      </div>
                      <span className="text-xs text-neutral-500 font-mono font-medium">[{i + 1}]</span>
                      
                      {isCurrentIndex && (
                        <div className="absolute -top-10 flex flex-col items-center text-blue-500 animate-bounce transition-all">
                          <span className="text-xs font-bold font-mono bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/30">IDX</span>
                          <ArrowDown size={16} strokeWidth={3} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}

        {/* Dynamic Variables Grid */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {variableEntries.length > 0 ? variableEntries.map(([name, value], idx) => {
            const colors = ['blue', 'green', 'red', 'purple'] as const;
            const color = colors[idx % colors.length];
            const isHighlighted = state.comparison?.variable === name;

            return (
                <VariableCard 
                  key={name}
                  label={name}
                  value={value}
                  color={color}
                  highlight={isHighlighted}
                />
            );
          }) : (
            <div className="col-span-full text-center text-neutral-700 italic py-8 border-2 border-dashed border-neutral-800 rounded-xl">
              No variables declared yet
            </div>
          )}
        </section>

        {/* Console Output */}
        <section className="min-h-[120px] bg-black rounded-xl border border-neutral-800 p-4 font-mono text-sm overflow-hidden flex flex-col shadow-inner relative">
          <div className="flex items-center justify-between border-b border-neutral-800 pb-2 mb-2">
            <span className="text-neutral-500 text-xs uppercase font-bold">Terminal Output</span>
            <div className="flex gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-neutral-800 border border-neutral-700"></div>
              <div className="w-2.5 h-2.5 rounded-full bg-neutral-800 border border-neutral-700"></div>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto space-y-1.5 custom-scrollbar">
            {state.output.length === 0 && <span className="text-neutral-700 italic opacity-50 block mt-4 text-center">Waiting for output...</span>}
            {state.output.map((line, idx) => (
              <div key={idx} className="text-green-400 font-medium animate-in fade-in slide-in-from-left-2 duration-300 flex items-center gap-2">
                <span className="text-neutral-600 select-none">➜</span>
                {line}
              </div>
            ))}
          </div>
        </section>

        {/* Trace Table */}
        <section className="flex-1 min-h-[200px] flex flex-col">
           <TraceTable history={trace} />
        </section>

      </div>
    </div>
  );
};

interface VariableCardProps {
  label: string;
  value: number | string | null;
  color: 'blue' | 'green' | 'red' | 'purple';
  highlight?: boolean;
}

const VariableCard: React.FC<VariableCardProps> = ({ label, value, color, highlight }) => {
  const colorMap = {
    blue: { base: 'border-blue-900/50 bg-blue-900/5', text: 'text-blue-400', glow: 'shadow-[0_0_20px_rgba(59,130,246,0.3)] border-blue-500 bg-blue-900/30' },
    green: { base: 'border-green-900/50 bg-green-900/5', text: 'text-green-400', glow: 'shadow-[0_0_20px_rgba(34,197,94,0.3)] border-green-500 bg-green-900/30' },
    red: { base: 'border-red-900/50 bg-red-900/5', text: 'text-red-400', glow: 'shadow-[0_0_20px_rgba(239,68,68,0.3)] border-red-500 bg-red-900/30' },
    purple: { base: 'border-purple-900/50 bg-purple-900/5', text: 'text-purple-400', glow: 'shadow-[0_0_20px_rgba(168,85,247,0.3)] border-purple-500 bg-purple-900/30' },
  };

  const theme = colorMap[color];

  return (
    <div className={`
      flex flex-col p-4 rounded-xl border transition-all duration-300 relative overflow-hidden group
      ${highlight ? theme.glow : theme.base}
      ${highlight ? 'scale-105 z-10' : 'hover:border-neutral-700'}
    `}>
      {highlight && <div className="absolute inset-0 bg-white/5 animate-pulse pointer-events-none" />}
      
      <span className={`text-xs uppercase tracking-wider font-bold mb-1 opacity-70 ${theme.text}`}>{label}</span>
      <span className="text-3xl font-mono font-bold text-white tracking-tight truncate relative z-10" title={String(value)}>
        {value !== null && value !== undefined ? value : <span className="opacity-20 text-neutral-500">-</span>}
      </span>
      
      {highlight && (
        <div className="absolute right-2 top-2">
           <div className={`w-2 h-2 rounded-full ${color === 'red' ? 'bg-red-500' : 'bg-green-500'} animate-ping`}></div>
        </div>
      )}
    </div>
  );
};

// ----------------------------------------------------------------------
// TRACE TABLE COMPONENT
// ----------------------------------------------------------------------

const TraceTable: React.FC<{ history: SimulationState[] }> = ({ history }) => {
  const scrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history.length]);

  // 1. Gather all unique variable names across the entire history
  const allVarKeys = useMemo(() => {
     const keys = new Set<string>();
     history.forEach(state => {
       Object.keys(state.variables).forEach(k => keys.add(k));
     });
     return Array.from(keys).sort();
  }, [history]);

  // 2. Build rows. Only show if value changed from previous row.
  const rows = useMemo(() => {
    return history.map((state, index) => {
       const prev = history[index - 1];
       const cells: React.ReactNode[] = [];
       
       // Line Number
       cells.push(<td key="line" className="p-2 border-r border-neutral-800 text-neutral-500">{state.line}</td>);
       
       // Variables
       allVarKeys.forEach(key => {
         const val = state.variables[key];
         const prevVal = prev?.variables[key];
         // IGCSE convention: Only show if changed or first row
         const hasChanged = index === 0 || val !== prevVal;
         
         cells.push(
           <td key={key} className={`p-2 border-r border-neutral-800 font-mono ${hasChanged ? 'text-white bg-white/5' : 'text-transparent'}`}>
             {hasChanged ? (val ?? '-') : ''}
           </td>
         );
       });

       // Output
       const outputChanged = index === 0 || state.output.length !== prev?.output.length;
       const latestOutput = state.output[state.output.length - 1];
       cells.push(
          <td key="out" className="p-2 text-green-400 font-mono truncate max-w-[150px]">
             {outputChanged ? latestOutput : ''}
          </td>
       );

       return <tr key={index} className="border-b border-neutral-800 hover:bg-white/5 transition-colors">{cells}</tr>;
    });
  }, [history, allVarKeys]);

  return (
    <div className="flex flex-col h-full bg-[#111] border border-neutral-800 rounded-xl overflow-hidden shadow-2xl">
       <div className="bg-[#1a1a1a] px-4 py-2 border-b border-neutral-800 flex items-center justify-between">
          <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Trace Table</h3>
          <span className="text-[10px] text-neutral-600">IGCSE FORMAT</span>
       </div>
       <div className="flex-1 overflow-auto custom-scrollbar" ref={scrollRef}>
          <table className="w-full text-xs text-left border-collapse">
             <thead className="bg-[#151515] sticky top-0 z-10 shadow-sm">
               <tr>
                 <th className="p-2 font-semibold text-neutral-400 border-r border-neutral-800 w-12">Line</th>
                 {allVarKeys.map(k => (
                   <th key={k} className="p-2 font-semibold text-blue-400 border-r border-neutral-800 min-w-[60px]">{k}</th>
                 ))}
                 <th className="p-2 font-semibold text-green-500">Output</th>
               </tr>
             </thead>
             <tbody>
               {rows}
             </tbody>
          </table>
       </div>
    </div>
  );
};

export default MemoryVisualizer;
