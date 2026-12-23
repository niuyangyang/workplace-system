import { withBase } from '../base'
import { useMemo, useState, useEffect, useRef, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Layout, Menu, Breadcrumb, Avatar, Button, Space, Table, Tag, Input, Card, Badge, Modal } from 'antd'
import type { MenuProps, TableColumnsType } from 'antd'
import {
  FileTextOutlined,
  SafetyCertificateOutlined,
  DatabaseOutlined,
  CheckSquareOutlined,
  CodeOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  BellOutlined,
  SettingOutlined,
  LogoutOutlined,
  SearchOutlined,
  PictureOutlined,
  CheckOutlined,
} from '@ant-design/icons'
// 复用脚手架的通用后台布局与专属样式，保证“样式一模一样”
import './orgCenter.css'
import './scaffold.css'
import './workSummary.css'

const { Header, Content } = Layout

type WsMenuKey = 'prd' | 'func' | 'data' | 'checklist' | 'dev'

const menuItems: MenuProps['items'] = [
  { key: 'prd', icon: <FileTextOutlined />, label: 'PRD文档' },
  { key: 'func', icon: <SafetyCertificateOutlined />, label: '功能权限' },
  { key: 'data', icon: <DatabaseOutlined />, label: '数据权限' },
  { key: 'checklist', icon: <CheckSquareOutlined />, label: '走查清单' },
  { key: 'dev', icon: <CodeOutlined />, label: '开发文档' },
]

const menuLabelMap: Record<WsMenuKey, string[]> = {
  prd: ['PRD文档'],
  func: ['功能权限'],
  data: ['数据权限'],
  checklist: ['走查清单'],
  dev: ['开发文档'],
}

/* ============================ 文档型内容渲染 ============================ */
type Block =
  | { t: 'h3'; v: string }
  | { t: 'p'; v: string }
  | { t: 'ul'; v: string[] }
  | { t: 'ol'; v: string[] }
  | { t: 'quote'; v: string }
  | { t: 'code'; v: string }
  | { t: 'table'; head: string[]; rows: string[][] }
  | { t: 'flow'; flows: FlowSpec[] }

function renderBlock(b: Block, i: number): ReactNode {
  switch (b.t) {
    case 'h3':
      return <h3 key={i} className="ws-doc-h3">{b.v}</h3>
    case 'p':
      return <p key={i} className="ws-doc-p">{b.v}</p>
    case 'ul':
      return <ul key={i} className="ws-doc-ul">{b.v.map((x, j) => <li key={j}>{x}</li>)}</ul>
    case 'ol':
      return <ol key={i} className="ws-doc-ol">{b.v.map((x, j) => <li key={j}>{x}</li>)}</ol>
    case 'quote':
      return <blockquote key={i} className="ws-doc-quote">{b.v}</blockquote>
    case 'code':
      return <pre key={i} className="ws-doc-code"><code>{b.v}</code></pre>
    case 'flow':
      return <FlowChart flows={b.flows} key={i} />
    case 'table':
      return (
        <div key={i} className="ws-doc-table-wrap">
          <table className="ws-doc-table">
            <thead>
              <tr>{b.head.map((h, j) => <th key={j}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {b.rows.map((r, j) => (
                <tr key={j}>{r.map((c, k) => <td key={k}>{c}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      )
  }
}

type FlowNodeKind = 'start' | 'end' | 'process' | 'decision'
interface FlowNodeSpec { x: number; y: number; label: string; kind?: FlowNodeKind }
interface FlowEdgeSpec { d: string; label?: string; lx?: number; ly?: number; dashed?: boolean }
interface FlowSpec {
  title: string
  accent: string
  lanes: { name: string; color: string }[]
  nodes: FlowNodeSpec[]
  edges: FlowEdgeSpec[]
}

const FLOW_ROW_TOP = [19, 109, 199]
const FLOW_ROW_H = 74

function FlowNodeShape({ node, accent }: { node: FlowNodeSpec; accent: string }) {
  const { x, y, label, kind = 'process' } = node
  if (kind === 'decision') {
    return (
      <g>
        <path d={`M${x} ${y - 28} L${x + 60} ${y} L${x} ${y + 28} L${x - 60} ${y} Z`} fill="#fff" stroke={accent} strokeWidth="1.6" strokeLinejoin="round" />
        <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize="11" fontWeight="500" fill="#1f2733">{label}</text>
      </g>
    )
  }
  if (kind === 'start' || kind === 'end') {
    return (
      <g>
        <rect x={x - 31} y={y - 16} width="62" height="32" rx="16" fill={accent} fillOpacity="0.1" stroke={accent} strokeWidth="1.4" />
        <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize="11.5" fontWeight="600" fill={accent}>{label}</text>
      </g>
    )
  }
  return (
    <g>
      <rect x={x - 50} y={y - 20} width="100" height="40" rx="8" fill="#fff" stroke={accent} strokeWidth="1.3" />
      <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize="11" fill="#1f2733">{label}</text>
    </g>
  )
}

function FlowChart({ flows }: { flows: FlowSpec[] }) {
  return (
    <div className="ws-flowchart">
      {flows.map((flow, fi) => (
        <div className="ws-flow-item" key={flow.title}>
          <div className="ws-flow-title">{flow.title}</div>
          <svg viewBox="0 0 880 290" className="ws-flow-svg" role="img" aria-label={flow.title}>
            <defs>
              <marker id={`flow-arrow-${fi}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M2 1L8 5L2 9" fill="none" stroke={flow.accent} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </marker>
            </defs>
            {flow.lanes.map((lane, li) => (
              <g key={lane.name}>
                <rect x="10" y={FLOW_ROW_TOP[li]} width="860" height={FLOW_ROW_H} rx="10" fill={li % 2 === 0 ? '#f8fafc' : '#f2f6fc'} />
                <rect x="16" y={FLOW_ROW_TOP[li] + 24} width="84" height="26" rx="6" fill={lane.color} fillOpacity="0.12" />
                <text x="58" y={FLOW_ROW_TOP[li] + 37} textAnchor="middle" dominantBaseline="central" fontSize="10.5" fontWeight="600" fill={lane.color}>{lane.name}</text>
              </g>
            ))}
            {flow.edges.map((e, i) => (
              <g key={i}>
                <path
                  d={e.d}
                  fill="none"
                  stroke={flow.accent}
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  markerEnd={`url(#flow-arrow-${fi})`}
                  strokeDasharray={e.dashed ? '4 4' : undefined}
                />
                {e.label && <text x={e.lx} y={e.ly} fontSize="10.5" fill="#7b8499">{e.label}</text>}
              </g>
            ))}
            {flow.nodes.map((n) => <FlowNodeShape key={`${n.label}-${n.x}-${n.y}`} node={n} accent={flow.accent} />)}
          </svg>
        </div>
      ))}
    </div>
  )
}

const CORE_FLOWS: FlowSpec[] = [
  {
    title: '入职流程',
    accent: '#1f4bc1',
    lanes: [
      { name: 'HR / 管理员', color: '#1f4bc1' },
      { name: '系统', color: '#0ea5e9' },
      { name: '新员工', color: '#0d9488' },
    ],
    nodes: [
      { x: 150, y: 56, label: '开始', kind: 'start' },
      { x: 280, y: 56, label: '提交入职信息' },
      { x: 410, y: 146, label: '信息完整？', kind: 'decision' },
      { x: 410, y: 56, label: '退回补充资料' },
      { x: 540, y: 146, label: '自动创建账号' },
      { x: 670, y: 146, label: '分配角色权限' },
      { x: 670, y: 236, label: '员工激活账号' },
      { x: 800, y: 236, label: '结束', kind: 'end' },
    ],
    edges: [
      { d: 'M181 56 H230' },
      { d: 'M280 76 V146 H350' },
      { d: 'M410 118 V76', label: '否', lx: 418, ly: 102 },
      { d: 'M410 36 V18 H280 V36', dashed: true },
      { d: 'M470 146 H490', label: '是', lx: 474, ly: 138 },
      { d: 'M590 146 H620' },
      { d: 'M670 166 V216' },
      { d: 'M720 236 H769' },
    ],
  },
  {
    title: '审批流程',
    accent: '#8b5cf6',
    lanes: [
      { name: '申请人', color: '#8b5cf6' },
      { name: '审批人', color: '#1f4bc1' },
      { name: '业务系统', color: '#0ea5e9' },
    ],
    nodes: [
      { x: 150, y: 56, label: '开始', kind: 'start' },
      { x: 280, y: 56, label: '提交申请' },
      { x: 410, y: 146, label: '路由审批人' },
      { x: 540, y: 146, label: '审批通过？', kind: 'decision' },
      { x: 670, y: 236, label: '回写业务系统' },
      { x: 800, y: 236, label: '结束', kind: 'end' },
      { x: 540, y: 56, label: '驳回通知申请人' },
    ],
    edges: [
      { d: 'M181 56 H230' },
      { d: 'M280 76 V146 H360' },
      { d: 'M460 146 H480' },
      { d: 'M540 118 V76', label: '否', lx: 550, ly: 102 },
      { d: 'M600 146 H670 V216', label: '是', lx: 610, ly: 138 },
      { d: 'M720 236 H769' },
      { d: 'M590 56 H800 V220' },
    ],
  },
  {
    title: '制度发布流程',
    accent: '#0d9488',
    lanes: [
      { name: '起草人', color: '#0d9488' },
      { name: '评审人', color: '#f59e0b' },
      { name: '超级管理员', color: '#1f4bc1' },
    ],
    nodes: [
      { x: 150, y: 56, label: '开始', kind: 'start' },
      { x: 280, y: 56, label: '起草制度' },
      { x: 410, y: 146, label: '评审通过？', kind: 'decision' },
      { x: 410, y: 56, label: '退回修改' },
      { x: 540, y: 236, label: '发布并同步前台' },
      { x: 670, y: 236, label: '结束', kind: 'end' },
    ],
    edges: [
      { d: 'M181 56 H230' },
      { d: 'M280 76 V146 H350' },
      { d: 'M410 118 V76', label: '否', lx: 418, ly: 102 },
      { d: 'M410 36 V18 H280 V36', dashed: true },
      { d: 'M470 146 H540 V216', label: '是', lx: 480, ly: 138 },
      { d: 'M590 236 H639' },
    ],
  },
]

function DocView({ updatedAt, sections }: { updatedAt: string; sections: { title: string; blocks: Block[] }[] }) {
  return (
    <div className="ws-doc">
      <div className="ws-doc-meta">最后更新：{updatedAt}　·　版本 v1.2</div>
      {sections.map((s) => (
        <section key={s.title} className="ws-doc-sec">
          <h2 className="ws-doc-h2">{s.title}</h2>
          {s.blocks.map((b, i) => renderBlock(b, i))}
        </section>
      ))}
    </div>
  )
}

/* ============================ PRD 文档 ============================ */
function PrdView() {
  const sections = useMemo(
    () => [
      {
        title: '一、项目背景与目标',
        blocks: [
          { t: 'p', v: '本系统面向高校行政与教学管理场景，将原本分散在多个独立系统中的人事、考勤、制度、审批等能力统一收敛到一个门户中，解决“系统多、入口散、数据不通”的痛点。' },
          { t: 'p', v: '核心目标：统一入口提升使用效率、沉淀制度知识、打通跨系统数据、为后续智能问答与数据大屏提供统一的数据底座。' },
          { t: 'quote', v: '衡量成功的关键指标：新员工从录入到可用账号的耗时 ≤ 3 分钟；制度发布到全员可见 ≤ 5 分钟；90% 的日常操作可在 2 次点击内完成。' },
        ] as Block[],
      },
      {
        title: '二、用户角色',
        blocks: [
          { t: 'ul', v: ['超级管理员：拥有全部模块的最高权限，可管理配置与账号。', '学院管理员：管理学院内师生数据与考勤规则。', '教师：管理本人课程、查看所授班级学生信息。', '学生：查看个人信息、选课与校园服务。', '普通员工：使用考勤、订餐、审批等自助服务。'] } as Block,
        ] as Block[],
      },
      {
        title: '三、功能概述',
        blocks: [
          { t: 'ul', v: ['人员组织：组织架构、教师、学生、用户的统一维护与同步。', '系统设置：角色、菜单、密钥、令牌、操作日志等后台能力。', '制度管理：制度起草、评审、发布与公开门户。', '工作台应用：考勤、订餐、会议室、审批、文档等高频场景。', '智能问答：基于知识库的多轮问答助手。'] } as Block,
        ] as Block[],
      },
      {
        title: '四、核心流程',
        blocks: [
          { t: 'p', v: '以下为核心业务的流程图，按角色泳道划分职责，菱形为条件判断节点，虚线为不通过时的回退路径。' },
          { t: 'flow', flows: CORE_FLOWS } as Block,
        ] as Block[],
      },
      {
        title: '五、非功能性需求',
        blocks: [
          { t: 'ul', v: ['性能：万级数据列表首屏 ≤ 1.5s；关键接口 P95 ≤ 300ms。', '安全：敏感信息（手机/邮箱/薪资）列表脱敏；越权访问一律拦截。', '兼容性：Chrome / Edge 最新两版；移动端 ≤ 520px 无横向滚动。'] } as Block,
        ] as Block[],
      },
      {
        title: '六、里程碑',
        blocks: [
          {
            t: 'table',
            head: ['阶段', '时间', '交付物'],
            rows: [
              ['M1 基础框架', '2026-09', '门户 + 应用中心 + 脚手架'],
              ['M2 核心模块', '2026-10', '用户/令牌/制度/智能问答'],
              ['M3 数据打通', '2026-11', '数据大屏 + 工作总结闭环'],
            ],
          } as Block,
        ] as Block[],
      },
    ],
    [],
  )
  return <DocView updatedAt="2026-11-08 14:20" sections={sections} />
}

/* ============================ 开发文档（左目录 + 右内容） ============================ */
type Kv = { k: string; v: string }

interface EnvDoc {
  key: string
  title: string
  db: Kv[]
  nacos: Kv[]
  third: Kv[]
  server: Kv[]
  deploy: Kv[]
}

const ENVS: EnvDoc[] = [
  {
    key: 'dev',
    title: '开发环境',
    db: [
      { k: '数据库地址', v: '192.168.10.21:3306' },
      { k: '数据库名', v: 'workplace_dev' },
      { k: '账号', v: 'dev_rw' },
      { k: '密码', v: '已加密存储（Dev@2026）' },
      { k: '版本', v: 'MySQL 8.0.36' },
    ],
    nacos: [
      { k: 'Nacos 地址', v: 'http://192.168.10.30:8848/nacos' },
      { k: '命名空间', v: 'dev' },
      { k: '分组', v: 'WORKPLACE_GROUP' },
      { k: '配置 ID', v: 'workplace-dev.yaml' },
    ],
    third: [
      { k: '企业微信', v: '审批 / 消息推送（测试企业 corpid）' },
      { k: '阿里云 OSS', v: '头像与附件存储（开发桶）' },
      { k: '短信', v: '阿里云短信（测试模板）' },
    ],
    server: [
      { k: '内网 IP', v: '192.168.10.21' },
      { k: '操作系统', v: 'CentOS 7.9' },
      { k: '配置', v: '8C 16G' },
      { k: '用途', v: '开发综合服务器' },
    ],
    deploy: [
      { k: '前端目录', v: '/data/apps/workplace-web' },
      { k: '后端目录', v: '/data/apps/workplace-backend' },
      { k: '日志目录', v: '/data/logs/workplace' },
      { k: '启动命令', v: 'sh deploy.sh dev' },
    ],
  },
  {
    key: 'test',
    title: '测试环境',
    db: [
      { k: '数据库地址', v: '10.20.30.11:3306' },
      { k: '数据库名', v: 'workplace_test' },
      { k: '账号', v: 'test_rw' },
      { k: '密码', v: '已加密存储（Test@2026）' },
      { k: '版本', v: 'MySQL 8.0.36' },
    ],
    nacos: [
      { k: 'Nacos 地址', v: 'http://10.20.30.20:8848/nacos' },
      { k: '命名空间', v: 'test' },
      { k: '分组', v: 'TEST_GROUP' },
      { k: '配置 ID', v: 'workplace-test.yaml' },
    ],
    third: [
      { k: '企业微信', v: '审批 / 消息推送（测试企业）' },
      { k: '阿里云 OSS', v: '头像与附件存储（测试桶）' },
      { k: '短信', v: '阿里云短信（测试模板）' },
    ],
    server: [
      { k: '内网 IP', v: '10.20.30.11' },
      { k: '操作系统', v: 'CentOS 7.9' },
      { k: '配置', v: '8C 16G' },
      { k: '用途', v: '测试服务器' },
    ],
    deploy: [
      { k: '前端目录', v: '/data/apps/workplace-web' },
      { k: '后端目录', v: '/data/apps/workplace-backend' },
      { k: '日志目录', v: '/data/logs/workplace' },
      { k: '启动命令', v: 'sh deploy.sh test' },
    ],
  },
  {
    key: 'prod',
    title: '正式环境',
    db: [
      { k: '数据库地址', v: 'rm-bp1****.mysql.rds.aliyuncs.com:3306' },
      { k: '数据库名', v: 'workplace_prod' },
      { k: '账号', v: 'prod_rw' },
      { k: '密码', v: '已加密存储（主备分离）' },
      { k: '版本', v: 'RDS MySQL 8.0 高可用版（主备）' },
    ],
    nacos: [
      { k: 'Nacos 地址', v: 'http://nacos.internal:8848/nacos' },
      { k: '命名空间', v: 'prod' },
      { k: '分组', v: 'PROD_GROUP' },
      { k: '配置 ID', v: 'workplace-prod.yaml' },
    ],
    third: [
      { k: '企业微信', v: '审批 / 消息推送（正式企业）' },
      { k: '阿里云 OSS', v: '正式桶 + CDN 加速' },
      { k: '短信', v: '阿里云短信（正式签名）' },
      { k: 'Cloudflare', v: 'Pages / Workers 托管与加速' },
    ],
    server: [
      { k: '公网 IP', v: '49.233.240.214（以及多节点 ECS）' },
      { k: '操作系统', v: 'Ubuntu 22.04' },
      { k: '配置', v: '4C 8G × 2（负载均衡）' },
      { k: '用途', v: '生产环境集群' },
    ],
    deploy: [
      { k: '前端目录', v: '/opt/workplace/web' },
      { k: '后端目录', v: '/opt/workplace/backend' },
      { k: '日志目录', v: '/var/log/workplace' },
      { k: '启动命令', v: 'sh deploy.sh prod（CF Pages 自动部署）' },
    ],
  },
]


/* Git 仓库地址：中心「制度管理与服务平台」→ 前端 / 后端 → 前台 / 后台 */
const REPO_ROOT = 'https://git.example.com/demo/policy/'  // 演示地址，已脱敏
const REPO_MAP = [
  {
    side: '前端',
    color: '#8b5cf6',
    repos: [
      { label: '前台', url: REPO_ROOT + 'policy-portal' },
      { label: '后台', url: REPO_ROOT + 'policy-manage' },
    ],
  },
  {
    side: '后端',
    color: '#10b981',
    repos: [
      { label: '前台', url: REPO_ROOT + 'nies-smsp-web-api' },
      { label: '后台', url: REPO_ROOT + 'nies-smsp-manage-api' },
    ],
  },
]

/* Git 仓库脑图：中心 → 前端/后端 → 前台/后台，与开发文档截图一致 */
function RepoMindMap() {
  const all = REPO_MAP.flatMap((g) => g.repos.map((r) => r.url))
  return (
    <div className="ws-repo-map">
      <svg viewBox="0 0 800 250" role="img" aria-label="Git 仓库地址脑图">
        <g>
          {/* 中心节点 */}
          <rect x="24" y="103" width="132" height="44" rx="8" fill="#f1f5f9" stroke="#cbd5e1" />
          <text x="90" y="130" textAnchor="middle" fontSize="12" fontWeight="600" fill="#1f2733">制度管理与服务平台</text>

          {/* 前端分支（紫） */}
          <path d="M156 125 C196 125 196 64 236 64" fill="none" stroke="#8b5cf6" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M236 64 L296 64" fill="none" stroke="#8b5cf6" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M236 64 C266 64 266 108 296 108" fill="none" stroke="#8b5cf6" strokeWidth="2.5" strokeLinecap="round" />
          <text x="200" y="52" fontSize="11" fill="#8b5cf6">前端</text>
          {REPO_MAP[0].repos.map((r, i) => (
            <text key={r.label} x="302" y={i === 0 ? 68 : 112} fontSize="12" fill="#1f4bc1">
              {r.label}({r.url})
            </text>
          ))}

          {/* 后端分支（绿） */}
          <path d="M156 145 C196 145 196 164 236 164" fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M236 164 L296 164" fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M236 164 C266 164 266 208 296 208" fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" />
          <text x="200" y="158" fontSize="11" fill="#10b981">后端</text>
          {REPO_MAP[1].repos.map((r, i) => (
            <text key={r.label} x="302" y={i === 0 ? 168 : 212} fontSize="12" fill="#0ea5e9">
              {r.label}({r.url})
            </text>
          ))}
        </g>
      </svg>
      <div className="ws-repo-links">
        {all.map((url) => (
          <span key={url}><CodeOutlined /> {url.replace(REPO_ROOT, '')}</span>
        ))}
        <span className="ws-repo-mask-note">演示地址，已脱敏</span>
      </div>
    </div>
  )
}

/* 分支模型「知识图谱」：应用 → 前端/后端 仓库 → dev / test / master 三分支 */
function KvTable({ rows }: { rows: Kv[] }) {
  return (
    <table className="ws-kv-table">
      <tbody>
        {rows.map((r) => (
          <tr key={r.k}>
            <td className="ws-kv-k">{r.k}</td>
            <td className="ws-kv-v">{r.v}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function DevView() {
  const [active, setActive] = useState<string>('git')
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = document.querySelector('.org-content') as HTMLElement | null
    const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-docsec]'))
    if (!sections.length) return
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive((e.target as HTMLElement).dataset.docsec as string)
        })
      },
      { root, rootMargin: '0px 0px -70% 0px', threshold: 0 },
    )
    sections.forEach((s) => obs.observe(s))
    return () => obs.disconnect()
  }, [])

  const scrollTo = (id: string) => {
    const el = document.getElementById(`docsec-${id}`)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const tocTop = [
    { id: 'git', label: 'Git 仓库地址' },
    { id: 'dev', label: '开发环境' },
    { id: 'test', label: '测试环境' },
    { id: 'prod', label: '正式环境' },
  ]
  const envSubs = [
    { id: 'db', label: '数据库配置信息' },
    { id: 'nacos', label: 'Nacos 配置信息' },
    { id: 'third', label: '第三方对接信息' },
    { id: 'server', label: '服务器信息' },
    { id: 'deploy', label: '部署目录信息' },
  ]

  return (
    <div className="ws-doc2">
      <aside className="ws-doc-toc">
        <div className="ws-doc-toc-title">目录</div>
        <ul className="ws-doc-toc-list">
          {tocTop.map((t) => (
            <li key={t.id} className="ws-doc-toc-item">
              <button
                className={`ws-doc-toc-link${active === t.id ? ' active' : ''}`}
                onClick={() => scrollTo(t.id)}
              >
                {t.label}
              </button>
              {(t.id === 'dev' || t.id === 'test' || t.id === 'prod') && (
                <ul className="ws-doc-toc-sub">
                  {envSubs.map((s) => (
                    <li key={s.id}>
                      <button className="ws-doc-toc-sublink" onClick={() => scrollTo(`${t.id}-${s.id}`)}>
                        {s.label}
                      </button>
                    </li>
                  ))}
                </ul>
              )}


            </li>
          ))}
        </ul>
      </aside>

      <div className="ws-doc-main" ref={scrollRef}>
        <section className="ws-doc-sec2" id="docsec-git" data-docsec="git">
          <h2 className="ws-doc-h2">Git 仓库地址</h2>
          <RepoMindMap />
          <p className="ws-doc-p">
            仓库按「前端 / 后端 × 前台 / 后台」拆成四个：<code className="scaf-mono">policy-portal</code>（前台）、
            <code className="scaf-mono">policy-manage</code>（前端后台）、<code className="scaf-mono">nies-smsp-web-api</code>（后端前台）、
            <code className="scaf-mono">nies-smsp-manage-api</code>（后端后台）。演示地址已脱敏，仅用于展示仓库组织方式。
          </p>

        </section>

        {ENVS.map((env) => (
          <section className="ws-doc-sec2" key={env.key} id={`docsec-${env.key}`} data-docsec={env.key}>
            <h2 className="ws-doc-h2">{env.title}</h2>

            <h3 className="ws-doc-h3" id={`docsec-${env.key}-db`}>数据库配置信息</h3>
            <KvTable rows={env.db} />

            <h3 className="ws-doc-h3" id={`docsec-${env.key}-nacos`}>Nacos 配置信息</h3>
            <KvTable rows={env.nacos} />

            <h3 className="ws-doc-h3" id={`docsec-${env.key}-third`}>第三方对接信息</h3>
            <KvTable rows={env.third} />

            <h3 className="ws-doc-h3" id={`docsec-${env.key}-server`}>服务器信息</h3>
            <KvTable rows={env.server} />

            <h3 className="ws-doc-h3" id={`docsec-${env.key}-deploy`}>服务器部署目录相关信息</h3>
            <KvTable rows={env.deploy} />
          </section>
        ))}
      </div>
    </div>
  )
}

/* ============================ Excel 表格型视图（通用骨架） ============================ */
function ExcelToolbar({ title, kw, setKw }: { title: string; kw: string; setKw: (v: string) => void }) {
  return (
    <div className="ws-view-head">
      <h4 className="org-page-title">{title}</h4>
      <div className="ws-xl-tools">
        <Input
          allowClear
          prefix={<SearchOutlined style={{ color: '#b8c0d0' }} />}
          placeholder="搜索关键字"
          value={kw}
          onChange={(e) => setKw(e.target.value)}
          style={{ width: 220 }}
        />
        <Button>筛选</Button>
        <Button type="primary">导出 Excel</Button>
      </div>
    </div>
  )
}

function FuncPermView() {
  const [kw, setKw] = useState('')
  const roles = ['超级管理员', '学院管理员', '教师', '学生', '普通员工']
  /* 每个模块下的菜单/操作按钮，roles 中列出具备该操作权限的角色 */
  const modules: { module: string; items: { menu: string; op: string; roles: string[] }[] }[] = [
    {
      module: '用户管理',
      items: [
        { menu: '用户列表', op: '查看', roles: ['超级管理员', '学院管理员'] },
        { menu: '用户列表', op: '新增', roles: ['超级管理员'] },
        { menu: '用户列表', op: '编辑', roles: ['超级管理员', '学院管理员'] },
        { menu: '用户列表', op: '删除', roles: ['超级管理员'] },
        { menu: '角色管理', op: '查看', roles: ['超级管理员'] },
        { menu: '角色管理', op: '配置', roles: ['超级管理员'] },
      ],
    },
    {
      module: '考勤管理',
      items: [
        { menu: '打卡记录', op: '查看', roles: ['超级管理员', '学院管理员', '教师', '普通员工'] },
        { menu: '打卡记录', op: '导出', roles: ['超级管理员', '学院管理员'] },
        { menu: '考勤规则', op: '配置', roles: ['超级管理员'] },
        { menu: '请假审批', op: '审批', roles: ['超级管理员', '学院管理员', '教师'] },
      ],
    },
    {
      module: '制度管理',
      items: [
        { menu: '制度清单', op: '查看', roles: ['超级管理员', '学院管理员', '教师', '学生', '普通员工'] },
        { menu: '制度起草', op: '新增', roles: ['超级管理员', '学院管理员'] },
        { menu: '制度评审', op: '评审', roles: ['超级管理员', '学院管理员'] },
        { menu: '制度发布', op: '发布', roles: ['超级管理员'] },
      ],
    },
    {
      module: '薪资管理',
      items: [
        { menu: '工资条', op: '查看', roles: ['超级管理员', '普通员工'] },
        { menu: '薪资核算', op: '编辑', roles: ['超级管理员'] },
      ],
    },
    {
      module: '系统设置',
      items: [
        { menu: '参数配置', op: '管理', roles: ['超级管理员'] },
        { menu: '操作日志', op: '查看', roles: ['超级管理员'] },
      ],
    },
  ]
  const flat = modules.flatMap((m) => m.items.map((it) => ({ ...it, module: m.module })))
  const list = kw ? flat.filter((r) => Object.values(r).join(' ').includes(kw)) : flat
  return (
    <div className="ws-view">
      <ExcelToolbar title="功能权限" kw={kw} setKw={setKw} />
      <Card className="org-table-card" styles={{ body: { padding: 0 } }}>
        <div className="ws-matrix-wrap">
          <table className="ws-matrix">
            <thead>
              <tr>
                <th rowSpan={2}>模块</th>
                <th rowSpan={2}>菜单名称</th>
                <th rowSpan={2}>操作按钮</th>
                <th colSpan={roles.length}>角色</th>
              </tr>
              <tr>
                {roles.map((r) => <th key={r}>{r}</th>)}
              </tr>
            </thead>
            <tbody>
              {list.map((r, i) => {
                const prev = list[i - 1]
                const showModule = !prev || prev.module !== r.module
                const sameMenuRun = list.filter((x) => x.module === r.module && x.menu === r.menu)
                const firstOfMenu = list.findIndex((x) => x.module === r.module && x.menu === r.menu) === i
                return (
                  <tr key={`${r.module}-${r.menu}-${r.op}`}>
                    {showModule && (
                      <td className="ws-matrix-module" rowSpan={list.filter((x) => x.module === r.module).length}>
                        {r.module}
                      </td>
                    )}
                    {firstOfMenu && (
                      <td className="ws-matrix-menu" rowSpan={sameMenuRun.length}>{r.menu}</td>
                    )}
                    <td>{r.op}</td>
                    {roles.map((role) => (
                      <td key={role} className="ws-matrix-check">
                        {r.roles.includes(role) ? <CheckOutlined className="ws-check-yes" /> : <span className="ws-check-no">—</span>}
                      </td>
                    ))}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}


function DataPermView() {
  const [kw, setKw] = useState('')
  const roles = ['超级管理员', '学院管理员', '部门负责人', '教师', '普通员工']
  /* 单元格内容直接用自然语言描述该角色对接口的可见数据范围 */
  const ALL = '访问全部数据'
  const NONE = '无权限'
  const modules: { menu: string; rows: { api: string; desc: Record<string, string> }[] }[] = [
    {
      menu: '用户管理',
      rows: [
        {
          api: '用户分页列表',
          desc: {
            超级管理员: ALL,
            学院管理员: '查看本学院及下级部门的用户数据',
            部门负责人: '查看本部门及下级部门的用户数据',
            教师: '查看本人所授班级学生数据',
            普通员工: '仅查看本人信息',
          },
        },
        {
          api: '用户详情',
          desc: {
            超级管理员: ALL,
            学院管理员: '本学院用户，手机号/邮箱脱敏',
            部门负责人: '本部门用户，敏感字段脱敏',
            教师: '所授班级学生，仅基础字段',
            普通员工: '仅本人，可编辑个人资料',
          },
        },
      ],
    },
    {
      menu: '考勤管理',
      rows: [
        {
          api: '考勤分页列表',
          desc: {
            超级管理员: ALL,
            学院管理员: '查看本学院全部考勤记录',
            部门负责人: '查看本部门及下级部门考勤记录',
            教师: '查看所授班级学生考勤',
            普通员工: '仅查看本人考勤记录',
          },
        },
        {
          api: '考勤统计',
          desc: {
            超级管理员: ALL,
            学院管理员: '本学院出勤率与异常统计',
            部门负责人: '本部门及下级部门出勤统计',
            教师: '所授班级出勤汇总',
            普通员工: NONE,
          },
        },
      ],
    },
    {
      menu: '薪资管理',
      rows: [
        {
          api: '薪资分页列表',
          desc: {
            超级管理员: ALL,
            学院管理员: NONE,
            部门负责人: NONE,
            教师: NONE,
            普通员工: '仅查看本人工资条',
          },
        },
        {
          api: '薪资核算',
          desc: {
            超级管理员: ALL,
            学院管理员: NONE,
            部门负责人: NONE,
            教师: NONE,
            普通员工: NONE,
          },
        },
      ],
    },
    {
      menu: '制度管理',
      rows: [
        {
          api: '制度分页列表',
          desc: {
            超级管理员: ALL,
            学院管理员: '查看已发布及本学院起草的制度',
            部门负责人: '查看已发布制度',
            教师: '查看已发布制度',
            普通员工: '查看已发布制度',
          },
        },
      ],
    },
  ]
  const flat = modules.flatMap((m) => m.rows.map((r) => ({ ...r, menu: m.menu })))
  const list = kw ? flat.filter((r) => (r.menu + r.api + Object.values(r.desc).join(' ')).includes(kw)) : flat
  return (
    <div className="ws-view">
      <ExcelToolbar title="数据权限" kw={kw} setKw={setKw} />
      <Card className="org-table-card" styles={{ body: { padding: 0 } }}>
        <div className="ws-matrix-wrap">
          <table className="ws-matrix ws-matrix-data">
            <thead>
              <tr>
                <th rowSpan={2}>菜单名称</th>
                <th rowSpan={2}>数据对象</th>
                <th colSpan={roles.length}>角色</th>
              </tr>
              <tr>
                {roles.map((r) => <th key={r}>{r}</th>)}
              </tr>
            </thead>
            <tbody>
              {list.map((r, i) => {
                const firstOfMenu = list.findIndex((x) => x.menu === r.menu) === i
                const sameMenuRun = list.filter((x) => x.menu === r.menu)
                return (
                  <tr key={r.api}>
                    {firstOfMenu && (
                      <td className="ws-matrix-menu" rowSpan={sameMenuRun.length}>{r.menu}</td>
                    )}
                    <td className="ws-matrix-object">{r.api}</td>
                    {roles.map((role) => (
                      <td key={role} className={r.desc[role] === NONE ? 'ws-matrix-none' : 'ws-matrix-desc'}>
                        {r.desc[role] || NONE}
                      </td>
                    ))}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}


/* ----------------------------- 走查清单 ----------------------------- */
interface CheckRow {
  id: string
  module: string // 所属模块
  account: string // 操作账号
  desc: string // 问题描述（允许有截图）
  shot?: boolean // 是否附带截图
  fixer: string // 修改人
  status: '未开始' | '进行中' | '已完成' // 状态
  result: '验证通过' | '验证未通过' | '' // 验证结果
}

function ChecklistView() {
  const [kw, setKw] = useState('')
  const [shot, setShot] = useState<CheckRow | null>(null)
  const data: CheckRow[] = [
    { id: 'C01', module: '用户管理', account: 'zhangsan', desc: '新增用户提交按钮偶发无响应，附浏览器控制台报错截图。', shot: true, fixer: '李四', status: '已完成', result: '验证通过' },
    { id: 'C02', module: '考勤管理', account: 'lisi', desc: '打卡记录导出为 Excel 后中文出现乱码。', shot: true, fixer: '王五', status: '已完成', result: '验证未通过' },
    { id: 'C03', module: '移动端适配', account: 'zhangsan', desc: '窄屏（≤520px）页面底部出现横向滚动条。', shot: false, fixer: '李四', status: '进行中', result: '' },
    { id: 'C04', module: '制度管理', account: 'wangwu', desc: '富文本编辑器粘贴图片后比例失真、清晰度下降。', shot: true, fixer: '赵六', status: '进行中', result: '' },
    { id: 'C05', module: '智能问答', account: 'zhaoliu', desc: '多轮对话中上下文偶发丢失，答非所问。', shot: false, fixer: '', status: '未开始', result: '' },
    { id: 'C06', module: '数据权限', account: 'wangwu', desc: '学院管理员可越级查看非本学院薪资数据。', shot: true, fixer: '钱七', status: '已完成', result: '验证通过' },
    { id: 'C07', module: '系统设置', account: 'admin', desc: '令牌过期后旧令牌仍可调用接口，未返回 401。', shot: false, fixer: '钱七', status: '已完成', result: '验证未通过' },
    { id: 'C08', module: '会议室预订', account: 'lisi', desc: '同一时段重复预订未做冲突校验。', shot: false, fixer: '王五', status: '进行中', result: '' },
    { id: 'C09', module: '员工订餐', account: 'zhaoliu', desc: '移动端提交订单后金额显示延迟约 1 秒。', shot: false, fixer: '', status: '未开始', result: '' },
    { id: 'C10', module: '门户首页', account: 'zhangsan', desc: '待办角标数字与列表实际条数不一致。', shot: true, fixer: '李四', status: '已完成', result: '验证通过' },
  ]
  const list = useMemo(
    () => (kw ? data.filter((r) => Object.values(r).join(' ').includes(kw)) : data),
    [kw],
  )
  const statusColor: Record<CheckRow['status'], string> = { 未开始: 'default', 进行中: 'processing', 已完成: 'green' }
  const resultColor: Record<Exclude<CheckRow['result'], ''>, string> = { 验证通过: 'green', 验证未通过: 'red' }
  const columns: TableColumnsType<CheckRow> = [
    { title: '编号', dataIndex: 'id', key: 'id', width: 70, fixed: 'left', render: (v: string) => <span className="xl-cell-strong">{v}</span> },
    { title: '所属模块', dataIndex: 'module', key: 'module', width: 110, render: (v: string) => <span className="xl-cell-strong">{v}</span> },
    { title: '操作账号', dataIndex: 'account', key: 'account', width: 110, render: (v: string) => <span className="scaf-mono">{v}</span> },
    {
      title: '问题描述',
      dataIndex: 'desc',
      key: 'desc',
      render: (v: string, r: CheckRow) => (
        <div className="ws-desc-cell">
          <span className="ws-desc-text">{v}</span>
          {r.shot && (
            <Button type="link" size="small" className="ws-shot-link" icon={<PictureOutlined />} onClick={() => setShot(r)}>
              查看截图
            </Button>
          )}
        </div>
      ),
    },
    { title: '修改人', dataIndex: 'fixer', key: 'fixer', width: 90, align: 'center', render: (v: string) => (v ? v : <span className="ws-muted">—</span>) },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 96,
      align: 'center',
      render: (v: CheckRow['status']) => <Tag color={statusColor[v]}>{v}</Tag>,
    },
    {
      title: '验证结果',
      dataIndex: 'result',
      key: 'result',
      width: 110,
      align: 'center',
      render: (v: CheckRow['result']) =>
        v ? <Tag color={resultColor[v]}>{v}</Tag> : <span className="ws-muted">—</span>,
    },
  ]
  return (
    <div className="ws-view">
      <ExcelToolbar title="走查清单" kw={kw} setKw={setKw} />
      <Card className="org-table-card" styles={{ body: { padding: 0 } }}>
        <Table<CheckRow>
          className="xl-table"
          columns={columns}
          dataSource={list}
          rowKey="id"
          size="small"
          bordered
          scroll={{ x: 920 }}
          pagination={false}
        />
      </Card>
      <Modal
        open={!!shot}
        title={shot ? `问题截图 · ${shot.id} ${shot.module}` : ''}
        footer={null}
        onCancel={() => setShot(null)}
        width={560}
      >
        {shot && (
          <div className="ws-shot-preview">
            <div className="ws-shot-box">
              <PictureOutlined className="ws-shot-icon" />
              <span>问题截图占位（{shot.id}）</span>
            </div>
            <p className="ws-shot-desc">{shot.desc}</p>
            <p className="ws-shot-meta">操作账号：{shot.account}　·　修改人：{shot.fixer || '—'}　·　状态：{shot.status}</p>
          </div>
        )}
      </Modal>
    </div>
  )
}

/* ============================ 主组件（布局与脚手架一致） ============================ */
export default function WorkSummary() {
  const [menu, setMenu] = useState<WsMenuKey>('prd')
  const [collapsed, setCollapsed] = useState(false)
  const crumbs = menuLabelMap[menu]

  return (
    <Layout className="org-layout ws-liquid">
      <div className="home-ambient" aria-hidden="true">
        <span className="home-orb home-orb-1" />
        <span className="home-orb home-orb-2" />
        <span className="home-orb home-orb-3" />
      </div>
      <Header className="site-header site-header--solid">
        <div className="header-inner">
          <div className="header-left">
            <Link to="/home" className="brand">
              <span className="brand-logo" aria-hidden>
                <svg viewBox="0 0 32 32" width="30" height="30" fill="none">
                  <rect x="2" y="2" width="28" height="28" rx="8" fill="#1f4bc1" />
                  <rect x="8" y="8" width="7" height="7" rx="2" fill="#fff" />
                  <rect x="17" y="8" width="7" height="7" rx="2" fill="#fff" opacity="0.7" />
                  <rect x="8" y="17" width="7" height="7" rx="2" fill="#fff" opacity="0.7" />
                  <rect x="17" y="17" width="7" height="7" rx="2" fill="#fff" />
                </svg>
              </span>
              {!collapsed && (
                <span className="brand-name" style={{ fontWeight: 600 }}>
                  工作总结
                </span>
              )}
            </Link>
          </div>

          <div
            className="header-breadcrumb"
            style={{ left: `calc(${collapsed ? 80 : 220}px + var(--content-gap, 16px))` }}
          >
            <Button
              type="text"
              className="sider-collapse-btn"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed((c) => !c)}
              aria-label="收起/展开菜单"
            />
            <Breadcrumb items={[{ title: '工作总结' }, ...crumbs.map((c) => ({ title: c }))]} />
          </div>

          <Space size={14} align="center">
            <Badge count={2} size="small" offset={[-2, 2]}>
              <BellOutlined className="scaf-header-bell" />
            </Badge>
            <div className="scaf-user-entry">
              <div className="scaf-user-trigger">
                <Avatar size={30} src={withBase('/avatar.webp')} />
                <span className="scaf-user-name">张明</span>
              </div>
              <div className="scaf-user-menu">
                <div className="scaf-user-menu-item">
                  <SettingOutlined />
                  <span>账号设置</span>
                </div>
                <div className="scaf-user-menu-item scaf-user-menu-logout">
                  <LogoutOutlined />
                  <span>退出登录</span>
                </div>
              </div>
            </div>
          </Space>
        </div>
      </Header>
      <div className="org-body">
        <aside className={`org-sider${collapsed ? ' collapsed' : ''}`}>
          <Menu
            mode="inline"
            inlineCollapsed={collapsed}
            selectedKeys={[menu]}
            items={menuItems}
            onClick={({ key }) => setMenu(key as WsMenuKey)}
          />
        </aside>
        <Content className="org-content">
          <div className="org-container">
            {menu === 'prd' && <PrdView />}
            {menu === 'func' && <FuncPermView />}
            {menu === 'data' && <DataPermView />}
            {menu === 'checklist' && <ChecklistView />}
            {menu === 'dev' && <DevView />}
          </div>
        </Content>
      </div>
    </Layout>
  )
}
