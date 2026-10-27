import { prisma } from '../src/lib/prisma';

async function seedMilindExperiments() {
  console.log('Seeding 14 experiments for Mr. Milind Vadgave...');

  const faculty = await prisma.user.findFirst({
    where: {
      name: { contains: 'Milind', mode: 'insensitive' },
    },
  });

  if (!faculty) {
    console.error('Faculty Milind Vadgave not found!');
    process.exit(1);
  }

  console.log(`Found faculty: ${faculty.name} (${faculty.id})`);

  // Target subject allocated to Milind Vadgave
  const subjectId = 'a8f9d71f-e396-4bb3-aa84-6310fd0f1db6';

  // Update subject details to Object Oriented Programming (C++)
  await prisma.subject.update({
    where: { id: subjectId },
    data: {
      name: 'Object Oriented Programming (C++)',
      code: 'CS201',
    },
  });
  console.log('Updated subject to "Object Oriented Programming (C++)" [CS201]');

  // Delete existing experiments for this subject to prevent duplicates
  await prisma.experiment.deleteMany({
    where: { subjectId },
  });
  console.log('Cleared previous experiments for this subject.');

  const experimentsData = [
    {
      experimentNo: 1,
      title: 'Experiment 1',
      questionTitle: 'While Loop',
      description: `### Practical Examination Questionnaire — Problem 1

Implement the following programs using a \`while\` loop in C / C++:

1. Display even numbers from 1 to 20.
2. Display the addition (sum of numbers from 1 to N) for an entered number N.
3. Calculate the Fibonacci series up to 10 numbers.

#### Standard Input Format:
An integer N (e.g. 5) representing the limit for sum computation.

#### Standard Output Format:
Output the sum of numbers from 1 to N using a while loop.`,
      testCases: [
        { input: '5', expectedOutput: '15', isHidden: false },
        { input: '10', expectedOutput: '55', isHidden: true },
      ],
    },
    {
      experimentNo: 2,
      title: 'Experiment 2',
      questionTitle: 'Operator Overloading',
      description: `### Practical Examination Questionnaire — Problem 2

Overload binary \`+\` and unary \`-\` operators in C++ using a class.

- Overload binary \`+\` to add two object values.
- Overload unary \`-\` to negate the value of an object.

#### Standard Input Format:
Two integers A and B separated by space.

#### Standard Output Format:
Two space-separated integers: (A + B) followed by (-A).`,
      testCases: [
        { input: '10 20', expectedOutput: '30 -10', isHidden: false },
        { input: '15 5', expectedOutput: '20 -15', isHidden: true },
      ],
    },
    {
      experimentNo: 3,
      title: 'Experiment 3',
      questionTitle: 'File Handling',
      description: `### Practical Examination Questionnaire — Problem 3

Implement a file-handling program in C / C++ to write input data to a file (\`data.txt\`) and read data back from the file to display on standard output.

#### Standard Input Format:
A single line of text.

#### Standard Output Format:
The text read back from the file.`,
      testCases: [
        { input: 'Hello LabOS', expectedOutput: 'Hello LabOS', isHidden: false },
        { input: 'C++ File Handling', expectedOutput: 'C++ File Handling', isHidden: true },
      ],
    },
    {
      experimentNo: 4,
      title: 'Experiment 4',
      questionTitle: 'Multilevel Inheritance — Student Details',
      description: `### Practical Examination Questionnaire — Problem 4

Implement a program using multilevel inheritance in C++:

- **Class 1 (Student)**: Contains student roll number, name, and department name.
- **Class 2 (Marks, derived from Student)**: Reads and stores marks in three subjects (m1, m2, m3).
- **Class 3 (Result, derived from Marks)**: Calculates and displays the student information along with the total marks and percentage.

#### Standard Input Format:
RollNo Name Department M1 M2 M3 (e.g. \`101 Alice CSE 80 85 90\`)

#### Standard Output Format:
\`Total: 255 Percentage: 85%\``,
      testCases: [
        { input: '101 Alice CSE 80 85 90', expectedOutput: 'Total: 255 Percentage: 85%', isHidden: false },
        { input: '102 Bob IT 70 75 80', expectedOutput: 'Total: 225 Percentage: 75%', isHidden: true },
      ],
    },
    {
      experimentNo: 5,
      title: 'Experiment 5',
      questionTitle: 'Exception Handling',
      description: `### Practical Examination Questionnaire — Problem 5

Implement exception handling using \`try\`, \`catch\`, and \`throw\` for array bounds checking in C++:

Given an array size N, N elements, and a target index K to query:
- If index K is out of bounds (K < 0 or K >= N), throw and catch an exception and print:
  \`Exception: Out of bounds\`
- Otherwise, print the value at index K.

#### Standard Input Format:
\`N element_1 element_2 ... element_N K\` (e.g. \`3 10 20 30 5\`)

#### Standard Output Format:
\`Exception: Out of bounds\` or element value.`,
      testCases: [
        { input: '3 10 20 30 5', expectedOutput: 'Exception: Out of bounds', isHidden: false },
        { input: '3 10 20 30 1', expectedOutput: '20', isHidden: true },
      ],
    },
    {
      experimentNo: 6,
      title: 'Experiment 6',
      questionTitle: 'Method Overloading and Overriding',
      description: `### Practical Examination Questionnaire — Problem 6

Implement method overloading and method overriding in C++:

- **Method Overloading**: Overload an \`area()\` function:
  - \`area(int side)\`: Area of square
  - \`area(int length, int breadth)\`: Area of rectangle
- **Method Overriding**: Base class \`Shape\` with virtual function overridden in derived class.

#### Standard Input Format:
Length and breadth integers separated by space (e.g. \`4 5\`).

#### Standard Output Format:
\`Area: 20\``,
      testCases: [
        { input: '4 5', expectedOutput: 'Area: 20', isHidden: false },
        { input: '6 10', expectedOutput: 'Area: 60', isHidden: true },
      ],
    },
    {
      experimentNo: 7,
      title: 'Experiment 7',
      questionTitle: 'Multilevel Inheritance — Employee Salary Increment',
      description: `### Practical Examination Questionnaire — Problem 7

Implement the employee problem using multilevel inheritance in C++:

- **Class 1 (Person)**: Employee ID, employee name, employee city.
- **Class 2 (Employee, derived from Person)**: Stores basic salary.
- **Class 3 (Payroll, derived from Employee)**: Calculates and displays employee details with a 10% increment in salary (\`salary + 0.10 * salary\`).

#### Standard Input Format:
\`ID Name City Salary\` (e.g. \`E101 John Pune 50000\`)

#### Standard Output Format:
\`ID: E101 Name: John City: Pune Salary: 55000\``,
      testCases: [
        { input: 'E101 John Pune 50000', expectedOutput: 'ID: E101 Name: John City: Pune Salary: 55000', isHidden: false },
        { input: 'E102 Sara Mumbai 60000', expectedOutput: 'ID: E102 Name: Sara City: Mumbai Salary: 66000', isHidden: true },
      ],
    },
    {
      experimentNo: 8,
      title: 'Experiment 8',
      questionTitle: 'Dynamic Memory Allocation — Highest Even Number',
      description: `### Practical Examination Questionnaire — Problem 8

Input N numbers using dynamic memory allocation (\`new\` in C++ or \`malloc\` in C) and display the highest even number among them.

#### Standard Input Format:
First integer N, followed by N integers (e.g. \`5 11 24 7 88 15\`).

#### Standard Output Format:
The highest even integer (e.g. \`88\`).`,
      testCases: [
        { input: '5 11 24 7 88 15', expectedOutput: '88', isHidden: false },
        { input: '4 13 2 9 6', expectedOutput: '6', isHidden: true },
      ],
    },
    {
      experimentNo: 9,
      title: 'Experiment 9',
      questionTitle: 'Default Arguments',
      description: `### Practical Examination Questionnaire — Problem 9

Implement programs using default arguments in C++ functions:
- Area of a rectangle using function \`int areaRectangle(int length, int width = 5)\`.

Given input length L, call \`areaRectangle(L)\` utilizing the default width of 5.

#### Standard Input Format:
An integer L for length (e.g. \`10\`).

#### Standard Output Format:
The computed area (e.g. \`50\`).`,
      testCases: [
        { input: '10', expectedOutput: '50', isHidden: false },
        { input: '7', expectedOutput: '35', isHidden: true },
      ],
    },
    {
      experimentNo: 10,
      title: 'Experiment 10',
      questionTitle: 'Class, Object and Constructor',
      description: `### Practical Examination Questionnaire — Problem 10

Calculate the area of a triangle using a class and object in C++.
- Initialize the \`base\` and \`height\` attributes through a parameterized constructor.
- Provide a member function \`calculateArea()\` that returns \`0.5 * base * height\`.

#### Standard Input Format:
Two numbers for base and height separated by space (e.g. \`6 8\`).

#### Standard Output Format:
The computed triangle area (e.g. \`24\`).`,
      testCases: [
        { input: '6 8', expectedOutput: '24', isHidden: false },
        { input: '10 5', expectedOutput: '25', isHidden: true },
      ],
    },
    {
      experimentNo: 11,
      title: 'Experiment 11',
      questionTitle: 'Multiple Inheritance',
      description: `### Practical Examination Questionnaire — Problem 11

Implement a program using multiple inheritance in C++:

- **Class 1 (Academic)**: Contains academic score.
- **Class 2 (Sports)**: Contains sports score.
- **Class 3 (StudentProfile)**: Inherits from both \`Academic\` and \`Sports\`, calculating total combined performance score.

#### Standard Input Format:
Two integers for academic score and sports score (e.g. \`85 15\`).

#### Standard Output Format:
\`Total Score: 100\``,
      testCases: [
        { input: '85 15', expectedOutput: 'Total Score: 100', isHidden: false },
        { input: '70 20', expectedOutput: 'Total Score: 90', isHidden: true },
      ],
    },
    {
      experimentNo: 12,
      title: 'Experiment 12',
      questionTitle: 'Dynamic Memory Allocation — Maximum Number',
      description: `### Practical Examination Questionnaire — Problem 12

Input numbers using dynamic memory allocation (\`new\` in C++ or \`malloc\` in C) and display the maximum number among them.

#### Standard Input Format:
First integer N, followed by N integers (e.g. \`5 12 45 8 99 23\`).

#### Standard Output Format:
The maximum integer (e.g. \`99\`).`,
      testCases: [
        { input: '5 12 45 8 99 23', expectedOutput: '99', isHidden: false },
        { input: '4 7 19 3 14', expectedOutput: '19', isHidden: true },
      ],
    },
    {
      experimentNo: 13,
      title: 'Experiment 13',
      questionTitle: 'Array of Structures — Employee Details',
      description: `### Practical Examination Questionnaire — Problem 13

Using an array of structures in C / C++, input data for employees including employee ID, employee name, and employee salary, and display the formatted information.

#### Standard Input Format:
Count N followed by N employee records: \`2 101 John 45000 102 Alice 60000\`

#### Standard Output Format:
\`101 John 45000 | 102 Alice 60000\``,
      testCases: [
        { input: '2 101 John 45000 102 Alice 60000', expectedOutput: '101 John 45000 | 102 Alice 60000', isHidden: false },
        { input: '1 201 Bob 52000', expectedOutput: '201 Bob 52000', isHidden: true },
      ],
    },
    {
      experimentNo: 14,
      title: 'Experiment 14',
      questionTitle: 'Functions — Vowel or Consonant',
      description: `### Practical Examination Questionnaire — Problem 14

Write a modular function in C / C++ to determine whether an entered character is a vowel (\`a, e, i, o, u, A, E, I, O, U\`) or a consonant.

#### Standard Input Format:
A single character (e.g. \`e\`).

#### Standard Output Format:
\`Vowel\` or \`Consonant\`.`,
      testCases: [
        { input: 'e', expectedOutput: 'Vowel', isHidden: false },
        { input: 'b', expectedOutput: 'Consonant', isHidden: false },
        { input: 'A', expectedOutput: 'Vowel', isHidden: true },
      ],
    },
  ];

  for (const item of experimentsData) {
    const exp = await prisma.experiment.create({
      data: {
        subjectId,
        experimentNo: item.experimentNo,
        title: item.title, // e.g. "Experiment 1" (shows only number in list)
        description: item.description,
      },
    });

    const question = await prisma.practicalQuestion.create({
      data: {
        experimentId: exp.id,
        title: item.questionTitle,
        description: item.description,
        difficulty: item.experimentNo <= 4 ? 'EASY' : item.experimentNo <= 10 ? 'MEDIUM' : 'HARD',
        allowedLanguagesJson: JSON.stringify(['cpp', 'c', 'python', 'java']),
        marks: 10,
      },
    });

    for (const tc of item.testCases) {
      await prisma.testCase.create({
        data: {
          questionId: question.id,
          input: tc.input,
          expectedOutput: tc.expectedOutput,
          isHidden: tc.isHidden,
        },
      });
    }

    console.log(`Created ${item.title}: "${item.questionTitle}" with ${item.testCases.length} test cases.`);
  }

  console.log('Successfully created all 14 experiments for Mr. Milind Vadgave!');
}

seedMilindExperiments()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Seed error:', err);
    process.exit(1);
  });
