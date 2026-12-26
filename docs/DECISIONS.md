# 决策记录

## 0.1.0

- 当前工作区本身作为项目根目录。使用 [Manifest V3 内容脚本](https://developer.chrome.com/docs/extensions/develop/concepts/content-scripts) 与原生 JavaScript。两个小脚本可直接加载，无构建步骤。Playwright 仅用于开发。
- 试用选区附近固定浮窗，避免重新排版。浮窗可能覆盖下文，保留更换布局的空间。
- [OpenAI 的订阅和 API 分开计费](https://help.openai.com/en/articles/9039756-managing-billing-for-chatgpt-and-the-api-platform)，不能预设 Plus 提供通用额度。[官方建议](https://help.openai.com/en/articles/5112595-best-practices-for-api-key-safety)避免在浏览器分发密钥。未确认可直接复用网页订阅的正式接口。本版使用本地预设，零模型开销。
- [Chrome Prompt API](https://developer.chrome.com/docs/ai/prompt-api) 可作为端侧候选，能减少选文外发，但需下载模型且受磁盘空间、硬件和语言支持限制。需实测中文、可用率和延迟。云端 API 则需确定计费承担方、密钥托管和选文发送同意机制。暂未接入任何一种，也没有使用 DeepSeek 密钥。

## v0.3.0 前期验证 · ChatGPT 订阅授权

先前关于订阅与常规 API 计费分开的结论仍成立。另有 [Sign in with ChatGPT](https://developers.openai.com/siwc/quickstart) 允许符合条件的客户端在用户授权后使用订阅额度。授权不提供对原会话的访问。当前私有项目的发布资格尚未确认。

- [公开动态注册流程](https://developers.openai.com/siwc/token-sharing-open-source/sign-in) 要求在发起授权前监听 HTTP 127.0.0.1 回调，端口可变。不能直接填 Chrome 的 HTTPS 地址。[远程 VM 指南](https://developers.openai.com/siwc/token-sharing-open-source/self-hosted-vms) 也要求先在浏览器所在设备完成授权。
- [Chrome Identity](https://developer.chrome.com/docs/extensions/reference/api/identity) 使用扩展专属 chromiumapp.org 回调。[Direct Sockets](https://developer.chrome.com/docs/iwa/direct-sockets) 限于隔离式 Web 应用。普通 MV3 扩展没有对应的 HTTP 监听能力。
- 运行 `node tests/plan-auth.mjs`。测试用临时身份扩展和本机 HTTP 服务器模拟两种重定向。Chrome for Testing 161 标准回调成功，回环请求到达本机服务器，扩展没有收到成功结果。未登录 OpenAI、未发送对话、未验证真实推理。此测试只覆盖授权交接，不证明所有其他方案都不可行。

决定暂不把此流程加入发布包。优先确认 OpenAI 是否接受扩展 HTTPS 回调或提供适用的设备授权。若坚持只装扩展，可评估开发者托管模型服务，须另议成本和选文外发。若坚持复用订阅，可评估带本机组件的个人版。未经同意不增加联网行为。

## 0.3.0 可选自带密钥

按晓奏的新优先级，暂停订阅授权和嵌套追问。选用 [DeepSeek Flash](https://api-docs.deepseek.com/) 默认关闭思考模式，使用 [模型列表](https://api-docs.deepseek.com/api/list-models) 验证。自定义兼容接口可能没有模型列表，因此保存时不请求模型。密钥只存在用户本机 [Chrome 扩展存储](https://developer.chrome.com/docs/extensions/reference/api/storage)，不内置开发者密钥，不设代理。存储不提供密钥保险库级别的保护。

## 0.4.0 排版

根据晓奏反馈，保留划词入口。用 esbuild 将 markdown-it 和 KaTeX 打包进 src，许可证汇总到 THIRD_PARTY.txt。KaTeX 生成原生 MathML，避免请求外部字体。支持美元符号与反斜杠括号分隔符。异常公式回退为原文，复杂宏与完整 LaTeX 文档不在支持范围。

## v0.5.0 临时支线

刷新页面后不恢复支线，避免旧追问在再次阅读时堆积。多层追问共用一个浮窗。仅在设置页手动触发模型测试，以免无意产生费用。

## v0.9.3 模型更新

公开后在主仓库审核 config/models.json。仅在核实官方模型 ID、兼容性、数据政策及费用未增加后递增 version。纠错也用更高版本。新增服务商、涨价或接口变更需另行讨论。价格审核由维护者负责。私有阶段不分发仓库凭据，不发起同步。

## v0.9.4 开源准备

主 README 使用英文，顶部相对链接切换简体中文，不依赖脚本。项目采用 MIT，署名 WaitWhat contributors，保留依赖声明。准备文档不改变仓库可见性、发布权限或联网行为。

## v0.9.5 项目名称

中文使用「更好的插嘴」，其他语言使用 Better Interjections。沿用 Aumddd/WaitWhat 仓库路径、历史版权声明及内部标识，避免旧链接失效。

## v0.9.6 仓库改名

同一私有仓库改名为 Aumddd/Better-Interjections。扩展名称统一使用 Better Interjections，中文项目名沿用「更好的插嘴」。
