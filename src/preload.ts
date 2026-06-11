import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('napBridge', {
  getHotkey: () => ipcRenderer.invoke('get-hotkey'),
  setHotkey: (hotkey: string) => ipcRenderer.invoke('set-hotkey', hotkey),
  getReminderInterval: () => ipcRenderer.invoke('get-reminder-interval'),
  setReminderInterval: (value: number | null) => ipcRenderer.invoke('set-reminder-interval', value),
  closeSettings: () => ipcRenderer.send('close-settings'),
});
