# Contributing to Better Interjections

[简体中文](#zh-cn)

Start with a small change that helps readers ask a question without losing their place. For a new host, permission, paid request or data destination, discuss the impact before implementing it.

1. Create a branch from main. Use Node.js 20+, run `npm ci`, then `npx playwright install chromium --no-shell`.
2. Load **src** as an unpacked Chrome extension. Reload the extension and refresh the chat page after edits. Edit scripts/formatter.js and run `npm run build` to regenerate the renderer and third-party notices.
3. Add a regression case with synthetic text. Run `npm test`. Check selection, copying, drafts and scroll position. Keep the ten UI languages and both READMEs in sync.
4. Open a pull request describing the change, tests and remaining limitations. Remove credentials, personal paths and private conversations from fixtures, logs and screenshots. Keep release archives out of Git.

Optional live test `LIVE=1 node tests/live.mjs` sends an example question to ChatGPT in a temporary browser and saves screenshots under test-results. It is excluded from the default suite.

For model changes, include official documentation, price comparisons and compatibility results. Increment the version in config/models.json. Keep endpoints and key links in the extension. Remote sync is disabled in v1.0.1. Publishing the repository does not enable it. See [Security](SECURITY.md) for private reports.

<a id="zh-cn"></a>

# 贡献指南

优先改进选词、追问和继续阅读的体验。新增主机、权限、付费请求或数据接收方前先讨论影响。

1. 从 main 创建分支。使用 Node.js 20+，依次执行 `npm ci` 和 `npx playwright install chromium --no-shell`。
2. 在 Chrome 加载 src，修改后重新加载扩展并刷新网页。修改 scripts/formatter.js 后执行 `npm run build` 生成渲染器和第三方声明。
3. 用虚构文本补回归用例，运行 `npm test`。检查选区、复制、草稿和阅读位置，同步十种语言及中英文 README。
4. 提交 PR 时写明改动、测试和局限。样例、日志和截图需去除凭据、个人路径和私人对话。不要提交安装包。

可选的 `LIVE=1 node tests/live.mjs` 会在临时浏览器向 ChatGPT 发送示例问题并将截图保存到 test-results。默认测试不执行它。

调整模型需提供官方资料、费用对比及兼容性验证，并递增 config/models.json 版本。接口地址和密钥入口保留在插件内。v1.0.1 关闭远程同步，公开仓库不会自动开启。安全问题请见[安全说明](SECURITY.md#zh-cn)。
