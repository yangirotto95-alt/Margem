// Roda um script Python usando "python3" (Mac/Linux) ou "python"/"py" (Windows).
import { spawnSync } from 'node:child_process';
const args = process.argv.slice(2);
for (const cmd of ['python3', 'python', 'py']) {
  const r = spawnSync(cmd, args, { stdio: 'inherit', shell: process.platform === 'win32' });
  if (!r.error && r.status !== 9009 && !(r.status === 127)) process.exit(r.status ?? 0);
}
console.error('Python não encontrado. Instale em https://www.python.org/downloads/');
process.exit(1);
