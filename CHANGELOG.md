# Release notes · 版本记录

## v1.0.6 · Branch arrow icon · 分支箭头图标

- **English** — A new branch arrow replaces the default letter in the Chrome toolbar and extension manager. Four sizes are bundled.
- **简体中文** — Chrome 工具栏和扩展管理页使用新的分支箭头图标，内置四种尺寸。

## v1.0.5 · Better Follow-ups · 更好的追问

- **English** — Rename Better Interjections to Better Follow-ups. Switch README languages in place and watch recorded demos.
- **简体中文** — 「更好的插嘴」更名为「更好的追问」。首页支持中英文原地切换，新增操作动图。

## v1.0.4 · Viewport edges · 屏幕边缘定位

- **English** — Check collisions after fitting the button into the viewport. Try side positions when vertical space is limited. Tested on 12 simulated layouts including the top edge.
- **简体中文** — 按最终可见坐标检查碰撞，上下空间不足时尝试左右空位。已验证 12 种模拟布局，包含视口顶部场景。

## v1.0.3 · Nearby controls · 就近避让

- **English** — Keep Ask close to the selection and check visible controls in open shadow roots. Tested on 12 simulated layouts.
- **简体中文** — 入口贴近选区，遇到遮挡时避让，兼容开放式 Shadow DOM。已在 12 种模拟布局验证。

## v1.0.2 · Answer detection · 回答识别

- **English** — Use semantic message attributes when site-specific class names change. Tested on simulated pages.
- **简体中文** — 站点类名变化时，尝试通过消息角色等语义属性识别回答。已在模拟页面验证。

## v1.0.1 · Selection compatibility · 划词兼容

- **English** — Check for conflicts with native actions using drag selection on 12 simulated layouts.
- **简体中文** — 调整入口定位，避开网页操作按钮。在 12 种模拟布局中验证拖选和重叠情况。

## v1.0.0 · First stable release · 首个正式版

- **English** — Ask nested questions without losing your place. Supports 11 chat platforms, ten languages, local demos, streaming, Markdown and math. Released under MIT. API calls may cost money.
- **简体中文** — 在 11 个平台原地追问、逐层返回，支持十种界面语言、本地演示、流式回答、Markdown 和公式。采用 MIT 许可证，使用 API 可能产生费用。

## v0.9.6 · Consistent naming · 统一扩展名称

- **English** — Keep the English extension name in all languages and update repository links.
- **简体中文** — 扩展名称统一显示英文，界面语言仍可切换。同步更新仓库链接。

## v0.9.5 · Better Interjections · 更好的插嘴

- **English** — Rename WaitWhat to Better Interjections in the extension, settings and packages. Keep permissions and settings.
- **简体中文** — WaitWhat 更名为 Better Interjections（更好的插嘴）。同步更新设置页与安装包名称，保留原有配置和权限。

## v0.9.4 · Open source preparation · 开源准备

- **English** — Add bilingual documentation, MIT and third-party notices. Remote model sync remained off.
- **简体中文** — 补充中英文首页、隐私、安全与贡献说明。安装包附 MIT 许可证和第三方声明，远程模型同步保持关闭。

## v0.9.3 · Model catalog · 模型目录

- **English** — Validate catalog versions and fall back safely. Remote checks stay disabled. Custom models and active requests are unaffected.
- **简体中文** — 加入模型配置表、版本校验、后台检查与失败回退。私有版关闭远程请求，默认模型不变。 更新仅适用于预设模型，保留自定义配置和进行中的请求。没有新增权限或设置项。

## v0.9.2 · Provider presets · 服务商预设

- **English** — Suggest DeepSeek or Gemini using local time zone information. Switch to OpenAI or a custom endpoint. Presets fill model and endpoint details and validate before replacing saved settings.
- **简体中文** — 中国大陆时区默认推荐 DeepSeek，其他地区推荐 Gemini。设置右上角可切换 OpenAI 或自定义接口。 预填模型和地址，密钥链接随服务商切换。保存预设时检查模型信息，原配置保留到验证成功。无密钥仍可模拟。 地区判断在本地完成，服务商选择独立于界面语言。

## v0.9.1 · Localized demos · 本地化与日常示例

- **English** — Localize Chrome metadata, prompts, tests and demo replies across ten languages. Try inflation and purchasing power with everyday shopping examples.
- **简体中文** — Chrome 扩展名称和简介随浏览器语言显示。插件内的语言选择同步应用到模型指令、上下文字段、测试请求与模拟回答。 调整十种语言的快捷提问、设置与状态提示。模拟模式改用通货膨胀和购买力，以日常购物举例。

## v0.9.0 · Language switch · 语言切换

- **English** — Use the globe to switch languages and save the choice locally. Open panels update without losing drafts or keys. Future replies use the selected language without a translation service.
- **简体中文** — 设置底部一个地球按钮循环切换语言，首次跟随浏览器，手动选择自动保存在本机。 已打开的追问浮窗同步更新。保留问题草稿、已输入的密钥和原有消息。 后续模型请求使用选定的默认回答语言，无额外翻译请求。

## v0.8.0 · More chat platforms · 扩大平台支持

- **English** — Add Qianwen, Qwen, Tencent Yuanbao, Grok, Zhipu Qingyan and Perplexity. Review new site permissions. The configured provider receives selected text, context and recent branch messages.
- **简体中文** — 初步适配千问（含 Qwen）、腾讯元宝、Grok、智谱清言与 Perplexity。更新时请确认 Chrome 的新增网站访问权限。 追问继续共用现有 API 配置。启用 API 后，提交时会把选文、附近内容与当前支线近期历史发送给选定服务。 全部 11 个平台通过固定页面回归。真实账号下的回答结构和菜单仍待验证。

## v0.7.1 · DeepSeek underlines · 修复虚线点击

- **English** — Handle intercepted clicks and extend the clickable area below the underline while preserving double-click selection.
- **简体中文** — 兼容消息容器拦截点击的情况，扩大虚线下沿点击范围，保留双击选词。

## v0.7.0 · Five more chat sites · 新增五个站点

- **English** — Add initial support for DeepSeek, Doubao, Kimi, Gemini and Claude. Chrome may request site access. All sites share the API provider, which receives selected text and context. Tested on fixtures only.
- **简体中文** — 新增 DeepSeek、豆包、Kimi、Gemini、Claude 网页端初版适配，保留 ChatGPT。 六个平台共用插件中的 API 设置。提交后选文及局部上下文发往所选服务。 更新时 Chrome 可能要求确认新增网站权限。新增站点已通过固定页面测试，登录后的实际回答仍需验证。

## v0.6.1 · Drafts during streaming · 生成时编辑草稿

- **English** — Draft the next question while reading. Keep partial replies and drafts after interruptions, reuse rendered paragraphs and support fenced math.
- **简体中文** — 生成时可以提前写下一问，结束后手动发送。断流保留已收到的回答和新草稿。 流式更新复用未变化的开头段落，结束时保留已渲染的回答。 支持 math 围栏公式和部分单侧带空格的行内公式。

## v0.6.0 · Return to nested answers · 重开子支线与停止生成

- **English** — Reopen nested branches with drafts and scroll positions intact. Stop generation and keep the partial answer or recover the question. Improve quoted emphasis and inline math.
- **简体中文** — 在支线里单击虚线，回到对应的子支线。逐层返回时恢复草稿、正文滚动位置和代码、表格、公式的横向位置。 生成时点击发送位置的方块停止当前请求。保留收到的文字，尚无正文则恢复问题。 改善中文与英文引号混排时的加粗，以及带空格的行内公式显示。

## v0.5.4 · Chinese emphasis · 中文加粗

- **English** — Fix bold text next to Chinese quotes and parentheses. Preserve code, escaped asterisks and incomplete markup.
- **简体中文** — 修复中文引号、括号等标点紧邻汉字时双星号直接显示的问题。保留代码、转义星号和未闭合标记的原文。

## v0.5.3 · Math commands · 数学命令兼容

- **English** — Handle some missing or doubled backslashes while preserving valid formulas, code and matrix rows.
- **简体中文** — 兼容部分反斜杠重复或缺失的数学命令。保留标准公式、代码和矩阵换行，继续支持长公式横向滚动。

## v0.5.2 · Formula spacing · 公式间距

- **English** — Remove stray vertical scrollbars and make room for subscripts and superscripts. Wide formulas still scroll horizontally.
- **简体中文** — 消除公式右侧多余的竖向滚动条，为上下标留出空间，保留长公式的横向滚动。

## v0.5.1 · Toggle with a click · 单击虚线收起

- **English** — Click the same underline to close or reopen a branch at its last level with its draft intact. Drag selection, double-click and copy still work.
- **简体中文** — 再次单击同一处虚线即可收起浮窗。重开时保留当前追问层级和草稿。拖选、双击选词和复制沿用浏览器原有操作。

## v0.5.0 · Streaming and nested questions · 流式回答与嵌套追问

- **English** — Read streaming or JSON replies, select text in a finished reply to go deeper, and go back one level at a time. Refreshing clears branches. The optional API test requests only “OK” and may incur a charge.
- **简体中文** — 支持边生成边阅读，普通 JSON 回答仍可显示。断流后保留问题。 在已完成的回答中继续选词，点击追问进入下一层，用箭头逐层返回。刷新页面清空全部支线。 在工具栏设置中测试已保存的 API。每次仅发送「只回复 OK」，可能产生少量费用。

## v0.4.1 · Simpler header · 精简浮窗

- **English** — API settings moved to the Chrome toolbar. The panel keeps its model label, close button and draggable header.
- **简体中文** — 移除追问浮窗中的 API 设置按钮。保留模型提示、收起按钮和标题栏拖动。需要配置密钥时，从 Chrome 工具栏打开 WaitWhat。

## v0.4.0 · Markdown and math · 富文本与公式

- **English** — Render Markdown, code, tables and LaTeX after the reply finishes. Long replies start at the top. Wide tables and code scroll horizontally. Try asking for the gradient descent update formula in demo mode.
- **简体中文** — 支线回答支持标题、强调、列表、引用、表格、代码块、链接与常用 LaTeX 数学公式。 长回答从开头阅读，宽表格和代码块可横向滚动。保留原有划词方式。 模拟模式选中「梯度下降」，提问「写出更新公式」即可体验。回答仍在完整返回后展示。

## v0.3.1 · Key shortcut · 密钥入口

- **English** — Open settings from the panel without losing your draft. A shortcut leads to DeepSeek’s key management page. Enter keys only in settings.
- **简体中文** — 在浮窗右上角点击「API 设置」打开独立设置页，支线草稿会保留。点击「获取 DeepSeek API Key ↗」进入官方密钥管理页。请勿把密钥粘贴到聊天框。

## v0.3.0 · API connections · 接入模型

- **English** — Connect DeepSeek Flash or a compatible API, or keep using the local demo. Requests send selected text, nearby context and recent branch messages to the provider and may cost money. Keys are stored locally without encryption.
- **简体中文** — 支持 DeepSeek Flash 和自定义兼容接口。点击插件图标配置密钥，未配置时保留本地模拟。API 模式会把选文、附近原文和近期支线消息发给所选服务，可能产生费用。密钥未加密保存在本机。

## v0.2.1 · Draggable panel · 浮窗拖动

- **English** — Drag the header to move the panel or double-click to reset it. Each branch remembers its position within the viewport. This demo clears branches on refresh or chat changes.
- **简体中文** — 按住标题栏即可拖动，双击恢复自动定位。收起后重开同一支线会记住位置，缩小窗口时浮窗会留在视口内。 本地模拟模式下，刷新或切换对话会清空记录。

## v0.2.0 · Quick questions · 快捷提问与支线恢复

- **English** — Open a side panel, ask for an explanation or example, and click the underline to restore the conversation and draft. This demo clears branches on refresh or chat changes.
- **简体中文** — 追问窗口优先使用正文侧边空白。可点「解释一下」或「举个例子」，收起后点击原文虚线恢复支线和草稿。 本地模拟模式下，刷新或切换对话会清空记录。

## v0.1.0 · First local demo · 本地演示初版

- **English** — Select text in a ChatGPT answer and ask follow-ups in a floating panel. Replies are local examples. Closing the panel clears the conversation.
- **简体中文** — 在 ChatGPT 回答里划词，在浮窗内连续追问。回答来自本地示例，无需密钥，关闭即清空。
