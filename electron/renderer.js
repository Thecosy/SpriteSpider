const specSelect = document.getElementById('specSelect');
const projectSelect = document.getElementById('projectSelect');
const grepInput = document.getElementById('grepInput');
const extraArgsInput = document.getElementById('extraArgs');
const headedToggle = document.getElementById('headedToggle');
const debugToggle = document.getElementById('debugToggle');
const traceToggle = document.getElementById('traceToggle');
const runPlaywrightBtn = document.getElementById('runPlaywrightBtn');
const refreshSpecsBtn = document.getElementById('refreshSpecsBtn');
const stopProcessBtn = document.getElementById('stopProcessBtn');
const openReportBtn = document.getElementById('openReportBtn');
const specSearchInput = document.getElementById('specSearchInput');
const specSearchSummary = document.getElementById('specSearchSummary');

const taskNameInput = document.getElementById('taskNameInput');
const taskCommandInput = document.getElementById('taskCommandInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskList = document.getElementById('taskList');
const taskEmpty = document.getElementById('taskEmpty');

const outputText = document.getElementById('outputText');
const errorText = document.getElementById('errorText');
const tabButtons = document.querySelectorAll('.tab-btn');
const outputContent = document.getElementById('outputContent');
const errorContent = document.getElementById('errorContent');
const clearBtn = document.getElementById('clearBtn');
const copyBtn = document.getElementById('copyBtn');

const historyList = document.getElementById('historyList');
const historyEmpty = document.getElementById('historyEmpty');
const clearHistoryBtn = document.getElementById('clearHistoryBtn');
const historySearchInput = document.getElementById('historySearchInput');
const historyTypeFilter = document.getElementById('historyTypeFilter');
const recentActivityList = document.getElementById('recentActivityList');
const recentActivityEmpty = document.getElementById('recentActivityEmpty');
const quickActionButtons = document.querySelectorAll('[data-quick-target]');
const aiPromptInput = document.getElementById('aiPromptInput');
const askAiBtn = document.getElementById('askAiBtn');
const clearAiBtn = document.getElementById('clearAiBtn');
const generateAiSpecBtn = document.getElementById('generateAiSpecBtn');
const aiResponseBox = document.getElementById('aiResponseBox');
const aiResponseText = document.getElementById('aiResponseText');
const aiEmptyState = document.getElementById('aiEmptyState');
const aiStatusHint = document.getElementById('aiStatusHint');
const aiTemplateButtons = document.querySelectorAll('[data-ai-template]');
const screenshotModal = document.getElementById('screenshot-modal');
const screenshotCloseBtn = document.getElementById('close-screenshot-modal');
const screenshotDisplay = document.getElementById('screenshot-display');
const screenshotCaption = document.getElementById('screenshot-caption');
const aiFileActions = document.getElementById('aiFileActions');
const openAiFileBtn = document.getElementById('openAiFileBtn');
const copyAiFileBtn = document.getElementById('copyAiFileBtn');
let lastGeneratedFilePath = '';

const statusSpan = document.getElementById('status');
const statTotalRuns = document.getElementById('statTotalRuns');
const statSuccessRuns = document.getElementById('statSuccessRuns');
const statFailedRuns = document.getElementById('statFailedRuns');
const statLastSummary = document.getElementById('statLastSummary');
const statLastDuration = document.getElementById('statLastDuration');
const statPlaywrightRuns = document.getElementById('statPlaywrightRuns');
const statTaskRuns = document.getElementById('statTaskRuns');

// Window controls
const minimizeBtn = document.getElementById('minimizeBtn');
const maximizeRestoreBtn = document.getElementById('maximizeRestoreBtn');
const closeBtn = document.getElementById('closeBtn');

if (minimizeBtn) {
    minimizeBtn.addEventListener('click', () => {
        window.electronAPI?.minimizeWindow();
    });
}

if (maximizeRestoreBtn) {
    maximizeRestoreBtn.addEventListener('click', () => {
        window.electronAPI?.maximizeRestoreWindow();
    });
}

if (closeBtn) {
    closeBtn.addEventListener('click', () => {
        window.electronAPI?.closeWindow();
    });
}

// Sidebar Navigation
const navItems = document.querySelectorAll('.nav-item');
const pageContents = document.querySelectorAll('.page-content');

navItems.forEach(item => {
    item.addEventListener('click', (event) => {
        event.preventDefault();
        const pageId = item.dataset.page;
        showPage(pageId);
    });
});

function showPage(pageId) {

    navItems.forEach(item => item.classList.remove('active'));

    pageContents.forEach(page => {
        page.classList.remove('active');
        page.classList.add('hidden');
    });



    const activeNavItem = document.querySelector(`.nav-item[data-page="${pageId}"]`);

    const activePageContent = document.getElementById(`${pageId}-page`);



    if (activeNavItem) activeNavItem.classList.add('active');

    if (activePageContent) {
        activePageContent.classList.remove('hidden');
        activePageContent.classList.add('active');
    }



    // Initialize content for the active page

    switch (pageId) {

        case 'dashboard':

            initDashboardPage();

            break;

        case 'playwright-runner':

            initPlaywrightRunnerPage();

            break;

        case 'tasks':

            initTasksPage();

            break;

        case 'ai-assistant':

            initAiAssistantPage();

            break;

        case 'output':

            initOutputPage();

            break;

        case 'history':

            initHistoryPage();

            break;

        case 'settings':

            initSettingsPage();

            break;

    }

}



// Settings Page Elements

const openaiApiKeyInput = document.getElementById('openaiApiKeyInput');

const openaiBaseUrlInput = document.getElementById('openaiBaseUrlInput');

const midsceneModelNameInput = document.getElementById('midsceneModelNameInput');

const assistantModelSelect = document.getElementById('assistantModelSelect');

const saveSettingsBtn = document.getElementById('saveSettingsBtn');

const loadSettingsBtn = document.getElementById('loadSettingsBtn');



// Page Initialization Functions

function initDashboardPage() {
  renderRecentActivity(executionHistory.slice(0, 2));
}

function initAiAssistantPage() {
  aiPromptInput?.focus();
}



function initPlaywrightRunnerPage() {

    loadSpecs();

}



function initTasksPage() {

    renderTasks();

}



function initOutputPage() {

    initTabs();

}



function initHistoryPage() {

    renderHistory();

}



async function initSettingsPage() {

    await loadSettings(); // Load settings when page is shown



    if (saveSettingsBtn) {

        saveSettingsBtn.removeEventListener('click', saveSettings); // Prevent duplicate listeners

        saveSettingsBtn.addEventListener('click', saveSettings);

    }

    if (loadSettingsBtn) {

        loadSettingsBtn.removeEventListener('click', loadSettings); // Prevent duplicate listeners

        loadSettingsBtn.addEventListener('click', loadSettings);

    }

}



// Settings Page Logic

async function loadSettings() {

    if (!window.electronAPI?.loadEnvSettings) {

        updateStatus('加载设置功能不可用', 'error');

        return;

    }

    try {

        const settings = await window.electronAPI.loadEnvSettings();

        if (openaiApiKeyInput) openaiApiKeyInput.value = settings.OPENAI_API_KEY || '';

        if (openaiBaseUrlInput) openaiBaseUrlInput.value = settings.OPENAI_BASE_URL || '';

        if (midsceneModelNameInput) midsceneModelNameInput.value = settings.MIDSCENE_MODEL_NAME || '';

        if (assistantModelSelect) assistantModelSelect.value = settings.ASSISTANT_MODEL_NAME || 'gpt-5.1';

        updateStatus('设置已加载', 'success');

    } catch (error) {

        console.error('Failed to load settings:', error);

        updateStatus('加载设置失败', 'error');

    }

}



async function saveSettings() {

    if (!window.electronAPI?.saveEnvSettings) {

        updateStatus('保存设置功能不可用', 'error');

        return;

    }

    const settings = {

        OPENAI_API_KEY: openaiApiKeyInput?.value.trim(),

        OPENAI_BASE_URL: openaiBaseUrlInput?.value.trim(),

        MIDSCENE_MODEL_NAME: midsceneModelNameInput?.value.trim(),

        ASSISTANT_MODEL_NAME: assistantModelSelect?.value?.trim()

    };

    try {

        const result = await window.electronAPI.saveEnvSettings(settings);

        if (result.success) {

            updateStatus('设置已保存', 'success');

        } else {

            updateStatus(result.error || '保存设置失败', 'error');

        }

    } catch (error) {

        console.error('Failed to save settings:', error);

        updateStatus('保存设置失败', 'error');

    }

}



const STORAGE_KEYS = {

  history: 'spritespider.history',

  tasks: 'spritespider.tasks'

};

const DEFAULT_TASKS = [
  { name: '完整的 Playwright 套件', command: 'npx playwright test' },
  { name: 'Bing 搜索示例 (有头模式)', command: 'npx playwright test tests/bing-search-ai-example.spec.ts --headed' },
  { name: '安装 Playwright 浏览器', command: 'npx playwright install' }
];

let availableSpecs = [];
let filteredSpecs = [];
let executionHistory = loadStoredArray(STORAGE_KEYS.history);
let spriteTasks = loadStoredArray(STORAGE_KEYS.tasks);
let isRunning = false;
const historyFilters = {
  search: '',
  type: 'all'
};
const OUTPUT_PLACEHOLDERS = {
  stdout: '等待运行...',
  stderr: '暂无错误'
};
let stdoutBuffer = OUTPUT_PLACEHOLDERS.stdout;
let stderrBuffer = OUTPUT_PLACEHOLDERS.stderr;

if (!Array.isArray(spriteTasks) || !spriteTasks.length) {
  spriteTasks = DEFAULT_TASKS.map((task) => ({ ...task, id: generateId(), createdAt: Date.now() }));
  persistArray(STORAGE_KEYS.tasks, spriteTasks);
}

// Initial renders and setup
showPage('dashboard'); // Show the default page and initialize it
renderAnsiBuffer(outputText, stdoutBuffer);
renderAnsiBuffer(errorText, stderrBuffer);

// Event Listeners (already global, should work as long as elements are accessible)
runPlaywrightBtn.addEventListener('click', () => runPlaywright());
refreshSpecsBtn.addEventListener('click', () => loadSpecs());
addTaskBtn.addEventListener('click', addTask);

quickActionButtons.forEach((button) => {
  button.addEventListener('click', () => handleQuickAction(button.dataset.quickTarget));
});

if (specSearchInput) {
  specSearchInput.addEventListener('input', (event) => {
    applySpecFilter(event.target.value || '');
  });
}

if (historySearchInput) {
  historySearchInput.addEventListener('input', (event) => {
    historyFilters.search = event.target.value || '';
    renderHistory();
  });
}

if (historyTypeFilter) {
  historyTypeFilter.addEventListener('change', (event) => {
    historyFilters.type = event.target.value || 'all';
    renderHistory();
  });
}

if (askAiBtn) {
  askAiBtn.addEventListener('click', () => askAiAssistant());
}

if (generateAiSpecBtn) {
  generateAiSpecBtn.addEventListener('click', () => generateAiSpecFile());
}

if (aiPromptInput) {
  aiPromptInput.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault();
      askAiAssistant();
    }
  });
}

if (clearAiBtn) {
  clearAiBtn.addEventListener('click', () => {
    if (!aiPromptInput) return;
    aiPromptInput.value = '';
    aiPromptInput.focus();
    aiResponseText?.classList.add('hidden');
    aiEmptyState?.classList.remove('hidden');
    if (aiStatusHint) {
      aiStatusHint.textContent = '等待指令';
    }
    lastGeneratedFilePath = '';
    toggleAiFileActions(false);
  });
}

aiTemplateButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const template = btn.dataset.aiTemplate;
    if (template) {
      insertAiTemplate(template);
    }
  });
});

if (openAiFileBtn) {
  openAiFileBtn.addEventListener('click', async () => {
    if (!lastGeneratedFilePath) {
      updateStatus('暂无可打开的文件', 'error');
      return;
    }
    try {
      const result = await window.electronAPI?.openPath?.(lastGeneratedFilePath);
      if (result && result.success === false) {
        updateStatus(result.error || '无法打开文件', 'error');
      }
    } catch (error) {
      updateStatus(error.message || '无法打开文件', 'error');
    }
  });
}

if (copyAiFileBtn) {
  copyAiFileBtn.addEventListener('click', async () => {
    if (!lastGeneratedFilePath) {
      updateStatus('暂无可复制的路径', 'error');
      return;
    }
    try {
      await navigator.clipboard.writeText(lastGeneratedFilePath);
      updateStatus('文件路径已复制', 'success');
    } catch {
      updateStatus('复制路径失败', 'error');
    }
  });
}

if (screenshotCloseBtn) {
  screenshotCloseBtn.addEventListener('click', () => hideScreenshotModal());
}

if (screenshotModal) {
  screenshotModal.addEventListener('click', (event) => {
    if (event.target === screenshotModal) {
      hideScreenshotModal();
    }
  });
}

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !screenshotModal?.classList.contains('hidden')) {
    hideScreenshotModal();
  }
});

stopProcessBtn.addEventListener('click', async () => {
  if (window.electronAPI?.stopProcess) {
    const result = await window.electronAPI.stopProcess();
    if (result.success) {
      updateStatus('进程已停止', 'error');
    } else {
      updateStatus(result.error || '停止失败', 'error');
    }
  }
});

openReportBtn.addEventListener('click', async () => {
  if (window.electronAPI?.openPlaywrightReport) {
    const result = await window.electronAPI.openPlaywrightReport();
    if (!result.success) {
      updateStatus(result.error || '无法打开报告', 'error');
    }
  }
});

// Set up streaming event listeners
setupStreamingListeners();
renderHistory();

clearBtn.addEventListener('click', () => {
  resetOutputBuffers();
  switchTab('output');
  updateStatus('空闲');
});

copyBtn.addEventListener('click', () => {
  const activeTab = document.querySelector('.tab-btn.active')?.dataset.tab;
  const value = activeTab === 'error' ? stderrBuffer : stdoutBuffer;
  if (!navigator.clipboard) {
    updateStatus('剪贴板 API 不可用', 'error');
    return;
  }
  navigator.clipboard
    .writeText(value || '')
    .then(() => {
      const original = copyBtn.textContent;
      copyBtn.textContent = '已复制';
      setTimeout(() => {
        copyBtn.textContent = original;
      }, 1600);
    })
    .catch(() => updateStatus('复制失败', 'error'));
});

taskList.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) {
    return;
  }

  const card = button.closest('li');
  const taskId = card?.dataset.id;
  const task = spriteTasks.find((item) => item.id === taskId);

  if (!task) {
    return;
  }

  if (button.dataset.action === 'run') {
    runSpriteTask(task);
  } else if (button.dataset.action === 'delete') {
    spriteTasks = spriteTasks.filter((item) => item.id !== taskId);
    persistArray(STORAGE_KEYS.tasks, spriteTasks);
    renderTasks();
    updateStatus('任务已移除', 'success');
  }
});

historyList.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) {
    return;
  }

  const entryId = button.closest('li')?.dataset.id;
  const entry = executionHistory.find((item) => item.id === entryId);
  if (!entry) {
    return;
  }

  if (button.dataset.action === 'view') {
    showHistoryOutput(entry);
  } else if (button.dataset.action === 'rerun') {
    rerunHistoryEntry(entry);
  }
});

clearHistoryBtn.addEventListener('click', () => {
  if (!executionHistory.length) {
    return;
  }
  executionHistory = [];
  persistArray(STORAGE_KEYS.history, executionHistory);
  renderHistory();
  updateStatus('历史记录已清除', 'success');
});

async function initTabs() {
  switchTab('output');
  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
}

function switchTab(tab) {
  tabButtons.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tab);
  });

  if (tab === 'output') {
    outputContent.classList.remove('hidden');
    errorContent.classList.add('hidden');
  } else {
    errorContent.classList.remove('hidden');
    outputContent.classList.add('hidden');
  }
}

async function loadSpecs() {
  if (!window.electronAPI?.listPlaywrightSpecs) {
    updateStatus('测试文件发现不可用', 'error');
    updateSpecSearchSummary();
    return;
  }

  try {
    updateStatus('正在扫描测试文件...', 'loading');
    const specs = await window.electronAPI.listPlaywrightSpecs();
    availableSpecs = Array.isArray(specs) ? specs : [];
    applySpecFilter(specSearchInput?.value || '');
    updateStatus('测试文件列表已更新', 'success');
  } catch (error) {
    console.error('加载测试文件失败', error);
    updateStatus('加载测试文件失败', 'error');
    updateSpecSearchSummary();
  }
}

function renderSpecOptions(list) {
  if (!specSelect) {
    return;
  }

  const targetList = Array.isArray(list) ? list : filteredSpecs;
  const defaultOption = '<option value="">整个测试套件</option>';
  const selectedValue = specSelect.value;
  const options = targetList.map((spec) => `<option value="${spec}">${spec}</option>`).join('');

  specSelect.innerHTML = defaultOption + options;

  if (targetList.includes(selectedValue)) {
    specSelect.value = selectedValue;
  } else if (!targetList.length) {
    specSelect.value = '';
  } else if (!selectedValue && targetList.length === 1) {
    specSelect.value = targetList[0];
  }

  specSelect.disabled = targetList.length === 0;
}

function applySpecFilter(query = '') {
  if (!availableSpecs.length) {
    filteredSpecs = [];
  } else {
    const normalized = query.trim().toLowerCase();
    filteredSpecs = normalized
      ? availableSpecs.filter((spec) => spec.toLowerCase().includes(normalized))
      : [...availableSpecs];
  }

  renderSpecOptions(filteredSpecs);
  updateSpecSearchSummary();
}

function updateSpecSearchSummary() {
  if (!specSearchSummary) {
    return;
  }

  if (!availableSpecs.length) {
    specSearchSummary.textContent = '尚未扫描到测试文件';
    return;
  }

  if (!filteredSpecs.length) {
    specSearchSummary.textContent = '没有匹配的测试文件';
    return;
  }

  if (filteredSpecs.length === availableSpecs.length) {
    specSearchSummary.textContent = `共 ${availableSpecs.length} 个测试文件`;
  } else {
    specSearchSummary.textContent = `匹配 ${filteredSpecs.length} / ${availableSpecs.length} 个文件`;
  }
}

function collectPlaywrightOptions() {
  return {
    spec: specSelect.value,
    project: projectSelect.value,
    grep: grepInput.value.trim(),
    extraArgs: parseArgs(extraArgsInput.value),
    headed: headedToggle.checked,
    debug: debugToggle.checked,
    trace: traceToggle.checked ? 'on' : 'off'
  };
}

async function runPlaywright(optionsOverride) {
  if (!window.electronAPI?.runPlaywright) {
    updateStatus('Playwright 运行器不可用', 'error');
    return;
  }

  const options = optionsOverride || collectPlaywrightOptions();
  const startedAt = performance.now();
  const startedTimestamp = Date.now();
  const label = options.spec || '整个测试套件';

  try {
    setRunningState(true);
    switchTab('output');
    setStdoutBuffer('正在运行 Playwright...\n', { scroll: false });
    setStderrBuffer('', { scroll: false });
    updateStatus(`正在执行 ${label}`, 'loading');

    const result = await window.electronAPI.runPlaywright(options);
    handleRunResult({
      type: 'playwright',
      label,
      result,
      meta: { options },
      startedAt,
      startedTimestamp
    });
  } catch (error) {
    console.error('运行失败', error);
    setStdoutBuffer('');
    setStderrBuffer(error.message || '未知 Playwright 错误');
    switchTab('error');
    updateStatus('Playwright 运行失败', 'error');
  } finally {
    setRunningState(false);
  }
}

async function runSpriteTask(task) {
  if (!window.electronAPI?.runShellTask) {
    updateStatus('任务运行器不可用', 'error');
    return;
  }

  const startedAt = performance.now();
  const startedTimestamp = Date.now();

  try {
    setRunningState(true);
    switchTab('output');
    setStdoutBuffer('正在运行任务...\n', { scroll: false });
    setStderrBuffer('', { scroll: false });
    updateStatus(`正在执行 ${task.name}`, 'loading');

    const result = await window.electronAPI.runShellTask(task.command);
    handleRunResult({
      type: 'task',
      label: task.name,
      result,
      meta: { task },
      startedAt,
      startedTimestamp
    });
  } catch (error) {
    console.error('任务失败', error);
    setStdoutBuffer('');
    setStderrBuffer(error.message || '未知命令错误');
    switchTab('error');
    updateStatus('任务运行失败', 'error');
  } finally {
    setRunningState(false);
  }
}

function handleRunResult({ type, label, result, meta, startedAt, startedTimestamp }) {
  const durationMs = performance.now() - startedAt;
  const success = !!result?.success;

  setStdoutBuffer(result?.output || '');
  setStderrBuffer(result?.error || '');

  if (success) {
    updateStatus('运行完成', 'success');
    if (result?.error) {
      switchTab('error');
    }
  } else {
    updateStatus('运行失败', 'error');
    switchTab('error');
  }

  const entry = {
    id: generateId(),
    type,
    label,
    command: result?.command || meta?.task?.command || '',
    status: success ? 'success' : 'error',
    timestamp: startedTimestamp,
    durationMs,
    stdout: result?.output || '',
    stderr: result?.error || '',
    meta
  };

  recordHistoryEntry(entry);
}

function recordHistoryEntry(entry) {
  executionHistory = [entry, ...executionHistory].slice(0, 25);
  persistArray(STORAGE_KEYS.history, executionHistory);
  renderHistory();
}

function renderHistory() {
  historyList.innerHTML = '';

  const visibleHistory = filterHistoryEntries();

  if (!visibleHistory.length) {
    historyList.classList.add('hidden');
    historyEmpty.classList.remove('hidden');
    historyEmpty.textContent = executionHistory.length ? '没有符合当前筛选条件的记录' : '还没有运行记录';
  } else {
    historyList.classList.remove('hidden');
    historyEmpty.classList.add('hidden');
  }

  visibleHistory.forEach((entry) => {
    const li = document.createElement('li');
    li.className = `history-item ${entry.status}`;
    li.dataset.id = entry.id;

    const badgeClass = entry.type === 'playwright' ? 'badge-playwright' : 'badge-task';
    const title = entry.type === 'playwright'
      ? (entry.label || 'Playwright 运行')
      : (entry.meta?.task?.name || entry.label || '任务');

    const subtitle = entry.type === 'playwright'
      ? describePlaywrightOptions(entry.meta?.options)
      : (entry.meta?.task?.command || entry.command || '');

    li.innerHTML = `
      <div class="history-row">
        <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
          <span class="badge ${badgeClass}">${entry.type === 'playwright' ? 'Playwright' : '任务'}</span>
          <span class="history-title">${title}</span>
        </div>
        <span class="history-time" title="${formatFullTimestamp(entry.timestamp)}">${formatTime(entry.timestamp)}</span>
      </div>
      <div class="history-row">
        <span class="history-summary">${entry.status === 'success' ? '成功' : '失败'} - ${formatDuration(entry.durationMs)}</span>
        <div class="history-actions">
          <button class="btn-secondary btn-ghost" data-action="view">查看输出</button>
          <button class="btn-primary" data-action="rerun">再次运行</button>
        </div>
      </div>
      <div class="history-summary">${subtitle}</div>
    `;

    historyList.appendChild(li);
  });

  const total = executionHistory.length;
  const successCount = executionHistory.filter((item) => item.status === 'success').length;
  const playwrightRuns = executionHistory.filter((item) => item.type === 'playwright').length;
  const taskRuns = total - playwrightRuns;
  statTotalRuns.textContent = total;
  statSuccessRuns.textContent = successCount;
  statFailedRuns.textContent = total - successCount;
  if (statPlaywrightRuns) {
    statPlaywrightRuns.textContent = `测试 ${playwrightRuns}`;
  }
  if (statTaskRuns) {
    statTaskRuns.textContent = `任务 ${taskRuns}`;
  }

  if (total) {
    const latest = executionHistory[0];
    statLastSummary.textContent = latest.status === 'success' ? '成功' : '失败';
    statLastSummary.className = latest.status === 'success' ? 'success' : 'error';
    statLastDuration.textContent = `${formatDuration(latest.durationMs)} - ${formatTime(latest.timestamp)}`;
  } else {
    statLastSummary.textContent = '--';
    statLastSummary.className = '';
    statLastDuration.textContent = '--';
  }

  clearHistoryBtn.disabled = total === 0;

  renderRecentActivity(executionHistory.slice(0, 2));
}

function filterHistoryEntries() {
  if (!Array.isArray(executionHistory)) {
    return [];
  }

  const search = historyFilters.search.trim().toLowerCase();
  const type = historyFilters.type;

  return executionHistory.filter((entry) => {
    if (type !== 'all' && entry.type !== type) {
      return false;
    }

    if (!search) {
      return true;
    }

    return buildHistorySearchBlob(entry).includes(search);
  });
}

function buildHistorySearchBlob(entry) {
  const parts = [
    entry.label,
    entry.command,
    entry.meta?.task?.name,
    entry.meta?.task?.command,
    entry.type === 'playwright' ? describePlaywrightOptions(entry.meta?.options) : '',
    formatTime(entry.timestamp),
    formatFullTimestamp(entry.timestamp)
  ];

  return parts
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
}

function renderRecentActivity(entries = []) {
  if (!recentActivityList || !recentActivityEmpty) {
    return;
  }

  recentActivityList.innerHTML = '';

  if (!entries.length) {
    recentActivityList.classList.add('hidden');
    recentActivityEmpty.classList.remove('hidden');
    return;
  }

  recentActivityList.classList.remove('hidden');
  recentActivityEmpty.classList.add('hidden');

  entries.forEach((entry) => {
    const li = document.createElement('li');
    li.className = `recent-activity-item ${entry.status}`;
    const statusClass = entry.status === 'success' ? 'success' : 'error';
    const statusLabel = entry.status === 'success' ? '成功' : '失败';
    const typeLabel = entry.type === 'playwright' ? 'Playwright' : '任务';
    const subtitle = entry.type === 'playwright'
      ? describePlaywrightOptions(entry.meta?.options)
      : (entry.meta?.task?.command || entry.command || '');

    li.innerHTML = `
      <div>
        <span class="activity-status ${statusClass}">${statusLabel}</span>
        <span class="activity-label">${typeLabel} · ${entry.label || '运行'}</span>
        <div class="activity-meta">${subtitle}</div>
      </div>
      <div class="activity-time">${formatDuration(entry.durationMs)} · ${formatTime(entry.timestamp)}</div>
    `;

    recentActivityList.appendChild(li);
  });
}

async function askAiAssistant() {
  if (!aiPromptInput || !aiResponseText || !aiResponseBox || !window.electronAPI?.askAI) {
    updateStatus('AI 助手不可用', 'error');
    return;
  }

  const prompt = aiPromptInput.value.trim();
  if (!prompt) {
    updateStatus('请输入想要执行的操作', 'error');
    aiPromptInput.focus();
    return;
  }

  lastGeneratedFilePath = '';
  toggleAiFileActions(false);
  setAiBusy(true, 'AI 正在分析...');
  aiEmptyState?.classList.add('hidden');
  aiResponseText?.classList.remove('hidden');
  aiResponseText.textContent = 'AI 正在思考...';

  try {
    const response = await window.electronAPI.askAI({
      prompt,
      context: buildAiContext()
    });

    if (!response?.success) {
      throw new Error(response?.error || 'AI 请求失败');
    }

    aiResponseText.textContent = response.answer || 'AI 没有返回任何内容，请稍后重试。';
    setAiBusy(false, 'AI 已提供解决方案');
    updateStatus('AI 方案已生成', 'success');
  } catch (error) {
    console.error('AI assistant error', error);
    aiResponseText.textContent = error.message || 'AI 请求失败，请检查配置。';
    setAiBusy(false, 'AI 请求失败');
    updateStatus('AI 请求失败', 'error');
  }
}

async function generateAiSpecFile() {
  if (!aiPromptInput || !window.electronAPI?.generateAiSpec) {
    updateStatus('生成脚本功能不可用', 'error');
    return;
  }

  const prompt = aiPromptInput.value.trim();
  if (!prompt) {
    updateStatus('请输入需要生成脚本的操作描述', 'error');
    aiPromptInput.focus();
    return;
  }

  setAiBusy(true, 'AI 正在生成脚本...');
  aiEmptyState?.classList.add('hidden');
  aiResponseText?.classList.remove('hidden');
  if (aiResponseText) {
    aiResponseText.textContent = '正在生成 TS 测试文件，请稍候...';
  }

  try {
    const response = await window.electronAPI.generateAiSpec({
      prompt,
      context: buildAiContext()
    });

    if (!response?.success) {
      throw new Error(response?.error || 'AI 生成脚本失败');
    }

    const summaryLines = [
      response.summary ? `• 场景：${response.summary}` : '',
      response.filePath ? `• 文件：${response.filePath}` : '',
      response.hint ? `• 提示：${response.hint}` : ''
    ].filter(Boolean);

    aiResponseText.textContent = summaryLines.length
      ? summaryLines.join('\n')
      : `脚本已生成：${response.filePath || '未知路径'}`;
    lastGeneratedFilePath = response.filePath || '';
    toggleAiFileActions(!!lastGeneratedFilePath);

    updateStatus('已生成 TS 测试文件', 'success');
    setAiBusy(false, 'TS 用例已生成');
  } catch (error) {
    console.error('generateAiSpec error', error);
    aiResponseText.textContent = error.message || '生成脚本失败，请检查配置或稍后重试。';
    updateStatus('生成脚本失败', 'error');
    setAiBusy(false, 'AI 请求失败');
    lastGeneratedFilePath = '';
    toggleAiFileActions(false);
  }
}

function setAiBusy(isBusy, statusText) {
  if (askAiBtn) {
    askAiBtn.disabled = isBusy;
  }
  if (clearAiBtn) {
    clearAiBtn.disabled = isBusy;
  }
  if (generateAiSpecBtn) {
    generateAiSpecBtn.disabled = isBusy;
  }
  if (aiResponseBox) {
    aiResponseBox.classList.toggle('loading', isBusy);
  }
  if (aiStatusHint) {
    aiStatusHint.textContent = statusText || (isBusy ? 'AI 正在分析...' : '等待指令');
  }
}

function insertAiTemplate(template) {
  if (!aiPromptInput || !template) {
    return;
  }
  const current = aiPromptInput.value.trim();
  aiPromptInput.value = current ? `${current}\n${template}` : template;
  aiPromptInput.focus();
}

function buildAiContext() {
  return {
    availableSpecs: availableSpecs.slice(0, 30),
    savedTasks: spriteTasks.slice(0, 10).map((task) => ({
      name: task.name,
      command: task.command
    })),
    recentHistory: executionHistory.slice(0, 5).map((entry) => ({
      type: entry.type,
      label: entry.label,
      status: entry.status,
      durationMs: Math.round(entry.durationMs),
      command: entry.command
    })),
    currentOptions: collectPlaywrightOptions()
  };
}

function toggleAiFileActions(show) {
  if (!aiFileActions) {
    return;
  }
  aiFileActions.classList.toggle('hidden', !show);
}

function resetOutputBuffers() {
  stdoutBuffer = OUTPUT_PLACEHOLDERS.stdout;
  stderrBuffer = OUTPUT_PLACEHOLDERS.stderr;
  renderAnsiBuffer(outputText, stdoutBuffer);
  renderAnsiBuffer(errorText, stderrBuffer);
}

function setStdoutBuffer(value, { scroll = true } = {}) {
  stdoutBuffer = value && value.length ? value : OUTPUT_PLACEHOLDERS.stdout;
  renderAnsiBuffer(outputText, stdoutBuffer);
  if (scroll) {
    autoScroll(outputText);
  }
}

function setStderrBuffer(value, { scroll = true } = {}) {
  stderrBuffer = value && value.length ? value : OUTPUT_PLACEHOLDERS.stderr;
  renderAnsiBuffer(errorText, stderrBuffer);
  if (scroll) {
    autoScroll(errorText);
  }
}

function appendStdout(chunk) {
  if (!chunk) return;
  if (stdoutBuffer === OUTPUT_PLACEHOLDERS.stdout) {
    stdoutBuffer = '';
  }
  stdoutBuffer += chunk;
  renderAnsiBuffer(outputText, stdoutBuffer);
  autoScroll(outputText);
}

function appendStderr(chunk) {
  if (!chunk) return;
  if (stderrBuffer === OUTPUT_PLACEHOLDERS.stderr) {
    stderrBuffer = '';
  }
  stderrBuffer += chunk;
  renderAnsiBuffer(errorText, stderrBuffer);
  autoScroll(errorText);
}

function renderAnsiBuffer(target, buffer) {
  if (!target) return;
  target.innerHTML = ansiToHtml(buffer || '');
}

function autoScroll(element) {
  const container = element?.closest('.output-content');
  if (container) {
    container.scrollTop = container.scrollHeight;
  }
}

function ansiToHtml(input) {
  if (!input) {
    return '';
  }
  const escapeHtml = (str) =>
    str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const ANSI_COLOR_CLASS = {
    30: 'ansi-fg-black',
    31: 'ansi-fg-red',
    32: 'ansi-fg-green',
    33: 'ansi-fg-yellow',
    34: 'ansi-fg-blue',
    35: 'ansi-fg-magenta',
    36: 'ansi-fg-cyan',
    37: 'ansi-fg-white',
    90: 'ansi-fg-bright-black',
    91: 'ansi-fg-bright-red',
    92: 'ansi-fg-bright-green',
    93: 'ansi-fg-bright-yellow',
    94: 'ansi-fg-bright-blue',
    95: 'ansi-fg-bright-magenta',
    96: 'ansi-fg-bright-cyan',
    97: 'ansi-fg-bright-white'
  };

  let result = '';
  const ESCAPE_SEQUENCE = /\x1b\[([0-9;]+)m/g;
  let lastIndex = 0;
  let currentColor = '';
  let isBold = false;
  let isDim = false;
  let isUnderline = false;
  let spanOpen = false;

  const refreshSpan = () => {
    if (spanOpen) {
      result += '</span>';
      spanOpen = false;
    }
    const classes = [currentColor, isBold ? 'ansi-bold' : '', isDim ? 'ansi-dim' : '', isUnderline ? 'ansi-underline' : '']
      .filter(Boolean)
      .join(' ');
    if (classes) {
      result += `<span class="${classes}">`;
      spanOpen = true;
    }
  };

  let match;
  while ((match = ESCAPE_SEQUENCE.exec(input)) !== null) {
    const chunk = input.slice(lastIndex, match.index);
    result += escapeHtml(chunk);
    const codes = match[1].split(';').map((code) => Number(code));
    lastIndex = ESCAPE_SEQUENCE.lastIndex;

    codes.forEach((code) => {
      if (Number.isNaN(code)) {
        return;
      }
      if (code === 0) {
        currentColor = '';
        isBold = false;
        isDim = false;
        isUnderline = false;
        refreshSpan();
        return;
      }
      if (code === 1) {
        isBold = true;
        refreshSpan();
        return;
      }
      if (code === 2) {
        isDim = true;
        refreshSpan();
        return;
      }
      if (code === 22) {
        isBold = false;
        isDim = false;
        refreshSpan();
        return;
      }
      if (code === 4) {
        isUnderline = true;
        refreshSpan();
        return;
      }
      if (code === 24) {
        isUnderline = false;
        refreshSpan();
        return;
      }
      if (code === 39) {
        currentColor = '';
        refreshSpan();
        return;
      }
      const colorClass = ANSI_COLOR_CLASS[code];
      if (colorClass) {
        currentColor = colorClass;
        refreshSpan();
      }
    });
  }

  result += escapeHtml(input.slice(lastIndex));
  if (spanOpen) {
    result += '</span>';
  }
  return result;
}

function describePlaywrightOptions(options = {}) {
  if (!options || typeof options !== 'object') {
    return '默认 Playwright 选项';
  }

  const parts = [];
  if (options.project && options.project !== 'all') {
    parts.push(`project=${options.project}`);
  }
  if (options.grep) {
    parts.push(`grep="${options.grep}"`);
  }
  if (options.headed) {
    parts.push('headed');
  }
  if (options.debug) {
    parts.push('debug');
  }
  if (options.trace && options.trace !== 'off') {
    parts.push(`trace=${options.trace}`);
  }
  if (Array.isArray(options.extraArgs) && options.extraArgs.length) {
    parts.push(options.extraArgs.join(' '));
  }

  return parts.length ? parts.join(' · ') : '默认 Playwright 选项';
}

function hideScreenshotModal() {
  if (!screenshotModal) {
    return;
  }
  screenshotModal.classList.add('hidden');
}

function handleQuickAction(target) {
  switch (target) {
    case 'playwright':
      showPage('playwright-runner');
      specSelect?.focus();
      break;
    case 'task':
      showPage('tasks');
      taskNameInput?.focus();
      break;
    case 'output':
      showPage('output');
      switchTab('output');
      break;
    case 'history':
      showPage('history');
      historySearchInput?.focus();
      break;
    default:
      break;
  }
}

function renderTasks() {
  taskList.innerHTML = '';

  if (!spriteTasks.length) {
    taskList.classList.add('hidden');
    taskEmpty.classList.remove('hidden');
  } else {
    taskList.classList.remove('hidden');
    taskEmpty.classList.add('hidden');
  }

  spriteTasks.forEach((task) => {
    const li = document.createElement('li');
    li.className = 'task-card';
    li.dataset.id = task.id;
    li.innerHTML = `
      <div class="task-header">
        <span class="task-title">${task.name}</span>
        <small class="task-command">${task.command}</small>
      </div>
      <div class="task-actions">
        <button class="btn-primary" data-action="run">运行</button>
        <button class="btn-secondary btn-ghost" data-action="delete">移除</button>
      </div>
    `;
    taskList.appendChild(li);
  });
}

function addTask() {
  const name = taskNameInput.value.trim();
  const command = taskCommandInput.value.trim();

  if (!name || !command) {
    updateStatus('请输入任务名称和命令', 'error');
    return;
  }

  const newTask = {
    id: generateId(),
    name,
    command,
    createdAt: Date.now()
  };

  spriteTasks = [newTask, ...spriteTasks];
  persistArray(STORAGE_KEYS.tasks, spriteTasks);
  renderTasks();
  taskNameInput.value = '';
  taskCommandInput.value = '';
  updateStatus('任务已添加', 'success');
}

function showHistoryOutput(entry) {
  showPage('output');
  setStdoutBuffer(entry.stdout || '', { scroll: false });
  setStderrBuffer(entry.stderr || '', { scroll: false });
  updateStatus(`已加载 ${formatTime(entry.timestamp)} 的条目`, entry.status === 'success' ? 'success' : 'error');
  switchTab(entry.stderr ? 'error' : 'output');
}

function rerunHistoryEntry(entry) {
  if (entry.type === 'playwright' && entry.meta?.options) {
    applyPlaywrightOptions(entry.meta.options);
    runPlaywright(entry.meta.options);
  } else if (entry.type === 'task' && entry.meta?.task) {
    runSpriteTask(entry.meta.task);
  }
}

function applyPlaywrightOptions(options = {}) {
  if (options.spec) {
    const isKnownSpec = availableSpecs.includes(options.spec);
    if (isKnownSpec && !filteredSpecs.includes(options.spec)) {
      if (specSearchInput) {
        specSearchInput.value = '';
      }
      applySpecFilter('');
    }
  }

  specSelect.value = options.spec || '';
  projectSelect.value = options.project || 'all';
  grepInput.value = options.grep || '';
  extraArgsInput.value = (options.extraArgs || []).join(' ');
  headedToggle.checked = !!options.headed;
  debugToggle.checked = !!options.debug;
  traceToggle.checked = options.trace && options.trace !== 'off';
}

function setRunningState(running) {
  isRunning = running;
  runPlaywrightBtn.disabled = running;
  addTaskBtn.disabled = running;
  clearHistoryBtn.disabled = running ? true : executionHistory.length === 0;

  // Show/hide stop button
  if (running) {
    stopProcessBtn.classList.remove('hidden');
  } else {
    stopProcessBtn.classList.add('hidden');
  }

  taskList.querySelectorAll('button[data-action="run"]').forEach((btn) => {
    btn.disabled = running;
  });
}

function setupStreamingListeners() {
  if (!window.electronAPI) return;

  window.electronAPI.onProcessStdout?.((data) => {
    appendStdout(data);
  });

  window.electronAPI.onProcessStderr?.((data) => {
    appendStderr(data);
  });
}

function updateStatus(message, type = '') {
  statusSpan.textContent = message;
  statusSpan.classList.remove('success', 'error');

  if (type === 'success') {
    statusSpan.classList.add('success');
  } else if (type === 'error') {
    statusSpan.classList.add('error');
  }

  if (type === 'loading') {
    if (!statusSpan.querySelector('.loading')) {
      const spinner = document.createElement('span');
      spinner.className = 'loading';
      statusSpan.appendChild(spinner);
    }
  } else {
    const spinner = statusSpan.querySelector('.loading');
    if (spinner) {
      spinner.remove();
    }
  }
}

function parseArgs(value) {
  if (!value) {
    return [];
  }
  const tokens = value.match(/"[^"]+"|'[^']+'|[^\s]+/g) || [];
  return tokens.map((token) => {
    if ((token.startsWith('"') && token.endsWith('"')) || (token.startsWith("'") && token.endsWith("'"))) {
      return token.slice(1, -1);
    }
    return token;
  });
}

function loadStoredArray(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    console.warn('Failed to load localStorage', error);
    return [];
  }
}

function persistArray(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn('Failed to persist localStorage', error);
  }
}

function generateId() {
  return window.crypto?.randomUUID?.() || `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function formatTime(timestamp) {
  const date = new Date(timestamp);
  const pad = (num) => String(num).padStart(2, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function formatFullTimestamp(timestamp) {
  return new Date(timestamp).toLocaleString();
}

function formatDuration(ms) {
  if (!Number.isFinite(ms)) {
    return '--';
  }
  if (ms < 1000) {
    return `${ms.toFixed(0)} ms`;
  }
  return `${(ms / 1000).toFixed(2)} s`;
}



