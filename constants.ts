import { Terminal, Variable, Calculator, CheckSquare, GitBranch, Repeat, Grid, Box, FileText } from 'lucide-react';
import { Category, AlgorithmExample } from './types';

export const DEFAULT_EXAMPLE: AlgorithmExample = {
  name: 'Min, Max, Mean',
  problemStatement: 'This program analyzes a list of 5 numbers to find the smallest (Min), largest (Max), and the average (Mean) value.',
  code: `DECLARE nums : ARRAY[1:5] OF INTEGER
DECLARE min, max, sum, index : INTEGER
DECLARE mean : REAL

// Initialize the array with some numbers
nums[1] <-- 6
nums[2] <-- 3
nums[3] <-- 8
nums[4] <-- 2
nums[5] <-- 5

// Assume the first number is both min and max to start
min <-- nums[1]
max <-- nums[1]
sum <-- 0

FOR index <-- 1 TO 5
    // Update Min if current number is smaller
    IF nums[index] < min THEN
        min <-- nums[index]
    ENDIF

    // Update Max if current number is larger
    IF nums[index] > max THEN
        max <-- nums[index]
    ENDIF

    // Add to running total
    sum <-- sum + nums[index]
NEXT index

OUTPUT "Min: ", min
OUTPUT "Max: ", max
OUTPUT "Sum: ", sum
OUTPUT "Mean: ", (sum / 5)`
};

export const DEFAULT_CODE = DEFAULT_EXAMPLE.code; // Backwards compatibility if needed

export const CATEGORIES: Category[] = [
  {
    id: 'io',
    label: 'Input Output',
    icon: Terminal,
    description: 'Learn how to receive input and display text.',
    examples: [
      {
        name: 'Hello World',
        problemStatement: 'A simple program that introduces itself to the user by printing text to the screen.',
        code: `// Basic Output Example
DECLARE name : STRING
name <-- "Learner"

OUTPUT "Hello, "
OUTPUT name
OUTPUT "Welcome to AlgoViz!"`
      },
      {
        name: 'Input Name',
        problemStatement: 'This program asks for your name, waits for you to type it, and then greets you personally.',
        code: `DECLARE firstName : STRING
OUTPUT "Please enter your name:"
INPUT firstName
OUTPUT "Nice to meet you, ", firstName`
      }
    ]
  },
  {
    id: 'vars',
    label: 'Variables & Constants',
    icon: Variable,
    description: 'Storing and manipulating data values.',
    examples: [
      {
        name: 'Basic Assignment',
        problemStatement: 'Demonstrates how to create variables (boxes for data) and change their values over time.',
        code: `DECLARE score : INTEGER
DECLARE passed : BOOLEAN

score <-- 85
OUTPUT "Initial Score: ", score

// Increase score by 10
score <-- score + 10
OUTPUT "Bonus Score: ", score

passed <-- TRUE
OUTPUT "Passed: ", passed`
      },
      {
        name: 'Swapping Values',
        problemStatement: 'How do you switch the contents of two boxes? You need a third temporary box!',
        code: `DECLARE a, b, temp : INTEGER
a <-- 10
b <-- 20

OUTPUT "Before Swap: a=", a, " b=", b

// Using a temp variable to swap
temp <-- a
a <-- b
b <-- temp

OUTPUT "After Swap: a=", a, " b=", b`
      }
    ]
  },
  {
    id: 'arithmetic',
    label: 'Arithmetic Operators',
    icon: Calculator,
    description: 'Math operations: +, -, *, /, DIV, MOD.',
    examples: [
      {
        name: 'Basic Math',
        problemStatement: 'Performing standard mathematical calculations like addition, subtraction, multiplication, and division.',
        code: `DECLARE a, b : INTEGER
a <-- 10
b <-- 3

OUTPUT "Addition: ", a + b
OUTPUT "Subtraction: ", a - b
OUTPUT "Multiplication: ", a * b
OUTPUT "Division: ", a / b`
      },
      {
        name: 'DIV and MOD',
        problemStatement: 'Understanding Integer Division (DIV) which ignores remainders, and Modulus (MOD) which only keeps the remainder.',
        code: `DECLARE num, divisor : INTEGER
num <-- 17
divisor <-- 5

// DIV is integer division (quotient)
OUTPUT num, " DIV ", divisor, " = ", num DIV divisor

// MOD is modulus (remainder)
OUTPUT num, " MOD ", divisor, " = ", num MOD divisor`
      }
    ]
  },
  {
    id: 'boolean',
    label: 'Boolean Operators',
    icon: CheckSquare,
    description: 'True/False logic with AND, OR, NOT.',
    examples: [
      {
        name: 'AND Logic',
        problemStatement: 'Checks if TWO conditions are met. You need to be 18+ AND have an ID to enter.',
        code: `DECLARE age : INTEGER
DECLARE hasID : BOOLEAN

age <-- 20
hasID <-- TRUE

// Both must be true
IF age >= 18 AND hasID = TRUE THEN
    OUTPUT "Access Granted"
ELSE
    OUTPUT "Access Denied"
ENDIF`
      },
      {
        name: 'OR Logic',
        problemStatement: 'Checks if AT LEAST ONE condition is met. No school if it is the weekend OR a holiday.',
        code: `DECLARE isWeekend : BOOLEAN
DECLARE isHoliday : BOOLEAN

isWeekend <-- FALSE
isHoliday <-- TRUE

// Either can be true
IF isWeekend = TRUE OR isHoliday = TRUE THEN
    OUTPUT "No School Today!"
ELSE
    OUTPUT "Go to School"
ENDIF`
      }
    ]
  },
  {
    id: 'selection',
    label: 'Selection: IF & CASE',
    icon: GitBranch,
    description: 'Making decisions in code.',
    examples: [
      {
        name: 'IF / ELSE',
        problemStatement: 'Decides if a student passes or fails based on their mark (50 is the cutoff).',
        code: `DECLARE marks : INTEGER
OUTPUT "Enter marks:"
INPUT marks

IF marks >= 50 THEN
    OUTPUT "Result: PASS"
ELSE
    OUTPUT "Result: FAIL"
ENDIF`
      },
      {
        name: 'CASE Statement',
        problemStatement: 'A cleaner way to choose between multiple options (like checking a grade letter).',
        code: `DECLARE grade : CHAR
grade <-- 'B'

OUTPUT "Checking grade: ", grade

CASE OF grade
  'A' : OUTPUT "Excellent!"
  'B' : OUTPUT "Good Job!"
  'C' : OUTPUT "Pass"
  OTHERWISE OUTPUT "Try Again"
ENDCASE`
      }
    ]
  },
  {
    id: 'loops',
    label: 'Loops',
    icon: Repeat,
    description: 'FOR, WHILE, and REPEAT UNTIL.',
    examples: [
      {
        name: 'FOR Loop',
        problemStatement: 'Repeats a block of code a specific number of times (Counting from 1 to 5).',
        code: `DECLARE i : INTEGER

OUTPUT "Counting to 5:"
FOR i <-- 1 TO 5
    OUTPUT "Count: ", i
NEXT i

OUTPUT "Done!"`
      },
      {
        name: 'WHILE Loop',
        problemStatement: 'Repeats code WHILE a condition is true. Useful when you don\'t know how many times to loop (like burning fuel).',
        code: `DECLARE fuel : INTEGER
fuel <-- 10

OUTPUT "Starting Engine..."
WHILE fuel > 0 DO
    OUTPUT "Fuel: ", fuel, "%"
    fuel <-- fuel - 3
ENDWHILE

OUTPUT "Out of gas!"`
      },
      {
        name: 'REPEAT UNTIL',
        problemStatement: 'Repeats code UNTIL a condition becomes true. Always runs at least once.',
        code: `DECLARE num : INTEGER
num <-- 0

OUTPUT "Starting..."
REPEAT
    num <-- num + 2
    OUTPUT "Number is ", num
UNTIL num >= 10

OUTPUT "Reached target!"`
      }
    ]
  },
  {
    id: 'arrays',
    label: 'Arrays',
    icon: Grid,
    description: 'Lists of data.',
    examples: [
      {
        name: 'Linear Search',
        problemStatement: 'Looks through a list one by one to find a specific number.',
        code: `DECLARE numbers : ARRAY[1:5] OF INTEGER
DECLARE target, i : INTEGER
DECLARE found : BOOLEAN

numbers[1] <-- 12
numbers[2] <-- 45
numbers[3] <-- 7
numbers[4] <-- 23
numbers[5] <-- 9

target <-- 23
found <-- FALSE

FOR i <-- 1 TO 5
    IF numbers[i] = target THEN
        found <-- TRUE
        OUTPUT "Found at index ", i
    ENDIF
NEXT i

IF found = FALSE THEN
    OUTPUT "Not found"
ENDIF`
      },
      {
        name: 'Find Maximum',
        problemStatement: 'Scans a list to determine which number is the largest.',
        code: `DECLARE list : ARRAY[1:5] OF INTEGER
DECLARE max, i : INTEGER

list[1] <-- 5
list[2] <-- 12
list[3] <-- 8
list[4] <-- 21
list[5] <-- 3

max <-- list[1]

FOR i <-- 2 TO 5
    IF list[i] > max THEN
        max <-- list[i]
    ENDIF
NEXT i

OUTPUT "Maximum value is: ", max`
      },
      {
        name: 'Bubble Sort',
        problemStatement: 'Sorts a list of numbers in ascending order by repeatedly swapping adjacent elements if they are in the wrong order.',
        code: `DECLARE nums : ARRAY[1:4] OF INTEGER
DECLARE i, j, temp : INTEGER

// Initialize unsorted
nums[1] <-- 5
nums[2] <-- 1
nums[3] <-- 4
nums[4] <-- 2

FOR i <-- 1 TO 3
  FOR j <-- 1 TO 3
     IF nums[j] > nums[j+1] THEN
        temp <-- nums[j]
        nums[j] <-- nums[j+1]
        nums[j+1] <-- temp
     ENDIF
  NEXT j
NEXT i

OUTPUT "Sorted:", nums[1], nums[2], nums[3], nums[4]`
      }
    ]
  },
  {
    id: 'funcs',
    label: 'Functions & Procedures',
    icon: Box,
    description: 'Simulated built-in helpers.',
    examples: [
      {
        name: 'String Length',
        problemStatement: 'Calculates how many characters are in a text string.',
        code: `// Note: Length is simulated manually here 
// as interpreter support is limited
DECLARE str : STRING
DECLARE len : INTEGER

str <-- "Computer"
// In real code: len <-- LENGTH(str)
// Simulated for demo:
len <-- 8 

OUTPUT "Length of ", str, " is ", len`
      }
    ]
  },
  {
    id: 'files',
    label: 'Files',
    icon: FileText,
    description: 'Reading and writing data.',
    examples: [
      {
        name: 'Write to File',
        problemStatement: 'Demonstrates the steps to open a file, write data to it, and close it safely.',
        code: `DECLARE line : STRING
line <-- "Student Data: ID 001"

OUTPUT "Opening file data.txt..."
// OPENFILE "data.txt" FOR WRITE
OUTPUT "Writing data..."
// WRITEFILE "data.txt", line
OUTPUT "Closing file..."
// CLOSEFILE "data.txt"

OUTPUT "File operation complete."`
      }
    ]
  }
];

export const INITIAL_NUMS = [6, 3, 8, 2, 5];
