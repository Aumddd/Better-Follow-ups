# Release notes · 版本记录

## v1.0.2 · Semantic answer detection

- Added fallback detection for common semantic assistant role and test attributes when site-specific class names change.
- 补充常见 AI 回答语义属性识别，站点 class 改名时仍可定位回答。
- Verified using simulated fixtures across all supported hosts. Real signed-in layouts still need user-page feedback.
- 已用全部适配站点的模拟结构回归。真实登录页面仍需根据反馈复核。

## v1.0.1 · Selection and layout compatibility

- Reworked the selection entry positioning to avoid nearby native AI actions. Regression fixtures now drag-select text across 12 supported site layouts and check for button overlap.
- 重新整理选区入口定位，避开周围 AI 网页自带的操作按钮。新增 12 种站点结构的鼠标拖选和按钮重叠回归。
- Site fixtures are simulated. Signed-in site layouts can still differ.
- 站点页面为模拟结构，真实登录页面可能不同。

## v1.0.0 · Better Interjections

- Select text in an AI reply to start a side conversation. Ask nested questions and return to your reading position.
- Try the local demo or connect your own API. Supports streaming, Markdown, math, 11 chat platforms and 10 interface languages.
- Download Better-Interjections-1.0.0.zip, unzip it, then use Developer mode → Load unpacked in Chrome extensions. Refresh your chat tabs.

- 选中 AI 回答中的文字即可原地追问，支持多层追问和返回原文。
- 支持本地演示、自带 API、流式回答、Markdown 和公式。适配 11 个平台及 10 种界面语言。
- 采用 MIT 许可证。默认使用本地演示，接入 API 后服务商可能收费。
