const { spawn } = require('node:child_process');
const path = require('node:path');

const npmCli = process.env.npm_execpath;
if (!npmCli) {
  console.error('Run this script with npm run dev.');
  process.exit(1);
}

let stopping = false;
const children = ['server', 'client'].map((directory) =>
  spawn(process.execPath, [npmCli, 'run', 'dev'], {
    cwd: path.join(__dirname, '..', directory),
    stdio: 'inherit'
  })
);

function stop(code) {
  if (stopping) return;
  stopping = true;
  process.exitCode = code;
  for (const child of children) child.kill();
}

for (const child of children) {
  child.on('error', (error) => {
    console.error(error.message);
    stop(1);
  });
  child.on('exit', (code) => stop(code ?? 1));
}

process.on('SIGINT', () => stop(0));
process.on('SIGTERM', () => stop(0));
