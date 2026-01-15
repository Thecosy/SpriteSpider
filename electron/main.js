const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const fs = require('fs');
const fsPromises = require('fs/promises');

const DEFAULT_ASSISTANT_MODEL = 'gpt-5.1';

function normalizeBaseUrl(value) {
  if (!value || typeof value !== 'string') {
    return null;
  }
  let sanitized = value.trim();
  if (!/^https?:\/\//i.test(sanitized)) {
    sanitized = `https://${sanitized}`;
  }
  // Remove trailing slash but keep suffix like /v1
  return sanitized.replace(/\/+$/, '');
}

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

function ensureFixtureImport(code, relativePath) {
  if (!code || typeof code !== 'string') {
    return code;
  }

  const normalized = relativePath.startsWith('.')
    ? relativePath
    : `./${relativePath}`;
  const normalizedPath = normalized.replace(/\\/g, '/');

  const fixtureRegex = /(import\s+\{[^}]+\}\s+from\s+)(['"])(?:\.{0,2}\/)?fixture\/fixture(['"];?)/;
  if (fixtureRegex.test(code)) {
    return code.replace(fixtureRegex, `$1$2${normalizedPath}$3`);
  }

  const playwrightImportRegex = /(import\s+\{[^}]+\}\s+from\s+['"]@playwright\/test['"];?\s*)/;
  if (playwrightImportRegex.test(code)) {
    return code.replace(
      playwrightImportRegex,
      `$1import { test } from '${normalizedPath}';\n`
    );
  }

  return `import { expect } from "@playwright/test";\nimport { test } from '${normalizedPath}';\n${code}`;
}

function ensureTestDefinition(code, title) {
  if (!code || typeof code !== 'string') {
    return code;
  }
  const testPattern = /\btest(?:\s*\(|\.)/;
  if (testPattern.test(code)) {
    return code;
  }

  const lines = code.split('\n');
  let bodyStart = 0;
  while (bodyStart < lines.length && /^\s*import\b/.test(lines[bodyStart])) {
    bodyStart += 1;
  }

  const importSection = lines.slice(0, bodyStart).join('\n').trim();
  const bodySection = lines.slice(bodyStart).join('\n').trim();
  const indentedBody = bodySection
    ? bodySection
        .split('\n')
        .map((line) => `  ${line}`)
        .join('\n')
    : '  // TODO: 实现测试步骤';
  const safeTitle = (title || 'AI 场景').replace(/'/g, "\\'");
  const testBlock = `test('${safeTitle}', async ({ page, ai, aiQuery, aiAssert }) => {\n${indentedBody}\n});`;

  return importSection ? `${importSection}\n\n${testBlock}\n` : `${testBlock}\n`;
}

async function resolveReportFile() {
  const playwrightReport = path.join(projectRoot, 'playwright-report', 'index.html');
  if (fs.existsSync(playwrightReport)) {
    return playwrightReport;
  }

  const reportDir = path.join(projectRoot, 'midscene_run', 'report');
  try {
    const entries = await fsPromises.readdir(reportDir, { withFileTypes: true });
    const htmlFiles = [];
    for (const entry of entries) {
      if (!entry.isFile() || !entry.name.toLowerCase().endsWith('.html')) continue;
      const filePath = path.join(reportDir, entry.name);
      const stat = await fsPromises.stat(filePath);
      htmlFiles.push({ filePath, mtime: stat.mtimeMs });
    }
    htmlFiles.sort((a, b) => b.mtime - a.mtime);
    return htmlFiles[0]?.filePath || null;
  } catch (error) {
    if (error.code !== 'ENOENT') {
      console.warn('Failed to scan midscene report', error);
    }
    return null;
  }
}

const projectRoot = path.join(__dirname, '..');
const npxExecutable = process.platform === 'win32' ? 'npx.cmd' : 'npx';

let mainWindow;
let currentProcess = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 860,
    frame: false, // Make the window borderless
    titleBarStyle: 'hidden', // Hide the title bar to allow custom controls
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'index.html'));

  if (process.argv.includes('--dev')) {
    mainWindow.webContents.openDevTools();
  }
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

ipcMain.on('minimize-window', () => {
  mainWindow.minimize();
});

ipcMain.on('maximize-restore-window', () => {
  if (mainWindow.isMaximized()) {
    mainWindow.unmaximize();
  } else {
    mainWindow.maximize();
  }
});

ipcMain.on('close-window', () => {
  mainWindow.close();
});

ipcMain.handle('run-playwright', async (_event, options = {}) => {
  try {
    const args = buildPlaywrightArgs(options);
    const commandPreview = [npxExecutable, ...args].join(' ');
    const result = await runProcessWithStreaming(npxExecutable, args);

    return {
      success: result.success,
      output: result.stdout,
      error: result.stderr,
      exitCode: result.exitCode,
      command: commandPreview
    };
  } catch (error) {
    return {
      success: false,
      output: '',
      error: error.message || 'Failed to start Playwright process',
      exitCode: null,
      command: ''
    };
  }
});

ipcMain.handle('run-shell-task', async (_event, command) => {
  if (!command || typeof command !== 'string') {
    return { success: false, output: '', error: 'Invalid command', exitCode: null, command: '' };
  }

  const result = await runShellCommandWithStreaming(command);
  return {
    success: result.success,
    output: result.stdout,
    error: result.stderr,
    exitCode: result.exitCode,
    command
  };
});

ipcMain.handle('list-playwright-specs', async () => {
  try {
    return await collectSpecFiles();
  } catch (error) {
    return [];
  }
});

ipcMain.handle('stop-process', async () => {
  if (currentProcess) {
    try {
      if (process.platform === 'win32') {
        spawn('taskkill', ['/pid', currentProcess.pid, '/f', '/t']);
      } else {
        currentProcess.kill('SIGTERM');
      }
      currentProcess = null;
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
  return { success: false, error: 'No process running' };
});

ipcMain.handle('open-playwright-report', async () => {
  const reportFile = await resolveReportFile();
  if (reportFile) {
    const result = await shell.openPath(reportFile);
    if (result) {
      return { success: false, error: result };
    }
    return { success: true };
  }
  return { success: false, error: 'Report not found. Run tests first.' };
});

const ENV_FILE_PATH = path.join(projectRoot, '.env');

async function readEnvFile() {
  const env = {};
  try {
    const data = await fsPromises.readFile(ENV_FILE_PATH, 'utf8');
    data.split('\n').forEach(line => {
      const trimmedLine = line.trim();
      if (trimmedLine && !trimmedLine.startsWith('#')) {
        const [key, value] = trimmedLine.split('=');
        if (key && value) {
          env[key.trim()] = value.trim();
        }
      }
    });
  } catch (error) {
    if (error.code !== 'ENOENT') { // Ignore file not found error
      console.error('Error reading .env file:', error);
    }
  }
  return env;
}

async function writeEnvFile(newEnvVars) {
  let lines = [];
  try {
    const data = await fsPromises.readFile(ENV_FILE_PATH, 'utf8');
    lines = data.split('\n');
  } catch (error) {
    if (error.code !== 'ENOENT') {
      console.error('Error reading .env file for writing:', error);
      return { success: false, error: 'Failed to read .env file' };
    }
    // If file doesn't exist, start with empty lines
    lines = [];
  }

  const updatedLines = [];
  const handledKeys = new Set();

  // Update existing lines or add new ones
  lines.forEach(line => {
    let lineHandled = false;
    for (const key in newEnvVars) {
      if (line.startsWith(`${key}=`)) {
        updatedLines.push(`${key}=${newEnvVars[key]}`);
        handledKeys.add(key);
        lineHandled = true;
        break;
      }
    }
    if (!lineHandled) {
      updatedLines.push(line);
    }
  });

  // Add new variables that weren't in the original file
  for (const key in newEnvVars) {
    if (!handledKeys.has(key)) {
      updatedLines.push(`${key}=${newEnvVars[key]}`);
    }
  }

  try {
    await fsPromises.writeFile(ENV_FILE_PATH, updatedLines.join('\n'), 'utf8');
    return { success: true };
  } catch (error) {
    console.error('Error writing .env file:', error);
    return { success: false, error: `Failed to write .env file: ${error.message}` };
  }
}


ipcMain.handle('save-env-settings', async (_event, settings) => {
  const currentEnv = await readEnvFile();
  const updatedEnv = { ...currentEnv };

  if (settings.OPENAI_API_KEY !== undefined) updatedEnv.OPENAI_API_KEY = settings.OPENAI_API_KEY;
  if (settings.OPENAI_BASE_URL !== undefined) updatedEnv.OPENAI_BASE_URL = settings.OPENAI_BASE_URL;
  if (settings.MIDSCENE_MODEL_NAME !== undefined) updatedEnv.MIDSCENE_MODEL_NAME = settings.MIDSCENE_MODEL_NAME;
  if (settings.ASSISTANT_MODEL_NAME !== undefined) updatedEnv.ASSISTANT_MODEL_NAME = settings.ASSISTANT_MODEL_NAME;

  // Clean empty values
  for (const key in updatedEnv) {
    if (updatedEnv[key] === '') {
      delete updatedEnv[key];
    }
  }

  return await writeEnvFile(updatedEnv);
});

ipcMain.handle('load-env-settings', async () => {
  const env = await readEnvFile();
  return {
    OPENAI_API_KEY: env.OPENAI_API_KEY || '',
    OPENAI_BASE_URL: env.OPENAI_BASE_URL || '',
    MIDSCENE_MODEL_NAME: env.MIDSCENE_MODEL_NAME || '',
    ASSISTANT_MODEL_NAME: env.ASSISTANT_MODEL_NAME || DEFAULT_ASSISTANT_MODEL
  };
});

ipcMain.handle('ask-ai', async (_event, payload = {}) => {
  const prompt = typeof payload.prompt === 'string' ? payload.prompt.trim() : '';
  if (!prompt) {
    return { success: false, error: '缺少要发送给 AI 的指令。' };
  }

  try {
    const envFromFile = await readEnvFile();
    const apiKey = process.env.OPENAI_API_KEY || envFromFile.OPENAI_API_KEY;
    const configuredBase = process.env.OPENAI_BASE_URL || envFromFile.OPENAI_BASE_URL || 'https://api.openai.com/v1';
    const baseUrl = normalizeBaseUrl(configuredBase) || 'https://api.openai.com/v1';
    const model = process.env.ASSISTANT_MODEL_NAME || envFromFile.ASSISTANT_MODEL_NAME || DEFAULT_ASSISTANT_MODEL;

    if (!apiKey) {
      return { success: false, error: '未配置 OPENAI_API_KEY，无法调用 GPT-5.1。' };
    }

    const endpoint = `${baseUrl}/chat/completions`;
    let serializedContext = '';
    if (payload.context) {
      try {
        serializedContext = JSON.stringify(payload.context).slice(0, 6000);
      } catch (error) {
        serializedContext = '';
      }
    }

    const systemPrompt = [
      'You are the SpriteSpider AI testing assistant powered by GPT-5.1.',
      'Always answer in Simplified Chinese.',
      '提供结构化的测试计划，包含步骤、可运行的 Playwright 或 shell 命令，以及额外提示。',
      '不要执行命令，只提供建议。'
    ].join(' ');

    const messages = [
      { role: 'system', content: systemPrompt },
      {
        role: 'user',
        content: serializedContext
          ? `以下是当前可用上下文（JSON）：\n${serializedContext}\n\n请根据这些信息回答：\n${prompt}`
          : prompt
      }
    ];

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 60000);

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.2,
        max_tokens: 900
      }),
      signal: controller.signal
    });

    clearTimeout(timeout);

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      const errorMessage = data?.error?.message || `AI 请求失败：HTTP ${response.status}`;
      return { success: false, error: errorMessage };
    }

    const answer = data?.choices?.[0]?.message?.content?.trim();

    if (!answer) {
      return { success: false, error: 'AI 没有返回任何内容。' };
    }

    return {
      success: true,
      answer,
      usage: data?.usage || null
    };
  } catch (error) {
    if (error.name === 'AbortError') {
      return { success: false, error: 'AI 请求超时，请稍后再试。' };
    }
    console.error('ask-ai error:', error);
    return { success: false, error: error.message || 'AI 请求失败。' };
  }
});

ipcMain.handle('generate-ai-spec', async (_event, payload = {}) => {
  const prompt = typeof payload.prompt === 'string' ? payload.prompt.trim() : '';
  if (!prompt) {
    return { success: false, error: '缺少测试需求描述。' };
  }

  try {
    const envFromFile = await readEnvFile();
    const apiKey = process.env.OPENAI_API_KEY || envFromFile.OPENAI_API_KEY;
    const configuredBase = process.env.OPENAI_BASE_URL || envFromFile.OPENAI_BASE_URL || 'https://api.openai.com/v1';
    const baseUrl = normalizeBaseUrl(configuredBase) || 'https://api.openai.com/v1';
    const model = process.env.ASSISTANT_MODEL_NAME || envFromFile.ASSISTANT_MODEL_NAME || DEFAULT_ASSISTANT_MODEL;

    if (!apiKey) {
      return { success: false, error: '未配置 OPENAI_API_KEY，无法生成脚本。' };
    }

    const endpoint = `${baseUrl}/chat/completions`;
    let serializedContext = '';
    if (payload.context) {
      try {
        serializedContext = JSON.stringify(payload.context).slice(0, 6000);
      } catch {
        serializedContext = '';
      }
    }

    const systemPrompt = [
      'You are an expert Playwright + Midscene testing assistant.',
      'Return ONLY valid JSON with keys: title (string), summary (string), code (string).',
      'The code must be a runnable TypeScript file using import { expect } from "@playwright/test"; and import { test } from "./fixture/fixture";',
      'Steps should be concrete and cover form validation when relevant.'
    ].join(' ');

    const userPrompt = serializedContext
      ? `需求：${prompt}\n\n上下文（JSON）：${serializedContext}\n\n请根据以上信息生成 Playwright 脚本。`
      : `需求：${prompt}\n\n请生成 Playwright 脚本。`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 60000);

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.1,
        max_tokens: 1400
      }),
      signal: controller.signal
    });

    clearTimeout(timeout);

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      const errorMessage = data?.error?.message || `AI 请求失败：HTTP ${response.status}`;
      return { success: false, error: errorMessage };
    }

    const jsonText = data?.choices?.[0]?.message?.content?.trim();
    if (!jsonText) {
      return { success: false, error: 'AI 没有返回任何内容。' };
    }

    let payloadJson;
    try {
      payloadJson = JSON.parse(jsonText);
    } catch (error) {
      return { success: false, error: `无法解析 AI 返回的 JSON：${error.message}` };
    }

    if (!payloadJson?.code) {
      return { success: false, error: 'AI 返回内容缺少 code 字段。' };
    }

    const dir = path.join(projectRoot, 'tests', 'ai-generated');
    await fsPromises.mkdir(dir, { recursive: true });
    const slug = slugify(payloadJson.title || 'ai-spec') || 'ai-spec';
    const fileName = `${Date.now()}-${slug}.spec.ts`;
    const filePath = path.join(dir, fileName);
    const fixturePath = path.join(projectRoot, 'tests', 'fixture', 'fixture');
    const relativeFixturePath = path.relative(path.dirname(filePath), fixturePath);
    const normalizedFixturePath = relativeFixturePath.split(path.sep).join('/');
    const codeWithImports = ensureFixtureImport(payloadJson.code, normalizedFixturePath);
    const finalCode = ensureTestDefinition(codeWithImports, payloadJson.title);
    await fsPromises.writeFile(filePath, finalCode, 'utf8');
    const relativePath = path.relative(projectRoot, filePath);
    const relativePathNormalized = relativePath.split(path.sep).join('/');

    return {
      success: true,
      filePath: relativePathNormalized,
      summary: payloadJson.summary || payloadJson.title || '',
      hint: '可在 Playwright Runner 中选择新文件运行。',
      raw: payloadJson
    };
  } catch (error) {
    if (error.name === 'AbortError') {
      return { success: false, error: 'AI 请求超时，请稍后再试。' };
    }
    console.error('generate-ai-spec error:', error);
    return { success: false, error: error.message || 'AI 请求失败。' };
  }
});

ipcMain.handle('open-path', async (_event, relativePath) => {
  if (!relativePath || typeof relativePath !== 'string') {
    return { success: false, error: 'Invalid path' };
  }
  const targetPath = path.isAbsolute(relativePath)
    ? relativePath
    : path.join(projectRoot, relativePath);
  try {
    const result = await shell.openPath(targetPath);
    if (result) {
      return { success: false, error: result };
    }
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('list-step-screenshots', async (_event, runEntry) => {
  try {
    const { type, meta } = runEntry;

    if (type !== 'playwright' || !meta?.options?.spec) {
      return { success: false, error: 'Invalid run entry for screenshots.' };
    }

    const specFileName = path.basename(meta.options.spec, path.extname(meta.options.spec));
    
    const testResultsDir = path.join(projectRoot, 'test-results');
    const entries = await fsPromises.readdir(testResultsDir, { withFileTypes: true });

    let matchingRunDirs = [];
    for (const entry of entries) {
      if (entry.isDirectory() && entry.name.startsWith(specFileName)) {
        // A more robust check for matching the specific run instance would be ideal,
        // e.g., by matching the full test title and browser from Playwright's run metadata.
        // For now, we'll take the most recent directory that starts with the spec file name.
        matchingRunDirs.push(entry.name);
      }
    }

    // Sort by modification time to get the latest (most relevant) if multiple match
    matchingRunDirs.sort((a, b) => {
      const statA = fs.statSync(path.join(testResultsDir, a));
      const statB = fs.statSync(path.join(testResultsDir, b));
      return statB.mtimeMs - statA.mtimeMs;
    });

    if (matchingRunDirs.length === 0) {
      return { success: false, error: 'No matching test result directories found.' };
    }

    const latestRunDir = matchingRunDirs[0];
    const stepScreenshotsPath = path.join(testResultsDir, latestRunDir, 'step-screenshots');

    if (!fs.existsSync(stepScreenshotsPath)) {
      return { success: false, error: 'Step screenshots directory not found for this run.' };
    }

    const screenshotFiles = await fsPromises.readdir(stepScreenshotsPath);
    const imageFiles = screenshotFiles
      .filter(file => /\.(png|jpg|jpeg|gif)$/i.test(file))
      .sort() // Sort alphabetically for consistent order
      .map(file => `file://${path.join(stepScreenshotsPath, file)}`); // Return as file:/// URLs

    return { success: true, screenshots: imageFiles };

  } catch (error) {
    console.error('Error listing step screenshots:', error);
    return { success: false, error: error.message || 'Failed to list step screenshots.' };
  }
});

function buildPlaywrightArgs(options = {}) {
  const args = ['playwright', 'test'];

  if (options.spec) {
    args.push(options.spec);
  }

  if (options.project && options.project !== 'all') {
    args.push('--project', options.project);
  }

  if (options.grep) {
    args.push('-g', options.grep);
  }

  if (options.headed) {
    args.push('--headed');
  }

  if (options.debug) {
    args.push('--debug');
  }

  if (options.trace && options.trace !== 'off') {
    args.push('--trace', options.trace);
  }

  if (Array.isArray(options.extraArgs) && options.extraArgs.length) {
    args.push(...options.extraArgs);
  }

  return args;
}

function runProcess(command, args = [], spawnOptions = {}) {
  return new Promise((resolve) => {
    const child = spawn(command, args, {
      cwd: projectRoot,
      env: { ...process.env },
      shell: false,
      windowsHide: true,
      ...spawnOptions
    });

    let stdout = '';
    let stderr = '';

    child.stdout?.on('data', (data) => {
      stdout += data.toString();
    });

    child.stderr?.on('data', (data) => {
      stderr += data.toString();
    });

    child.on('close', (code) => {
      resolve({
        success: code === 0,
        exitCode: code,
        stdout,
        stderr
      });
    });

    child.on('error', (error) => {
      resolve({ success: false, exitCode: null, stdout, stderr: `${stderr}
${error.message}`.trim() });
    });
  });
}

function runProcessWithStreaming(command, args = [], spawnOptions = {}) {
  return new Promise((resolve) => {
    const child = spawn(command, args, {
      cwd: projectRoot,
      env: { ...process.env },
      shell: false,
      windowsHide: true,
      ...spawnOptions
    });

    currentProcess = child;
    let stdout = '';
    let stderr = '';

    child.stdout?.on('data', (data) => {
      const chunk = data.toString();
      stdout += chunk;
      mainWindow?.webContents?.send('process-stdout', chunk);
    });

    child.stderr?.on('data', (data) => {
      const chunk = data.toString();
      stderr += chunk;
      mainWindow?.webContents?.send('process-stderr', chunk);
    });

    child.on('close', (code) => {
      currentProcess = null;
      mainWindow?.webContents?.send('process-exit', code);
      resolve({
        success: code === 0,
        exitCode: code,
        stdout,
        stderr
      });
    });

    child.on('error', (error) => {
      currentProcess = null;
      mainWindow?.webContents?.send('process-error', error.message);
      resolve({ success: false, exitCode: null, stdout, stderr: `${stderr}
${error.message}`.trim() });
    });
  });
}

function runShellCommandWithStreaming(command) {
  return new Promise((resolve) => {
    const child = spawn(command, {
      cwd: projectRoot,
      env: { ...process.env },
      shell: true,
      windowsHide: true
    });

    currentProcess = child;
    let stdout = '';
    let stderr = '';

    child.stdout?.on('data', (data) => {
      const chunk = data.toString();
      stdout += chunk;
      mainWindow?.webContents?.send('process-stdout', chunk);
    });

    child.stderr?.on('data', (data) => {
      const chunk = data.toString();
      stderr += chunk;
      mainWindow?.webContents?.send('process-stderr', chunk);
    });

    child.on('close', (code) => {
      currentProcess = null;
      mainWindow?.webContents?.send('process-exit', code);
      resolve({ success: code === 0, exitCode: code, stdout, stderr });
    });

    child.on('error', (error) => {
      currentProcess = null;
      mainWindow?.webContents?.send('process-error', error.message);
      resolve({ success: false, exitCode: null, stdout, stderr: `${stderr}
${error.message}`.trim() });
    });
  });
}

async function collectSpecFiles() {
  const testsDir = path.join(projectRoot, 'tests');
  const specs = [];
  const allowedExtensions = ['.spec.ts', '.spec.js', '.spec.mjs', '.spec.cjs', '.spec.tsx'];

  async function walk(dir) {
    const entries = await fsPromises.readdir(dir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        await walk(fullPath);
      } else if (entry.isFile()) {
        const lower = entry.name.toLowerCase();
        if (allowedExtensions.some((ext) => lower.endsWith(ext))) {
          specs.push(path.relative(projectRoot, fullPath).split(path.sep).join('/'));
        }
      }
    }
  }

  if (!fs.existsSync(testsDir)) {
    return [];
  }

  await walk(testsDir);
  specs.sort();
  return specs;
}
