import { useParams, Link } from 'react-router-dom'
import { Tag, Empty } from 'antd'
import { ArrowLeftOutlined, ClockCircleOutlined, EyeOutlined, FileTextOutlined, DownloadOutlined, ApartmentOutlined } from '@ant-design/icons'
import { withBase } from '../base'
import Navbar from '../components/Navbar'
import HomeNav from '../components/HomeNav'
import Banner from '../components/Banner'
import AppFooter from '../components/Footer'
import { newsList, formatViews, type NewsItem, type NewsCategory, type NewsBlock } from '../data/news'
import './home.css'
import './newsDetail.css'

/* 新闻动态详情页：从首页新闻卡片 / 通知中心新标签页打开，按 id 展示完整正文与附件 */

/** 根据附件名生成内容摘要，便于在页面内了解附件内容 */
function fileSummary(name: string): string {
  if (/考勤.*修订版/.test(name)) return '2026 修订版全文：弹性上下班、外勤打卡、请假审批层级等条款与执行口径。'
  if (/修订对照表/.test(name)) return '新旧条款逐条对照，标注修订点、修订原因与生效日期。'
  if (/请假.*调休/.test(name)) return '请假类型、审批层级与调休申请流程说明，含常见问题。'
  if (/评审会议材料/.test(name)) return '第 3 期评审会议议程、评审要点与专家分组安排。'
  if (/供应商准入/.test(name)) return '供应商准入制度征求意见稿：准入标准、评审流程与退出机制。'
  return '制度文件正文，包含适用范围、职责分工、具体条款与附则。'
}

const CATEGORY_COLOR_MAP: Record<NewsCategory, string> = {
  公司要闻: '#1f4bc1',
  通知公告: '#d97706',
  制度发布: '#7c3aed',
  人事信息: '#0d9488',
  部门动态: '#db2777',
  'IT 服务': '#0284c7',
}

/* 按分类绘制与内容相关的封面示意图 */
function NewsCover({ category, title }: { category: NewsCategory; title: string }) {
  const B = '#1f4bc1', L = '#5b9dff', P = '#dbe8ff', W = '#fff'
  const F = "system-ui, -apple-system, 'Microsoft YaHei', sans-serif"
  return (
    <svg className="news-cover-svg" viewBox="0 0 800 260" xmlns="http://www.w3.org/2000/svg" role="img" aria-label={title}>
      <defs>
        <linearGradient id="ncBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#eef4ff" /><stop offset="100%" stopColor="#dbe8ff" />
        </linearGradient>
      </defs>
      <rect width="800" height="260" fill="url(#ncBg)" />
      <text x="32" y="42" fontSize="16" fontWeight="700" fill={B} fontFamily={F}>{category}</text>
      <text x="32" y="68" fontSize="12" fill="#7b8aa3" fontFamily={F}>{title.length > 34 ? title.slice(0, 34) + '…' : title}</text>

      {category === '通知公告' && <>
        <rect x="250" y="86" width="300" height="150" rx="10" fill={W} opacity="0.92" />
        <rect x="274" y="108" width="120" height="12" rx="4" fill={B} />
        {[0, 1, 2, 3].map((i) => <g key={i}>
          <rect x="274" y={140 + i * 22} width="8" height="8" rx="2" fill={L} />
          <rect x="290" y={141 + i * 22} width={i === 3 ? 160 : 210} height="7" rx="3" fill="#c7d8f2" />
        </g>)}
        <circle cx="600" cy="160" r="56" fill={W} opacity="0.6" />
        <text x="600" y="154" textAnchor="middle" fontSize="30" fontWeight="700" fill={B} fontFamily={F}>10.01</text>
        <text x="600" y="178" textAnchor="middle" fontSize="12" fill="#7b8aa3" fontFamily={F}>放假安排</text>
      </>}
      {category === '制度发布' && <>
        <rect x="250" y="86" width="300" height="150" rx="10" fill={W} opacity="0.92" />
        <rect x="274" y="108" width="90" height="12" rx="4" fill={B} />
        {[0, 1, 2, 3].map((i) => <g key={i}>
          <rect x="274" y={138 + i * 22} width="252" height="8" rx="4" fill={i === 1 ? L : '#c7d8f2'} />
        </g>)}
        <rect x="580" y="110" width="150" height="110" rx="8" fill={W} opacity="0.85" />
        <text x="655" y="150" textAnchor="middle" fontSize="14" fontWeight="700" fill={B} fontFamily={F}>V3.0</text>
        <path d="M600 180 h110" stroke={L} strokeWidth="3" />
        <text x="655" y="206" textAnchor="middle" fontSize="11" fill="#7b8aa3" fontFamily={F}>版本对比</text>
      </>}
      {category === '公司要闻' && <>
        <rect x="250" y="86" width="300" height="150" rx="10" fill={W} opacity="0.92" />
        {[38, 72, 60, 96, 80, 120, 104].map((h, i) => (
          <rect key={i} x={274 + i * 36} y={216 - h} width="22" height={h} rx="3" fill={L} />
        ))}
        <rect x="580" y="86" width="150" height="150" rx="10" fill={W} opacity="0.85" />
        <text x="655" y="140" textAnchor="middle" fontSize="26" fontWeight="700" fill={B} fontFamily={F}>12,486</text>
        <text x="655" y="170" textAnchor="middle" fontSize="12" fill="#7b8aa3" fontFamily={F}>今日访问</text>
        <path d="M600 200 q26 -24 52 -8 t32 -4" stroke={B} strokeWidth="3" fill="none" />
      </>}
      {category === '人事信息' && <>
        <rect x="250" y="86" width="300" height="150" rx="10" fill={W} opacity="0.92" />
        <circle cx="300" cy="140" r="26" fill={P} />
        <circle cx="300" cy="132" r="10" fill={L} />
        <path d="M280 158 q20 -20 40 0" fill={L} />
        <rect x="344" y="118" width="120" height="9" rx="4" fill={B} />
        <rect x="344" y="136" width="80" height="7" rx="3" fill="#c7d8f2" />
        {[0, 1, 2].map((i) => <rect key={i} x="344" y={158 + i * 18} width={70 + i * 12} height="12" rx="6" fill="#eaf2ff" />)}
        <rect x="580" y="86" width="150" height="150" rx="10" fill={W} opacity="0.85" />
        <text x="655" y="130" textAnchor="middle" fontSize="13" fontWeight="700" fill={B} fontFamily={F}>人才画像</text>
        {[0, 1, 2, 3].map((i) => <rect key={i} x="600" y={150 + i * 18} width={i % 2 ? 80 : 110} height="8" rx="4" fill={i === 1 ? L : '#c7d8f2'} />)}
      </>}
      {(category === '部门动态' || category === 'IT 服务') && <>
        <rect x="250" y="86" width="300" height="150" rx="10" fill={W} opacity="0.92" />
        <rect x="274" y="106" width="252" height="18" rx="4" fill={P} />
        {[0, 1, 2].map((r) => [0, 1, 2, 3, 4].map((c) => (
          <rect key={`${r}-${c}`} x={276 + c * 49} y={136 + r * 30} width="44" height="24" rx="4"
            fill={(r === 0 && c === 2) || (r === 1 && c === 4) || (r === 2 && c === 1) ? B : '#edf3fd'} />
        )))}
        <rect x="580" y="86" width="150" height="150" rx="10" fill={W} opacity="0.85" />
        <text x="655" y="130" textAnchor="middle" fontSize="13" fontWeight="700" fill={B} fontFamily={F}>系统运行中</text>
        <circle cx="620" cy="170" r="8" fill="#35e0b0" />
        <circle cx="650" cy="170" r="8" fill={L} />
        <circle cx="680" cy="170" r="8" fill={P} />
        <text x="655" y="206" textAnchor="middle" fontSize="11" fill="#7b8aa3" fontFamily={F}>状态实时同步</text>
      </>}
    </svg>
  )
}

/* 正文富内容块：图片 / 表格 / 思维导图 */
function RichBlockView({ block }: { block: NewsBlock }) {
  if (block.type === 'image') {
    return (
      <figure className="nb-image">
        <img src={block.src} alt={block.caption} />
        <figcaption>{block.caption}</figcaption>
      </figure>
    )
  }
  if (block.type === 'table') {
    return (
      <div className="nb-table-wrap">
        <div className="nb-block-title"><FileTextOutlined /> {block.title}</div>
        <div className="nb-table-scroll">
          <table className="nb-table">
            <thead><tr>{block.headers.map((h) => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>
              {block.rows.map((row, i) => (
                <tr key={i}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )
  }
  // 思维导图：中心主题 + 分支 + 子项，纯 CSS 布局
  const colors = ['#1f4bc1', '#5b9dff', '#0d9488', '#d97706']
  return (
    <div className="nb-mindmap">
      <div className="nb-block-title"><ApartmentOutlined /> {block.title}</div>
      <div className="nb-mm-body">
        <div className="nb-mm-root">{block.root}</div>
        <div className="nb-mm-branches">
          {block.branches.map((b, i) => (
            <div className="nb-mm-branch" key={b.label}>
              <div className="nb-mm-label" style={{ background: colors[i % colors.length] }}>{b.label}</div>
              <div className="nb-mm-items">
                {b.items.map((it) => <span key={it}>{it}</span>)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function NewsDetail() {
  const { id } = useParams<{ id: string }>()
  const item: NewsItem | undefined = newsList.find((n) => n.id === id)

  // 相关文章：同分类优先，取 4 条
  const related = item
    ? newsList.filter((n) => n.id !== item.id && n.category === item.category).slice(0, 4)
    : []

  return (
    <div className="news-page">
      <div className="hero">
        <Navbar nav={<HomeNav />} />
        <Banner tag="NEWS CENTER" title="新闻动态" sub="公司要闻、通知公告、制度发布与部门动态，一站查看。" />
      </div>

      <main className="news-main">
        <div className="news-container">
          <Link to="/home" className="news-back">
            <ArrowLeftOutlined /> 返回首页
          </Link>

          {!item ? (
            <Empty description="未找到该新闻" style={{ marginTop: 80 }} />
          ) : (
            <div className="news-layout">
              <article className="news-article">
                <h1 className="news-title">{item.title}</h1>
                <div className="news-meta">
                  <Tag color={CATEGORY_COLOR_MAP[item.category]}>{item.category}</Tag>
                  <span>{item.unit}</span>
                  <span className="news-meta-dot">·</span>
                  <span><ClockCircleOutlined /> {item.date}</span>
                  <span className="news-meta-dot">·</span>
                  <span><EyeOutlined /> {formatViews(item.views)} 阅读</span>
                </div>
                <figure className="news-cover">
                  <NewsCover category={item.category} title={item.title} />
                  <figcaption>示意图 · {item.category}</figcaption>
                </figure>
                <div className="news-lead">摘要：{item.summary}</div>
                <div className="news-content">
                  {item.content.split('\n\n').map((para, i) => (
                    <p key={i}>
                      {para.split('\n').map((line, j, arr) => (
                        <span key={j}>
                          {line}
                          {j < arr.length - 1 ? <br /> : null}
                        </span>
                      ))}
                    </p>
                  ))}
                </div>

                {item.blocks && item.blocks.length > 0 && (
                  <div className="news-blocks">
                    {item.blocks.map((b, i) => <RichBlockView key={i} block={b} />)}
                  </div>
                )}

                {item.attachments && item.attachments.length > 0 && (
                  <div className="news-files">
                    <div className="news-files-title">附件（{item.attachments.length}）· 点击卡片查看内容摘要或下载</div>
                    <div className="news-file-grid">
                      {item.attachments.map((f) => (
                        <div key={f.name} className="news-file-card">
                          <div className="news-file-thumb">
                            <FileTextOutlined />
                            <span>PDF</span>
                          </div>
                          <div className="news-file-info">
                            <b title={f.name}>{f.name}</b>
                            <span className="news-file-size">{f.size}</span>
                            <p className="news-file-desc">{fileSummary(f.name)}</p>
                          </div>
                          <a className="news-file-dl" href={f.url} download={f.name} target="_blank" rel="noopener noreferrer" title="下载附件">
                            <DownloadOutlined />
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </article>

              <aside className="news-side">
                <div className="news-side-card">
                  <div className="news-side-title">相关动态</div>
                  {related.length === 0 ? (
                    <div className="news-side-empty">暂无相关文章</div>
                  ) : (
                    <ul className="news-related-list">
                      {related.map((n) => (
                        <li key={n.id}>
                          <a
                            href={withBase(`/news/${n.id}`)}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {n.title}
                          </a>
                          <span>{n.date}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </aside>
            </div>
          )}
        </div>
      </main>

      <AppFooter />
    </div>
  )
}
