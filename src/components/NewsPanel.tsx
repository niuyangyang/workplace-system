import { useMemo, useState } from 'react'
import { Input, Tag, Empty } from 'antd'
import {
  SearchOutlined,
  FireFilled,
  PictureOutlined,
  EyeOutlined,
  RightOutlined,
  PushpinOutlined,
  FileTextOutlined,
  AppstoreOutlined,
} from '@ant-design/icons'
import {
  newsList,
  headlineNews,
  hotNews,
  pictureNews,
  formatViews,
  NEWS_CATEGORIES,
  type NewsCategory,
  type NewsItem,
} from '../data/news'
import { withBase } from '../base'
import './newsPanel.css'

/* 首页「新闻动态」面板：门户新闻门户风格
   焦点头条（大图） + 要闻速览 + 分类筛选 + 新闻列表（缩略图/摘要/浏览量） + 侧栏阅读排行/图片新闻 */

const PAGE_SIZE = 6

type Filter = NewsCategory | '全部'

const CATEGORY_COLOR: Record<NewsCategory, string> = {
  公司要闻: '#1f4bc1',
  通知公告: '#d97706',
  制度发布: '#7c3aed',
  人事信息: '#0d9488',
  部门动态: '#db2777',
  'IT 服务': '#0284c7',
}

export default function NewsPanel() {
  const [filter, setFilter] = useState<Filter>('全部')
  const [keyword, setKeyword] = useState('')
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    const kw = keyword.trim().toLowerCase()
    return newsList.filter((n) => {
      if (filter !== '全部' && n.category !== filter) return false
      if (kw && !`${n.title}${n.summary}${n.unit}${n.source}`.toLowerCase().includes(kw)) return false
      return true
    })
  }, [filter, keyword])

  const pages = Math.max(Math.ceil(filtered.length / PAGE_SIZE), 1)
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const openDetail = (n: NewsItem) => window.open(withBase(`/news/${n.id}`), '_blank', 'noopener,noreferrer')
  const switchFilter = (f: Filter) => {
    setFilter(f)
    setPage(1)
  }

  // 焦点区右侧要闻：除头条外，优先置顶 + 最新
  const focusSide = newsList.filter((n) => n.id !== headlineNews.id).slice(0, 4)

  return (
    <div className="np">
      {/* 焦点区：头条大图 + 要闻速览 */}
      <div className="np-focus">
        <button type="button" className="np-lead" onClick={() => openDetail(headlineNews)}>
          {headlineNews.image && <img src={headlineNews.image} alt="" className="np-lead-img" />}
          <span className="np-lead-mask" />
          <span className="np-lead-tag">头条</span>
          <span className="np-lead-body">
            <span className="np-lead-title">{headlineNews.title}</span>
            <span className="np-lead-sum">{headlineNews.summary}</span>
            <span className="np-lead-meta">
              {headlineNews.unit} · {headlineNews.date.slice(0, 10)} · {formatViews(headlineNews.views)} 阅读
            </span>
          </span>
        </button>
        <div className="np-focus-side">
          <div className="np-focus-side-head">
            <FireFilled /> 要闻速览
          </div>
          {focusSide.map((n) => (
            <button type="button" className="np-focus-row" key={n.id} onClick={() => openDetail(n)}>
              <span className="np-focus-row-title">{n.title}</span>
              {n.pinned && (
                <span className="np-pin-mini">
                  <PushpinOutlined /> 置顶
                </span>
              )}
              <span className="np-focus-row-date">{n.date.slice(5, 10)}</span>
            </button>
          ))}
          <button type="button" className="np-focus-all" onClick={() => window.open(withBase('/notices'), '_blank', 'noopener,noreferrer')}>
            查看全部通知公告 <RightOutlined />
          </button>
        </div>
      </div>

      {/* 分类 + 搜索 */}
      <div className="np-toolbar">
        <div className="np-cats">
          {(['全部', ...NEWS_CATEGORIES] as Filter[]).map((f) => (
            <button
              type="button"
              key={f}
              className={`np-cat${filter === f ? ' on' : ''}`}
              onClick={() => switchFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
        <Input
          className="np-search"
          allowClear
          value={keyword}
          onChange={(e) => {
            setKeyword(e.target.value)
            setPage(1)
          }}
          placeholder="搜索标题 / 摘要 / 发布单位"
          prefix={<SearchOutlined style={{ color: '#94a3b8' }} />}
        />
      </div>

      {/* 主体：列表 + 侧栏 */}
      <div className="np-grid">
        <div className="np-main">
          <div className="np-main-head">
            <span>最新动态</span>
            <span className="np-main-count">共 {filtered.length} 条</span>
          </div>
          {paged.length === 0 ? (
            <Empty description="没有匹配的动态" className="np-empty" />
          ) : (
            <div className="np-list">
              {paged.map((n) => (
                <button type="button" className="np-item" key={n.id} onClick={() => openDetail(n)}>
                  <span className={`np-thumb${n.image ? '' : ' ph'}`}>
                    {n.image ? (
                      <img src={n.image} alt="" />
                    ) : (
                      <AppstoreOutlined style={{ color: CATEGORY_COLOR[n.category], fontSize: 22 }} />
                    )}
                  </span>
                  <span className="np-item-body">
                    <span className="np-item-title">
                      {n.pinned && (
                        <span className="np-pin">
                          <PushpinOutlined /> 置顶
                        </span>
                      )}
                      {n.title}
                    </span>
                    <span className="np-item-sum">{n.summary}</span>
                    <span className="np-item-meta">
                      <Tag color={CATEGORY_COLOR[n.category]} className="np-cat-tag">
                        {n.category}
                      </Tag>
                      <span>{n.unit}</span>
                      <span className="np-meta-dot">·</span>
                      <span>{n.date.slice(0, 10)}</span>
                      <span className="np-meta-dot">·</span>
                      <span className="np-views">
                        <EyeOutlined /> {formatViews(n.views)}
                      </span>
                      {n.attachments && n.attachments.length > 0 && (
                        <span className="np-attach">
                          <FileTextOutlined /> {n.attachments.length}
                        </span>
                      )}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          )}
          {pages > 1 && (
            <div className="np-pager">
              <button type="button" disabled={page === 1} onClick={() => setPage(page - 1)}>
                ‹
              </button>
              {Array.from({ length: pages }, (_, i) => (
                <button
                  type="button"
                  key={i}
                  className={page === i + 1 ? 'on' : ''}
                  onClick={() => setPage(i + 1)}
                >
                  {i + 1}
                </button>
              ))}
              <button type="button" disabled={page === pages} onClick={() => setPage(page + 1)}>
                ›
              </button>
              <span className="np-pager-info">
                第 {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} 条 · 共{' '}
                {filtered.length} 条
              </span>
            </div>
          )}
        </div>

        <aside className="np-aside">
          <div className="np-side-card">
            <div className="np-side-title">
              <FireFilled /> 阅读排行
              <span>TOP {hotNews.length}</span>
            </div>
            <ol className="np-rank">
              {hotNews.map((n, i) => (
                <li key={n.id} onClick={() => openDetail(n)}>
                  <span className={`np-rank-no${i < 3 ? ' top' : ''}`}>{i + 1}</span>
                  <span className="np-rank-title">{n.title}</span>
                  <span className="np-rank-views">{formatViews(n.views)}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="np-side-card">
            <div className="np-side-title">
              <PictureOutlined /> 图片新闻
            </div>
            <div className="np-pics">
              {pictureNews.map((n) => (
                <button type="button" className="np-pic" key={n.id} onClick={() => openDetail(n)}>
                  <img src={n.image} alt="" />
                  <span>{n.title}</span>
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>

    </div>
  )
}
