# Privacy · Better Interjections 0.9.6

[简体中文](#zh-cn)

Better Interjections has no analytics or developer-operated relay. The local demo makes no model requests. This private build does not fetch model updates from GitHub.

## On your device

The extension runs on the top-level HTTPS pages listed in the [manifest](src/manifest.json). It reads selections in assistant responses to show the Ask button. Branches, marks and drafts stay in page memory until you refresh or switch conversations. Page scripts may be able to read panel contents through the shared DOM. Never paste a key in the panel.

The toolbar settings store your language, provider preference and active API configuration (including the key) in Chrome local extension storage. Access is limited to trusted extension contexts. Better Interjections adds no encryption and does not sync keys. Use a separate key with a spending limit. Remove the key in settings to clear the active configuration. Uninstall the extension to clear its local preferences.

## What leaves your device

- Opening a key link visits the provider's website. Saving a preset requests permission for its API host and sends the key to check model availability. A custom endpoint is contacted when you use it. Only authorize hosts you trust.
- The optional API test sends a short instruction requesting OK without page text. Sending a question, including a quick action, sends your question, selected text, up to 480 UTF-16 code units on each side in the same answer, up to 12 prior messages from that branch under the active configuration, and instructions including the answer language. A nested branch uses the selected answer as its source.
- Requests go directly to your configured provider over HTTPS with the model ID and Bearer key. The provider can see your IP address. Its pricing, retention and processing rules apply. Avoid sensitive content, especially on free tiers. Stopping generation or removing a key cannot retract data already sent or guarantee that billing stops.

<a id="zh-cn"></a>

# 隐私说明 · 更好的插嘴 0.9.6

扩展没有使用统计或开发者中转服务。模拟模式不请求模型。本私有版本不向 GitHub 请求模型配置。

## 本机数据

扩展仅在[清单](src/manifest.json)列出的 HTTPS 顶层网页读取助手回答中的选区，显示追问入口。支线、标记和草稿保留在页面内存，刷新或切换对话时清空。网页脚本可能通过共享 DOM 读取浮窗内容，请勿在浮窗粘贴密钥。

语言、服务商偏好、生效配置及密钥保存在 Chrome 扩展本地存储，仅受信任的扩展上下文可读，不同步，也没有额外加密。建议使用独立限额密钥。在工具栏设置移除密钥即可清除生效配置，卸载可清除本地偏好。

## 联网与费用

- 获取密钥会打开服务商官网。保存预设时会申请对应主机权限并发送密钥查询模型。自定义接口在使用时连接，请只授权可信主机。
- 手动测试仅发送要求回复 OK 的短指令，不附网页内容。发送追问或点击快捷问题会发送问题、选文、同一回答中选文前后各最多 480 个 UTF-16 码元、当前配置下同一支线最近最多 12 条历史消息和包含回答语言的指令。嵌套追问以选中的支线回答为原文。
- 请求通过 HTTPS 直达所选服务商，携带模型 ID 和 Bearer 密钥。服务商能看到 IP，费用、留存和数据处理遵循其政策。请勿提交敏感内容，尤其是使用免费服务时。停止生成或移除密钥无法撤回已发数据，也无法保证立即停止计费。
