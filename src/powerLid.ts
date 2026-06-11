import { execSync } from 'child_process';

const LID_SUBGROUP = '4f971e89-eebd-4455-a8de-9e59040e7347';
const LID_SETTING  = '5ca83367-6e45-459f-a27b-476b1d01c936';

interface LidSettings {
  ac: number;
  dc: number;
}

let saved: LidSettings | null = null;

function query(): LidSettings {
  const out = execSync(
    `powercfg /QUERY SCHEME_CURRENT ${LID_SUBGROUP} ${LID_SETTING}`,
    { encoding: 'utf8' }
  );
  const ac = out.match(/Current AC Power Setting Index: 0x([0-9a-f]+)/i);
  const dc = out.match(/Current DC Power Setting Index: 0x([0-9a-f]+)/i);
  return {
    ac: ac ? parseInt(ac[1], 16) : 1,
    dc: dc ? parseInt(dc[1], 16) : 1,
  };
}

function apply(ac: number, dc: number): void {
  execSync(`powercfg /SETACVALUEINDEX SCHEME_CURRENT ${LID_SUBGROUP} ${LID_SETTING} ${ac}`);
  execSync(`powercfg /SETDCVALUEINDEX SCHEME_CURRENT ${LID_SUBGROUP} ${LID_SETTING} ${dc}`);
  execSync('powercfg /SETACTIVE SCHEME_CURRENT');
}

export function disableLidSleep(): void {
  try {
    saved = query();
    apply(0, 0);
  } catch (err) {
    console.error('powerLid: failed to disable lid sleep:', err);
  }
}

export function restoreLidSleep(): void {
  if (!saved) return;
  try {
    apply(saved.ac, saved.dc);
    saved = null;
  } catch (err) {
    console.error('powerLid: failed to restore lid sleep:', err);
  }
}
