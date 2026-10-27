import { prisma } from '../src/lib/prisma';

async function seedMilindExperiments() {
  console.log('Seeding 14 experiments for Mr. Milind Vadgave with multi-level sub-questions...');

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

  // Delete existing experiments and questions for this subject to prevent duplicates
  await prisma.experiment.deleteMany({
    where: { subjectId },
  });
  console.log('Cleared previous experiments for this subject.');

  const experimentsData = [
    // 1. While Loop (3 Sub-questions / Levels)
    {
      experimentNo: 1,
      title: 'Experiment 1',
      description: 'Implement while loop programs: even numbers 1 to 20, addition of an entered number, and Fibonacci series.',
      questions: [
        {
          title: 'Sub-question 1: Display Even Numbers (1 to 20)',
          description: `### While Loop — Sub-question 1

Write a C / C++ program using a \`while\` loop to display all even numbers from 1 to 20 separated by space.

#### Standard Output:
\`2 4 6 8 10 12 14 16 18 20\``,
          testCases: [
            { input: '', expectedOutput: '2 4 6 8 10 12 14 16 18 20', isHidden: false },
          ],
        },
        {
          title: 'Sub-question 2: Sum of Numbers up to N',
          description: `### While Loop — Sub-question 2

Write a C / C++ program using a \`while\` loop to calculate and display the addition (sum of numbers from 1 to N) of an entered integer N.

#### Standard Input:
An integer N (e.g. \`5\`).

#### Standard Output:
The sum from 1 to N (e.g. \`15\`).`,
          testCases: [
            { input: '5', expectedOutput: '15', isHidden: false },
            { input: '10', expectedOutput: '55', isHidden: true },
          ],
        },
        {
          title: 'Sub-question 3: Fibonacci Series (10 Numbers)',
          description: `### While Loop — Sub-question 3

Write a C / C++ program using a \`while\` loop to calculate and display the first 10 numbers of the Fibonacci series (starting with \`0 1\`) separated by space.

#### Standard Output:
\`0 1 1 2 3 5 8 13 21 34\``,
          testCases: [
            { input: '', expectedOutput: '0 1 1 2 3 5 8 13 21 34', isHidden: false },
          ],
        },
      ],
    },

    // 2. Operator Overloading (1 Question)
    {
      experimentNo: 2,
      title: 'Experiment 2',
      description: 'Overload binary and unary operators in C++.',
      questions: [
        {
          title: 'Operator Overloading (Binary + and Unary -)',
          description: `### Practical Examination Questionnaire — Problem 2

Overload binary \`+\` and unary \`-\` operators in C++ using a class.
- Overload binary \`+\` to add two object values.
- Overload unary \`-\` to negate the value of an object.

#### Standard Input:
Two integers A and B separated by space (e.g. \`10 20\`).

#### Standard Output:
Two space-separated integers: (A + B) followed by (-A) (e.g. \`30 -10\`).`,
          testCases: [
            { input: '10 20', expectedOutput: '30 -10', isHidden: false },
            { input: '15 5', expectedOutput: '20 -15', isHidden: true },
          ],
        },
      ],
    },

    // 3. File Handling (1 Question)
    {
      experimentNo: 3,
      title: 'Experiment 3',
      description: 'Write data to a file and read data from the file in C / C++.',
      questions: [
        {
          title: 'File Handling (Write and Read)',
          description: `### Practical Examination Questionnaire — Problem 3

Implement a file-handling program in C / C++ to write input data to a file (\`data.txt\`) and read data back from the file to display on standard output.

#### Standard Input:
A single line of text (e.g. \`Hello LabOS\`).

#### Standard Output:
The text read back from the file.`,
          testCases: [
            { input: 'Hello LabOS', expectedOutput: 'Hello LabOS', isHidden: false },
            { input: 'C++ File Handling', expectedOutput: 'C++ File Handling', isHidden: true },
          ],
        },
      ],
    },

    // 4. Multilevel Inheritance — Student Details (3 Sub-questions / Levels)
    {
      experimentNo: 4,
      title: 'Experiment 4',
      description: 'Implement multilevel inheritance for student details and percentage calculation.',
      questions: [
        {
          title: 'Sub-question 1: Base Class Student Details',
          description: `### Multilevel Inheritance — Sub-question 1

Create a base class \`Student\` with student roll number, student name, and department name. Implement member functions to accept and display the student data.

#### Standard Input:
\`101 Alice CSE\`

#### Standard Output:
\`RollNo: 101 Name: Alice Dept: CSE\``,
          testCases: [
            { input: '101 Alice CSE', expectedOutput: 'RollNo: 101 Name: Alice Dept: CSE', isHidden: false },
          ],
        },
        {
          title: 'Sub-question 2: Intermediate Class Marks',
          description: `### Multilevel Inheritance — Sub-question 2

Derive a class \`Marks\` from \`Student\` that gets marks in three subjects (m1, m2, m3) from the user and displays student data along with total marks.

#### Standard Input:
\`101 Alice CSE 80 85 90\`

#### Standard Output:
\`RollNo: 101 Name: Alice Dept: CSE Total: 255\``,
          testCases: [
            { input: '101 Alice CSE 80 85 90', expectedOutput: 'RollNo: 101 Name: Alice Dept: CSE Total: 255', isHidden: false },
          ],
        },
        {
          title: 'Sub-question 3: Derived Class Result with Percentage',
          description: `### Multilevel Inheritance — Sub-question 3

Create the final derived class \`Result\` derived from \`Marks\`. Calculate the total marks and percentage, and display complete student information along with the percentage.

#### Standard Input:
\`101 Alice CSE 80 85 90\`

#### Standard Output:
\`Total: 255 Percentage: 85%\``,
          testCases: [
            { input: '101 Alice CSE 80 85 90', expectedOutput: 'Total: 255 Percentage: 85%', isHidden: false },
            { input: '102 Bob IT 70 75 80', expectedOutput: 'Total: 225 Percentage: 75%', isHidden: true },
          ],
        },
      ],
    },

    // 5. Exception Handling (3 Sub-questions / Levels)
    {
      experimentNo: 5,
      title: 'Experiment 5',
      description: 'Implement exception handling for array index out of bounds, invalid argument, and file not found.',
      questions: [
        {
          title: 'Sub-question 1: Array Index Out of Bounds',
          description: `### Exception Handling — Sub-question 1

Implement exception handling using \`try\`, \`catch\`, and \`throw\` for array index bounds in C++:
Input array size N, followed by N integers, and a query index K.
If K < 0 or K >= N, throw and catch an exception, displaying \`Exception: Array index out of bounds\`.
Otherwise, display the element at index K.

#### Standard Input:
\`3 10 20 30 5\`

#### Standard Output:
\`Exception: Array index out of bounds\``,
          testCases: [
            { input: '3 10 20 30 5', expectedOutput: 'Exception: Array index out of bounds', isHidden: false },
            { input: '3 10 20 30 1', expectedOutput: '20', isHidden: true },
          ],
        },
        {
          title: 'Sub-question 2: Invalid Argument Exception',
          description: `### Exception Handling — Sub-question 2

Implement exception handling for an invalid argument in C++:
Given an integer age from user input:
- If age < 0 or age > 150, throw an \`invalid_argument\` exception and catch it, printing \`Exception: Invalid argument\`.
- Otherwise, print \`Valid age: <age>\`.

#### Standard Input:
\`-5\`

#### Standard Output:
\`Exception: Invalid argument\``,
          testCases: [
            { input: '-5', expectedOutput: 'Exception: Invalid argument', isHidden: false },
            { input: '22', expectedOutput: 'Valid age: 22', isHidden: true },
          ],
        },
        {
          title: 'Sub-question 3: File Not Found Exception',
          description: `### Exception Handling — Sub-question 3

Implement exception handling for file operations in C++:
Attempt to open a file with a given filename for reading.
If the file cannot be opened / does not exist, throw and catch an exception, printing \`Exception: File not found\`.
Otherwise, print \`File opened successfully\`.

#### Standard Input:
\`missing.txt\`

#### Standard Output:
\`Exception: File not found\``,
          testCases: [
            { input: 'missing.txt', expectedOutput: 'Exception: File not found', isHidden: false },
          ],
        },
      ],
    },

    // 6. Method Overloading and Overriding (1 Question)
    {
      experimentNo: 6,
      title: 'Experiment 6',
      description: 'Implement method overloading and method overriding in C++.',
      questions: [
        {
          title: 'Method Overloading and Overriding',
          description: `### Practical Examination Questionnaire — Problem 6

Implement method overloading and method overriding in C++:
- Overload an \`area()\` function for square and rectangle.
- Demonstrate overriding a base class shape display method.

#### Standard Input:
Length and breadth integers separated by space (e.g. \`4 5\`).

#### Standard Output:
\`Area: 20\``,
          testCases: [
            { input: '4 5', expectedOutput: 'Area: 20', isHidden: false },
            { input: '6 10', expectedOutput: 'Area: 60', isHidden: true },
          ],
        },
      ],
    },

    // 7. Multilevel Inheritance — Employee Salary Increment (2 Sub-questions / Levels)
    {
      experimentNo: 7,
      title: 'Experiment 7',
      description: 'Implement employee salary increment with multilevel inheritance and array of objects.',
      questions: [
        {
          title: 'Sub-question 1: 10% Salary Increment',
          description: `### Multilevel Inheritance — Sub-question 1

Implement the employee problem using multilevel inheritance in C++:
- \`Class 1 (Person)\`: Employee ID, employee name, employee city.
- \`Class 2 (Employee)\`: Derived from \`Person\`, holds employee salary.
- \`Class 3 (Payroll)\`: Derived from \`Employee\`, displays employee details with a 10% increment in salary (\`salary * 1.10\`).

#### Standard Input:
\`E101 John Pune 50000\`

#### Standard Output:
\`ID: E101 Name: John City: Pune Salary: 55000\``,
          testCases: [
            { input: 'E101 John Pune 50000', expectedOutput: 'ID: E101 Name: John City: Pune Salary: 55000', isHidden: false },
            { input: 'E102 Sara Mumbai 60000', expectedOutput: 'ID: E102 Name: Sara City: Mumbai Salary: 66000', isHidden: true },
          ],
        },
        {
          title: 'Sub-question 2: Array of Employee Objects',
          description: `### Multilevel Inheritance — Sub-question 2

Implement the employee salary increment problem using an **array of objects**:
Input count N followed by N employee records (ID Name City Salary), and display each employee with their 10% incremented salary separated by \` | \`.

#### Standard Input:
\`2 E101 John Pune 50000 E102 Sara Mumbai 60000\`

#### Standard Output:
\`E101 John 55000 | E102 Sara 66000\``,
          testCases: [
            { input: '2 E101 John Pune 50000 E102 Sara Mumbai 60000', expectedOutput: 'E101 John 55000 | E102 Sara 66000', isHidden: false },
          ],
        },
      ],
    },

    // 8. Dynamic Memory Allocation — Highest Even Number (1 Question)
    {
      experimentNo: 8,
      title: 'Experiment 8',
      description: 'Input numbers using dynamic memory allocation and display the highest even number.',
      questions: [
        {
          title: 'Dynamic Memory Allocation — Highest Even Number',
          description: `### Practical Examination Questionnaire — Problem 8

Input N numbers using dynamic memory allocation (\`new\` in C++ or \`malloc\` in C) and display the highest even number among them.

#### Standard Input:
First integer N, followed by N integers (e.g. \`5 11 24 7 88 15\`).

#### Standard Output:
The highest even integer (e.g. \`88\`).`,
          testCases: [
            { input: '5 11 24 7 88 15', expectedOutput: '88', isHidden: false },
            { input: '4 13 2 9 6', expectedOutput: '6', isHidden: true },
          ],
        },
      ],
    },

    // 9. Default Arguments (3 Sub-questions / Levels)
    {
      experimentNo: 9,
      title: 'Experiment 9',
      description: 'Implement programs using default arguments to calculate area of triangle, circle, and rectangle.',
      questions: [
        {
          title: 'Sub-question 1: Area of Triangle',
          description: `### Default Arguments — Sub-question 1

Implement a function \`double areaTriangle(double base, double height = 10.0)\` in C++ using default arguments.
Given base B from user input, compute and output \`0.5 * base * height\` using the default height of 10.0.

#### Standard Input:
\`6\`

#### Standard Output:
\`30\``,
          testCases: [
            { input: '6', expectedOutput: '30', isHidden: false },
          ],
        },
        {
          title: 'Sub-question 2: Area of Circle',
          description: `### Default Arguments — Sub-question 2

Implement a function \`double areaCircle(double radius, double pi = 3.14)\` in C++ using default arguments.
Given radius R from user input, compute and output \`pi * r * r\` using the default pi value of 3.14.

#### Standard Input:
\`10\`

#### Standard Output:
\`314\``,
          testCases: [
            { input: '10', expectedOutput: '314', isHidden: false },
          ],
        },
        {
          title: 'Sub-question 3: Area of Rectangle',
          description: `### Default Arguments — Sub-question 3

Implement a function \`int areaRectangle(int length, int width = 5)\` in C++ using default arguments.
Given length L from user input, compute and output \`length * width\` using the default width of 5.

#### Standard Input:
\`10\`

#### Standard Output:
\`50\``,
          testCases: [
            { input: '10', expectedOutput: '50', isHidden: false },
          ],
        },
      ],
    },

    // 10. Class, Object and Constructor (1 Question)
    {
      experimentNo: 10,
      title: 'Experiment 10',
      description: 'Calculate the area of a triangle using class, object, and constructor.',
      questions: [
        {
          title: 'Class, Object and Constructor',
          description: `### Practical Examination Questionnaire — Problem 10

Calculate the area of a triangle using a class and object in C++.
- Initialize the \`base\` and \`height\` attributes through a parameterized constructor.
- Provide a member function \`calculateArea()\` that returns \`0.5 * base * height\`.

#### Standard Input:
Two numbers for base and height separated by space (e.g. \`6 8\`).

#### Standard Output:
The computed triangle area (e.g. \`24\`).`,
          testCases: [
            { input: '6 8', expectedOutput: '24', isHidden: false },
            { input: '10 5', expectedOutput: '25', isHidden: true },
          ],
        },
      ],
    },

    // 11. Multiple Inheritance (1 Question)
    {
      experimentNo: 11,
      title: 'Experiment 11',
      description: 'Implement a program using multiple inheritance.',
      questions: [
        {
          title: 'Multiple Inheritance',
          description: `### Practical Examination Questionnaire — Problem 11

Implement a program using multiple inheritance in C++:
- \`Class 1 (Academic)\`: Contains academic score.
- \`Class 2 (Sports)\`: Contains sports score.
- \`Class 3 (StudentProfile)\`: Inherits from both \`Academic\` and \`Sports\`, calculating total combined performance score.

#### Standard Input:
Two integers for academic score and sports score (e.g. \`85 15\`).

#### Standard Output:
\`Total Score: 100\``,
          testCases: [
            { input: '85 15', expectedOutput: 'Total Score: 100', isHidden: false },
            { input: '70 20', expectedOutput: 'Total Score: 90', isHidden: true },
          ],
        },
      ],
    },

    // 12. Dynamic Memory Allocation — Maximum Number (1 Question)
    {
      experimentNo: 12,
      title: 'Experiment 12',
      description: 'Input numbers using dynamic memory allocation and display the maximum number.',
      questions: [
        {
          title: 'Dynamic Memory Allocation — Maximum Number',
          description: `### Practical Examination Questionnaire — Problem 12

Input numbers using dynamic memory allocation (\`new\` in C++ or \`malloc\` in C) and display the maximum number among them.

#### Standard Input:
First integer N, followed by N integers (e.g. \`5 12 45 8 99 23\`).

#### Standard Output:
The maximum integer (e.g. \`99\`).`,
          testCases: [
            { input: '5 12 45 8 99 23', expectedOutput: '99', isHidden: false },
            { input: '4 7 19 3 14', expectedOutput: '19', isHidden: true },
          ],
        },
      ],
    },

    // 13. Array of Structures — Employee Details (1 Question)
    {
      experimentNo: 13,
      title: 'Experiment 13',
      description: 'Input and display employee records using an array of structures.',
      questions: [
        {
          title: 'Array of Structures — Employee Details',
          description: `### Practical Examination Questionnaire — Problem 13

Using an array of structures in C / C++, input data for employees including employee ID, employee name, and employee salary, and display the formatted information.

#### Standard Input:
Count N followed by N employee records: \`2 101 John 45000 102 Alice 60000\`

#### Standard Output:
\`101 John 45000 | 102 Alice 60000\``,
          testCases: [
            { input: '2 101 John 45000 102 Alice 60000', expectedOutput: '101 John 45000 | 102 Alice 60000', isHidden: false },
            { input: '1 201 Bob 52000', expectedOutput: '201 Bob 52000', isHidden: true },
          ],
        },
      ],
    },

    // 14. Functions — Vowel or Consonant (1 Question)
    {
      experimentNo: 14,
      title: 'Experiment 14',
      description: 'Write a function to determine whether an entered character is a vowel or consonant.',
      questions: [
        {
          title: 'Functions — Vowel or Consonant',
          description: `### Practical Examination Questionnaire — Problem 14

Write a modular function in C / C++ to determine whether an entered character is a vowel (\`a, e, i, o, u, A, E, I, O, U\`) or a consonant.

#### Standard Input:
A single character (e.g. \`e\`).

#### Standard Output:
\`Vowel\` or \`Consonant\`.`,
          testCases: [
            { input: 'e', expectedOutput: 'Vowel', isHidden: false },
            { input: 'b', expectedOutput: 'Consonant', isHidden: false },
            { input: 'A', expectedOutput: 'Vowel', isHidden: true },
          ],
        },
      ],
    },
  ];

  for (const item of experimentsData) {
    const exp = await prisma.experiment.create({
      data: {
        subjectId,
        experimentNo: item.experimentNo,
        title: item.title,
        description: item.description,
      },
    });

    for (const qData of item.questions) {
      const question = await prisma.practicalQuestion.create({
        data: {
          experimentId: exp.id,
          title: qData.title,
          description: qData.description,
          difficulty: item.experimentNo <= 4 ? 'EASY' : item.experimentNo <= 10 ? 'MEDIUM' : 'HARD',
          allowedLanguagesJson: JSON.stringify(['cpp', 'c', 'python', 'java']),
          marks: 10,
        },
      });

      for (const tc of qData.testCases) {
        await prisma.testCase.create({
          data: {
            questionId: question.id,
            input: tc.input,
            expectedOutput: tc.expectedOutput,
            isHidden: tc.isHidden,
          },
        });
      }
    }

    console.log(`Created ${item.title} with ${item.questions.length} sub-question level(s).`);
  }

  console.log('Successfully seeded all experiments with multi-level questions!');
}

seedMilindExperiments()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Seed error:', err);
    process.exit(1);
  });
