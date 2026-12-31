# <img src="src/icons/48.png" width="32" alt=""> 更好的追问

[English](README.md) · **简体中文**

**读 ChatGPT 的回答时，遇到没看懂的词？** 选中它，点「追问」，就能在原文旁边问清楚。收起浮窗，接着读刚才那一行。主对话和草稿都留在原处。

本地演示无需密钥。真实回答需要自备 API 密钥，服务商可能收费。

[下载 Chrome 扩展](https://github.com/Aumddd/Better-Follow-ups/releases/latest) · [隐私说明](PRIVACY.md#zh-cn) · [更新记录](CHANGELOG.md)

![读到涨薪与物价的关系时，选中「通货膨胀」，在浮窗里追问含义和生活中的例子。](docs/images/ask-zh-CN.gif)

本地演示 · [查看静态截图](docs/images/demo-zh-CN.png)

你可以在读 ChatGPT 回答时请 DeepSeek 解释一句话。解释里又遇到生词，也可以选中它继续追问，再逐层返回。

## 第一次安装

1. 打开[最新版本](https://github.com/Aumddd/Better-Follow-ups/releases/latest)，在 **Assets** 里下载 `Better-Follow-ups-*.zip`，解压到一个长期保留的文件夹。
2. 在 Chrome 地址栏打开 `chrome://extensions/`，开启右上角的「开发者模式」。
3. 点击「加载已解压的扩展程序」，选中直接包含 `manifest.json` 的文件夹。如果下载的是 **Source code**，选解压后的 **src** 文件夹。
4. 刷新已经打开的 AI 对话网页。工具栏里的扩展名称是 **Better Follow-ups**。

## 先试一遍，不用填密钥

找一段提到「通货膨胀」的 AI 回答，选中这四个字，点「追问」→「解释一下」。再输入「能举个生活中的例子吗？」按回车，就能看到上图的效果。模拟回答只准备了通货膨胀和购买力的例子，想问自己的问题，需要接入模型。

- **解释里还有看不懂的词？** 等回答结束，直接在浮窗里选词，再点「追问」。左上角的返回箭头能带你回到上一层，原来的草稿也会保留。
- **想先把原文读完？** 点 × 收起浮窗。原文下方会留下虚线，单击展开，再点一次收起。拖选复制照常使用。
- **浮窗挡住了下一行？** 拖动标题栏把它挪开，双击标题栏恢复自动定位。

刷新网页或切换主对话后，支线和虚线会一起清空。想保留的内容请提前复制，密钥和语言偏好不用重新设置。

## 接入自己的 AI

在哪个网站读，和找谁回答，可以分开选。比如你在 DeepSeek 网页上读到一段解释，也可以用 OpenAI 的模型追问。所有网站共用一套配置，登录网页版不会自动接入 API。

<img src="docs/images/settings-zh-CN.png" width="320" alt="中文设置页，已选 DeepSeek，可直接获取密钥并验证保存">

1. 点击 Chrome 工具栏里的 **Better Follow-ups**，在右上角选服务商。中国大陆时区默认推荐 DeepSeek，其他时区优先推荐 Gemini，可以手动切换。
2. 点击「获取 API Key」前往官网。拿到密钥后重新打开扩展，粘贴密钥。
3. 点「验证并保存」，按提示允许访问对应接口。预设里的地址和模型已经填好。

| 服务商 | 预设模型 | 官方入口 |
| --- | --- | --- |
| DeepSeek | `deepseek-flash` | [获取密钥](https://platform.deepseek.com/api_keys) |
| Gemini | `gemini-3.1-flash-lite` | [获取密钥](https://aistudio.google.com/apikey) |
| OpenAI | `gpt-4.1-mini` | [获取密钥](https://platform.openai.com/api-keys) |

其他兼容 Chat Completions 的服务可以选「自定义 API」，填写 HTTPS 基础地址、模型 ID 和密钥。只授权你信任的服务。

**费用和隐私**　发送追问时，选文、附近原文、问题和这条支线的近期消息会直接发给所选服务商，可能产生费用。密钥保存在本机，没有额外加密，仅在访问配置的接口时用于认证。[查看具体发送范围](PRIVACY.md#zh-cn)

## 支持哪些网站？

支持 ChatGPT、DeepSeek、豆包、Kimi、Gemini、Claude、千问、Qwen、腾讯元宝、Grok、智谱清言和 Perplexity。自动化测试在 12 种模拟站点结构中用鼠标拖选，检查入口是否遮住网页按钮，并校验 Kimi 的入口距离。测试页面不含登录状态，真实页面布局可能不同。

设置底部的地球按钮每点一次切换一种语言，支持简体中文、英语、日语、韩语、西班牙语、法语、德语、葡萄牙语、俄语和繁体中文。

<details>
<summary>选中文字后只看到网页自带的按钮怎么办？</summary>

先确认选区在同一条 AI 回答内。自己的消息和输入框不会触发追问。如果刚安装或更新过，检查扩展的网站访问权限，重新加载扩展，再刷新对话页。
</details>

<details>
<summary>验证成功了，为什么还不能回答？</summary>

验证只检查能否查询模型信息，无法确认余额或生成权限。点击「测试已保存的 API」可发送一条不含网页内容的短指令，可能消耗少量额度。移除密钥后会恢复模拟回答。
</details>

## 维护与使用许可

本项目在 GPT-6.3 Astra 的协助下开发完成。

这是一个按需维护的个人项目，没有固定更新计划。网站改版可能导致划词失效。反馈时请注明网站、Chrome 版本和用示例文字复现的步骤，避免附上密钥或私人对话。

项目采用 [MIT 许可证](LICENSE)，允许商用。分发副本或实质性部分时，请保留版权和许可声明。原版权声明沿用项目旧名 WaitWhat。渲染组件另有[第三方声明](src/THIRD_PARTY.txt)。

## 参与开发

直接加载 src 即可体验。运行测试需要 Node.js 20+ 和 npm。

```sh
npm ci
npx playwright install chromium --no-shell
npm test
```

[贡献指南](CONTRIBUTING.md#zh-cn) · [安全说明](SECURITY.md#zh-cn) · [技术架构](docs/ARCHITECTURE.md) · [开发进度](docs/PROGRESS.md) · [后续任务](docs/TASKS.md) · [MIT 许可证](LICENSE) · [第三方声明](src/THIRD_PARTY.txt)
