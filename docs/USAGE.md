# 使用指南

本指南帮助你从零开始运行 `playwright-mind`，涵盖环境准备、依赖安装、环境变量配置、测试执行与结果排查。

## 1. 前置条件

- Node.js 20+（建议通过 nvm/nvm4w 管理，确保 `node --version` ≥ 20）。
- npm / npx 10+（`npm --version` 与 `npx --version` 检查；项目已修复全局 npx 兼容问题）。
- 支持 Chromium 的操作系统（Windows/macOS/Linux 均可）。

## 2. 安装依赖

```powershell
git clone https://github.com/autotestclass/playwright-mind
cd playwright-mind
npm install
npx playwright install   # 首次运行需安装浏览器内核
```

> 如果本地网络受限，可预先在国内镜像安装 Playwright 浏览器，或者配置 HTTP 代理。

## 3. 配置环境变量

项目使用 `.env` 注入 Midscene/AI 所需的模型与接口地址。参考下列模板创建 / 更新 `.env`：

```env
OPENAI_API_KEY=sk-your-key
OPENAI_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
MIDSCENE_MODEL_NAME=qwen-vl-max-latest
```

要切换到其他 OpenAI 兼容平台（如 Yunwu），只需替换 `OPENAI_BASE_URL`、`OPENAI_API_KEY`，并保证 `MIDSCENE_MODEL_NAME` 与服务端可用模型一致。

> 项目在 `playwright.config.ts` 中使用 `dotenv.config({ override: true })`，确保 `.env` 中的值会覆盖系统环境变量，因此修改 `.env` 即可立即生效。

## 4. 运行示例测试

```powershell
npx playwright test --headed tests/bing-search-ai-example.spec.ts
```

- `--headed` 会弹出浏览器，便于观察 AI 操作；移除即可 headless 运行。
- 可用 Playwright 原生命令进行过滤或并行：`npx playwright test -g "keyword"`、`npx playwright test --workers=3`。

示例测试会让 Midscene 控制 Bing 搜索页面并执行 AI 定位、提取与断言；日志中会打印 `search result` 与 `search result number`。

## 5. 查看结果

- Playwright 终端会显示每个测试文件的耗时与状态。
- Midscene 报告位于 `midscene_run/report/playwright-merged-*.html`，内含步骤截图、AI 指令、断言细节。
- 若测试失败，可打开对应 `test-results/<test-name>/error-context.md` 查看堆栈和上下文信息。

## 6. 步骤截图保存

- 每次调用 `ai` / `aiQuery` / `aiAssert` / `aiAction` / `aiWaitFor` 后都会自动保存整页截图，存放在 `test-results/<测试名>/step-screenshots/`，文件名带有步骤序号与精简描述（如 `01-ai-playwright.png`）。
- 如果需要在自定义步骤中手动截图，可从测试夹具解构 `captureStepScreenshot`：

  ```ts
  test('custom step', async ({ captureStepScreenshot }) => {
    // ... 自定义操作
    await captureStepScreenshot('after-custom-step');
  });
  ```

  方法会返回保存路径，方便在日志中引用。

## 7. 常见问题与排查

| 问题 | 处理方式 |
| --- | --- |
| `Cannot find module ... npx-cli.js` | 已修复全局 `npm`/`npx` 脚本；若仍出现，确保 `node` 安装目录下存在 `node_modules/npm`。 |
| `401 relay: apikey格式错误` | 模型接口未授权或 `.env` 中 Key/URL/模型名不匹配。确认服务商控制台可调用，并重新运行 `npx playwright test`。 |
| `npx playwright install` 失败 | 尝试设置代理、使用镜像源，或先手动下载浏览器内核。 |
| 运行命令仍指向旧 Base URL | 删除 shell 中的 `OPENAI_BASE_URL` 环境变量或重开终端；`.env` 会覆盖，但旧进程仍会使用继承的值。 |

## 8. 扩展建议

- 如需自定义测试场景，可参考 `tests/fixture/fixture.ts` 中的 Midscene fixture，把 `ai/aiQuery/aiAssert` 注入到新的 Playwright 用例。
- 结合 CI（GitHub Actions、Jenkins 等）时，确保环境能访问模型服务，并在流水线中导入 `.env` 或 Secrets。
- 文档 `docs/qwen-vl-max.md` 提供了 `qwen-vl-max` 模型的详细介绍和端点列表，可按需切换模型。

按照以上步骤即可完成从安装到运行、排查的完整流程。若仍遇到问题，请结合 `midscene_run/report` 与 `test-results/*` 文件定位，并提供日志以便进一步分析。
