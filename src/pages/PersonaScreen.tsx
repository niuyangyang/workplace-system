import { Suspense, lazy, useState, type CSSProperties } from 'react'
import './mapScreenGlass.css'
import './personaScreen.css'

const PersonaHologram3D = lazy(() => import('../components/PersonaHologram3D'))

const TODAY_TEXT = '2026-09-19'

/* ===== 画像示例数据（静态，便于先看指标形态） ===== */
const PROFILE = {
  name: '张明',
  initial: '张',
  level: 'P7',
  role: '高级数据分析师',
  dept: '数据科技部',
  tags: ['数据建模', 'BI 可视化', 'A/B 实验', 'SQL', 'Python'],
  rows: [
    ['工号', 'SC20190326'],
    ['部门', '数据科技部'],
    ['岗位', '高级数据分析师'],
    ['职级', 'P7 · 资深'],
    ['司龄', '6.5 年'],
    ['入职日期', '2019-03-26'],
    ['学历', '硕士 · 复旦大学'],
    ['直属上级', '王海涛'],
    ['办公地点', '上海 · 张江'],
  ],
}

/* 顶部四项核心指标（值用逐位翻牌展示） */
const KPIS = [
  { label: '综合能力评分', digits: '86.5', unit: '分', delta: 2.4 },
  { label: '岗位匹配度', digits: '92.4', unit: '%', delta: 1.8 },
  { label: '任务完成率', digits: '96.8', unit: '%', delta: 0.6 },
  { label: '协作活跃度', digits: '88', unit: '分', delta: -1.2 },
]

/* 能力标签：雷达六维 */
const ABILITIES = [
  { name: '数据分析', value: 92 },
  { name: '项目管理', value: 86 },
  { name: '沟通协作', value: 88 },
  { name: '业务洞察', value: 84 },
  { name: '技术实现', value: 79 },
  { name: '团队带教', value: 74 },
]

/* 行为偏好：行为指标 + 沟通渠道 */
const BEHAVIOR = [
  ['高效产出时段', '09:30 – 11:30'],
  ['平均响应时长', '12 分钟'],
  ['会议时间占比', '18%'],
  ['文档产出', '24 篇 / 月'],
  ['需求交付准时率', '94.6%'],
  ['近 30 天在线天数', '21 天'],
]
const CHANNELS = [
  { name: '即时消息', pct: 62 },
  { name: '邮件', pct: 26 },
  { name: '线下会议', pct: 12 },
]

/* 关联网络：协作 Top5 */
const COLLAB = [
  { name: '王海涛', dept: '数据科技部', times: 42, color: '#2f76f6' },
  { name: '李思远', dept: '产品中心', times: 36, color: '#38bdf8' },
  { name: '陈静', dept: '数据科技部', times: 31, color: '#10b981' },
  { name: '赵敏', dept: '市场部', times: 24, color: '#f59e0b' },
  { name: '孙浩', dept: '财务部', times: 19, color: '#fb7185' },
]

/* 动态时间线（底部横向） */
const TIMELINE = [
  { date: '2026-09', title: '晋升 P7', desc: '高级数据分析师' },
  { date: '2026-06', title: '数据中台 PM', desc: '项目负责人' },
  { date: '2026-03', title: '季度之星', desc: 'Q1 优秀员工' },
  { date: '2025-11', title: '高级数据认证', desc: 'CDA Level Ⅲ' },
  { date: '2025-06', title: 'BI 平台改版', desc: '主导交付' },
  { date: '2024-12', title: '轮岗至数据科技部', desc: '内部转岗' },
]

/* ============ 指标展示小组件 ============ */
/* 逐位翻牌用的 0~9 滚轮 */
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
type ReelStyle = CSSProperties & { '--d': number }

/** 数字逐位翻牌（'.' 渲染为小圆点分隔） */
function DigitBoxes({ text }: { text: string }) {
  return (
    <div className="ms-digits">
      {text.split('').map((ch, i) =>
        ch === '.' ? (
          <span className="pp-digit-dot" key={i}>
            .
          </span>
        ) : (
          <span className="ms-digit" key={i}>
            <span className="ms-digit-reel" style={{ '--d': Number(ch) } as ReelStyle}>
              {DIGITS.map((n) => (
                <i key={n}>{n}</i>
              ))}
            </span>
          </span>
        )
      )}
    </div>
  )
}

/** 能力雷达（纯 SVG 六边形，随容器等比缩放） */
function Radar({ items }: { items: { name: string; value: number }[] }) {
  const CX = 100
  const CY = 100
  const R = 62
  const n = items.length
  const at = (i: number, r: number): [number, number] => {
    const a = ((-90 + (360 / n) * i) * Math.PI) / 180
    return [CX + r * Math.cos(a), CY + r * Math.sin(a)]
  }
  const ring = (f: number) =>
    items.map((_, i) => at(i, R * f).map((v) => v.toFixed(1)).join(',')).join(' ')
  const area = items
    .map((it, i) => at(i, (it.value / 100) * R).map((v) => v.toFixed(1)).join(','))
    .join(' ')

  return (
    <svg className="pp-radar" viewBox="0 0 200 200" role="img" aria-label="能力雷达">
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <polygon key={f} className="pp-radar-ring" points={ring(f)} />
      ))}
      {items.map((it, i) => {
        const [x, y] = at(i, R)
        return <line key={it.name} className="pp-radar-axis" x1={CX} y1={CY} x2={x} y2={y} />
      })}
      <polygon className="pp-radar-area" points={area} />
      {items.map((it, i) => {
        const [x, y] = at(i, (it.value / 100) * R)
        return <circle key={it.name} className="pp-radar-node" cx={x} cy={y} r="2.6" />
      })}
      {items.map((it, i) => {
        const [x, y] = at(i, R + 13)
        return (
          <text key={it.name} className="pp-radar-label" x={x} y={y} textAnchor="middle" dy="3.2">
            {it.name}
          </text>
        )
      })}
    </svg>
  )
}

const HOLO_SPEEDS = [
  { label: '0.5x', rad: 0.28 },
  { label: '1x', rad: 0.58 },
  { label: '2x', rad: 1.15 },
] as const

/* 真正 3D 人体全息投影舞台（Three.js + 自定义 GLSL Fresnel 全息着色器）：
   - 真实高模 3D 人体模型，360° 匀速自转且支持鼠标左右拖拽观察任意侧面/背面轮廓
   - 同步提供暂停/继续与 0.5x / 1x / 2x 三档转速控制 */
function PersonaHologram() {
  const [speedIdx, setSpeedIdx] = useState(1)
  const [paused, setPaused] = useState(false)

  return (
    <div className="holo-stage">
      {/* 背景：旋转同心校准环 + 四角取景框 */}
      <svg className="holo-backdrop" viewBox="0 0 460 660" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <defs>
          <radialGradient id="holoAura" cx="50%" cy="46%" r="50%">
            <stop offset="0%" stopColor="rgba(56, 189, 248, 0.22)" />
            <stop offset="55%" stopColor="rgba(47, 118, 246, 0.08)" />
            <stop offset="100%" stopColor="rgba(47, 118, 246, 0)" />
          </radialGradient>
        </defs>
        <ellipse cx="230" cy="306" rx="195" ry="260" fill="url(#holoAura)" />
        <g className="ps-rings">
          <circle className="ps-ring ps-ring-1" cx="230" cy="308" r="204" />
          <circle className="ps-ring ps-ring-2" cx="230" cy="308" r="172" />
          <circle className="ps-ring ps-ring-3" cx="230" cy="308" r="142" />
        </g>
        <g className="ps-hud-frame">
          <path d="M22 46 L22 24 L44 24" fill="none" />
          <path d="M438 46 L438 24 L416 24" fill="none" />
          <path d="M22 612 L22 634 L44 634" fill="none" />
          <path d="M438 612 L438 634 L416 634" fill="none" />
        </g>
      </svg>

      {/* 3D WebGL 立体全息人物画布 */}
      <Suspense fallback={<div className="holo-3d-loading">3D 全息引擎启动中…</div>}>
        <PersonaHologram3D speed={HOLO_SPEEDS[speedIdx].rad} paused={paused} />
      </Suspense>

      {/* 悬浮全息体征/能力锚点标签 */}
      <div className="holo-pin holo-pin-tl">
        <span className="holo-pin-dot" />
        <span className="holo-pin-line" />
        <span className="holo-pin-card">
          <em>逻辑建模</em>
          <b>92</b>
        </span>
      </div>
      <div className="holo-pin holo-pin-tr">
        <span className="holo-pin-card">
          <em>职级认证</em>
          <b>P7 资深</b>
        </span>
        <span className="holo-pin-line" />
        <span className="holo-pin-dot" />
      </div>
      <div className="holo-pin holo-pin-br">
        <span className="holo-pin-card">
          <em>岗位匹配</em>
          <b>92.4%</b>
        </span>
        <span className="holo-pin-line" />
        <span className="holo-pin-dot" />
      </div>

      {/* 底部微型转速控制胶囊 */}
      <div className="holo-controls" role="group" aria-label="全息旋转控制">
        <button
          type="button"
          className="holo-ctrl-btn"
          onClick={() => setPaused((v) => !v)}
          title={paused ? '继续旋转' : '暂停旋转'}
        >
          {paused ? '▶ 旋转' : '❚❚ 暂停'}
        </button>
        <span className="holo-ctrl-sep" />
        {HOLO_SPEEDS.map((s, idx) => (
          <button
            key={s.label}
            type="button"
            className={`holo-ctrl-btn${speedIdx === idx ? ' on' : ''}`}
            onClick={() => {
              setSpeedIdx(idx)
              if (paused) setPaused(false)
            }}
          >
            {s.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function PersonaScreen() {
  return (
    <div className="ms-screen ms-glass">
      <div className="home-ambient" aria-hidden="true">
        <span className="home-orb home-orb-1" />
        <span className="home-orb home-orb-2" />
        <span className="home-orb home-orb-3" />
      </div>
      <div className="ms-halo" />

      {/* 中央：逼真真人全息投影舞台 */}
      <div className="ps-figure">
        <PersonaHologram />
      </div>
      <div className="ms-vignette" />

      <header className="ms-topbar">
        <span className="ms-tb-date">{TODAY_TEXT}</span>
        <div className="ms-tb-title">
          <span className="ms-tb-deco l">
            <i />
            <i />
            <i />
          </span>
          <h1>人物画像</h1>
          <span className="ms-tb-deco r">
            <i />
            <i />
            <i />
          </span>
        </div>
        <span className="ms-tb-status">
          <i />
          实时建档
        </span>
        <div className="ms-line" />
      </header>

      {/* 顶部中央：四项核心指标（逐位翻牌） */}
      <section className="ms-center-stats">
        <div className="ms-kpis">
          {KPIS.map((k) => (
            <div className="ms-kpi" key={k.label}>
              <div className="ms-kpi-top">
                <span className="ms-kpi-label">{k.label}</span>
                <span className={'ms-kpi-badge' + (k.delta < 0 ? ' down' : ' up')}>
                  {k.delta > 0 ? '+' : ''}
                  {k.delta.toFixed(1)}%
                </span>
              </div>
              <div className="ms-kpi-top">
                <DigitBoxes text={k.digits} />
                <em className="ms-kpi-unit">{k.unit}</em>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 左侧：基本信息 + 能力标签 */}
      <div className="ms-col ms-col-left">
        <section className="ms-panel" style={{ flex: '1 1 0' }}>
          <div className="ms-panel-title">
            <i />
            基本信息
            <span className="ms-panel-tip">档案 · 实时</span>
          </div>
          <div className="pp-profile">
            <span className="pp-avatar">{PROFILE.initial}</span>
            <div className="pp-profile-main">
              <div className="pp-name">
                {PROFILE.name}
                <em>{PROFILE.level}</em>
              </div>
              <div className="pp-sub">
                {PROFILE.role} · {PROFILE.dept}
              </div>
            </div>
          </div>
          <ul className="pp-kv">
            {PROFILE.rows.map(([k, v]) => (
              <li key={k}>
                <span className="k">{k}</span>
                <span className="v">{v}</span>
              </li>
            ))}
          </ul>
          <div className="pp-tags">
            {PROFILE.tags.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
        </section>

        <section className="ms-panel" style={{ flex: '1 1 0' }}>
          <div className="ms-panel-title">
            <i />
            能力标签
            <span className="ms-panel-tip">六维 · 百分制</span>
          </div>
          <div className="pp-radar-body">
            <Radar items={ABILITIES} />
          </div>
        </section>
      </div>

      {/* 右侧：行为偏好 + 关联网络 */}
      <div className="ms-col ms-col-right">
        <section className="ms-panel" style={{ flex: '1 1 0' }}>
          <div className="ms-panel-title">
            <i />
            行为偏好
            <span className="ms-panel-tip">近 30 天</span>
          </div>
          <ul className="pp-rows">
            {BEHAVIOR.map(([k, v]) => (
              <li key={k}>
                <span className="k">{k}</span>
                <span className="v">{v}</span>
              </li>
            ))}
          </ul>
          <div className="pp-sub-title">沟通渠道偏好</div>
          <ul className="pp-chans">
            {CHANNELS.map((c) => (
              <li key={c.name}>
                <span className="nm">{c.name}</span>
                <span className="bar">
                  <span style={{ width: `${c.pct}%` }} />
                </span>
                <span className="val">{c.pct}%</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="ms-panel" style={{ flex: '1 1 0' }}>
          <div className="ms-panel-title">
            <i />
            关联网络
            <span className="ms-panel-tip">协作 Top5</span>
          </div>
          <ul className="pp-net">
            {COLLAB.map((c, i) => (
              <li key={c.name}>
                <span className="idx">{i + 1}</span>
                <span className="ava" style={{ backgroundColor: c.color }}>
                  {c.name.slice(0, 1)}
                </span>
                <span className="who">
                  <b>{c.name}</b>
                  <em>{c.dept}</em>
                </span>
                <span className="bar">
                  <span style={{ width: `${(c.times / COLLAB[0].times) * 100}%` }} />
                </span>
                <span className="val">{c.times} 次</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* 底部：动态时间线（横向） */}
      <section className="ms-dock">
        <div className="ms-panel-title" style={{ marginBottom: 10 }}>
          <i />
          动态时间线
          <span className="ms-panel-tip">关键成长轨迹</span>
        </div>
        <ol className="pp-timeline">
          {TIMELINE.map((t, i) => (
            <li key={t.date} className={i === 0 ? 'is-latest' : undefined}>
              <span className="date">{t.date}</span>
              <span className="node">
                <i />
              </span>
              <span className="title">{t.title}</span>
              <span className="desc">{t.desc}</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
