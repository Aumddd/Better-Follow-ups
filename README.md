# Better Interjections

**English** · [简体中文](README.zh-CN.md)

Select a phrase in an AI response and ask a question beside it. Close the panel to return to the same line. Your main conversation and draft stay in place.

![An early build showing two follow-up questions next to a ChatGPT response in Chinese](docs/images/preview.png)

## Install in Chrome

1. Download `Better-Interjections-*.zip` from the [latest release](https://github.com/Aumddd/Better-Interjections/releases/latest). Extract it to a folder you can keep.
2. Open `chrome://extensions/`, turn on **Developer mode** and click **Load unpacked**.
3. Choose the folder containing `manifest.json`. If you cloned the repository or downloaded its source, choose **src**.
4. Allow access to the sites you use and refresh any open chat tabs.

No build or account is required for the local demo. Releases are currently available to repository collaborators.

## Try it

Select **inflation** in an assistant response, click **Ask**, then **Explain this**. The demo uses canned replies. To get live answers, connect a provider below.

- Press **Enter** to send or **Shift + Enter** for a new line. Click the square to stop a streaming answer. You can type your next question while you wait.
- Select text in a completed answer to ask a nested question. The back arrow returns to the parent branch. Each branch keeps its own draft and history.
- Drag the header to move the panel. Double-click it to reset the position.
- Press **Esc** in the panel or click **×** to close it. A dashed underline marks branches with messages or drafts. Click it to reopen or close the branch. Dragging to copy still works.
- Refreshing or switching conversations clears branches and marks. If **Ask** is missing, select text within one assistant response, outside the input box. A rewritten response may lose its marks.

Answers support Markdown, code blocks, tables and math. Wide content scrolls inside the panel. Compatible services stream responses, while regular JSON responses appear all at once.

## Connect a model (optional)

Open Better Interjections in the Chrome toolbar. Select a provider, follow the API key link, then reopen WaitWhat and paste your key. Click **Verify and save** and grant access to the API host.

| Provider | Built-in model | Get a key |
| --- | --- | --- |
| DeepSeek | `deepseek-flash` | [DeepSeek Platform](https://platform.deepseek.com/api_keys) |
| Gemini | `gemini-3.1-flash-lite` | [Google AI Studio](https://aistudio.google.com/apikey) |
| OpenAI | `gpt-4.1-mini` | [OpenAI Platform](https://platform.openai.com/api-keys) |

The initial suggestion uses the local time zone, with browser language as a fallback. Mainland China time zones default to DeepSeek, others to Gemini. Change providers at any time. Switching clears unsaved keys. Your saved provider stays active until you save a replacement.

Verification checks model access. The optional test sends a short prompt and may incur charges. For a custom Chat Completions service, enter its HTTPS base URL, model ID and Bearer key. The first question tests the connection. Remove the saved key to return to the demo.

**One provider serves all supported sites.** Sending a question shares the selection, surrounding text, question and recent branch history with that provider. API usage may cost money. Keys are stored locally without additional encryption. See [Privacy](PRIVACY.md) before sending sensitive content. This private build uses bundled models with remote updates disabled.

## Sites and languages

ChatGPT, DeepSeek, Doubao, Kimi, Gemini, Claude, Qianwen (including Qwen), Tencent Yuanbao, Grok, Zhipu Qingyan and Perplexity. Tests use saved page structures. Live layouts and signed-in views can differ.

Click the globe in settings to cycle through Simplified Chinese, English, Japanese, Korean, Spanish, French, German, Portuguese, Russian and Traditional Chinese. The first launch follows your browser language and falls back to English. Changing languages affects future answers and leaves your provider unchanged.

## Development

Use Node.js 20+ and npm. The extension ships with its renderer built.

```sh
npm ci
npx playwright install chromium --no-shell
npm test
```

The default suite uses local fixtures and simulated APIs. See [Contributing](CONTRIBUTING.md) for builds, the optional live test and model updates.

[Changelog](CHANGELOG.md) · [Architecture](docs/ARCHITECTURE.md) · [Roadmap](docs/TASKS.md) · [Security](SECURITY.md) · [MIT license](LICENSE) · [Third-party notices](src/THIRD_PARTY.txt)
