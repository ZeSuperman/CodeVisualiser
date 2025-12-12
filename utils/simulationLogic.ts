import { SimulationState } from '../types';
import { INITIAL_NUMS } from '../constants';

const createInitialState = (): SimulationState => ({
  line: 1,
  variables: {
    min: null,
    max: null,
    sum: 0,
    mean: null,
    index: null,
  },
  arrays: {
    nums: [null, null, null, null, null],
  },
  output: [],
  highlightIndices: {},
  description: "Start of program. Declaring variables.",
  comparison: null,
});

// Helper to push a new state based on the previous one.
const next = (prev: SimulationState, changes: Partial<SimulationState> & { variables?: Record<string, any>, arrays?: Record<string, any[]> }): SimulationState => ({
  ...prev,
  comparison: null, 
  ...changes,
  variables: { ...prev.variables, ...(changes.variables || {}) },
  arrays: { ...prev.arrays, ...(changes.arrays || {}) },
  highlightIndices: changes.highlightIndices || {},
});

export const generateSimulationTimeline = (): SimulationState[] => {
  const timeline: SimulationState[] = [createInitialState()];
  let current = timeline[0];

  const pushState = (changes: Partial<SimulationState> & { variables?: Record<string, any>, arrays?: Record<string, any[]> }) => {
    current = next(current, changes);
    timeline.push(current);
  };

  // Lines 1-3: Declarations
  pushState({ line: 2, description: "Declaring Integer variables." });
  pushState({ line: 3, description: "Declaring Real variable for mean." });

  // Lines 5-9: Array Assignment
  const values = INITIAL_NUMS;
  for (let i = 0; i < 5; i++) {
    const currentNums = current.arrays['nums'] as (number|null)[];
    const newNums = [...currentNums];
    newNums[i] = values[i];
    pushState({ 
      line: 5 + i, 
      arrays: { nums: newNums }, 
      highlightIndices: { nums: [i] },
      description: `Assigning ${values[i]} to index ${i + 1}.`
    });
  }

  // Clear highlight
  pushState({ line: 10, highlightIndices: {}, description: "Array initialization complete." });

  // Line 11: min <-- nums[1]
  const nums = current.arrays['nums'] as number[];
  pushState({ 
    line: 11, 
    variables: { min: nums[0] }, 
    highlightIndices: { nums: [0] },
    description: `Initializing min to nums[1] (${nums[0]}).`
  });

  // Line 12: max <-- nums[1]
  pushState({ 
    line: 12, 
    variables: { max: nums[0] }, 
    highlightIndices: { nums: [0] },
    description: `Initializing max to nums[1] (${nums[0]}).`
  });

  // Loop Start
  for (let idx = 1; idx <= 5; idx++) {
    // Line 14: FOR index
    pushState({ 
      line: 14, 
      variables: { index: idx }, 
      highlightIndices: {}, 
      description: `Start of Loop iteration ${idx}. Index set to ${idx}.` 
    });

    const currentNums = current.arrays['nums'] as number[];
    const val = currentNums[idx - 1];
    const currentMin = current.variables['min'] as number;
    const currentMax = current.variables['max'] as number;

    // Line 16: IF nums[index] < min
    const isMinSmaller = val < currentMin;
    pushState({ 
      line: 16, 
      highlightIndices: { nums: [idx - 1] },
      description: `Checking if nums[${idx}] (${val}) < min (${currentMin}).`,
      comparison: {
        leftVal: val,
        rightVal: currentMin,
        operator: '<',
        result: isMinSmaller,
        variable: 'min'
      }
    });

    if (isMinSmaller) {
      // Line 17: min <-- nums[index]
      pushState({ 
        line: 17, 
        variables: { min: val }, 
        highlightIndices: { nums: [idx - 1] },
        description: `True. Updating min to ${val}.`
      });
    }

    // Line 18: ENDIF (implied skip if false)
    
    // Line 20: IF nums[index] > max
    const isMaxLarger = val > currentMax;
    pushState({ 
      line: 20, 
      highlightIndices: { nums: [idx - 1] },
      description: `Checking if nums[${idx}] (${val}) > max (${currentMax}).`,
      comparison: {
        leftVal: val,
        rightVal: currentMax,
        operator: '>',
        result: isMaxLarger,
        variable: 'max'
      }
    });

    if (isMaxLarger) {
      // Line 21: max <-- nums[index]
      pushState({ 
        line: 21, 
        variables: { max: val }, 
        highlightIndices: { nums: [idx - 1] },
        description: `True. Updating max to ${val}.`
      });
    }

    // Line 24: sum <-- sum + nums[index]
    const currentSum = current.variables['sum'] as number;
    const newSum = currentSum + val;
    pushState({ 
      line: 24, 
      variables: { sum: newSum }, 
      highlightIndices: { nums: [idx - 1] },
      description: `Adding nums[${idx}] (${val}) to sum. New sum: ${newSum}.`
    });

    // Line 26: NEXT index
    pushState({ 
      line: 26, 
      highlightIndices: {},
      description: idx < 5 ? "Moving to next iteration." : "Loop finished."
    });
  }

  // Line 28: OUTPUT Min
  pushState({ 
    line: 28, 
    output: [...current.output, `Min: ${current.variables['min']}`],
    description: `Outputting calculated minimum.`
  });

  // Line 29: OUTPUT Max
  pushState({ 
    line: 29, 
    output: [...current.output, `Max: ${current.variables['max']}`],
    description: `Outputting calculated maximum.`
  });

  // Line 30: OUTPUT Sum
  pushState({ 
    line: 30, 
    output: [...current.output, `Sum: ${current.variables['sum']}`],
    description: `Outputting calculated sum.`
  });

  // Line 31: OUTPUT Mean
  const finalSum = current.variables['sum'] as number;
  const mean = finalSum / 5;
  pushState({ 
    line: 31, 
    variables: { mean: mean },
    output: [...current.output, `Mean: ${mean}`],
    description: `Calculating and outputting mean (${finalSum} / 5).`
  });

  return timeline;
};