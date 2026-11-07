import { spawnSync } from 'child_process';
import path from 'path';

const tmpDir = path.join(process.cwd(), '.exec-tmp', 'test');
console.log('Testing spawnSync with docker...');

const res = spawnSync('docker', [
  'run', '--rm', '-i',
  '--network', 'none',
  '--memory', '256m',
  '--cpus', '1',
  '-v', `${tmpDir}:/app`,
  '-w', '/app',
  'python:3.10-slim',
  'python', 'solution.py'
], {
  input: '',
  timeout: 5000,
  encoding: 'utf-8',
});

console.log('Status:', res.status);
console.log('Signal:', res.signal);
console.log('Error:', res.error);
console.log('Stdout:', res.stdout);
console.log('Stderr:', res.stderr);
