import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRightOutlined,
  CheckOutlined,
  AppstoreOutlined,
  AuditOutlined,
  TeamOutlined,
  FileTextOutlined,
  BarChartOutlined,
  CalendarOutlined,
  SafetyCertificateOutlined,
  DatabaseOutlined,
  MessageOutlined,
  ReadOutlined,
  IdcardOutlined,
  ExportOutlined,
} from '@ant-design/icons'
import { withBase } from '../base'
import './splash.css'

/* 作品集入口页（/）—— 紫蓝渐变营销落地页风格（紫蓝渐变 / 浅蓝底 / 圆角白卡），
   内容替换为「职场综合应用系统」。所有数据均标注为原型演示口径。 */

/* Hero 背书徽章 */
const HERO_TAGS = [
  { icon: <AppstoreOutlined />, text: '10 个应用入口' },
  { icon: <AuditOutlined />, text: '3 套管理后台' },
  { icon: <SafetyCertificateOutlined />, text: '45 项制度在线' },
]

/* 核心能力图谱：中心系统 + 环绕的各应用（对齐截图的智能体矩阵样式） */
const CORE_SATELLITES = [
  // 左外弧
  { name: '费用审核助手', desc: '发票验真 · 智能审单 · 重复报销识别', icon: <AuditOutlined />, tone: 'purple', pos: 'l0' },
  { name: '制度检索助手', desc: '按名称 / 文号 / 关键词组合检索制度', icon: <FileTextOutlined />, tone: 'purple', pos: 'l1' },
  { name: '预算编制助手', desc: '预算模拟 · 版本比对 · 执行跟踪', icon: <DatabaseOutlined />, tone: 'purple', pos: 'l2' },
  { name: '呆滞料管理助手', desc: '库存预警 · 呆滞分析 · 周转优化', icon: <AppstoreOutlined />, tone: 'purple', pos: 'l3' },
  // 左内弧
  { name: '风险评估助手', desc: '风险识别 · 预警推送 · 应对建议', icon: <SafetyCertificateOutlined />, tone: 'blue', pos: 'l4' },
  { name: '销售智能助手', desc: '销售预测 · 客户洞察 · 机会跟进', icon: <BarChartOutlined />, tone: 'green', pos: 'l5' },
  { name: '库存计划助手', desc: '补货建议 · 安全库存 · 周转分析', icon: <AppstoreOutlined />, tone: 'green', pos: 'l6' },
  { name: '工程审核助手', desc: '工程类单据 · 合规自查 · 流程跟踪', icon: <AuditOutlined />, tone: 'orange', pos: 'l7' },
  // 右内弧
  { name: '经营分析助手', desc: '指标口径统一 · 多维拆解 · 趋势洞察', icon: <BarChartOutlined />, tone: 'green', pos: 'r0' },
  { name: '会议预订助手', desc: '时间轴看清占用 · 零弹窗快速预订', icon: <CalendarOutlined />, tone: 'green', pos: 'r1' },
  { name: '人员画像助手', desc: '多维标签建模 · 人才盘点与决策', icon: <TeamOutlined />, tone: 'green', pos: 'r2' },
  { name: '知识问答助手', desc: '基于企业知识库的多轮智能问答', icon: <ReadOutlined />, tone: 'blue', pos: 'r3' },
  // 右外弧
  { name: '文档生成助手', desc: '报告自动生成 · 多模态内容整理', icon: <FileTextOutlined />, tone: 'orange', pos: 'r4' },
  { name: '智能问数助手', desc: '自然语言查询 · 数据口径自动解释', icon: <DatabaseOutlined />, tone: 'blue', pos: 'r5' },
  { name: '意见征集助手', desc: '划词反馈 · 分类汇总 · 采纳追踪', icon: <MessageOutlined />, tone: 'purple', pos: 'r6' },
  { name: '评审管理助手', desc: '评审材料归集 · 在线投票 · 结论归档', icon: <SafetyCertificateOutlined />, tone: 'purple', pos: 'r7' },
]

/* 核心能力三卡（对齐截图底部的 Live AI / 全球化 / 全域覆盖） */
const CORE_CARDS = [
  {
    title: '一个入口',
    icon: <AppstoreOutlined />,
    points: ['贯穿全业务流程的应用矩阵', '一个门户直达 10 个应用', '待办通知意见集中处理'],
  },
  {
    title: '一套规则',
    icon: <SafetyCertificateOutlined />,
    points: ['制度全生命周期在线管理', '功能与数据双层权限矩阵', '版本对比与意见反馈闭环'],
  },
  {
    title: '一致体验',
    icon: <BarChartOutlined />,
    points: ['统一设计语言，跨应用一致', '运行看板每 2 秒实时刷新', '多维人物画像辅助决策'],
  },
]

/* 成效数据墙 */
const INTEGRATIONS = [
  { title: 'AI+制度', tags: ['智能检索', '版本比对', '划词反馈'], desc: '智能检索制度，版本逐字比对，划词提交赞成 / 修改 / 删除反馈，让制度治理全程在线、有据可循。', app: 'policy', icon: <FileTextOutlined />, visual: 'policy' },
  { title: 'AI+人员', tags: ['人才画像', '组织管理', '权限矩阵'], desc: '多维标签构建人才画像，组织树与角色权限统一管理，功能与数据双层授权，盘点决策有据可依。', app: 'org', icon: <TeamOutlined />, visual: 'people' },
  { title: 'AI+会议', tags: ['智能排期', '空闲推荐', '零弹窗'], desc: '时间轴看清会议室占用，智能推荐空闲时段，零弹窗主检查台快速预订，16 间会议室 30 分钟粒度可订。', app: 'meeting', icon: <CalendarOutlined />, visual: 'meeting' },
  { title: 'AI+文档', tags: ['知识库', '智能问答', '在线预览'], desc: '企业知识库分类沉淀，文档在线预览与多轮智能问答，让散落的知识变成可检索的组织资产。', app: 'docs', icon: <ReadOutlined />, visual: 'docs' },
  { title: 'AI+数据', tags: ['运行看板', '实时联动', '多维分析'], desc: '运行看板每 2 秒刷新，指标口径统一、多维拆解，一屏看全系统运行状态，辅助管理决策。', app: 'bigscreen-glass', icon: <BarChartOutlined />, visual: 'data' },
]

/* 每张卡右下角：按业务内容设计的不同示意插画 */
function IntVisual({ kind, icon }: { kind: string; icon: React.ReactNode }) {
  return (
    <div className={`kd-iv kd-iv-${kind}`} aria-hidden="true">
      <div className="kd-iv-win">
        <div className="kd-iv-bar"><i /><i /><i /></div>
        <div className="kd-iv-body">
          {kind === 'policy' && <>
            <div className="kd-iv-search"><i /><i /></div>
            <div className="kd-iv-docrow"><i /><i /></div>
            <div className="kd-iv-docrow"><i /><i /></div>
            <div className="kd-iv-docrow hl"><i /><i /></div>
          </>}
          {kind === 'people' && <>
            <div className="kd-iv-user"><i /><span /><span /></div>
            <div className="kd-iv-tags"><i /><i /><i /></div>
            <div className="kd-iv-tree"><i /><i /><i /></div>
          </>}
          {kind === 'meeting' && <>
            <div className="kd-iv-slot"><i /><i /><i /><i /><i /></div>
            <div className="kd-iv-slot"><i /><i /><i /><i /><i /></div>
            <div className="kd-iv-slot"><i /><i /><i /><i /><i /></div>
          </>}
          {kind === 'docs' && <>
            <div className="kd-iv-folders"><i /><i /><i /></div>
            <div className="kd-iv-files"><i /><i /><i /><i /></div>
            <div className="kd-iv-qa"><i /><i /></div>
          </>}
          {kind === 'data' && <>
            <div className="kd-iv-kpis"><i /><i /><i /></div>
            <div className="kd-iv-bars"><i /><i /><i /><i /><i /><i /><i /></div>
            <div className="kd-iv-trend"><i /><i /><i /><i /><i /><i /></div>
          </>}
        </div>
      </div>
      <span className="kd-iv-ai">{icon}</span>
    </div>
  )
}

/* 业务场景右侧：为每个场景手绘的矢量示意图（非真实截图） */
function SceneArt({ kind }: { kind: string }) {
  const B = '#2f76f6', L = '#5b9dff', P = '#dbe8ff', I = '#0b1e3f', M = '#8aa0bf', S = '#e8eef8'
  const F = "system-ui, -apple-system, 'Microsoft YaHei', sans-serif"
  const bar = (x: number, y: number, w: number, h: number, fill: string, r = 3) =>
    <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} />
  return (
    <svg className="kd-sc-art" viewBox="0 0 520 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="业务场景示意">
      <defs>
        <linearGradient id="kdArtBar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={L} /><stop offset="100%" stopColor={B} stopOpacity="0.28" />
        </linearGradient>
      </defs>
      <rect width="520" height="300" fill="#f7faff" />

      {kind === 'policy' && <>
        <text x="24" y="32" fontSize="14" fontWeight="700" fill={I} fontFamily={F}>制度库 · 智能检索</text>
        <rect x="24" y="44" width="472" height="28" rx="7" fill="#fff" stroke={P} />
        <circle cx="41" cy="58" r="6" fill="none" stroke={B} strokeWidth="2" />
        <line x1="45.5" y1="62.5" x2="51" y2="68" stroke={B} strokeWidth="2" />
        {bar(60, 55, 190, 6, '#c7d8f2')}
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <rect x="24" y={84 + i * 42} width="472" height="36" rx="7" fill={i === 1 ? '#e9f2ff' : '#fff'} stroke={i === 1 ? B : S} />
            {bar(38, 96 + i * 42, 16, 12, P, 2)}
            {bar(64, 95 + i * 42, i === 1 ? 176 : 132, 7, i === 1 ? B : '#c7d8f2')}
            {bar(64, 107 + i * 42, 96, 5, '#dce6f5')}
            <rect x="440" y={94 + i * 42} width="44" height="16" rx="8" fill={i === 1 ? '#dceaff' : '#f2f6fc'} />
            <text x="450" y={106 + i * 42} fontSize="9" fill={B} fontFamily={F}>{i === 1 ? '命中' : '有效'}</text>
          </g>
        ))}
        <rect x="24" y="222" width="472" height="56" rx="8" fill="#fff" stroke={S} />
        <text x="38" y="255" fontSize="11" fill={M} fontFamily={F}>版本比对</text>
        <rect x="112" y="238" width="72" height="24" rx="5" fill="#f2f6fc" />
        <text x="130" y="254" fontSize="12" fill={I} fontFamily={F}>V1.0</text>
        <path d="M200 250 h22 m-6 -5 l6 5 l-6 5" stroke={B} strokeWidth="2" fill="none" />
        <rect x="238" y="238" width="72" height="24" rx="5" fill={B} />
        <text x="256" y="254" fontSize="12" fill="#fff" fontFamily={F}>V3.0</text>
        <text x="330" y="254" fontSize="10" fill={B} fontFamily={F}>逐字高亮差异 · 旧版可回溯</text>
      </>}

      {kind === 'org' && <>
        <text x="24" y="32" fontSize="14" fontWeight="700" fill={I} fontFamily={F}>组织架构 · 人才画像</text>
        <rect x="44" y="52" width="108" height="32" rx="7" fill={B} />
        <text x="98" y="73" textAnchor="middle" fontSize="12" fill="#fff" fontFamily={F}>总公司</text>
        <path d="M98 84 v18 M52 102 h92 M52 102 v12 M98 102 v12 M144 102 v12" stroke={P} strokeWidth="2" fill="none" />
        {['行政部', '技术部', '财务部'].map((n, i) => (
          <g key={n}>
            <rect x={26 + i * 88} y="114" width="80" height="28" rx="6" fill="#fff" stroke={P} />
            <text x={66 + i * 88} y="132" textAnchor="middle" fontSize="11" fill={I} fontFamily={F}>{n}</text>
            <path d={`M${66 + i * 88} 142 v14`} stroke={P} strokeWidth="2" />
            <rect x={36 + i * 88} y="156" width="60" height="24" rx="5" fill={i === 1 ? '#e9f2ff' : '#f7faff'} stroke={i === 1 ? B : S} />
            {bar(48 + i * 88, 166, 36, 5, i === 1 ? B : '#c7d8f2')}
          </g>
        ))}
        <rect x="284" y="52" width="212" height="220" rx="10" fill="#fff" stroke={S} />
        <circle cx="322" cy="88" r="20" fill={P} />
        <circle cx="322" cy="81" r="7" fill={L} />
        <path d="M309 101 q13 -13 26 0" fill={L} />
        <text x="352" y="84" fontSize="13" fontWeight="700" fill={I} fontFamily={F}>张明</text>
        <text x="352" y="100" fontSize="10" fill={M} fontFamily={F}>行政专员 · 材料学院</text>
        {['执行力', '协同', '合规'].map((t, i) => (
          <g key={t}>
            <rect x="304" y={122 + i * 26} width="70" height="18" rx="9" fill="#eaf2ff" />
            <text x="315" y={135 + i * 26} fontSize="10" fill={B} fontFamily={F}>{t}</text>
            <rect x="382" y={127 + i * 26} width="96" height="7" rx="3" fill="#f0f4fb" />
            <rect x="382" y={127 + i * 26} width={i === 0 ? 84 : i === 1 ? 66 : 74} height="7" rx="3" fill={B} />
          </g>
        ))}
        <text x="304" y="222" fontSize="10" fill={M} fontFamily={F}>综合能力标签 · 多维画像建模</text>
      </>}

      {kind === 'meeting' && <>
        <text x="24" y="32" fontSize="14" fontWeight="700" fill={I} fontFamily={F}>会议室预订 · 时间轴</text>
        {['09:00', '11:00', '13:00', '15:00', '17:00'].map((t, i) => (
          <text key={t} x={112 + i * 78} y="52" fontSize="10" fill={M} fontFamily={F}>{t}</text>
        ))}
        {['会议室 A', '会议室 B', '会议室 C'].map((n, r) => (
          <g key={n}>
            <text x="24" y={96 + r * 58} fontSize="11" fill={I} fontFamily={F}>{n}</text>
            <rect x="100" y={66 + r * 58} width="396" height="40" rx="7" fill="#f4f7fd" />
            {Array.from({ length: 10 }).map((_, c) => {
              const on = (r === 0 && (c === 2 || c === 3)) || (r === 1 && c === 6) || (r === 2 && c === 4 || r === 2 && c === 5)
              const sel = r === 0 && c === 5
              return <rect key={c} x={104 + c * 39} y={70 + r * 58} width="35" height="32" rx="4"
                fill={sel ? B : on ? '#bcd3f8' : '#fff'} stroke={sel ? B : '#e4edfb'} />
            })}
          </g>
        ))}
        <rect x="24" y="252" width="472" height="30" rx="7" fill="#eaf2ff" />
        <circle cx="42" cy="267" r="5" fill="#fff" stroke={B} strokeWidth="2" />
        <text x="56" y="272" fontSize="11" fill={B} fontFamily={F}>悬停时间格即揭示空闲时段 · 零弹窗快速预订</text>
      </>}

      {kind === 'docs' && <>
        <text x="24" y="32" fontSize="14" fontWeight="700" fill={I} fontFamily={F}>企业文档中心 · 知识库</text>
        <rect x="24" y="44" width="158" height="238" rx="9" fill="#fff" stroke={S} />
        <text x="38" y="68" fontSize="11" fontWeight="700" fill={I} fontFamily={F}>知识库目录</text>
        {['公司制度', '产品文档', '会议纪要', '操作规程'].map((n, i) => (
          <g key={n}>
            <path d={`M38 ${86 + i * 44} h16 v14 h-16 z`} fill={i === 1 ? B : P} />
            <path d={`M38 ${86 + i * 44} h8 v-4 h8 v4`} fill="none" stroke={i === 1 ? B : P} strokeWidth="1.5" />
            <text x="64" y={97 + i * 44} fontSize="11" fill={i === 1 ? B : I} fontFamily={F}>{n}</text>
            {i === 1 && [0, 1].map((j) => <g key={j}>{bar(70, 110 + j * 16, 88, 5, '#dce6f5')}</g>)}
          </g>
        ))}
        <rect x="196" y="44" width="300" height="238" rx="9" fill="#fff" stroke={S} />
        <rect x="210" y="58" width="272" height="26" rx="6" fill="#f5f8ff" />
        {bar(222, 68, 120, 6, '#c7d8f2')}
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            {bar(212, 100 + i * 30, 16, 14, P, 2)}
            {bar(238, 102 + i * 30, i % 2 ? 168 : 208, 6, '#dce6f5')}
            {bar(238, 112 + i * 30, 96, 5, '#eaf0f9')}
          </g>
        ))}
        <rect x="210" y="226" width="272" height="40" rx="7" fill="#eaf2ff" />
        <text x="224" y="251" fontSize="11" fill={B} fontFamily={F}>知识库在线问答 · 按权限共享</text>
      </>}

      {kind === 'data' && <>
        <text x="24" y="30" fontSize="14" fontWeight="700" fill={I} fontFamily={F}>运行数据看板</text>
        {[['今日访问', '12,486'], ['在线用户', '1,326'], ['待办处理率', '87%']].map((v, i) => (
          <g key={v[0]}>
            <rect x={24 + i * 163} y="42" width="150" height="58" rx="8" fill="#fff" stroke={S} />
            <text x={38 + i * 163} y="63" fontSize="10" fill={M} fontFamily={F}>{v[0]}</text>
            <text x={38 + i * 163} y="88" fontSize="20" fontWeight="700" fill={B} fontFamily={F}>{v[1]}</text>
          </g>
        ))}
        <rect x="24" y="114" width="300" height="168" rx="9" fill="#fff" stroke={S} />
        <text x="38" y="138" fontSize="11" fontWeight="700" fill={I} fontFamily={F}>近 7 日待办趋势</text>
        {[0, 1, 2, 3].map((i) => <line key={i} x1="38" y1={158 + i * 28} x2="310" y2={158 + i * 28} stroke="#f0f4fb" />)}
        {[38, 72, 60, 96, 80, 120, 104].map((h, i) => (
          <rect key={i} x={44 + i * 37} y={280 - h} width="22" height={h} rx="3" fill="url(#kdArtBar)" />
        ))}
        <rect x="338" y="114" width="158" height="168" rx="9" fill="#fff" stroke={S} />
        <text x="352" y="138" fontSize="11" fontWeight="700" fill={I} fontFamily={F}>事项类型分布</text>
        <circle cx="417" cy="204" r="48" fill="none" stroke="#eef3fb" strokeWidth="16" />
        <circle cx="417" cy="204" r="48" fill="none" stroke={B} strokeWidth="16" strokeDasharray="150 302" transform="rotate(-90 417 204)" />
        <circle cx="417" cy="204" r="48" fill="none" stroke={L} strokeWidth="16" strokeDasharray="90 302" strokeDashoffset="-150" transform="rotate(-90 417 204)" />
        <text x="417" y="209" textAnchor="middle" fontSize="18" fontWeight="700" fill={B} fontFamily={F}>29</text>
        <text x="352" y="270" fontSize="10" fill={M} fontFamily={F}>审批 · 确认 · 评审</text>
      </>}
    </svg>
  )
}

/* 业务场景 */
const SCENARIOS = [
  {
    key: 'policy',
    tab: '制度与合规',
    label: '制度治理',
    chips: ['智能检索', '版本对比', '划词反馈'],
    title: '让每一份制度都可查、可比、可反馈',
    desc: '高级检索支持按名称、文号、关键词组合查询，每个条件独立选择「并且 / 或者」；详情页采用公文标准字体，支持逐字版本比对；意见征集可划词提交赞成、修改、删除并上传附件。',
    points: ['45 项制度在线，7 个检索条件自由组合', '版本差异逐字高亮，旧版到新版一目了然', '划词反馈三种类型，附件支持图片 / 音视频'],
    app: 'policy',
    image: '/intro/portal.webp',
    icon: <FileTextOutlined />,
  },
  {
    key: 'org',
    tab: '人员组织',
    label: '组织管理',
    chips: ['组织架构', '人员台账', '系统设置'],
    title: '组织、人员与权限在一个后台统一维护',
    desc: '人员组织应用整合组织架构树、人员台账与系统设置：用户、角色、菜单、密钥、令牌、日志等九类管理能力集中配置，角色权限变更即时生效。',
    points: ['组织架构树支持层级管理与拖拽调整', '九类系统设置能力统一迁入', '功能权限与数据权限分离，授权更精细'],
    app: 'org',
    image: '/intro/persona.webp',
    icon: <TeamOutlined />,
  },
  {
    key: 'meeting',
    tab: '会议协同',
    label: '高效协同',
    chips: ['零弹窗', '时间轴', '实时占用'],
    title: '会议室预订，一屏看清全天占用',
    desc: '会议室详情采用「主检查台」设计：左侧时间轴用颜色区分空闲、已约与选中状态，悬停即揭示可订时段；右侧面板常驻，全程零弹窗。',
    points: ['16 间会议室，30 分钟粒度精细预订', '时间轴直接揭示空闲时段，减少沟通', '提交后网格实时新增，状态即时可见'],
    app: 'meeting',
    image: '/meeting/room-1.webp',
    icon: <CalendarOutlined />,
  },
  {
    key: 'docs',
    tab: '文档知识',
    label: '知识沉淀',
    chips: ['知识库', '在线预览', '权限继承'],
    title: '文档与知识，按目录沉淀、按权限共享',
    desc: '企业文档中心提供知识库菜单与文档查看器，支持在线预览与全文检索；文档空间按目录归属与权限继承管理，迁移与授权过程有迹可循。',
    points: ['知识库分层目录，文档归类清晰', '在线预览与全文检索，查找高效', '目录级权限继承，共享安全可控'],
    app: 'docs',
    image: '/intro/portal.webp',
    icon: <ReadOutlined />,
  },
  {
    key: 'data',
    tab: '数据决策',
    label: '智能决策',
    chips: ['数据大屏', '人物画像', '实时刷新'],
    title: '用一块屏，看全系统运行态势',
    desc: '数据大屏离线加载中国地图，展示人员地域分布与核心指标；人物画像多维建模，辅助人才盘点与决策；所有指标口径统一，随业务操作实时联动。',
    points: ['离线地图零 Key，运行时不依赖外部服务', '核心指标每 2 秒刷新，趋势可追溯', '画像多维标签，支撑人才盘点与决策'],
    app: 'bigscreen-glass',
    image: '/intro/bigscreen.webp',
    icon: <DatabaseOutlined />,
  },
]

/* 用户评价 */
const REVIEWS = [
  { text: '制度检索终于不用翻聊天记录找最新版了，条件组合很好用。', who: '行政专员', role: '日常使用者' },
  { text: '版本对比能逐字看到改了什么，评审时省了大量核对时间。', who: '制度管理员', role: '制度治理' },
  { text: '待办和通知收在一起，按截止时间排，办事心里有数。', who: '部门负责人', role: '管理者' },
]

const DELIVERABLES = ['产品需求文档 PRD', '功能 / 数据权限矩阵', '页面走查清单', '版本对比与开发文档']

export default function Splash() {
  const navigate = useNavigate()
  const [leaving, setLeaving] = useState(false)
  const [scenario, setScenario] = useState(SCENARIOS[0].key)
  const barRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight
      const p = h > 0 ? Math.min(Math.max(window.scrollY / h, 0), 1) : 0
      if (barRef.current) barRef.current.style.transform = `scaleX(${p})`
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-in')
            io.unobserve(e.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    )
    document.querySelectorAll('.sp-reveal').forEach((el) => io.observe(el))
    return () => {
      window.removeEventListener('scroll', onScroll)
      io.disconnect()
    }
  }, [])

  const enter = () => {
    if (leaving) return
    setLeaving(true)
    window.setTimeout(() => navigate('/home'), 380)
  }
  const goApp = (id: string) => {
    if (leaving) return
    setLeaving(true)
    window.setTimeout(() => navigate(`/app/${id}`), 300)
  }

  const activeScenario = SCENARIOS.find((s) => s.key === scenario) ?? SCENARIOS[0]

  const onGlassMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    e.currentTarget.style.setProperty('--mx', `${x.toFixed(1)}%`)
    e.currentTarget.style.setProperty('--my', `${y.toFixed(1)}%`)
  }

  return (
    <div className={`splash${leaving ? ' is-leaving' : ''}`}>
      <div className="kd-topline" ref={barRef} aria-hidden="true" />

      {/* ============ Hero：撑满首屏，左文案 + 抽象渐变背景 ============ */}
      <section className="kd-hero">
        <div className="kd-hero-bg">
          <img src={withBase('/hero/header-campus.jpg')} alt="" />
        </div>
        <div className="kd-hero-inner">
          <div className="kd-hero-left">
            <div className="kd-hero-badge kd-glass" onMouseMove={onGlassMove}><span>产品经理作品集 · 2026</span></div>
            <div className="kd-hero-title">发现管理新价值，<br />奔向<span>高效办公</span>新世界</div>
            <div className="kd-hero-subtitle">一个入口，连接工作的全部</div>
            <div className="kd-hero-tags kd-glass" onMouseMove={onGlassMove}>
              {HERO_TAGS.map((t) => (
                <span className="kd-hero-tag" key={t.text}>
                  <span className="kd-tag-ico">{t.icon}</span>{t.text}
                </span>
              ))}
            </div>
            <div className="kd-hero-actions">
              <button type="button" className="kd-btn-gradient" onClick={enter}>免费体验 <ArrowRightOutlined /></button>
              <a
                href={withBase('/about')}
                target="_blank"
                rel="noopener noreferrer"
                className="kd-hero-link kd-hero-resume kd-glass"
                onMouseMove={onGlassMove}
              >
                <i className="kd-resume-dot" aria-hidden="true" />
                <IdcardOutlined />
                <span>查看个人简历</span>
                <ExportOutlined className="kd-resume-ext" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ============ 核心能力图谱：中心系统 + 环绕应用助手（液态玻璃视觉） ============ */}
      <section id="core" className="kd-core">
        <div className="kd-core-ambient" aria-hidden="true">
          <span className="kd-orb kd-orb-1" />
          <span className="kd-orb kd-orb-2" />
          <span className="kd-orb kd-orb-3" />
          <span className="kd-orb kd-orb-4" />
        </div>
        <h2 className="kd-core-heading sp-reveal">应用系统</h2>
        <div className="kd-graph sp-reveal">
          <div className="kd-graph-rings" aria-hidden="true"><i /><i /></div>
          <button
            type="button"
            className="kd-graph-center kd-glass"
            onClick={enter}
            onMouseMove={onGlassMove}
          >
            <span className="kd-graph-logo">职</span>
            <span className="kd-graph-brand">职场综合应用系统</span>
            <span className="kd-graph-sub">统一办公智能入口</span>
          </button>
          {CORE_SATELLITES.map((s, i) => (
            <div
              key={s.name}
              className={`kd-sat kd-glass ${s.pos} tone-${s.tone} sp-reveal`}
              style={{ ['--i' as string]: i }}
              onMouseMove={onGlassMove}
            >
              <span className="kd-sat-ico">{s.icon}</span>
              <span className="kd-sat-body">
                <b>{s.name}</b>
                <em>{s.desc}</em>
              </span>
            </div>
          ))}
        </div>
        <div className="kd-core-cards">
          {CORE_CARDS.map((c, i) => (
            <article
              key={c.title}
              className="kd-core-card kd-glass sp-reveal"
              style={{ ['--i' as string]: i }}
              onMouseMove={onGlassMove}
            >
              <div className="kd-core-card-head">
                <b>{c.title}</b>
                <span className="kd-core-card-ico">{c.icon}</span>
              </div>
              <ul>{c.points.map((p) => <li key={p}><CheckOutlined /> {p}</li>)}</ul>
            </article>
          ))}
        </div>
      </section>

      {/* ============ 将应用融入业务各环节（液态玻璃视觉） ============ */}
      <section id="awards" className="kd-integration">
        <div className="kd-core-ambient" aria-hidden="true">
          <span className="kd-orb kd-orb-int-1" />
          <span className="kd-orb kd-orb-int-2" />
          <span className="kd-orb kd-orb-int-3" />
        </div>
        <div className="kd-sec-head sp-reveal">
          <h2>将AI融入业务各环节</h2>
          <p>从制度到数据，每个业务环节都有对应的智能应用。</p>
        </div>
        <div className="kd-int-grid">
          <div className="kd-int-row kd-int-row-top">
            {INTEGRATIONS.slice(0, 3).map((it, i) => (
            <article key={it.title} className="kd-int-card kd-glass sp-reveal" style={{ ['--i' as string]: i }} onMouseMove={onGlassMove}>
              <div className="kd-int-main">
                <div className="kd-int-head">
                  <b>{it.title}</b>
                  <span className="kd-int-tags">{it.tags.map((t) => <i key={t}>{t}</i>)}</span>
                </div>
                <p>{it.desc}</p>
                <button type="button" className="kd-int-btn" onClick={() => goApp(it.app)}>免费体验 <ArrowRightOutlined /></button>
              </div>
              <IntVisual kind={it.visual} icon={it.icon} />
            </article>
            ))}
          </div>
          <div className="kd-int-row kd-int-row-bottom">
            {INTEGRATIONS.slice(3).map((it, i) => (
            <article key={it.title} className="kd-int-card kd-glass sp-reveal" style={{ ['--i' as string]: i }} onMouseMove={onGlassMove}>
              <div className="kd-int-main">
                <div className="kd-int-head">
                  <b>{it.title}</b>
                  <span className="kd-int-tags">{it.tags.map((t) => <i key={t}>{t}</i>)}</span>
                </div>
                <p>{it.desc}</p>
                <button type="button" className="kd-int-btn" onClick={() => goApp(it.app)}>免费体验 <ArrowRightOutlined /></button>
              </div>
              <IntVisual kind={it.visual} icon={it.icon} />
            </article>
            ))}
          </div>
        </div>
      </section>

      {/* ============ 业务场景（液态玻璃视觉） ============ */}
      <section id="scenarios" className="kd-scenarios">
        <div className="kd-core-ambient" aria-hidden="true">
          <span className="kd-orb kd-orb-sc-1" />
          <span className="kd-orb kd-orb-sc-2" />
        </div>
        <div className="kd-sec-head sp-reveal">
          <h2 className="kd-sc-title">将能力融入业务各环节</h2>
        </div>
        <div className="kd-scenario-tabs sp-reveal">
          {SCENARIOS.map((s) => (
            <button
              key={s.key}
              type="button"
              className={`kd-sc-tab kd-glass${scenario === s.key ? ' on' : ''}`}
              onClick={() => setScenario(s.key)}
              onMouseMove={onGlassMove}
            >
              <span className="kd-sc-tab-label">{s.label}</span>
              <span className="kd-sc-tab-name">{s.tab}</span>
            </button>
          ))}
        </div>
        <div className="kd-scenario-active kd-glass sp-reveal" onMouseMove={onGlassMove}>
          <div className="kd-sc-left">
            <div className="kd-sc-chips">{activeScenario.chips.map((c) => <span key={c}>{c}</span>)}</div>
            <h3>{activeScenario.title}</h3>
            <p>{activeScenario.desc}</p>
            <ul>{activeScenario.points.map((p) => <li key={p}><CheckOutlined /> {p}</li>)}</ul>
            <button type="button" className="kd-btn-gradient kd-sc-btn" onClick={() => goApp(activeScenario.app)}>免费体验 <ArrowRightOutlined /></button>
          </div>
          <div className="kd-sc-right">
            <div className="kd-sc-shot">
              <SceneArt kind={activeScenario.key} />
            </div>
            <div className="kd-sc-left-tag">{activeScenario.tab}</div>
          </div>
        </div>
      </section>

      {/* ============ 用户评价（液态玻璃视觉） ============ */}
      <section id="reviews" className="kd-reviews">
        <div className="kd-core-ambient" aria-hidden="true">
          <span className="kd-orb kd-orb-rev-1" />
          <span className="kd-orb kd-orb-rev-2" />
        </div>
        <div className="kd-sec-head sp-reveal">
          <h2>来自使用者的真实反馈</h2>
          <p>以下反馈为原型演示内容，用于呈现产品价值。</p>
        </div>
        <div className="kd-review-grid">
          {REVIEWS.map((r, i) => (
            <article key={r.who} className="kd-review kd-glass sp-reveal" style={{ ['--i' as string]: i }} onMouseMove={onGlassMove}>
              <div className="kd-review-rating"><span>★★★★★</span><b>5.0</b></div>
              <blockquote>“{r.text}”</blockquote>
              <div className="kd-review-user"><b>{r.who}</b><span>{r.role}</span></div>
            </article>
          ))}
        </div>
      </section>

      {/* ============ 交付物 + 底部 CTA（液态玻璃视觉） ============ */}
      <section className="kd-deliver">
        <div className="kd-deliver-panel kd-glass sp-reveal" onMouseMove={onGlassMove}>
          <div className="kd-deliver-head">
            <b>随产品一起交付的文档</b>
            <button type="button" onClick={() => goApp('worksummary')}>在「工作总结」里查看 <ArrowRightOutlined /></button>
          </div>
          <div className="kd-deliver-chips">{DELIVERABLES.map((d) => <span key={d}>{d}</span>)}</div>
        </div>
      </section>

      <section className="kd-cta">
        <div className="kd-core-ambient" aria-hidden="true">
          <span className="kd-orb kd-orb-cta-1" />
          <span className="kd-orb kd-orb-cta-2" />
        </div>
        <div className="kd-cta-panel kd-glass sp-reveal" onMouseMove={onGlassMove}>
          <h2>体验够不够，亲自点一圈就知道</h2>
          <p>从首页的待办、通知开始，也可以直接打开「工作总结」看完整的 PRD 与权限矩阵。</p>
          <div className="kd-cta-actions">
            <button type="button" className="kd-btn-gradient" onClick={enter}>进入系统 <ArrowRightOutlined /></button>
            <button type="button" className="kd-cta-link kd-glass" onClick={() => goApp('worksummary')} onMouseMove={onGlassMove}>直接看工作总结 <ArrowRightOutlined /></button>
          </div>
        </div>
      </section>

      {/* ============ 底部备案信息（参考金蝶官网页脚） ============ */}
      <footer className="kd-foot">
        <div className="kd-foot-inner">
          <div className="kd-foot-main">
            <div className="kd-foot-col kd-foot-brand">
              <b>职场综合应用系统</b>
              <p>星辉科技集团 · 信息管理中心</p>
              <p>地址：上海市浦东新区张江高科技园区海科路 666 号</p>
              <p>电话：021-8888-6666　邮箱：support@xinghui-tech.com</p>
            </div>
            <div className="kd-foot-col">
              <b>快速链接</b>
              <span>帮助中心</span><span>隐私政策</span><span>服务条款</span><span>联系我们</span>
            </div>
            <div className="kd-foot-col">
              <b>关注我们</b>
              <span>微信公众号：星辉职场</span><span>企业微信：星辉科技 HR</span><span>客服热线：400-123-4567</span>
            </div>
            <div className="kd-foot-col">
              <b>技术支持</b>
              <span>React 18</span><span>Vite</span><span>Ant Design</span><span>ECharts · Three.js</span>
            </div>
          </div>
          <div className="kd-foot-record">
            <span>沪 ICP 备 2026000000 号 - 1　|　沪公网安备 31011502000000 号</span>
            <span>© 2026 星辉科技集团　版权所有　职场综合应用系统</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
