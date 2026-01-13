# qwen-vl-max 模型说明

## 基本信息

- **模型名称**：`qwen-vl-max`（可用 `qwen-vl-max-latest` 跟随最新版本）
- **提供方**：阿里云百炼（DashScope） / 通义千问
- **模型类型**：多模态大语言模型（文本 + 图像输入，视觉感知与推理强化）
- **调用方式**：OpenAI Chat Completions 兼容协议，`OPENAI_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1`
- **推荐环境变量**：
  ```env
  OPENAI_API_KEY=sk-xxxx
  OPENAI_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
  MIDSCENE_MODEL_NAME=qwen-vl-max-latest
  ```

## 模型描述

通义千问 qwen-vl-max 是其视觉语言系列的旗舰版本，属于“通义千问超大规模视觉语言模型”。相比 Plus/增强版，它在视觉推理能力和指令遵循能力上再次提升，提供更高层次的视觉感知与认知水平，可在更多复杂任务（如 GUI 分析、图文理解、场景规划）中保持最佳性能。结合 Midscene.js，可为 Playwright 自动化测试带来 AI 驱动的定位、操作和断言能力。

## 主要特性
1. **多模态理解**：同时解析文本、图片、网页截图等输入，适合 UI/视觉测试场景。
2. **强化视觉推理**：对列表、按钮、图表等控件具备更高识别准确度，可处理复杂视觉指令。
3. **强指令遵循**：能执行多步骤自然语言计划（如“进入设置->点击高级->勾选开关”）。
4. **大上下文窗口**：32K+ token（官方描述），可容纳大量场景描述、历史对话或页面数据。
5. **结构化输出**：支持 JSON/表格等结构化结果，便于脚本直接消费。
6. **OpenAI 协议兼容**：直接复用 `openai`/`azure-openai` 等 SDK，只需改 Base URL 与模型名。

## 接口端点

| 能力 | 端点 | 说明 |
| --- | --- | --- |
| Chat Completions | `POST https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions`（或其他兼容端点，如 `https://yunwu.ai/v1/chat/completions`） | 推荐方式，`messages` 可混合文本与图像 URL/Base64。 |
| Responses API | `POST https://dashscope.aliyuncs.com/compatible-mode/v1/responses` | 兼容 OpenAI Responses（多工具/并行输出），Beta 功能。 |
| Embeddings* | `POST https://dashscope.aliyuncs.com/compatible-mode/v1/embeddings` | 若账号启用嵌入服务，可用该端点生成语义向量。 |
| Models 列表 | `GET https://dashscope.aliyuncs.com/compatible-mode/v1/models` | 查询账号可用模型，确认 `qwen-vl-max(-latest)` 是否在列。 |

> `*` 表示依赖额外权限；若返回 401/403/404，请在百炼控制台确认是否已开通相应产品。

## 使用建议

- **权限与配额**：确保账号对 `qwen-vl-max` 有调用额度；高频调用时关注 QPS、token 配额。
- **提示工程**：指令尽量明确，可使用中文分步骤描述页面目标，必要时附截图文字说明。
- **故障排查**：若报 `401 relay: apikey格式错误` 或 `permission denied`，检查 `.env` 密钥、Base URL 与模型名是否与控制台一致，并确认 Key 未过期。
- **报告定位**：Playwright 运行后若出现 AI 相关错误，可查看 `midscene_run/report/*.html` 或 `test-results/*/error-context.md` 获取详细日志。

通过以上信息可在 `playwright-mind` 中稳定集成 qwen-vl-max，让 AI 协助完成更复杂的自动化测试与页面理解任务。
