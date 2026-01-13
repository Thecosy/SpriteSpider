# 运行说明

本文档介绍如何在本地运行 `playwright-mind` 项目、检查依赖以及定位常见问题。

## 1. 环境准备

- Node.js 20 及以上版本（项目默认使用 `C:\nvm4w\nodejs` 下的 Node 20.16.0）。
- npm / npx 10.8.1（可通过 `npm --version`、`npx --version` 验证）。
- 支持 Microsoft Edge/Chromium 的操作系统（Windows、macOS、Linux）。

建议在 PowerShell 或 CMD 中运行命令，以保证 Playwright 浏览器安装脚本的兼容性。

## 2. 安装依赖

```powershell
git clone https://github.com/autotestclass/playwright-mind
cd playwright-mind
npm install
```

如果首次安装 Playwright，还需要拉取浏览器内核：

```powershell
npx playwright install
```

## 3. 配置环境变量

复制根目录的 `.env.example`（若不存在可直接创建 `.env`），并填入有效的模型与 OpenAI 兼容接口信息：

```env
OPENAI_API_KEY=sk-xxxx
OPENAI_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
MIDSCENE_MODEL_NAME=qwen-vl-max-latest
```

> 默认示例使用阿里云百炼的 `qwen-vl-max-latest` 模型（免费额度有限）。若需替换其他模型，可参考 <https://midscenejs.com/zh/model-provider.html>。

## 4. 运行示例用例

```powershell
npx playwright test --headed tests/bing-search-ai-example.spec.ts
```

- `--headed` 可见浏览器窗口，方便调试；移除即可在 headless 模式运行。
- 如需并行/过滤，可使用 Playwright 原生命令行参数，例如 `-g "search keyword"`。

## 5. 查看测试报告

执行完测试后，Midscene 会在 `midscene_run/report/` 目录生成合并报告，例如：

```
midscene_run/report/playwright-merged-YYYY-MM-DD_HH-MM-SS-SSS.html
```

直接在浏览器中打开对应 HTML 文件即可查看步骤截图、AI 交互日志与断言结果。

## 6. 常见问题

- **`Error: Cannot find module ... npx-cli.js`**  
  说明全局 `npx` 没有找到随 Node 安装的 `npm` 目录。项目已提供修复版本的 `npx`/`npm` 启动脚本，确认 `npx --version` 输出 `10.8.1` 即可恢复正常。

- **`401 relay: apikey格式错误`**  
  表示大模型 API Key 无效或未填写。请确认 `.env` 中的 `OPENAI_API_KEY`、`OPENAI_BASE_URL` 与 `MIDSCENE_MODEL_NAME` 是否与所选服务商一致，并确保账号具有调用权限。

- **浏览器缺失或版本过旧**  
  重新执行 `npx playwright install`，或指定 `npx playwright install chromium` 强制更新。

如需进一步自定义流程（多环境配置、CI 集成等），可在 `playwright.config.ts` 中调整项目配置，或参考 Playwright 官方文档。***
