# 更好的插嘴

[English](README.md) · **简体中文**

在 AI 长回答中遇到陌生概念时，选中文字，点击「追问」，在原文旁边继续问。关闭浮窗后接着读，主对话和输入框里的草稿保持原样。

**v0.9.4 支持 11 个平台**，包括 [ChatGPT](https://chatgpt.com/)、[DeepSeek](https://chat.deepseek.com/)、[豆包](https://www.doubao.com/chat/)、[Kimi](https://www.kimi.com/)、[Gemini](https://gemini.google.com/app)、[Claude](https://claude.ai/)、[千问](https://www.qianwen.com/)（含 [Qwen](https://chat.qwen.ai/)）、[腾讯元宝](https://yuanbao.tencent.com/)、[Grok](https://grok.com/)、[智谱清言](https://chatglm.cn/) 和 [Perplexity](https://www.perplexity.ai/)。新增站点为首版适配，登录态回答结构仍待验证。

各站共用一个 API 配置，追问会发给设置中选择的服务，与正在阅读的网站无关。默认本地模拟，选中「通货膨胀」或「购买力」即可体验日常购物示例。

![早期版本在 ChatGPT 回答中对梯度下降进行两轮追问](docs/images/preview.png)

## 切换语言

打开 Chrome 工具栏里的「Better Interjections」，点击设置底部的地球按钮。每点一次切到下一种语言，最后回到简体中文。顺序为简体中文 → English → 日本語 → 한국어 → Español → Français → Deutsch → Português → Русский → 繁體中文。

Chrome 扩展管理页的名称与简介始终跟随浏览器界面语言。插件内部首次使用跟随浏览器界面语言，未覆盖的语言默认英语。手动选择只存本机，所有网站共用。新追问会在原请求中指定默认回答语言，也可在问题中明确指定其他语言。切换时不会重新发送或翻译已有消息。模拟模式提供简短的本地示例。

## 安装到 Chrome

1. 在本仓库点击 **Code → Download ZIP**，解压到准备长期保留的位置。已克隆仓库可跳过这一步。
2. 在 Chrome 地址栏打开 `chrome://extensions/`，开启右上角「开发者模式」。
3. 点击「加载已解压的扩展程序」，选择仓库里的 **`src` 文件夹**，其中直接包含 `manifest.json`。
4. 如 Chrome 提示新增站点权限，请确认允许访问需要使用的网站。刷新已打开的对话标签页。

如果拿到的是[最新发布页](https://github.com/Aumddd/Better-Interjections/releases/latest)的 `Better-Interjections-*.zip` 插件包，解压后直接选择含有 `manifest.json` 的目录。加载后请保留该目录。

## 接入自己的模型（可选）

打开 Chrome 工具栏里的「Better Interjections」，确认右上角服务商，点「获取 API Key ↗」前往官方页面。取得密钥后重新打开「Better Interjections」，粘贴并点「验证并保存」，按提示允许访问对应接口。

| 服务商 | 预设模型 | 官方入口 |
| --- | --- | --- |
| DeepSeek | deepseek-flash | [获取密钥](https://platform.deepseek.com/api_keys) |
| Gemini | gemini-3.1-flash-lite | [获取密钥](https://aistudio.google.com/apikey) |
| OpenAI | gpt-4.1-mini | [获取密钥](https://platform.openai.com/api-keys) |

首次根据系统时区推测地区。中国大陆时区推荐 DeepSeek，其他时区推荐 Gemini。时区缺失或为 UTC 时用浏览器界面语言辅助判断。不查询 IP，不申请定位。可随时切换，手动选择优先。语言切换不会改变服务商。没有密钥时继续使用本地演示。

切换会清空未保存的密钥。新配置保存成功前，追问仍使用原配置。预设保存时只查询模型信息，不能保证余额或实际调用成功。可手动点「测试已保存的 API」发送一次短指令，不附带网页内容，可能计费。服务商的地区、注册和额度要求各有不同。请查阅 [Gemini 价格与数据使用](https://ai.google.dev/gemini-api/docs/pricing)，不要提交敏感信息。

其他兼容服务在右上角选择「自定义 API」，输入 HTTPS 基础地址和模型 ID。支持 Bearer 认证的 Chat Completions，首次提问验证。选择已保存的服务商后可移除密钥，恢复模拟回答。

## 模型配置

v0.9.4 私有版使用内置模型，不向 GitHub 请求配置。仓库转公开后还需发布一次启用同步的版本。启用后，使用支持的网站时每隔至少 24 小时后台尝试读取一次公开的 config/models.json。GitHub 可看到网络 IP，请求不附带密钥、网页内容或对话。检查失败沿用有效缓存或内置模型。自定义 API 不跟随更新。

## 试一次追问

在支持站点的一条 AI 回答里拖选「通货膨胀」，点击选区旁的「追问」，点击「解释一下」或「举个例子」，也可以输入自己的问题。

- 按住浮窗顶部标题栏拖动，双击标题栏恢复自动定位。收起后重新打开同一支线会保留手动位置。
- **Enter** 发送，**Shift + Enter** 换行。
- 在已完成的支线回答中再次选词，点「追问」进入下一层。点左上角箭头返回原来的阅读位置。已有消息或草稿的子支线会在回答里显示虚线，单击即可再次进入。每层独立保存草稿和历史，子层只引用选中回答的局部内容。
- 回答生成时，发送按钮会变成方块。点它停止当前回答，保留已显示的文字。生成中可预写下一问，待本轮结束后手动发送。意外断流会保留已收到的正文和草稿。尚无正文且没有新草稿时，原问题会回到输入框。停止前的处理仍可能计费。
- 点 **×** 或在追问框中按 **Esc** 收起。已有消息或草稿的选文会显示虚线，单击虚线打开，再单击同一处收起。拖选或双击选词仍可复制。刷新或切换对话会清空支线和虚线标记，保留 API 配置。原文被替换后标记可能失效。
- 如果没有出现入口，请确认选区在同一条 AI 回答内。自己的消息和输入框不会触发。安装或更新扩展后需要刷新网页。

## 回答排版

支持 Markdown 标题、引用、表格、链接、行内代码和代码块。长代码、宽公式和表格可以在浮窗内横向滚动。只格式化助手回答，问题保持原样。接入支持流式输出的服务后，回答会逐步显示。若服务直接返回普通 JSON，则一次显示全文。

## 权限与隐私

扩展仅在上述 11 个平台列入 manifest.json 的 HTTPS 顶层页面运行，包括豆包与 Kimi 的主域名和 www 地址，以及 kimi.moonshot.cn。点击追问时会读取选文和同一条回答前后各最多 480 个 UTF-16 码元的上下文。支线记录只在页面内存中保留，不写入主对话。模拟模式不发起模型请求。

API 模式下，发送问题或点击快捷提问会把选文、附近原文、问题和当前配置下该支线最近最多 6 轮历史直接发送至所选服务，按其价格计费，数据留存遵循该服务政策。切换配置不会转发此前的问答。已发出的请求可能在收起或移除密钥后完成。

密钥存放在本机 chrome.storage.local，仅限受信任的扩展上下文读取，不同步，无额外加密。请使用独立、限额密钥。扩展只在保存时请求对应 HTTPS 主机授权，不要将密钥交给不可信的服务。

浮窗与网页共享 DOM，样式隔离无法阻止页面脚本访问内容。请勿在浮窗中输入密钥等敏感信息。

## 开发与测试

扩展目录已包含渲染组件，可直接安装。修改 scripts/formatter.js 后运行 npm run build 重新生成渲染组件及第三方许可证。修改 `src/` 后，在扩展管理页重新加载扩展并刷新对应网站。

自动化测试需要 Node.js 20+ 和 npm。

```sh
npm ci
npx playwright install chromium --no-shell
npm test
```

默认测试在 Chromium 中加载扩展，使用固定页面检查选区、连续追问、草稿、滚动位置和关闭行为，不访问真实对话。API 测试使用临时预授权副本和假接口，不需要真实密钥。

可选在线测试使用独立临时浏览器，**会向 ChatGPT 发送一条通货膨胀示例问题**，再进行两轮本地模拟追问。截图保存在 `test-results/`。匿名访问限制和网页改版可能影响测试。

```sh
LIVE=1 node tests/live.mjs
```

## 项目文档

[版本记录](CHANGELOG.md) · [产品需求](docs/PROJECT.md) · [技术架构](docs/ARCHITECTURE.md) · [方案决策](docs/DECISIONS.md) · [验证进度](docs/PROGRESS.md) · [后续任务](docs/TASKS.md)

[隐私说明](PRIVACY.md#zh-cn) · [贡献指南](CONTRIBUTING.md#zh-cn) · [安全问题](SECURITY.md#zh-cn) · [MIT 许可证](LICENSE) · [第三方声明](src/THIRD_PARTY.txt)
