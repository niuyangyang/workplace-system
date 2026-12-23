import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Tag, Input, Empty, message } from 'antd'
import {
  AppstoreOutlined,
  BellOutlined,
  CheckSquareOutlined,
  CheckCircleOutlined,
  FireFilled,
  PartitionOutlined,
  RightOutlined,
  SearchOutlined,
  EyeOutlined,
  PushpinOutlined,
  DownOutlined,
  UpOutlined,
} from '@ant-design/icons'
import { withBase } from '../base'
import { apps } from '../apps'
import { doneItems, todos } from '../data/portal'
import {
  newsList,
  headlineNews,
  hotNews,
  formatViews,
  NEWS_CATEGORIES,
  type NewsCategory,
  type NewsItem,
} from '../data/news'
import './homeWorkbench.css'

export const HOME_APP_IDS = [
  'bigscreen-glass',
  'persona',
  'policy',
  'system',
  'worksummary',
  'qa',
  'meeting',
  'meal',
  'docs',
  'org',
]

const UPCOMING_APP_IDS = [
  'attendance',
  'approval',
  'contacts',
  'report',
  'notice',
  'task',
  'salary',
  'leave',
]

const TODO_TAG: Record<string, string> = {
  审批: 'red',
  确认: 'blue',
  填写: 'orange',
  评审: 'purple',
}

const RESULT_TAG: Record<string, string> = {
  同意: 'green',
  已确认: 'blue',
  已提交: 'orange',
  已评审: 'purple',
}

const WORKFLOW_STEPS = [
  { step: '01', name: '需求分析', desc: '业务调研与 PRD 评审' },
  { step: '02', name: '原型设计', desc: '高保真交互与走查' },
  { step: '03', name: '开发排期', desc: '任务拆解与迭代研发' },
  { step: '04', name: '测试部署', desc: '联调验收与灰度发布' },
  { step: '05', name: '上线运维', desc: '运行看板与持续优化' },
]

const doneSorted = doneItems.slice().sort((a, b) => b.time.localeCompare(a.time))

type NewsFilter = NewsCategory | '全部'
const NEWS_PAGE_SIZE = 5

export default function HomeWorkbench() {
  const navigate = useNavigate()
  const [todoTab, setTodoTab] = useState<'todos' | 'done'>('todos')
  const [showUpcoming, setShowUpcoming] = useState(false)
  const [newsFilter, setNewsFilter] = useState<NewsFilter>('全部')
  const [keyword, setKeyword] = useState('')
  const [newsPage, setNewsPage] = useState(1)

  const homeApps = useMemo(
    () => HOME_APP_IDS.map((id) => apps.find((a) => a.id === id)).filter(Boolean) as typeof apps,
    [],
  )
  const upcomingApps = useMemo(
    () => UPCOMING_APP_IDS.map((id) => apps.find((a) => a.id === id)).filter(Boolean) as typeof apps,
    [],
  )

  const filteredNews = useMemo(() => {
    const kw = keyword.trim().toLowerCase()
    return newsList.filter((n) => {
      if (newsFilter !== '全部' && n.category !== newsFilter) return false
      if (kw && !`${n.title}${n.summary}${n.unit}${n.source}`.toLowerCase().includes(kw)) return false
      return true
    })
  }, [newsFilter, keyword])

  const newsPages = Math.max(Math.ceil(filteredNews.length / NEWS_PAGE_SIZE), 1)
  const pagedNews = filteredNews.slice((newsPage - 1) * NEWS_PAGE_SIZE, newsPage * NEWS_PAGE_SIZE)
  const quickHeadlines = useMemo(
    () => newsList.filter((n) => n.id !== headlineNews.id).slice(0, 4),
    [],
  )

  const openNews = (n: NewsItem) => window.open(withBase(`/news/${n.id}`), '_blank', 'noopener,noreferrer')
  const openApp = (id: string) =>
    window.open(withBase(`/app/${id}${id === 'org' ? '?entry=center' : ''}`), '_blank', 'noopener,noreferrer')

  return (
    <div className="hw-wrap" id="app-grid">
      <div className="hw-grid">
        {/* ================= 左列主工作区：常用应用 + 新闻动态 ================= */}
        <div className="hw-main">
          {/* 1. 常用应用矩阵 */}
          <section className="hw-card hw-apps-card">
            <div className="hw-card-head">
              <div className="hw-head-left">
                <span className="hw-head-ico"><AppstoreOutlined /></span>
                <h3>常用应用</h3>
                <span className="hw-head-pill">{homeApps.length} 个在线</span>
              </div>
              <button
                type="button"
                className="hw-head-link"
                onClick={() => setShowUpcoming((v) => !v)}
              >
                {showUpcoming ? (
                  <>收起规划中 <UpOutlined /></>
                ) : (
                  <>规划中 ({upcomingApps.length}) <DownOutlined /></>
                )}
              </button>
            </div>

            <div className="hw-app-grid">
              {homeApps.map((app) => (
                <button
                  key={app.id}
                  type="button"
                  className="hw-app-tile"
                  title={app.desc}
                  onClick={() => openApp(app.id)}
                >
                  <span className="hw-app-ico" style={{ color: app.color }}>
                    {app.icon}
                  </span>
                  <span className="hw-app-info">
                    <b>{app.name}</b>
                    <em>{app.desc}</em>
                  </span>
                </button>
              ))}
            </div>

            {showUpcoming && (
              <div className="hw-upcoming-wrap">
                <div className="hw-upcoming-label">规划建设中 · 敬请期待</div>
                <div className="hw-upcoming-grid">
                  {upcomingApps.map((app) => (
                    <button
                      key={app.id}
                      type="button"
                      className="hw-app-soon"
                      onClick={() => message.info(`「${app.name}」正在规划建设中，敬请期待`)}
                    >
                      <span className="hw-soon-ico">{app.icon}</span>
                      <span className="hw-soon-name">{app.name}</span>
                      <span className="hw-soon-tag">待上线</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* 2. 新闻动态面板 */}
          <section className="hw-card hw-news-card">
            <div className="hw-card-head">
              <div className="hw-head-left">
                <span className="hw-head-ico"><BellOutlined /></span>
                <h3>新闻动态</h3>
                <span className="hw-head-pill">共 {newsList.length} 条</span>
              </div>
              <button
                type="button"
                className="hw-head-link"
                onClick={() => navigate('/notices')}
              >
                全部通知公告 <RightOutlined />
              </button>
            </div>

            {/* 焦点头条 + 要闻速览 */}
            <div className="hw-news-focus">
              <button type="button" className="hw-lead" onClick={() => openNews(headlineNews)}>
                {headlineNews.image && <img src={headlineNews.image} alt="" className="hw-lead-img" />}
                <span className="hw-lead-mask" />
                <span className="hw-lead-tag">头条</span>
                <span className="hw-lead-body">
                  <span className="hw-lead-title">{headlineNews.title}</span>
                  <span className="hw-lead-meta">
                    {headlineNews.unit} · {headlineNews.date.slice(0, 10)} · {formatViews(headlineNews.views)} 阅读
                  </span>
                </span>
              </button>

              <div className="hw-quick-news">
                <div className="hw-sub-head">
                  <FireFilled className="hw-fire" />
                  <span>要闻速览</span>
                </div>
                {quickHeadlines.map((n) => (
                  <button key={n.id} type="button" className="hw-quick-row" onClick={() => openNews(n)}>
                    <span className="hw-quick-title">{n.title}</span>
                    {n.pinned && <span className="hw-pin"><PushpinOutlined /> 置顶</span>}
                    <span className="hw-quick-date">{n.date.slice(5, 10)}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 分类筛选 + 搜索 */}
            <div className="hw-news-toolbar">
              <div className="hw-cats">
                {(['全部', ...NEWS_CATEGORIES] as NewsFilter[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`hw-cat${newsFilter === cat ? ' on' : ''}`}
                    onClick={() => {
                      setNewsFilter(cat)
                      setNewsPage(1)
                    }}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <Input
                size="small"
                allowClear
                value={keyword}
                onChange={(e) => {
                  setKeyword(e.target.value)
                  setNewsPage(1)
                }}
                prefix={<SearchOutlined />}
                placeholder="搜索资讯标题 / 发布单位"
                className="hw-search"
              />
            </div>

            {/* 资讯列表 */}
            {pagedNews.length === 0 ? (
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无匹配的新闻动态" />
            ) : (
              <div className="hw-news-list">
                {pagedNews.map((n) => (
                  <button key={n.id} type="button" className="hw-news-item" onClick={() => openNews(n)}>
                    <div className="hw-news-item-main">
                      <div className="hw-news-item-top">
                        <span className="hw-news-cat">{n.category}</span>
                        <b>{n.title}</b>
                      </div>
                      <p>{n.summary}</p>
                    </div>
                    <div className="hw-news-item-meta">
                      <span>{n.unit}</span>
                      <span>{n.date.slice(0, 10)}</span>
                      <span className="hw-views"><EyeOutlined /> {formatViews(n.views)}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {newsPages > 1 && (
              <div className="hw-pager">
                <button
                  type="button"
                  className="hw-pg-btn"
                  disabled={newsPage === 1}
                  onClick={() => setNewsPage((p) => p - 1)}
                >
                  ‹
                </button>
                {Array.from({ length: newsPages }, (_, i) => (
                  <button
                    key={i}
                    type="button"
                    className={`hw-pg-btn${newsPage === i + 1 ? ' on' : ''}`}
                    onClick={() => setNewsPage(i + 1)}
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  type="button"
                  className="hw-pg-btn"
                  disabled={newsPage === newsPages}
                  onClick={() => setNewsPage((p) => p + 1)}
                >
                  ›
                </button>
              </div>
            )}
          </section>
        </div>

        {/* ================= 右列侧边工作栏：待办速览 + 工作流程 + 阅读排行 ================= */}
        <aside className="hw-side">
          {/* 1. 待办 / 已办速览 */}
          <section className="hw-card hw-todo-card">
            <div className="hw-card-head">
              <div className="hw-seg" role="tablist" aria-label="待办与已办切换">
                <button
                  type="button"
                  role="tab"
                  aria-selected={todoTab === 'todos'}
                  className={`hw-seg-btn${todoTab === 'todos' ? ' on' : ''}`}
                  onClick={() => setTodoTab('todos')}
                >
                  <CheckSquareOutlined /> 待办 <i>{todos.length}</i>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={todoTab === 'done'}
                  className={`hw-seg-btn${todoTab === 'done' ? ' on' : ''}`}
                  onClick={() => setTodoTab('done')}
                >
                  <CheckCircleOutlined /> 已办
                </button>
              </div>
              <button
                type="button"
                className="hw-head-link"
                onClick={() => navigate('/todos')}
              >
                全部 <RightOutlined />
              </button>
            </div>

            {todoTab === 'todos' ? (
              <div className="hw-todo-list">
                {todos.slice(0, 6).map((t) => (
                  <div key={t.id} className="hw-todo-item">
                    <div className="hw-todo-top">
                      <Tag color={TODO_TAG[t.type] ?? 'blue'} className="hw-tag">{t.type}</Tag>
                      <span className="hw-todo-title" title={t.title}>{t.title}</span>
                    </div>
                    <div className="hw-todo-foot">
                      <span className="hw-todo-meta">{t.system} · {t.time.slice(5)}</span>
                      <button
                        type="button"
                        className="hw-handle-btn"
                        onClick={() => window.open(withBase(`/todo/${t.id}`), '_blank')}
                      >
                        办理
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="hw-todo-list">
                {doneSorted.slice(0, 6).map((d) => (
                  <div key={d.id} className="hw-todo-item">
                    <div className="hw-todo-top">
                      <Tag color={TODO_TAG[d.type] ?? 'default'} className="hw-tag">{d.type}</Tag>
                      <span className="hw-todo-title" title={d.title}>{d.title}</span>
                    </div>
                    <div className="hw-todo-foot">
                      <span className="hw-todo-meta">{d.system} · {d.time.slice(5)}</span>
                      <Tag color={RESULT_TAG[d.result] ?? 'default'} className="hw-tag">{d.result}</Tag>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 2. 工作流程快捷入口 */}
          <section className="hw-card hw-flow-card">
            <div className="hw-card-head">
              <div className="hw-head-left">
                <span className="hw-head-ico"><PartitionOutlined /></span>
                <h3>工作流程</h3>
              </div>
              <button
                type="button"
                className="hw-head-link"
                onClick={() => navigate('/workflow')}
              >
                查看全貌 <RightOutlined />
              </button>
            </div>
            <div className="hw-flow-list">
              {WORKFLOW_STEPS.map((s) => (
                <button
                  key={s.step}
                  type="button"
                  className="hw-flow-row"
                  onClick={() => navigate('/workflow')}
                >
                  <span className="hw-flow-num">{s.step}</span>
                  <span className="hw-flow-text">
                    <b>{s.name}</b>
                    <em>{s.desc}</em>
                  </span>
                  <RightOutlined className="hw-flow-arrow" />
                </button>
              ))}
            </div>
          </section>

          {/* 3. 阅读排行 TOP 5 */}
          <section className="hw-card hw-hot-card">
            <div className="hw-card-head">
              <div className="hw-head-left">
                <span className="hw-head-ico hw-head-ico-hot"><FireFilled /></span>
                <h3>阅读排行</h3>
              </div>
              <span className="hw-head-pill">TOP 5</span>
            </div>
            <div className="hw-hot-list">
              {hotNews.slice(0, 5).map((n, idx) => (
                <button key={n.id} type="button" className="hw-hot-row" onClick={() => openNews(n)}>
                  <span className={`hw-rank-num${idx < 3 ? ` top-${idx + 1}` : ''}`}>{idx + 1}</span>
                  <span className="hw-hot-title">{n.title}</span>
                  <span className="hw-hot-views">{formatViews(n.views)}</span>
                </button>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  )
}
