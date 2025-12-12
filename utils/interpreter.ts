import { SimulationState } from '../types';

// Helper to evaluate expressions safely using Function constructor
const evaluateExpression = (expr: string, context: Record<string, any>): any => {
  // Replace IGCSE operators with JS operators
  let jsExpr = expr
    .replace(/<>/g, '!==')
    .replace(/([^<>=!])=([^=])/g, '$1===$2') // Equality = becomes ===, carefully avoiding <= >= !=
    .replace(/\bAND\b/g, '&&')
    .replace(/\bOR\b/g, '||')
    .replace(/\bNOT\b/g, '!')
    .replace(/\bMOD\b/g, '%')
    .replace(/\bDIV\b/g, '/'); 

  // Handle array access nums[index] -> context.arrays.nums[index-1]
  jsExpr = jsExpr.replace(/([a-zA-Z_]\w*)\[([^\]]+)\]/g, (_, arrName, idxExpr) => {
     return `(arrays['${arrName}'] ? arrays['${arrName}'][(${idxExpr}) - 1] : null)`;
  });

  const scalarKeys = Object.keys(context.variables);
  const values = Object.values(context.variables);
  const keys = [...scalarKeys, 'arrays'];
  const args = [...values, context.arrays];

  try {
    // eslint-disable-next-line
    const func = new Function(...keys, `return (${jsExpr});`);
    return func(...args);
  } catch (e) {
    if (!expr.includes('"') && !expr.includes('(') && !expr.includes('[')) {
        return expr;
    }
    return null;
  }
};

const createInitialState = (): SimulationState => ({
  line: 1,
  variables: {},
  arrays: {},
  output: [],
  highlightIndices: {},
  description: "Ready to start...",
  comparison: null,
});

const findMatchingEnd = (lines: string[], startIdx: number, type: 'IF' | 'WHILE' | 'REPEAT' | 'FOR' | 'CASE') => {
  let depth = 0;
  let elseLine = -1;
  
  for (let i = startIdx + 1; i < lines.length; i++) {
    const line = lines[i].trim();
    const parts = line.split(' ');
    const firstWord = parts[0];

    // Handle Nesting
    if (['IF', 'WHILE', 'REPEAT', 'FOR', 'CASE'].includes(firstWord)) {
      depth++;
    } else if (
      (type === 'IF' && firstWord === 'ENDIF') ||
      (type === 'WHILE' && firstWord === 'ENDWHILE') ||
      (type === 'REPEAT' && firstWord === 'UNTIL') ||
      (type === 'FOR' && firstWord === 'NEXT') ||
      (type === 'CASE' && firstWord === 'ENDCASE')
    ) {
      if (depth === 0) return { endLine: i + 1, elseLine }; // 1-based return
      depth--;
    } else if (type === 'IF' && firstWord === 'ELSE' && depth === 0) {
      elseLine = i + 1;
    }
  }
  return { endLine: -1, elseLine };
};

export const interpretCode = (code: string): SimulationState[] => {
  const lines = code.split('\n');
  const timeline: SimulationState[] = [];
  let currentState = createInitialState();
  
  // Execution Loop
  let pc = 0; 
  const maxSteps = 2500; 
  let steps = 0;

  // Track CASE state: { activeValue: any, matched: boolean }
  const caseStack: { value: any; matched: boolean }[] = [];

  timeline.push({ ...currentState });

  while (pc < lines.length && steps < maxSteps) {
    steps++;
    const rawLine = lines[pc];
    const line = rawLine.trim();
    const lineNum = pc + 1;

    if (!line || line.startsWith('//')) {
      pc++;
      continue;
    }

    // Clone state
    const nextState: SimulationState = {
      ...currentState,
      line: lineNum,
      highlightIndices: {}, 
      comparison: null,     
      variables: { ...currentState.variables },
      arrays: { ...currentState.arrays }, // Shallow container copy
      output: [...currentState.output]
    };
    
    // Deep copy arrays content
    for (const key in nextState.arrays) {
      nextState.arrays[key] = [...nextState.arrays[key]];
    }

    let jumpLine = -1;

    // --- LOGIC ---

    // 1. DECLARE
    if (line.startsWith('DECLARE ')) {
      const content = line.replace('DECLARE ', '');
      if (content.includes('ARRAY')) {
        const match = content.match(/(\w+)\s*:\s*ARRAY\s*\[(\d+):(\d+)\]/);
        if (match) {
          const name = match[1];
          const start = parseInt(match[2]);
          const end = parseInt(match[3]);
          const size = end - start + 1;
          nextState.arrays[name] = new Array(size).fill(0);
          nextState.description = `I'm creating a new list called '${name}' with space for ${size} items.`;
        }
      } else {
        const [vars] = content.split(':');
        const names = vars.split(',').map(s => s.trim());
        names.forEach(name => {
           // Basic default values
           nextState.variables[name] = 0;
           if (content.includes('STRING')) nextState.variables[name] = "";
           if (content.includes('BOOLEAN')) nextState.variables[name] = false;
        });
        nextState.description = `I'm creating variables: ${names.join(', ')}.`;
      }
    }

    // 2. INPUT (Simulation)
    else if (line.startsWith('INPUT ')) {
       const varName = line.replace('INPUT ', '').trim();
       let simulatedVal: any = Math.floor(Math.random() * 100); 
       
       if (varName.toLowerCase().includes('name')) simulatedVal = ["Alice", "Bob", "Charlie", "Dave"][Math.floor(Math.random() * 4)];
       else if (varName.toLowerCase().includes('score')) simulatedVal = Math.floor(Math.random() * 50) + 50;
       
       nextState.variables[varName] = simulatedVal;
       nextState.description = `Waiting for user input... User typed '${simulatedVal}' into '${varName}'.`;
    }

    // 3. ASSIGNMENT (<--)
    else if (line.includes('<--') && !line.startsWith('FOR ')) {
      const [lhs, rhs] = line.split('<--').map(s => s.trim());
      const arrayMatch = lhs.match(/(\w+)\[(.+)\]/);
      const val = evaluateExpression(rhs, nextState);

      if (arrayMatch) {
        const arrName = arrayMatch[1];
        const idxVal = evaluateExpression(arrayMatch[2], nextState);
        const jsIdx = idxVal - 1;
        if (nextState.arrays[arrName]) {
          nextState.arrays[arrName][jsIdx] = val;
          nextState.highlightIndices[arrName] = [jsIdx];
          nextState.description = `Updating the list: setting '${arrName}' at position ${idxVal} to ${val}.`;
        }
      } else {
        nextState.variables[lhs] = val;
        nextState.description = `Setting variable '${lhs}' to ${val}.`;
      }
    }

    // 4. OUTPUT
    else if (line.startsWith('OUTPUT ')) {
      const content = line.replace('OUTPUT ', '');
      const parts = [];
      let currentPart = '';
      let inQuote = false;
      for (let i = 0; i < content.length; i++) {
        const char = content[i];
        if (char === '"' || char === "'") inQuote = !inQuote;
        if (char === ',' && !inQuote) {
          parts.push(currentPart.trim());
          currentPart = '';
        } else {
          currentPart += char;
        }
      }
      parts.push(currentPart.trim());

      const resolved = parts.map(p => {
        if ((p.startsWith('"') && p.endsWith('"')) || (p.startsWith("'") && p.endsWith("'"))) {
           return p.substring(1, p.length - 1);
        }
        return evaluateExpression(p, nextState);
      }).join('');
      nextState.output.push(resolved);
      nextState.description = `Printing to screen: "${resolved}"`;
    }

    // 5. FOR Loop
    else if (line.startsWith('FOR ')) {
      const match = line.match(/FOR\s+(\w+)\s*<--\s*(.+)\s+TO\s+(.+)/);
      if (match) {
        const varName = match[1];
        const startVal = evaluateExpression(match[2], nextState);
        nextState.variables[varName] = startVal;
        nextState.description = `Starting loop: initializing counter '${varName}' to ${startVal}.`;
      }
    }

    // 6. NEXT
    else if (line.startsWith('NEXT ')) {
      const varName = line.split(' ')[1];
      let forLineIdx = -1;
      let depth = 0;
      for (let i = pc - 1; i >= 0; i--) {
        if (lines[i].trim().startsWith('NEXT ')) depth++;
        if (lines[i].trim().startsWith('FOR ')) {
          if (depth === 0) { forLineIdx = i; break; }
          depth--;
        }
      }

      if (forLineIdx !== -1) {
        const forLine = lines[forLineIdx];
        const match = forLine.match(/TO\s+(.+)/);
        if (match) {
          const endVal = evaluateExpression(match[1], nextState);
          nextState.variables[varName] = (nextState.variables[varName] || 0) + 1;
          
          if (nextState.variables[varName] <= endVal) {
             jumpLine = forLineIdx + 1; 
             nextState.description = `Incrementing '${varName}' to ${nextState.variables[varName]}. continuing loop (target: ${endVal}).`;
          } else {
             nextState.description = `Loop finished. '${varName}' has exceeded ${endVal}.`;
          }
        }
      }
    }

    // 7. IF
    else if (line.startsWith('IF ')) {
      const conditionStr = line.substring(3, line.indexOf('THEN')).trim();
      const condition = evaluateExpression(conditionStr, nextState);
      const { endLine, elseLine } = findMatchingEnd(lines, pc, 'IF');
      
      const operatorMatch = conditionStr.match(/(<|<=|>|>=|=|<>)/);
      if (operatorMatch) {
         const op = operatorMatch[0];
         const [left, right] = conditionStr.split(op);
         let varName = 'Expr';
         if (left.trim().match(/^[a-zA-Z_]\w*$/)) varName = left.trim();
         nextState.comparison = {
           leftVal: evaluateExpression(left, nextState),
           rightVal: evaluateExpression(right, nextState),
           operator: op,
           result: !!condition,
           variable: varName
         };
      }
      nextState.description = `Checking condition: Is ${conditionStr}? ${condition ? 'YES (True)' : 'NO (False)'}.`;

      if (!condition) {
        if (elseLine !== -1 && elseLine !== undefined) {
            jumpLine = elseLine; 
        } else if (endLine !== -1) {
            jumpLine = endLine - 1; 
        }
      }
    }

    // 8. ELSE
    else if (line.startsWith('ELSE')) {
       let depth = 0;
       for (let i = pc + 1; i < lines.length; i++) {
         const l = lines[i].trim();
         if (l.startsWith('IF ')) depth++;
         if (l.startsWith('ENDIF')) {
           if (depth === 0) {
             jumpLine = i; 
             break;
           }
           depth--;
         }
       }
       nextState.description = "Condition was True previously, so skipping the ELSE block.";
    }

    // 9. WHILE
    else if (line.startsWith('WHILE ')) {
      const conditionStr = line.replace('WHILE ', '').replace(' DO', '').trim();
      const condition = evaluateExpression(conditionStr, nextState);
      const { endLine } = findMatchingEnd(lines, pc, 'WHILE');

      nextState.description = `WHILE Loop check: Is ${conditionStr}? ${condition ? 'Yes, keep looping.' : 'No, stop looping.'}`;

      if (!condition && endLine !== -1) {
        jumpLine = endLine; 
      }
    }

    // 10. ENDWHILE
    else if (line.startsWith('ENDWHILE')) {
      let depth = 0;
      for (let i = pc - 1; i >= 0; i--) {
        const l = lines[i].trim();
        if (l.startsWith('ENDWHILE')) depth++;
        if (l.startsWith('WHILE ')) {
          if (depth === 0) {
            jumpLine = i;
            break;
          }
          depth--;
        }
      }
      nextState.description = "End of WHILE block. Jumping back to check condition again.";
    }

    // 11. REPEAT
    else if (line.startsWith('REPEAT')) {
       nextState.description = "Entering REPEAT loop. (This runs at least once).";
    }

    // 12. UNTIL
    else if (line.startsWith('UNTIL ')) {
       const conditionStr = line.replace('UNTIL ', '').trim();
       const condition = evaluateExpression(conditionStr, nextState);
       nextState.description = `UNTIL Check: Has ${conditionStr} happened? ${condition ? 'Yes, loop finished.' : 'No, repeat again.'}`;

       if (!condition) {
         let depth = 0;
         for (let i = pc - 1; i >= 0; i--) {
           const l = lines[i].trim();
           if (l.startsWith('UNTIL ')) depth++;
           if (l.startsWith('REPEAT')) {
             if (depth === 0) {
               jumpLine = i;
               break;
             }
             depth--;
           }
         }
       }
    }

    // 13. CASE OF
    else if (line.startsWith('CASE OF ')) {
      const varName = line.replace('CASE OF ', '').trim();
      const val = evaluateExpression(varName, nextState);
      caseStack.push({ value: val, matched: false });
      nextState.description = `Starting CASE check on '${varName}' (Value is ${val}). Looking for a match...`;
    }

    // 14. ENDCASE
    else if (line.startsWith('ENDCASE')) {
      caseStack.pop();
      nextState.description = "End of CASE statement.";
    }

    // 15. CASE Branch
    else if (caseStack.length > 0) {
       const currentCase = caseStack[caseStack.length - 1];
       
       if (line.startsWith('OTHERWISE')) {
         if (currentCase.matched) {
            const { endLine } = findMatchingEnd(lines, pc, 'CASE');
            if (endLine !== -1) jumpLine = endLine - 1;
         } else {
            nextState.description = "No matches found so far. Executing OTHERWISE.";
            currentCase.matched = true;
         }
       }
       else if (line.includes(':')) {
         const [caseValStr] = line.split(':');
         let compareVal = evaluateExpression(caseValStr.trim(), nextState);
         if (compareVal === null) compareVal = caseValStr.trim().replace(/['"]/g, '');

         if (!currentCase.matched && compareVal == currentCase.value) { 
           currentCase.matched = true;
           nextState.description = `Found a match! Value is ${compareVal}.`;
           
           const statement = line.substring(line.indexOf(':') + 1).trim();
           if (statement) {
             if (statement.startsWith('OUTPUT')) {
                const out = statement.replace('OUTPUT ', '').replace(/['"]/g, '');
                nextState.output.push(out);
             } else if (statement.includes('<--')) {
                const [lhs, rhs] = statement.split('<--').map(s=>s.trim());
                nextState.variables[lhs] = evaluateExpression(rhs, nextState);
             }
           }
         } else {
           nextState.description = `Checking case '${caseValStr}'... No match.`;
         }
       }
    }

    // Update PC
    if (jumpLine !== -1) {
      pc = jumpLine;
    } else {
      pc++;
    }

    currentState = nextState;
    timeline.push(currentState);
  }

  return timeline;
};
