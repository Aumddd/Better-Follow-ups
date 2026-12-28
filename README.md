# Better Interjections

**English** · [简体中文](README.zh-CN.md)

A Chrome extension for asking side questions while you read an AI response. Select a phrase, click **Ask**, and keep reading from the same line when you're done. Your main chat and unsent draft stay intact.

[Download for Chrome](https://github.com/Aumddd/Better-Interjections/releases/latest) · [Privacy](PRIVACY.md) · [Release notes](CHANGELOG.md)

![A reader selects “inflation” in an answer about pay raises, then asks for a definition and a grocery example in the floating panel.](docs/images/demo-en.png)

*The extension running on a sample conversation in Demo mode.*

## Install in Chrome

1. Download `Better-Interjections-*.zip` from the [latest release](https://github.com/Aumddd/Better-Interjections/releases/latest). Unzip it somewhere permanent.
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

1. Open **Better Interjections** in the Chrome toolbar and pick a provider.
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
