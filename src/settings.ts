import Store from 'electron-store';

interface AppSettings {
  hotkey: string | null;
  sleeplessMode: boolean;
  reminderInterval: number | null;
}

const store = new Store<AppSettings>({
  defaults: {
    hotkey: null,
    sleeplessMode: false,
    reminderInterval: 30,
  },
});

export function getHotkey(): string | null {
  return store.get('hotkey');
}

export function setHotkey(hotkey: string | null): void {
  store.set('hotkey', hotkey);
}

export function getSleeplessMode(): boolean {
  return store.get('sleeplessMode');
}

export function setSleeplessMode(value: boolean): void {
  store.set('sleeplessMode', value);
}

export function getReminderInterval(): number | null {
  return store.get('reminderInterval');
}

export function setReminderInterval(value: number | null): void {
  store.set('reminderInterval', value);
}
