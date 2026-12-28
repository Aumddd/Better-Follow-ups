# Release notes · 版本记录

## v1.0.5 · Better Follow-ups

- Better Interjections is now Better Follow-ups. The README includes an inline language switch and recorded demos.
- 「更好的插嘴」更名为「更好的追问」。首页支持中英文页内切换，并加入操作动图。

## v1.0.4 · Keep the entry close to the selection

- Position checks now use the final on-screen coordinates, so viewport clamping cannot move the entry back over a native action. If there is no vertical space, the entry uses the nearest horizontal gap.
- 修复屏幕边缘处的定位：避让判断现在按最终可见坐标计算，避免按钮先移出屏幕、再被边界限制压回原生工具栏上。上下空间不足时改用选区两侧的空位。
- Regression fixtures assert proximity and no overlap across all 12 supported site URLs, including a selection at the top edge of the viewport. Fixtures are simulated; real signed-in pages still need user retesting.
- 回归覆盖 12 个适配站点的模拟页面，检查入口靠近选区且不遮挡原生按钮，并加入视口顶部选区场景。模拟页面通过，真实登录页面仍需实测。


## v1.0.3 · Keep the entry beside the selection

- Keep the Ask entry next to the selected text unless it actually overlaps a nearby native action. Check visible controls, including open shadow roots, and move to the nearest clear spot.
- 追问入口默认贴近选区，只有实际遮住网页操作时才移到最近空位，并检查开放式 Shadow DOM 中的可见控件。
- Regression fixtures cover all 12 site URLs, overlap, and Kimi distance. Real signed-in pages still need retesting after update.
- 回归覆盖 12 个站点 URL、按钮碰撞和 Kimi 入口距离。更新后仍需在真实登录页面复测。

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
