# 决策记录

## 0.1.0

- 当前工作区本身作为项目根目录。使用 [Manifest V3 内容脚本](https://developer.chrome.com/docs/extensions/develop/concepts/content-scripts) 与原生 JavaScript。两个小脚本可直接加载，无构建步骤。Playwright 仅用于开发。
- 试用选区附近固定浮窗，避免重新排版。浮窗可能覆盖下文，保留更换布局的空间。
- [OpenAI 的订阅和 API 分开计费](https://help.openai.com/en/articles/9039756-managing-billing-for-chatgpt-and-the-api-platform)，不能预设 Plus 提供通用额度。[官方建议](https://help.openai.com/en/articles/5112595-best-practices-for-api-key-safety)避免在浏览器分发密钥。未确认可直接复用网页订阅的正式接口。本版使用本地预设，零模型开销。
- [Chrome Prompt API](https://developer.chrome.com/docs/ai/prompt-api) 可作为端侧候选，能减少选文外发，但需下载模型且受磁盘空间、硬件和语言支持限制。需实测中文、可用率和延迟。云端 API 则需确定计费承担方、密钥托管和选文发送同意机制。暂未接入任何一种，也没有使用 DeepSeek 密钥。
