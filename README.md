# WaitWhat · 更好的插嘴

在 ChatGPT 的回答里选中文字，点「追问」打开独立浮窗。0.1.0 为本地模拟版，扩展不发起网络请求，无需 API Key。

## 在 Chrome 体验

1. 打开 `chrome://extensions/`，开启右上角「开发者模式」。
2. 点击「加载已解压的扩展程序」，选择本项目的 **src** 文件夹。若使用发布压缩包，先解压，选择直接含 manifest.json 的目录。加载后保留该目录。
3. 刷新已打开的 [ChatGPT](https://chatgpt.com/) 标签页。在一条回答里选中「梯度下降」，点击「追问」，输入「这个是什么意思？」再问「举个例子」。

Enter 发送，Shift+Enter 换行。点 × 或在输入框按 Esc 关闭，支线随即清空。「梯度下降」和「联邦学习」有示例讲解，其他选区会显示模拟提示。扩展不保存对话，页面脚本仍可能访问同页 DOM，请勿输入敏感信息。

## 开发

无需编译。修改 src 后在扩展管理页点重新加载，再刷新网页。Node.js 20+ 和 npm 环境可运行以下命令。

```sh
npm ci
npx playwright install chromium --no-shell
npm test
```

当前 Mac 已备好依赖，可直接运行 `node tests/browser.mjs`。如需在本机使用项目内 npm，运行 `node .tools/package/bin/npm-cli.js test`。

在线测试单独启用。运行 `LIVE=1 node tests/live.mjs` 会在隔离的临时浏览器中向 ChatGPT 提交一条关于联邦学习的示例问题，检查两轮模拟追问并在 test-results 保存截图。不使用个人浏览器配置。网络、页面变体和匿名访问限制可能影响结果。
