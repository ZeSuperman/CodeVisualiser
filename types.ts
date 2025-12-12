export interface ComparisonState {
  leftVal: any;
  rightVal: any;
  operator: string;
  result: boolean;
  variable?: string; // Optional, name of the variable being compared/updated
}

export interface SimulationState {
  line: number;
  // We separate scalars and arrays for easier visualization layout
  variables: Record<string, any>; 
  arrays: Record<string, (number | string | null)[]>;
  output: string[];
  highlightIndices: Record<string, number[]>; // map arrayName -> indices
  description: string;
  comparison: ComparisonState | null;
}

export interface AlgorithmExample {
  name: string;
  problemStatement: string;
  code: string;
}

export interface Category {
  id: string;
  label: string;
  icon: any; // Lucide icon component
  description: string;
  examples: AlgorithmExample[];
}
