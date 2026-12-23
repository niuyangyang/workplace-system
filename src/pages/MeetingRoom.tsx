import { withBase } from '../base'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { type ReactNode } from 'react'
import { Button, Empty, Input, Layout, Tag } from 'antd'
import {
  AppstoreOutlined,
  BarsOutlined,
  ClockCircleOutlined,
  CoffeeOutlined,
  DesktopOutlined,
  EnvironmentOutlined,
  BorderOutlined,
  ProfileOutlined,
  SearchOutlined,
  SoundOutlined,
  TeamOutlined,
  VideoCameraOutlined,
} from '@ant-design/icons'
import Navbar from '../components/Navbar'
import AppFooter from '../components/Footer'
import {
  BOOKINGS,
  BUILDING_NAME,
  DAY_END,
  DAY_START,
  minToHM,
  ROOMS,
  STATUS_META,
  type Booking,
  type Room,
} from '../data/meeting'
import './home.css'
import './meeting.css'

const { Content } = Layout

/* ---------- 视图层展示素材（确定性占位，非业务数据） ---------- */
const DEVICE_ICON: Record<string, ReactNode> = {
  投影: <DesktopOutlined />,
  视频会议: <VideoCameraOutlined />,
  白板: <BorderOutlined />,
  音响: <SoundOutlined />,
  茶水: <CoffeeOutlined />,
}

/* 会议室实景封面（AI 生成照片，存于 public/meeting/，按房间类型轮换） */
const COVERS = [
  `url(${withBase('/meeting/room-1.webp')})`, // 报告厅
  `url(${withBase('/meeting/room-2.webp')})`, // 大会议室（长桌）
  `url(${withBase('/meeting/room-3.webp')})`, // 洽谈间（圆桌）
  `url(${withBase('/meeting/room-4.webp')})`, // 培训室
  `url(${withBase('/meeting/room-5.webp')})`, // 视频会议室
  `url(${withBase('/meeting/room-6.webp')})`, // 小讨论间
]

const DEVICES = ['投影', '视频会议', '白板', '音响', '茶水']

const STATUS_OPTIONS = [
  { v: 'all', label: '全部' },
  { v: 'idle', label: '空闲中' },
  { v: 'soon', label: '即将释放' },
  { v: 'busy', label: '使用中' },
  { v: 'maint', label: '维护中' },
]
const CAP_OPTIONS = [
  { v: 'all', label: '全部' },
  { v: 's', label: '≤6 人' },
  { v: 'm', label: '7-12 人' },
  { v: 'l', label: '13-20 人' },
  { v: 'xl', label: '>20 人' },
]

function capBucket(c: number) {
  return c <= 6 ? 's' : c <= 12 ? 'm' : c <= 20 ? 'l' : 'xl'
}

function Pills({
  options,
  value,
  onChange,
}: {
  options: { v: string; label: string }[]
  value: string
  onChange: (v: string) => void
}) {
  return (
    <>
      {options.map((o) => (
        <button
          key={o.v}
          type="button"
          className={`filter-pill${value === o.v ? ' is-active' : ''}`}
          onClick={() => onChange(o.v)}
        >
          {o.label}
        </button>
      ))}
    </>
  )
}

/* ---- 今日数据（真实 BOOKINGS · 按今天星期过滤） ---- */
const WEEK_CN = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
const toMin = (s: string) => {
  const [h, m] = s.split(':').map(Number)
  return h * 60 + m
}
const NOW_MIN = new Date().getHours() * 60 + new Date().getMinutes()
const TODAY_LABEL = WEEK_CN[new Date().getDay()]
const TODAY_DATE = (() => {
  const d = new Date()
  return `${d.getMonth() + 1} 月 ${d.getDate()} 日`
})()
const slicePct = (min: number) => ((min - DAY_START) / (DAY_END - DAY_START)) * 100

/* ---- Banner 轮播：精选会议室（名称 + 介绍居中展示） ---- */
const FEATURED_INTROS: Record<string, string> = {
  m1: '大厦首层的旗舰报告厅，60 席阶梯式布局，承接全员大会与跨部门宣讲，投影、远程视频与专业扩声一应俱全。',
  m8: '二层路演专区，开放式舞台配 40 席观众席，适合产品发布、项目路演与方案评审，话筒与转接随时可用。',
  m11: '全楼容量之最，80 席影院式排布，配备专业扩声与双屏投影，大型培训、集团会议的首选场地。',
  m4: '课桌式布局的培训空间，24 席支持分组研讨，投影与白板双通道输出，教学、工作坊皆宜。',
  m14: '四层安静角落的标准会议室，14 席长桌，视频会议终端常开，跨地协作与远程面试同样顺畅。',
  m10: '小组头脑风暴专属，8 席环绕白板墙，茶水自助常备，让讨论专注而不受拘束。',
}
const SLIDES = ['m1', 'm8', 'm11', 'm4', 'm14', 'm10'].map((id) => {
  const room = ROOMS.find((r) => r.id === id) as Room
  const idx = Math.max(ROOMS.findIndex((x) => x.id === id), 0)
  return { room, intro: FEATURED_INTROS[id], cover: COVERS[idx % COVERS.length] }
})

/* ---- 三种视图 ---- */
const VIEW_KEY = 'meeting:view'
type ViewMode = 'gallery' | 'rows' | 'panel'
const isView = (v: string | null): v is ViewMode =>
  v === 'gallery' || v === 'rows' || v === 'panel'

/** 今天剩余时间里 ≥1 小时的连续空闲时段（现在之后） */
function freeChips(roomId: string): string[] {
  const bs = (BOOKINGS[roomId] ?? [])
    .filter((b) => b.date === TODAY_LABEL)
    .map((b) => [toMin(b.start), toMin(b.end)] as [number, number])
    .sort((x, y) => x[0] - y[0])
  const from0 = Math.ceil(Math.max(NOW_MIN, DAY_START) / 30) * 30
  const out: string[] = []
  let cur = from0
  const push = (s: number, e: number) => {
    if (e - s >= 60) out.push(`${minToHM(s)}–${minToHM(e)}`)
  }
  bs.forEach(([s, e]) => {
    if (s > cur) push(cur, Math.min(s, DAY_END))
    if (e > cur) cur = e
  })
  if (cur < DAY_END) push(cur, DAY_END)
  return out.slice(0, 4)
}

/* ===================== 列表页 ===================== */
export default function MeetingRoom() {
  const navigate = useNavigate()

  const [status, setStatus] = useState<string>('all')
  const [cap, setCap] = useState<string>('all')
  const [device, setDevice] = useState<string>('all')
  const [q, setQ] = useState('')
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    const v = window.localStorage.getItem(VIEW_KEY)
    return isView(v) ? v : 'panel'
  })
  const setView = (v: ViewMode) => {
    setViewMode(v)
    window.localStorage.setItem(VIEW_KEY, v)
  }
  const [slide, setSlide] = useState(0)
  useEffect(() => {
    const timer = window.setInterval(() => setSlide((s) => (s + 1) % SLIDES.length), 5500)
    return () => window.clearInterval(timer)
  }, [slide])

  // 今日概览：当前空闲数 / 今日会议总数
  const todayStats = useMemo(() => {
    const rows: { room: Room; b: Booking }[] = []
    ROOMS.forEach((r) =>
      (BOOKINGS[r.id] ?? []).forEach((b) => {
        if (b.date === TODAY_LABEL) rows.push({ room: r, b })
      }),
    )
    return { idle: ROOMS.filter((r) => r.status === 'idle').length, total: rows.length }
  }, [])

  // 推荐：优先空闲、其次即将释放，取容量较大者
  const recommend = useMemo<Room | undefined>(() => {
    const idle = ROOMS.filter((r) => r.status === 'idle')
    const pool = idle.length ? idle : ROOMS.filter((r) => r.status === 'soon')
    return pool.slice().sort((a, b) => b.capacity - a.capacity)[0]
  }, [])

  const deviceOptions = [
    { v: 'all', label: '全部' },
    ...DEVICES.map((d) => ({ v: d, label: d })),
  ]

  const filtered = useMemo(() => {
    const kw = q.trim().toLowerCase()
    return ROOMS.filter((r) => {
      if (status !== 'all' && r.status !== status) return false
      if (cap !== 'all' && capBucket(r.capacity) !== cap) return false
      if (device !== 'all' && !r.devices.includes(device)) return false
      if (kw && !(r.name.toLowerCase().includes(kw) || r.code.toLowerCase().includes(kw)))
        return false
      return true
    })
  }, [status, cap, device, q])

  function goDetail(id: string) {
    navigate(`/app/meeting/${id}`)
  }

  return (
    <Layout className="site-layout meet-glass">
      <div className="home-ambient" aria-hidden="true">
        <span className="home-orb home-orb-1" />
        <span className="home-orb home-orb-2" />
        <span className="home-orb home-orb-3" />
      </div>
      <Navbar solid title="会议室预订" />

      <Content className="site-content">
        {/* 会议室 banner 轮播 */}
        <section className="meet-hero">
          {SLIDES.map((s, i) => (
            <div
              key={s.room.id}
              className={`mh-slide${i === slide ? ' is-on' : ''}`}
              onClick={() => goDetail(s.room.id)}
            >
              <div className="mh-img" style={{ backgroundImage: s.cover }} />
              <div className="mh-shade" />
              <div className="mh-center">
                <span className="mh-eyebrow">
                  {BUILDING_NAME} · {s.room.code} · {s.room.capacity} 人
                </span>
                <h1>{s.room.name}</h1>
                <p>{s.intro}</p>
              </div>
            </div>
          ))}
          <span className="mh-date">
            {TODAY_DATE} · {TODAY_LABEL}
          </span>
          <button
            type="button"
            className="mh-arrow mh-prev"
            aria-label="上一张"
            onClick={(e) => {
              e.stopPropagation()
              setSlide((s) => (s - 1 + SLIDES.length) % SLIDES.length)
            }}
          >
            ‹
          </button>
          <button
            type="button"
            className="mh-arrow mh-next"
            aria-label="下一张"
            onClick={(e) => {
              e.stopPropagation()
              setSlide((s) => (s + 1) % SLIDES.length)
            }}
          >
            ›
          </button>
          <div className="mh-dots">
            {SLIDES.map((s, i) => (
              <i
                key={s.room.id}
                className={i === slide ? 'on' : ''}
                onClick={(e) => {
                  e.stopPropagation()
                  setSlide(i)
                }}
              />
            ))}
          </div>
        </section>

        <div className="portal meeting-page">
          <div className="meeting-layout">
            {/* 左侧筛选栏 */}
            <aside className="meeting-side">
              <div className="meeting-filters">
                <div className="filter-row">
                  <Input
                    className="meeting-search"
                    prefix={<SearchOutlined />}
                    placeholder="搜索房名 / 房间号"
                    allowClear
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                  />
                </div>
                <div className="filter-row">
                  <div className="filter-group">
                    <span className="filter-label">状态</span>
                    <Pills options={STATUS_OPTIONS} value={status} onChange={setStatus} />
                  </div>
                </div>
                <div className="filter-row">
                  <div className="filter-group">
                    <span className="filter-label">容量</span>
                    <Pills options={CAP_OPTIONS} value={cap} onChange={setCap} />
                  </div>
                </div>
                <div className="filter-row">
                  <div className="filter-group">
                    <span className="filter-label">设备</span>
                    <Pills options={deviceOptions} value={device} onChange={setDevice} />
                  </div>
                </div>
              </div>
            </aside>

            {/* 右侧主内容 */}
            <div className="meeting-main">
              <div className="meeting-count">
                <span>
                  今天 {TODAY_DATE} · <b>{todayStats.idle}</b> 间空闲 · <b>{todayStats.total}</b>{' '}
                  场会议 · 当前筛选 <b>{filtered.length}</b> 间
                </span>
                <div className="view-switch" role="group" aria-label="切换视图">
                  <button
                    type="button"
                    className={`vs-btn${viewMode === 'gallery' ? ' on' : ''}`}
                    title="影像画廊"
                    onClick={() => setView('gallery')}
                  >
                    <AppstoreOutlined />
                  </button>
                  <button
                    type="button"
                    className={`vs-btn${viewMode === 'rows' ? ' on' : ''}`}
                    title="紧凑列表"
                    onClick={() => setView('rows')}
                  >
                    <BarsOutlined />
                  </button>
                  <button
                    type="button"
                    className={`vs-btn${viewMode === 'panel' ? ' on' : ''}`}
                    title="信息面板"
                    onClick={() => setView('panel')}
                  >
                    <ProfileOutlined />
                  </button>
                </div>
              </div>

              {/* 为你推荐 条 */}
              <div className="rec-strip">
                {recommend && (
                  <span className="rec-tip">
                    为你推荐：<b>{recommend.name}</b>（{recommend.next}）
                    <a
                      className="rec-go"
                      onClick={(e) => {
                        e.preventDefault()
                        goDetail(recommend.id)
                      }}
                    >
                      去预订 →
                    </a>
                  </span>
                )}
              </div>

              {/* 三种视图 */}
              {filtered.length === 0 ? (
                <Empty className="meeting-empty" description="没有符合条件的会议室" />
              ) : (
                <>
                  {viewMode === 'gallery' && (
                    <div className="meeting-grid">
                      {filtered.map((r) => {
                        const coverIdx = Math.max(ROOMS.findIndex((x) => x.id === r.id), 0)
                        const dayBs = (BOOKINGS[r.id] ?? []).filter((b) => b.date === TODAY_LABEL)
                        return (
                          <article
                            className={`room-card${r.capacity >= 40 ? ' room-card--xl' : ''}`}
                            key={r.id}
                            onClick={() => goDetail(r.id)}
                            style={{ cursor: 'pointer' }}
                          >
                            <div className="room-cover">
                              <div
                                className="room-cover-img"
                                style={{ backgroundImage: COVERS[coverIdx % COVERS.length] }}
                              />
                              <span
                                className="room-status"
                                style={{ background: STATUS_META[r.status].color }}
                              >
                                {STATUS_META[r.status].label}
                              </span>
                              <span className="room-cap">
                                <TeamOutlined /> {r.capacity} 人
                              </span>
                              <div className="room-caption">
                                <h3 className="room-name">{r.name}</h3>
                                <div className="room-loc">
                                  <EnvironmentOutlined /> {BUILDING_NAME} · {r.code}
                                </div>
                              </div>
                            </div>
                            <div className="room-body">
                              <div
                                className="room-slice"
                                title={`今日占用 · ${minToHM(DAY_START)} – ${minToHM(DAY_END)}（红色为现在）`}
                              >
                                {dayBs.map((b) => (
                                  <i
                                    key={b.id}
                                    className="sl-occ"
                                    style={{
                                      left: `${slicePct(toMin(b.start))}%`,
                                      width: `${((toMin(b.end) - toMin(b.start)) / (DAY_END - DAY_START)) * 100}%`,
                                    }}
                                  />
                                ))}
                                {NOW_MIN > DAY_START && NOW_MIN < DAY_END && (
                                  <i className="sl-now" style={{ left: `${slicePct(NOW_MIN)}%` }} />
                                )}
                              </div>
                              <div className="room-foot">
                                <span className="room-next">
                                  <ClockCircleOutlined /> {r.next}
                                </span>
                                <Button
                                  className="book-btn"
                                  disabled={r.status === 'maint'}
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    goDetail(r.id)
                                  }}
                                >
                                  预订
                                </Button>
                              </div>
                              <div className="room-devices">
                                {r.devices.map((d) => (
                                  <Tag key={d} className="room-device-tag">
                                    {DEVICE_ICON[d]}
                                    {d}
                                  </Tag>
                                ))}
                              </div>
                            </div>
                          </article>
                        )
                      })}
                    </div>
                  )}
                  {viewMode === 'rows' && (
                    <div className="meeting-rows">
                      {filtered.map((r) => {
                        const coverIdx = Math.max(ROOMS.findIndex((x) => x.id === r.id), 0)
                        const dayBs = (BOOKINGS[r.id] ?? []).filter((b) => b.date === TODAY_LABEL)
                        return (
                          <article key={r.id} className="mrow" onClick={() => goDetail(r.id)}>
                            <div
                              className="mrow-cover"
                              style={{ backgroundImage: COVERS[coverIdx % COVERS.length] }}
                            />
                            <div className="mrow-main">
                              <div className="mrow-title">
                                <span
                                  className="mrow-tag"
                                  style={{ background: STATUS_META[r.status].color }}
                                >
                                  {STATUS_META[r.status].label}
                                </span>
                                <h3>{r.name}</h3>
                              </div>
                              <div className="mrow-meta">
                                {r.code} · {r.capacity} 人 · {BUILDING_NAME}
                              </div>
                              <div className="room-devices">
                                {r.devices.map((d) => (
                                  <Tag key={d} className="room-device-tag">
                                    {DEVICE_ICON[d]}
                                    {d}
                                  </Tag>
                                ))}
                              </div>
                              <span className="room-next">
                                <ClockCircleOutlined /> {r.next}
                              </span>
                            </div>
                            <div className="mrow-time">
                              <span className="mrow-time-label">
                                今日 {minToHM(DAY_START)}–{minToHM(DAY_END)}
                              </span>
                              <div className="slot-grid">
                                {Array.from({ length: 18 }, (_, i) => {
                                  const s = DAY_START + i * 30
                                  const e = s + 30
                                  const busy = dayBs.some(
                                    (b) => toMin(b.start) < e && toMin(b.end) > s,
                                  )
                                  return (
                                    <i
                                      key={i}
                                      className={`slot${busy ? ' busy' : ''}${
                                        NOW_MIN >= s && NOW_MIN < e ? ' nowcol' : ''
                                      }`}
                                      title={`${minToHM(s)}–${minToHM(e)} ${busy ? '已预约' : '空闲'}`}
                                    />
                                  )
                                })}
                              </div>
                            </div>
                            <Button
                              className="book-btn"
                              disabled={r.status === 'maint'}
                              onClick={(e) => {
                                e.stopPropagation()
                                goDetail(r.id)
                              }}
                            >
                              预订
                            </Button>
                          </article>
                        )
                      })}
                    </div>
                  )}
                  {viewMode === 'panel' && (
                    <div className="meeting-panels">
                      {filtered.map((r) => {
                        const coverIdx = Math.max(ROOMS.findIndex((x) => x.id === r.id), 0)
                        const chips = freeChips(r.id)
                        return (
                          <article key={r.id} className="mpanel" onClick={() => goDetail(r.id)}>
                            <div className="mpanel-cover">
                              <div
                                className="room-cover-img"
                                style={{ backgroundImage: COVERS[coverIdx % COVERS.length] }}
                              />
                              <span
                                className="room-status"
                                style={{ background: STATUS_META[r.status].color }}
                              >
                                {STATUS_META[r.status].label}
                              </span>
                            </div>
                            <div className="mpanel-body">
                              <div className="mpanel-titlerow">
                                <h3>{r.name}</h3>
                                <span className="mpanel-code">{r.code}</span>
                              </div>
                              <div className="mpanel-meta">
                                <span className="room-cap-inline">
                                  <TeamOutlined /> {r.capacity} 人
                                </span>
                                <span>{BUILDING_NAME}</span>
                                <span
                                  className="mpanel-state"
                                  style={{ color: STATUS_META[r.status].color }}
                                >
                                  {r.next}
                                </span>
                              </div>
                              <div className="room-devices">
                                {r.devices.map((d) => (
                                  <Tag key={d} className="room-device-tag">
                                    {DEVICE_ICON[d]}
                                    {d}
                                  </Tag>
                                ))}
                              </div>
                              <div className="mpanel-free">
                                <span className="mpanel-free-label">今日可用</span>
                                <div className="mpanel-chips">
                                  {chips.length ? (
                                    chips.map((c) => (
                                      <span key={c} className="free-chip">
                                        {c}
                                      </span>
                                    ))
                                  ) : (
                                    <span className="free-none">今天已无可订时段</span>
                                  )}
                                </div>
                              </div>
                              <div className="mpanel-foot">
                                <Button
                                  className="book-btn"
                                  disabled={r.status === 'maint'}
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    goDetail(r.id)
                                  }}
                                >
                                  预订
                                </Button>
                              </div>
                            </div>
                          </article>
                        )
                      })}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </Content>

      <AppFooter />
    </Layout>
  )
}
