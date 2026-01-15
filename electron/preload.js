const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  runPlaywright: (options) => ipcRenderer.invoke('run-playwright', options),
  runShellTask: (command) => ipcRenderer.invoke('run-shell-task', command),
  listPlaywrightSpecs: () => ipcRenderer.invoke('list-playwright-specs'),
  stopProcess: () => ipcRenderer.invoke('stop-process'),
  openPlaywrightReport: () => ipcRenderer.invoke('open-playwright-report'),
  openPath: (relativePath) => ipcRenderer.invoke('open-path', relativePath),
  saveEnvSettings: (settings) => ipcRenderer.invoke('save-env-settings', settings),
  loadEnvSettings: () => ipcRenderer.invoke('load-env-settings'),
  listStepScreenshots: (runEntry) => ipcRenderer.invoke('list-step-screenshots', runEntry),
  askAI: (payload) => ipcRenderer.invoke('ask-ai', payload),
  generateAiSpec: (payload) => ipcRenderer.invoke('generate-ai-spec', payload),
  minimizeWindow: () => ipcRenderer.send('minimize-window'),
  maximizeRestoreWindow: () => ipcRenderer.send('maximize-restore-window'),
  closeWindow: () => ipcRenderer.send('close-window'),

  // Streaming event listeners
  onProcessStdout: (callback) => {
    ipcRenderer.on('process-stdout', (_event, data) => callback(data));
  },
  onProcessStderr: (callback) => {
    ipcRenderer.on('process-stderr', (_event, data) => callback(data));
  },
  onProcessExit: (callback) => {
    ipcRenderer.on('process-exit', (_event, code) => callback(code));
  },
  onProcessError: (callback) => {
    ipcRenderer.on('process-error', (_event, error) => callback(error));
  },
  removeProcessListeners: () => {
    ipcRenderer.removeAllListeners('process-stdout');
    ipcRenderer.removeAllListeners('process-stderr');
    ipcRenderer.removeAllListeners('process-exit');
    ipcRenderer.removeAllListeners('process-error');
  }
});
