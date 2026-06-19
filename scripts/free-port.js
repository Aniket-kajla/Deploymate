import { execSync } from 'node:child_process';

const port = process.env.PORT || '5000';

if (process.platform === 'win32') {
  try {
    const output = execSync(`netstat -ano | findstr :${port} | findstr LISTENING`, {
      encoding: 'utf8',
    });
    for (const line of output.split(/\r?\n/)) {
      const pid = line.trim().split(/\s+/).pop();
      if (pid && pid !== '0') {
        execSync(`taskkill /PID ${pid} /F`, { stdio: 'ignore' });
      }
    }
  } catch {
    /* port already free */
  }
}
