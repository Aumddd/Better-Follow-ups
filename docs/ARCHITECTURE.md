# 1.0.0 技术架构

- src/manifest.json 仅匹配 ChatGPT、DeepSeek、豆包、Kimi、Gemini、Claude、千问（含 Qwen）、元宝、Grok、智谱清言和 Perplexity 的指定 HTTPS 顶层页面。设置弹窗和后台工作线程共享 api.js。storage 权限保存本地配置，HTTPS 主机权限按需申请。
- content.js 等待选区稳定 65 毫秒，按 Range 的首尾校验同一条回答。支持 data-message-author-role、data-message-role 的 assistant 值和 data-assistant-markdown-root。也会检查 data-turn、分离的发言标题和 Markdown 正文。无法确定发言者时，在对话页面回退到局部段落或选区所在元素，跳过可识别的用户消息和编辑区。依赖站点 DOM，改版时先核查这些标记。
- 点击入口才从本条消息截取选区前后各最多 480 个 UTF-16 码元。选文、上下文、支线历史只留在内存。mock.js 按术语、问题和轮次返回预设文本，用 240 毫秒延时模拟等待。
- 开放式 Shadow DOM 隔离样式，不构成保密边界。选文和用户输入通过 textContent 写入。助手回答使用随包提供的 markdown-it 和 KaTeX 渲染为 HTML 和 MathML。关闭原始 HTML、远程图片和受信任 TeX 指令，链接只允许 HTTP(S)。支线历史保留源文本。浮窗固定定位，优先使用右侧 280–370 像素的空白，其次左侧，再按上下空间定位，历史内部滚动。聚焦使用 preventScroll，不回写主页面滚动位置。收起保留 Range、草稿、历史和滚动位置。marks.css 配合 CSS Custom Highlight 绘制虚线，按点击坐标匹配 Range。单击等待 300 毫秒，期间再次按下或产生选区则取消。按根支线判断收起或重开。离开页面或路径变化时清空支线，已发出的请求不保证取消。
- tests/browser.mjs 在真实 Chromium 中加载扩展，拦截页面请求并返回固定 HTML。tests/live.mjs 独立验证在线页面，不由默认测试触发。
- 标题栏通过 Pointer Events 捕获拖动。手动坐标和宽度仅在当前支线内存中保留，place 按视口限制位置，双击标题栏清除手动坐标。

- settings.html / settings.js 管理可选密钥，chrome.storage.local 限制 TRUSTED_CONTEXTS。DeepSeek 保存时 GET /models，Gemini 与 OpenAI 查询 /models/{id}，自定义兼容地址首次提问验证。worker.js 从 manifest 的 matches 提取精确来源，仅接收这些站点顶层扩展脚本的消息，按本机配置 POST /chat/completions，不跟随重定向。选文、上下文与最近 12 条同配置历史由内容脚本组装，配置 ID 用于防止换源误发。对话请求 90 秒超时，不自动重试。
- API 设置仅从 Chrome 工具栏的扩展弹窗打开。密钥入口由 api.js 的服务商预设决定，使用新标签页并隔离 opener，不传选文或配置。

- 每次追问创建独立的 runtime.Port。后台解码 SSE，逐段转发正文，浮窗约每 55 毫秒更新一次。收到结束标志后提交完整回答，意外断流保留已有正文，无正文时优先保留新草稿，否则恢复原问题。普通 JSON 可直接显示。设置页测试共享请求函数，仅提交一条固定用户消息。
- 在 Shadow DOM 的完整助手回答中按消息位置、字符偏移和选文区分子支线。每层独立维护上下文、滚动位置、草稿和历史，复用同一浮窗。刷新清空整棵支线。
- scripts/formatter.js 仅在公式渲染阶段处理白名单命令。缺失反斜杠时要求至少两个不同命令且含明确运算符。跳过文本命令和矩阵环境，不改写传给后续对话的原始回答。
- Markdown 行内规则 han_strong 允许汉字与指定标点之间的双星号双向配对，交由 markdown-it 完成嵌套与配对，不改写原文。
- 重新打开支线时按消息序号、UTF-16 偏移和原文重建 Range。Shadow DOM 内用独立的 waitwhat-reply 高亮，单击进入对应子层。关闭时清理高亮，记录日志纵向和各横向滚动容器的偏移。后台返回时保留离开的阅读位置。
- 停止生成只断开当前支线的 Port，后台 onDisconnect 触发 AbortController。收到的片段作为本轮回答保留，空回答恢复输入，不自动重试。收起浮窗不会主动停止。

- 生成中允许编辑草稿，pending 阻止重复发送。每次解析累计文本后复用未变化的前缀节点，只替换变化处及后续内容。生成结束复用最后一行，断流片段保留在当前支线历史。

- 新增站点采用专用回答容器及明确的助手角色属性，排除用户消息、输入区和导航，不使用 ChatGPT 的段落回退。路径或常见会话 ID 参数变化时清空支线。网页来源与 API 服务互相独立。

- i18n.js 为设置、内容脚本和后台共享的本地词表。受信任的扩展页面读写 storage.local.language。后台通过 mode 返回当前语言，并在设置变更后仅广播语言代码。模型语言随现有系统提示发送，不上传语言配置文件，不调用翻译服务。
- Chrome 通过 _locales 加载名称和简介，默认英语，葡萄牙语覆盖 pt_BR 和 pt_PT。插件手动切换仅影响运行时。i18n.js 按语言提供模型指令、引用字段名、测试指令和模拟文本。tests/locales.mjs 离线验证文案与请求体，发布包包含 _locales。

- preferred 保存设置页上次选择，config 保存唯一生效配置。切换时不复用旧密钥。旧配置按 URL 和模型识别。时区与浏览器语言仅用于首次推荐，不读取 IP。Gemini 走 Google 的 OpenAI 兼容路径，DeepSeek 专有参数不会发往其他域。

## 模型目录

src/models.js 的 syncModels 默认关闭。未来如启用同步，worker 处理请求时异步检查固定 GitHub Raw 地址，间隔至少 24 小时，超时 5 秒，上限 4096 字节。只接受完整的三家预设、严格字段和递增版本号。storage.local 单独保存 catalog 和 lastCheck，读取缓存时重新校验。设置页打开时和后台每次请求时解析模型，保留配置 ID 和历史。内置版本由 bundledVersion 标记，接口及密钥入口固定在 api.js。

- v1.0.1 的选区入口在选区附近搜索可见按钮。存在网页原生操作时优先让出左右空间，空间不足时移到操作控件上方或下方。固定站点 fixtures 通过拖选和边界框交集断言回归。

- v1.0.2 在各站点专属回答选择器外，支持通用 assistant role、author、testid 与 assistant-message 属性作为回退。

- v1.0.3 入口位置默认基于选区。nearbyControls 只收集选区邻近、可见、可交互控件并递归扫描开放式 Shadow DOM。avoidNativeOverlap 仅处理发生碰撞的控件，按屏幕内距离选择空位。

- v1.0.4 先将入口候选位置限制在视口内，再执行控件碰撞检查，保证检查结果对应最终可见坐标。视口边缘没有垂直空间时，比较选区左右的候选位。扫描网页控件时跳过插件自身的按钮，避免 Shadow DOM 控件被误识别为原生操作。
