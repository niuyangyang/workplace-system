# DESIGN-meeting.md · 会议室预约详情页（方向 A · 主检查台 Master-Detail）

> 2026-10-08 用户在四方向预览中选定 A（拨盘：视觉冒险度 4 / 动效强度 4 / 信息密度 6）。
> 本文件是预约页重设计的唯一事实源；改风格先改这里，再改代码。

## 1. 视觉主题与氛围
亮色冷灰的安静高效工具。白卡 + 发丝线 + 大量 tabular 数字；信息一目了然，零弹窗。
气质关键词：主检查台、左看右填、一切在主视图内完成。

## 2. 色板与角色
- 画布 `#f6f7f9`，卡面 `#ffffff`，主文字 `#1c2333`，次要 `#5b647a`，弱化 `#9aa3b2`，边框 `#e6e9f0`
- 唯一重音：品牌 teal `#0FB5A0`（选中区间、主按钮、关键强调）；hover 深 `#0da392`
- 已约块：中性 `#e9edf3` 底 + `#3f4756` 字（低干扰，不用 teal——teal 只属于"我的选择"）
- 语义色仅 RSVP：绿 `#16a34a` / 橙 `#c98a00` / 红 `#ef4444`
- 禁：AI 紫蓝渐变、纯黑 #000、外发光

## 3. 排版规则
- 中文系统栈；层级靠字重 400/500/600，不靠字号砸
- 所有时间/数字 `tabular-nums`；时间刻度用 ui-monospace
- 标题 16px/600 tracking -0.2px；正文 14px；标签 12px/600 次要色
- 中文行高 ≥1.5；中西文之间空格

## 4. 组件样式
- 卡片（预约面板）：cal.com 三层染色阴影 `rgba(19,19,22,.7) 0 1px 5px -4px, rgba(34,42,53,.08) 0 0 0 1px, rgba(34,42,53,.05) 0 4px 8px`，圆角 12
- 主按钮：teal 底白字 + 顶部内高光 `rgba(255,255,255,.18) 0 2px 0 inset`，:active scale(.97)
- focus-visible：teal 2px 外环 offset 2px（品牌 focus 环）
- 分区：hairline `1px solid #eef1f6` + 12px/600 标签，不用卡片套卡片

## 5. 布局原则
- Master-Detail：左 `minmax(0,1fr)` 时间轴，右 348px 预约面板 sticky
- 面板内分区顺序 = 填表顺序：时段 → 主题 → 参会人 → 附件/备注 → 提交
- <1000px 塌缩单列（时间轴 → 面板）；记录视图独立 Tab

## 6. 深度层级
- 页面画布(0) < 时间轴白卡(1) < 右面板(2, sticky+三层阴影) < 浮层/抽屉(3)
- 已约块不浮起（pointer 正常、视觉压平）；选中区间唯一 teal，全页只有一个焦点

## 7. Do's / Don'ts
- Do：选时段后面板即时响应；容量超员给橙色行内警告并禁提交；空态给出怎么做
- Don't：弹窗填表（已废除）；左侧竖线装饰（P-38 硬禁令）；已约块用重音色

## 8. 响应式
- ≥1000px 双栏；<1000px 单列，面板跟随时间轴之后
- 时间轴横向滚动保留 min-width；触屏无 hover 时不依赖 hover 揭示（时间刻度常驻）

## 9. Motion 哲学
- 目的只有反馈与状态转换；全部 ≤200ms；`--ease-out: cubic-bezier(.23,1,.32,1)`
- 格子 hover 背景 120ms；面板区块不入场动画；`prefers-reduced-motion` 全兜底
- 签名交互：hover 格子揭示具体时间 chip（CSS ::after，零 JS）

## DNA 注入记录（逐条可溯源）
1. cal.com 三层染色阴影栈 → 预约面板与浮层
2. cal.com 按钮顶部内高光 `rgba(255,255,255,.18) 0 2px 0 inset` → 主提交按钮
3. linear.app 三档字重体系（400/500/600 对应其 400/510/590）→ 全页层级
4. linear.app 半透明发丝边框策略 → 时间轴网格线
5. cal.com 8px 交互圆角 / 12px 容器圆角刻度 → 按钮 8、面板 12

## 工艺密度清单（≥5，交付逐项验收）
1. 品牌 focus 环（teal）2. 多层染色阴影（面板）3. 按钮内高光 + :active 按压
4. 签名交互：格子 hover 时间揭示 5. ::selection teal 定制 6. 面板内细滚动条
7. 编辑细节：hairline + 12px/600 区块标签

---

# v2 · Flat Design 迁移（2026-12-18，来源 ui-ux-pro-max skill）

> 用户安装 `ui-ux-pro-max`（nextlevelbuilder/ui-ux-pro-max-skill，MIT）后要求重新设计。
> 生成命令：`search.py "productivity tool enterprise internal scheduling resource dashboard flat minimal" --design-system`
> （首次查询被 "booking" 带偏到 Hotel/Hospitality 语料，按该 skill 的 Query Contract 用窄查询重试后命中。）
> 数据已持久化：`design-system/meeting-booking/MASTER.md`（覆盖了错误的首版）。

## 1. 生成的方向（与 v1 的一致性）
- **Style**: Flat Design（Best For: Web apps, dashboards, corporate）——性能成本 low、无障碍风险 low
- **Product**: Productivity Tool → Primary: Flat Design + Micro-interactions; Secondary: Minimalism & Swiss Style
- **Colors**: Teal focus + action orange
- **Typography**: Inter / Inter（Minimal Swiss；Best For: dashboards, admin panels, enterprise apps）
- **Effects**: 无渐变/阴影；hover 用色彩/透明度变化；150–200ms ease
- **AVOID**: 复杂 onboarding、性能慢、Poor photos + Complex booking

## 2. v2 Token 映射（v1 → v2）
| 角色 | v1 | v2 |
|---|---|---|
| 主色（选中/强调） | teal `#0fb5a0` | `#0D9488` |
| 主色 hover | `#0da392` | `#0F766E` |
| 行动 CTA（预订/提交） | teal | **橙 `#EA580C`**，hover `#C2410C` |
| 画布/浅 teal 底 | `#eafaf7` | `#F0FDFA` |
| 浅 teal 描边 | `#cdeee8` | `#A9DFD8` |
| 卡片描边 | 阴影 | `1px solid #DCE8E6`（无阴影） |
| 字体 | 系统栈 | `Inter, 系统栈`（无 webfont，本地缺失自动回退） |

## 3. Flat 规则（v2 新增禁令）
- 禁：box-shadow（状态角标、卡片、面板、CTA 全部去阴影；仅保留 focus ring 与 disabled none）
- hover：只改 border-color / background（150–200ms），禁 translateY 位移 + 阴影组合
- 卡片/面板：1px 描边替代阴影层级；选中态仍用 teal 环（inset ring）
- 状态色（绿/橙/红语义）与 RSVP 色不变

## 4. 落地范围
- `meeting.css`（列表卡片画廊）+ `meetingDetail.css`（预约详情页）全量迁移
- TSX 未动（数据层 STATUS_META / RSVP 语义色保留）
