import { spawn, ChildProcess } from 'child_process';

let inhibitorProcess: ChildProcess | null = null;

export function disableLidSleep(): void {
  if (inhibitorProcess) return;
  try {
    inhibitorProcess = spawn('systemd-inhibit', [
      '--what=handle-lid-switch',
      '--who=Iris',
      '--why=Sleepless mode',
      '--mode=block',
      'sleep', 'infinity',
    ], { detached: false });
    inhibitorProcess.on('error', (err) => {
      console.error('powerLid: systemd-inhibit error:', err);
      inhibitorProcess = null;
    });
  } catch (err) {
    console.error('powerLid: failed to disable lid sleep:', err);
    inhibitorProcess = null;
  }
}

export function restoreLidSleep(): void {
  if (!inhibitorProcess) return;
  try {
    inhibitorProcess.kill();
    inhibitorProcess = null;
  } catch (err) {
    console.error('powerLid: failed to restore lid sleep:', err);
  }
}
