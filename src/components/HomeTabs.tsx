import { useState, type ReactNode } from 'react'
import { Tag, message } from 'antd'
import {
  AppstoreOutlined,
  BellOutlined,
  CheckCircleOutlined,
  CheckSquareOutlined,
  PartitionOutlined,
} from '@ant-design/icons'
import { withBase } from '../base'
import { doneItems, todos } from '../data/portal'
import { apps } from '../apps'
import WorkflowPanel from './WorkflowPanel'
import NewsPanel from './NewsPanel'
import './homeTabs.css'

/* 首页 tab 面板：新闻动态 / 应用中心 / 待办事项 / 已办事项 / 工作流程
   风格参照门户式「服务大厅」：白底等宽 tab 条（骑缝浮在 banner 下沿），
   激活项深蓝实底白字；第一个 tab 为新闻动态（门户新闻风格），默认打开。 */

type TabKey = 'notices' | 'apps' | 'todos' | 'done' | 'workflow'

const TABS: { key: TabKey; label: string; icon: ReactNode }[] = [
  { key: 'notices', label: '新闻动态', icon: <BellOutlined /> },
  { key: 'apps', label: '应用中心', icon: <AppstoreOutlined /> },
  { key: 'todos', label: '待办事项', icon: <CheckSquareOutlined /> },
  { key: 'done', label: '已办事项', icon: <CheckCircleOutlined /> },
  { key: 'workflow', label: '工作流程', icon: <PartitionOutlined /> },
]

const PAGE_SIZE = 10

// 首页应用中心展示的应用及顺序（其余应用入口已隐藏，路由保留可直达）
const HOME_APP_IDS = [
  'bigscreen-glass', // 数据大屏
  'persona', // 人物画像
  'policy', // 制度前台
  'system', // 制度管理（制度后台）
  'worksummary', // 工作总结
  'qa', // 智能问答
  'meeting', // 会议室预订
  'meal', // 员工订餐
  'docs', // 企业文档中心
  'org', // 人员组织
]

// 规划中 / 后续上线应用（apps 里已定义但尚未接入首页，点击仅提示、不跳转）
const UPCOMING_APP_IDS = [
  'attendance', // 考勤打卡
  'approval', // 审批中心
  'contacts', // 通讯录
  'report', // 工作日报
  'notice', // 公告通知
  'task', // 任务看板
  'salary', // 薪资绩效
  'leave', // 假期管理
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

/** 已办事项按办结时间倒序 */
const doneSorted = doneItems.slice().sort((a, b) => b.time.localeCompare(a.time))

/* 分页器：上一页 / 页码 / 下一页 + 范围说明 */
function Pager({
  page,
  total,
  onChange,
}: {
  page: number
  total: number
  onChange: (p: number) => void
}) {
  const pages = Math.max(Math.ceil(total / PAGE_SIZE), 1)
  if (pages <= 1) return null
  const from = (page - 1) * PAGE_SIZE + 1
  const to = Math.min(page * PAGE_SIZE, total)
  return (
    <div className="ht-pager">
      <button
        type="button"
        className="ht-pg-btn"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
        aria-label="上一页"
      >
        ‹
      </button>
      {Array.from({ length: pages }, (_, i) => (
        <button
          key={i}
          type="button"
          className={`ht-pg-btn${page === i + 1 ? ' on' : ''}`}
          onClick={() => onChange(i + 1)}
        >
          {i + 1}
        </button>
      ))}
      <button
        type="button"
        className="ht-pg-btn"
        disabled={page === pages}
        onClick={() => onChange(page + 1)}
        aria-label="下一页"
      >
        ›
      </button>
      <span className="ht-pg-info">
        第 {from}–{to} 条 · 共 {total} 条
      </span>
    </div>
  )
}

export default function HomeTabs() {
  const [tab, setTab] = useState<TabKey>('notices')
  const [page, setPage] = useState(1)
  // 按 HOME_APP_IDS 的顺序展示（而非 apps 原始顺序）
  const homeApps = HOME_APP_IDS.map((id) => apps.find((a) => a.id === id)).filter(
    Boolean,
  ) as typeof apps
  const upcomingApps = UPCOMING_APP_IDS.map((id) => apps.find((a) => a.id === id)).filter(
    Boolean,
  ) as typeof apps

  const switchTab = (k: TabKey) => {
    setTab(k)
    setPage(1)
  }

  const pagedTodos = todos.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const pagedDone = doneSorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  return (
    <div className="ht-wrap" id="app-grid">
      {/* 4 个 tab：等宽横排，激活深蓝 */}
      <div className="ht-tabs" role="tablist" aria-label="首页面板切换">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            className={`ht-tab${tab === t.key ? ' on' : ''}`}
            onClick={() => switchTab(t.key)}
          >
            <span className="ht-tab-ico">{t.icon}</span>
            <span>{t.label}</span>
            {t.key === 'todos' && <i className="ht-badge">{todos.length}</i>}
          </button>
        ))}
      </div>

      <div className="ht-body" role="tabpanel">
        {tab === 'todos' && (
          <>
            <div className="ht-table-head">
              <span className="ht-th-title">事项名称</span>
              <span className="ht-th-type">类型</span>
              <span className="ht-th-meta">来源 / 截止时间</span>
              <span className="ht-th-op">操作</span>
            </div>
            <div className="ht-list">
              {pagedTodos.map((t) => (
                <div className="ht-row ht-row-col" key={t.id}>
                  <span className="ht-row-title">{t.title}</span>
                  <Tag color={TODO_TAG[t.type] ?? 'default'} className="ht-row-tag ht-col-type">
                    {t.type}
                  </Tag>
                  <span className="ht-row-meta ht-col-meta">
                    {t.system} · {t.time}
                  </span>
                  <span className="ht-col-op">
                    <button
                      type="button"
                      className="ht-handle-btn"
                      onClick={() => window.open(withBase(`/todo/${t.id}`), '_blank')}
                      title={`办理：${t.title}`}
                    >
                      办理
                    </button>
                  </span>
                </div>
              ))}
            </div>
            <Pager page={page} total={todos.length} onChange={setPage} />
          </>
        )}

        {tab === 'done' && (
          <>
            <div className="ht-list">
              {pagedDone.map((d) => (
                <div className="ht-row ht-row-static" key={d.id}>
                  <Tag color={TODO_TAG[d.type] ?? 'default'} className="ht-row-tag">
                    {d.type}
                  </Tag>
                  <span className="ht-row-title">{d.title}</span>
                  <Tag color={RESULT_TAG[d.result] ?? 'default'} className="ht-row-tag ht-row-result">
                    {d.result}
                  </Tag>
                  <span className="ht-row-meta">
                    {d.system} · {d.time}
                  </span>
                </div>
              ))}
            </div>
            <Pager page={page} total={doneSorted.length} onChange={setPage} />
          </>
        )}

        {tab === 'notices' && <NewsPanel />}

        {tab === 'workflow' && <WorkflowPanel />}

        {tab === 'apps' && (
          <>
            <div className="ht-body-head">
              <span>共 {homeApps.length} 个应用，点击在新标签页打开</span>
              <span className="ht-hint">集中办理制度、人员、文档、评审等各类事务</span>
            </div>
            <div className="ht-wall">
              {homeApps.map((app) => (
                <button
                  key={app.id}
                  type="button"
                  className="ht-app"
                  title={app.desc}
                  onClick={() =>
                    window.open(
                      withBase(`/app/${app.id}${app.id === 'org' ? '?entry=center' : ''}`),
                      '_blank',
                    )
                  }
                >
                  <span className="ht-app-ico" style={{ color: app.color }}>
                    {app.icon}
                  </span>
                  <span className="ht-app-name">{app.name}</span>
                </button>
              ))}
            </div>

            {/* 规划中应用：后续开发上线，点击仅提示、不跳转 */}
            <div className="ht-app-section-label">
              <span className="ht-app-section-line" />
              <span>规划中 · 敬请期待</span>
              <span className="ht-app-section-line" />
            </div>
            <div className="ht-wall ht-wall-soon">
              {upcomingApps.map((app) => (
                <button
                  key={app.id}
                  type="button"
                  className="ht-app ht-app-soon"
                  title={`${app.desc}（规划中，暂未上线）`}
                  onClick={() => message.info(`「${app.name}」正在规划建设中，敬请期待`)}
                >
                  <span className="ht-app-soon-tag">待上线</span>
                  <span className="ht-app-ico">{app.icon}</span>
                  <span className="ht-app-name">{app.name}</span>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
