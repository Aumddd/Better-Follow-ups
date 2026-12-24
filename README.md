# WaitWhat · 更好的插嘴

在 ChatGPT 长回答中遇到陌生概念时，选中文字，点击「追问」，在原文旁边继续问。关闭浮窗后接着读，主对话和输入框里的草稿保持原样。

**v0.2.0 是交互原型，使用本地模拟回答。** 无需 API Key。「梯度下降」和「联邦学习」有预设讲解，其他选文会显示模拟提示。尚未接入真实模型。

![早期版本在 ChatGPT 回答中对梯度下降进行两轮追问](docs/images/preview.png)

## 安装到 Chrome

1. 在本仓库点击 **Code → Download ZIP**，解压到准备长期保留的位置。已克隆仓库可跳过这一步。
2. 在 Chrome 地址栏打开 `chrome://extensions/`，开启右上角「开发者模式」。
3. 点击「加载已解压的扩展程序」，选择仓库里的 **`src` 文件夹**，其中直接包含 `manifest.json`。
4. 刷新已打开的 [ChatGPT](https://chatgpt.com/) 标签页。

如果拿到的是单独的 `WaitWhat-0.2.0.zip` 插件包，解压后直接选择含有 `manifest.json` 的目录。加载后请保留该目录。

## 试一次追问

在 ChatGPT 的一条回答里拖选「梯度下降」，点击选区旁的「追问」，点击「解释一下」或「举个例子」，也可以输入自己的问题。

- **Enter** 发送，**Shift + Enter** 换行。
- 点 **×** 或在追问框中按 **Esc** 收起。已有消息或草稿的选文会显示虚线，点击原文即可恢复。刷新、切换对话或原文被替换后可能丢失记录。
- 如果没有出现入口，请确认选区在同一条 AI 回答内。自己的消息和输入框不会触发。安装或更新扩展后需要刷新网页。

## 权限与隐私

扩展仅在 `https://chatgpt.com/*` 的顶层页面运行。点击追问时会读取选文和同一条回答前后各最多 480 个 UTF-16 码元的上下文。支线记录只在内存中保留，扩展不发起网络请求，也不写入主对话。

浮窗与网页共享 DOM，样式隔离无法阻止页面脚本访问内容。请勿在浮窗中输入密钥等敏感信息。

## 开发与测试

扩展采用 Manifest V3 和原生 JavaScript，无需编译。修改 `src/` 后，在扩展管理页重新加载扩展并刷新 ChatGPT。

自动化测试需要 Node.js 20+ 和 npm。

```sh
npm ci
npx playwright install chromium --no-shell
npm test
```

默认测试在 Chromium 中加载扩展，使用固定页面检查选区、连续追问、草稿、滚动位置和关闭行为，不访问真实对话。

可选在线测试使用独立临时浏览器，**会向 ChatGPT 发送一条联邦学习示例问题**，再进行两轮本地模拟追问。截图保存在 `test-results/`。匿名访问限制和网页改版可能影响测试。

```sh
LIVE=1 node tests/live.mjs
```

## 项目文档

[版本记录](CHANGELOG.md) · [产品需求](docs/PROJECT.md) · [技术架构](docs/ARCHITECTURE.md) · [方案决策](docs/DECISIONS.md) · [验证进度](docs/PROGRESS.md) · [后续任务](docs/TASKS.md)
