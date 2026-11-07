import { executeCode } from '../src/lib/executionEngine';

async function main() {
  console.log('Testing single Python execution...');
  const res = await executeCode('print("Hello from Docker sandbox")', 'python', [
    { input: '', expectedOutput: 'Hello from Docker sandbox' }
  ]);
  console.log('Result:', JSON.stringify(res, null, 2));
}

main();
