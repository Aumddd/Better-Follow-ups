# <img src="src/icons/48.png" width="32" alt=""> Better Follow-ups

[![Release](https://img.shields.io/github/v/release/Aumddd/Better-Follow-ups)](https://github.com/Aumddd/Better-Follow-ups/releases/latest) · [![Checks](https://github.com/Aumddd/Better-Follow-ups/actions/workflows/checks.yml/badge.svg)](https://github.com/Aumddd/Better-Follow-ups/actions/workflows/checks.yml) · [MIT](LICENSE) · Chrome extension · 10 languages

<details name="language">
<summary><strong>简体中文</strong> · 点击展开或收起</summary>

## 更好的追问

[中文版独立链接](README.zh-CN.md)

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

</details>

<details name="language" open>
<summary><strong>English</strong></summary>

**Stuck on a phrase halfway through a ChatGPT or Claude answer?** Select it and click **Ask**. Close the side conversation and pick up on the same line. Your main chat and unsent draft stay intact.

Try the local demo without a key. Live answers require your own API key and may incur charges.

[Download for Chrome](https://github.com/Aumddd/Better-Follow-ups/releases/latest) · [Privacy](PRIVACY.md) · [Release notes](CHANGELOG.md)

![A reader selects “inflation” in an answer about pay raises, then asks for a definition and a grocery example in the floating panel.](docs/images/ask-en.gif)

Local demo · [View a still screenshot](docs/images/demo-en.png)

Reading a ChatGPT answer? Ask DeepSeek about one sentence. If the explanation raises another question, select a phrase in it and ask again. Go back one level at a time.

## Install in Chrome

1. Download `Better-Follow-ups-*.zip` from the [latest release](https://github.com/Aumddd/Better-Follow-ups/releases/latest). Unzip it somewhere permanent.
2. Open `chrome://extensions/`, turn on **Developer mode**, then choose **Load unpacked**.
3. Select the folder containing `manifest.json`. If you downloaded the source code, select **src**.
4. Refresh your open AI chat tabs.

## Try the demo without a key

Find an answer that mentions **inflation**. Select the word and choose **Ask → Explain this**. Type “Can you give me an example?” and press Enter. The demo uses local, prewritten answers about inflation and purchasing power. Connect a model below for other topics.

| While reading | What to do |
| --- | --- |
| A second term needs explaining | Select text in a finished side answer and click **Ask** again. Use the back arrow to return to your first question. |
| The panel covers a sentence | Drag the header. Double-click it to restore automatic placement. |
| You want to come back later | Press **Esc** inside the panel. Click the dashed underline to reopen it, or click again to close. |
| You need a moment to read | Stop a streaming answer with the square button. The text already received stays visible. |

**Branches last for the current conversation on this page.** Refreshing or switching chats clears them. Your provider settings stay on this device.

## Get live answers

**You choose which model sees the question.** For example, you can read a ChatGPT answer and ask Gemini about one sentence. The extension uses the same provider across sites. A website login does not connect its API.

<img src="docs/images/settings-en.png" width="320" alt="Extension settings with Gemini selected, a key link and an empty API key field">

1. Open **Better Follow-ups** in the Chrome toolbar and pick a provider.
2. Follow the key link. Return to the extension and paste your key.
3. Choose **Verify and save** and allow access to the provider's API host.

| Provider | Preset model | Key management |
| --- | --- | --- |
| Gemini | `gemini-3.1-flash-lite` | [Google AI Studio](https://aistudio.google.com/apikey) |
| DeepSeek | `deepseek-flash` | [DeepSeek Platform](https://platform.deepseek.com/api_keys) |
| OpenAI | `gpt-4.1-mini` | [OpenAI Platform](https://platform.openai.com/api-keys) |

For a compatible Chat Completions endpoint, choose the custom option and supply the HTTPS base URL, model ID and Bearer key. Only use a host you trust.

**Before you send** — API calls may cost money. The provider receives the selection, nearby text, your question and recent messages in that branch. Your key stays in local extension storage without additional encryption and is sent to the configured API for authentication. [See exactly what is shared](PRIVACY.md).

## Compatibility

Supports ChatGPT, Claude, Gemini, DeepSeek, Grok, Perplexity, Kimi, Doubao, Qianwen, Qwen, Tencent Yuanbao and Zhipu Qingyan. Regression tests drag-select text in 12 simulated site layouts, check overlap with native actions, and keep the entry close to the selection. Real signed-in pages may behave differently.

Use the globe in settings to cycle through English, Japanese, Korean, Spanish, French, German, Portuguese, Russian, Traditional Chinese and Simplified Chinese.

<details>
<summary>Why don't I see Ask?</summary>

Select text within one assistant answer. User messages and input fields are excluded. After installation or an update, reload the extension, check site access and refresh the chat page.
</details>

<details>
<summary>My key verified. Why did the first question fail?</summary>

Verification checks access to model information. It cannot confirm available credit or successful generation. The optional test sends a short prompt without page text and may be billed. Removing the key returns you to Demo mode.
</details>

## Maintenance and reuse

This project was developed with assistance from GPT-6.3 Astra.

This is a personal project with no scheduled releases. Site changes may break text selection. If you report a problem, include the site, Chrome version and steps using sample text. Leave out keys and private conversations.

The [MIT license](LICENSE) permits commercial use. Keep the copyright and permission notices when redistributing copies or substantial portions. The original copyright notice uses the project's former name, WaitWhat. The renderer has [separate notices](src/THIRD_PARTY.txt).

## Contribute

The renderer is already bundled. Run the tests locally with Node.js 20+ and npm.

```sh
npm ci
npx playwright install chromium --no-shell
npm test
```

[Contributor guide](CONTRIBUTING.md) · [Security](SECURITY.md) · [Architecture](docs/ARCHITECTURE.md) · [MIT license](LICENSE) · [Third-party notices](src/THIRD_PARTY.txt)

</details>
