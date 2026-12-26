import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRightOutlined,
  PhoneOutlined,
  MailOutlined,
  CheckOutlined,
  RocketOutlined,
  TrophyOutlined,
  BookOutlined,
  BankOutlined,
  ToolOutlined,
  UserOutlined,
  AppstoreOutlined,
} from '@ant-design/icons'
import './splashPromoFilm.css'

const SKILLS = [
  {
    title: '产品功底',
    content: '熟练使用 Axure、XMind、ProcessOn 绘制产品原型、流程图，描述业务需求，保障产品方向准确性。',
  },
  {
    title: '项目把控',
    content: '熟悉软件项目管理全流程，具备技术评审、独立开发、功能测试、系统部署能力，确保项目高质量交付。',
  },
  {
    title: '产研经验',
    content: '3 年互联网从业背景，专注于 B 端和 G 端产品领域，具备从 0 到 1 产品构建经验，确保业务逻辑与技术方案契合。',
  },
  {
    title: '沟通驱动',
    content: '良好的跨部门协调能力，擅长将业务需求转化为清晰的技术语言，降低沟通损耗并驱动项目高效迭代。',
  },
  {
    title: 'AI 赋能',
    content: '熟练使用 Trae、Cursor、WorkBuddy、Codex、DeepSeek Harness 等 AI 工具辅助完成工作，在确保交付质量的前提下大幅度提高工作效率。',
  },
]

interface ProjectItem {
  name: string
  role: string
  intro: string
  items: { head: string; body: string }[]
}

interface CompanyExp {
  company: string
  period: string
  role: string
  projects: ProjectItem[]
}

/** 按公司分组展示项目，最近的工作经历排在最上面 */
const WORK_EXPERIENCE: CompanyExp[] = [
  {
    company: '上海艾拉网网络科技有限公司',
    period: '2025-11 ～ 至今',
    role: '开发 + 产品经理',
    projects: [
      {
        name: '高校实验室综合管理系统（上海交通大学）',
        role: '产品设计、技术开发、系统实施与运维',
        intro:
          '面向高校实验室及科研场景的综合管理平台，围绕高校建筑资源、实验室房间、人员使用分配、安全检查及危险化学品等业务进行数字化管理。',
        items: [
          {
            head: '产品设计与数据建模',
            body: '主导原型设计与数据库设计，梳理校区、楼宇、楼层、房间、实验室、科研团队、危化品、安全检查等核心业务对象及关系，完成 57 张业务表（其中数据迁移涉及 38 张表）的数据模型与功能方案设计。',
          },
          {
            head: '存量数据治理',
            body: '面向全校 11 个校区、44,257 间旧系统全量不规范房间数据，主导制定清洗规则与「校区 → 楼宇 → 楼层 → 房间」标准化关系模型，解决命名口径不统一、旧系统无楼层概念、原始数据不足以建立新关联关系等问题；主动与客户沟通补齐缺失数据，首批完成材料、机动、物理 3 个学院 637 栋楼宇、2,253 间房间的清洗与迁移，最终入库约 15,000 条（含房间、使用分配记录、安全检查计划/任务/检查模板等），约 5% 异常数据通过程序修正 + 手动补录处理，上线后客户 0 异常反馈。',
          },
          {
            head: '产品文档体系建设',
            body: '负责 PRD 文档、走查清单、功能权限清单、数据权限清单及开发文档等产品与研发文档编写，明确业务规则、功能边界及权限范围，为研发、测试及后续维护提供统一依据。',
          },
          {
            head: '客户对接与团队协同',
            body: '作为客户对接人处理需求确认与使用反馈，带领前端、UI 设计师协调排期与交付，保障需求从分析、设计到上线形成闭环。',
          },
          {
            head: '第三方对接与接口协作',
            body: '主导上海交通大学材料学院数字孪生项目的第三方对接，定义楼宇、房间、仪器设备、存储柜等对象的三维展示；协调前端与后端联调排期，解决字段映射问题，推动三维可视化模块按期上线并与主系统数据一致。',
          },
          {
            head: '项目交付与持续迭代',
            body: '负责系统数据库及后端开发，并参与原型设计、部分前端开发、系统部署及生产维护，系统于 2026 年 9 月 24 日上线并通过验收，当前用户 2,707 人，材料学院已投入使用实验室 1,340 间、仪器设备 1,085 台、危化品 66 条、存储柜 8 个。',
          },
        ],
      },
      {
        name: '制度管理与服务平台（中国教育科学研究院）',
        role: '产品设计、技术开发、系统实施与运维',
        intro:
          '面向中国教育科学研究院制度管理场景的数字化平台，覆盖 53 个部门、702 名用户，系统含 7 个业务模块、27 张数据表，支撑制度起草、智能解析、AI 审查、结构化阅览与版本比对的全生命周期管理，并将全部制度纳入知识库提供 AI 智能问答。',
        items: [
          {
            head: '历史制度初始化',
            body: '完成 334 份历史制度的结构化导入（Word 269 份、PDF 43 份、WPS 22 份）；其中 43 份含水印、印章、表格的扫描 PDF 通过 OCR 识别落库，部分复杂度较高的文件采用人工兜底，覆盖 12 个部门。',
          },
          {
            head: 'AI 审查与版本比对',
            body: '通过对制度进行结构化解析并引入 DeepSeek 大模型与向量数据库来进行 AI 审查；同时采用 diff-code 实现任意版本、无限次数的制度比对，秒级定位差异，替代原人工逐字肉眼核对。',
          },
          {
            head: '知识库与智能问答',
            body: '将全部制度（含后续新增制度）入知识库，提供基于知识库的 AI 智能问答与会话记忆，客户高度认可并计划进一步扩展 AI 能力。',
          },
          {
            head: '对接与交付',
            body: '作为项目对外接口人对接中国教育科学研究院信息中心，主导「提出需求 → 技术沟通 → 方案落地 → 依照对方接口文档完成接入」的完整链路，落地 SSO 单点登录、大模型接入与知识库集成；系统于 2026 年 12 月 7 日完成上线。',
          },
        ],
      },
    ],
  },
  {
    company: '上海同道信息技术有限公司',
    period: '2023-08 ～ 2025-07',
    role: '开发工程师',
    projects: [
      {
        name: '上海工会劳动关系平台（上海总工会）',
        role: '后端开发、需求评审与技术方案分析',
        intro:
          '面向上海总工会的综合服务平台，采用微服务架构、5 个业务库分库部署，整合法律援助、劳动法律监督、线上职工代表大会、履职纠纷化解、人员组织（统一门户）5 个业务系统，累计 100+ 张业务表，服务上海总工会组织数百个、用户约 4,000 人；后续推广部署到全国总工会，承载 30+ 工会组织、数十万人员规模。',
        items: [
          {
            head: '全生命周期参与',
            body: '从 0 到 1 参与系统建设，覆盖需求评审、方案设计、数据库设计、功能开发、测试验证、问题修复、上线部署及后续优化等完整研发流程，深入参与产品从需求到落地的全过程。',
          },
          {
            head: '需求评审与风险识别',
            body: '深度参与需求评审，从业务流程、数据关系及实现可行性等角度分析方案，主动识别边界场景及潜在问题，及时与产品经理沟通并提出优化方案，降低需求返工及后续迭代成本。',
          },
          {
            head: '业务模型与数据设计',
            body: '根据业务需求梳理核心业务对象及数据关系，负责数据库结构设计，在满足当前需求的同时兼顾后续业务扩展，为多业务协同提供稳定的数据基础。',
          },
          {
            head: '第三方平台对接',
            body: '负责随申办第三方平台对接，参与梳理案件获取、办理及进度反馈等业务流程，明确系统间数据交互及业务状态，保障线上业务链路完整运行。',
          },
          {
            head: '新旧系统数据迁移',
            body: '核对新旧系统数据库表结构及业务关系，梳理字段差异、数据口径不一致等问题，及时反馈并协同调整迁移方案，保障历史业务数据平稳承接。',
          },
          {
            head: '系统稳定性优化',
            body: '参与线上问题排查及系统性能优化，针对统计查询、树展示等场景定位问题并提出解决方案，保障系统稳定运行。',
          },
        ],
      },
    ],
  },
]

interface SplashPromoFilmProps {
  onFinish?: () => void
}

export default function SplashPromoFilm({ onFinish }: SplashPromoFilmProps) {
  const navigate = useNavigate()
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-shown')
            io.unobserve(e.target)
          }
        })
      },
      { threshold: 0.06, rootMargin: '0px 0px -3% 0px' },
    )
    document.querySelectorAll('.rs-reveal').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  // 极轻柔的液态星点背景，不干扰简历正文阅读
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let w = window.innerWidth
    let h = window.innerHeight
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const resize = () => {
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const pts = Array.from({ length: 34 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.28,
      r: 1.3 + Math.random() * 1.6,
    }))

    let raf = 0
    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i]
        p.x += p.vx
        p.y += p.vy
        if (p.x < 0 || p.x > w) p.vx *= -1
        if (p.y < 0 || p.y > h) p.vy *= -1
        for (let j = i + 1; j < pts.length; j++) {
          const q = pts[j]
          const dx = p.x - q.x
          const dy = p.y - q.y
          const d2 = dx * dx + dy * dy
          if (d2 < 140 * 140) {
            ctx.strokeStyle = `rgba(59, 130, 246, ${(1 - Math.sqrt(d2) / 140) * 0.09})`
            ctx.lineWidth = 0.8
            ctx.beginPath()
            ctx.moveTo(p.x, p.y)
            ctx.lineTo(q.x, q.y)
            ctx.stroke()
          }
        }
        ctx.fillStyle = 'rgba(47, 118, 246, 0.22)'
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
      }
      raf = window.requestAnimationFrame(draw)
    }
    raf = window.requestAnimationFrame(draw)
    return () => {
      window.cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [])

  const copyText = (key: string, val: string) => {
    navigator.clipboard?.writeText(val).catch(() => {})
    setCopiedKey(key)
    window.setTimeout(() => setCopiedKey(null), 1600)
  }

  const goSystem = () => {
    if (onFinish) onFinish()
    else navigate('/home')
  }

  return (
    <div className="rs-page">
      {/* 柔和晨光液态玻璃底纹 */}
      <div className="rs-bg" aria-hidden="true">
        <span className="rs-orb rs-orb-1" />
        <span className="rs-orb rs-orb-2" />
        <canvas ref={canvasRef} className="rs-canvas" />
      </div>

      {/* 吸顶目录导航条 */}
      <header className="rs-topbar">
        <div className="rs-topbar-inner">
          <div className="rs-brand">
            <span className="rs-brand-mark">牛</span>
            <span>牛洋洋 · 个人简历</span>
          </div>
          <nav className="rs-nav">
            <a href="#sec-edu">教育背景</a>
            <a href="#sec-skills">技能特长</a>
            <a href="#sec-work">工作经验</a>
            <a href="#sec-honor">荣誉与评价</a>
            <a href="#sec-work-demo">作品展示</a>
          </nav>
          <button type="button" className="rs-top-cta" onClick={goSystem}>
            <span>体验作品系统</span>
            <ArrowRightOutlined />
          </button>
        </div>
      </header>

      {/* 自上而下标准简历纸张容器 */}
      <main className="rs-sheet">
        {/* ==================== 简历头部：基本资料 ==================== */}
        <section className="rs-header rs-reveal is-shown">
          <div className="rs-header-main">
            <div className="rs-name-row">
              <h1>牛洋洋</h1>
              <span className="rs-intent-tag">求职意向：产品经理</span>
            </div>
            <div className="rs-info-grid">
              <div className="rs-info-cell">
                <label>年　龄</label>
                <span>26 岁</span>
              </div>
              <div className="rs-info-cell">
                <label>性　别</label>
                <span>男</span>
              </div>
              <div className="rs-info-cell">
                <label>电　话</label>
                <button
                  type="button"
                  className="rs-copy-link"
                  onClick={() => copyText('phone', '15003861779')}
                  title="点击复制手机号"
                >
                  {copiedKey === 'phone' ? <CheckOutlined /> : <PhoneOutlined />}
                  <span>{copiedKey === 'phone' ? '已复制 15003861779' : '15003861779'}</span>
                </button>
              </div>
              <div className="rs-info-cell">
                <label>邮　箱</label>
                <button
                  type="button"
                  className="rs-copy-link"
                  onClick={() => copyText('mail', '15003861779@163.com')}
                  title="点击复制邮箱"
                >
                  {copiedKey === 'mail' ? <CheckOutlined /> : <MailOutlined />}
                  <span>{copiedKey === 'mail' ? '已复制邮箱' : '15003861779@163.com'}</span>
                </button>
              </div>
            </div>
          </div>
          <div className="rs-avatar-badge" aria-hidden="true">
            <span>牛</span>
            <em>3年产研</em>
          </div>
        </section>

        {/* ==================== 一、教育背景 ==================== */}
        <section id="sec-edu" className="rs-section rs-reveal is-shown">
          <h2 className="rs-sec-title">
            <BookOutlined />
            <span>教育背景</span>
          </h2>
          <div className="rs-edu-row">
            <span className="rs-edu-time">2019-09 ～ 2023-07</span>
            <b className="rs-edu-school">新乡学院（全日制）</b>
            <span className="rs-edu-major">软件工程（本科）</span>
          </div>
        </section>

        {/* ==================== 二、技能特长 ==================== */}
        <section id="sec-skills" className="rs-section rs-reveal">
          <h2 className="rs-sec-title">
            <ToolOutlined />
            <span>技能特长</span>
          </h2>
          <ol className="rs-skill-list">
            {SKILLS.map((sk) => (
              <li key={sk.title}>
                <b>{sk.title}：</b>
                <span>{sk.content}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* ==================== 三、工作经验（按公司分组，最近的在上面） ==================== */}
        <section id="sec-work" className="rs-section rs-reveal">
          <h2 className="rs-sec-title">
            <BankOutlined />
            <span>工作经验</span>
          </h2>

          <div className="rs-company-list">
            {WORK_EXPERIENCE.map((exp, cIdx) => (
              <article className="rs-company-block rs-reveal" key={exp.company}>
                <div className="rs-company-bar">
                  <span className="rs-company-period">{exp.period}</span>
                  <h3 className="rs-company-name">
                    {exp.company}
                    {cIdx === 0 && <em className="rs-latest-badge">最近</em>}
                  </h3>
                  <span className="rs-company-role">{exp.role}</span>
                </div>

                <div className="rs-project-stack">
                  {exp.projects.map((proj, pIdx) => (
                    <div className="rs-project-item" key={proj.name}>
                      <div className="rs-proj-meta-row">
                        <span className="rs-proj-label">项目名称：</span>
                        <h4 className="rs-proj-name">
                          {exp.projects.length > 1 ? `项目 ${pIdx + 1} · ` : ''}
                          {proj.name}
                        </h4>
                      </div>
                      <div className="rs-proj-meta-row">
                        <span className="rs-proj-label">项目角色：</span>
                        <span className="rs-proj-val">{proj.role}</span>
                      </div>
                      <div className="rs-proj-meta-row">
                        <span className="rs-proj-label">项目介绍：</span>
                        <span className="rs-proj-val">{proj.intro}</span>
                      </div>

                      <div className="rs-proj-subhead">项目职责与成果：</div>
                      <ul className="rs-duty-list">
                        {proj.items.map((it) => (
                          <li key={it.head}>
                            <b>{it.head}：</b>
                            <span>{it.body}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ==================== 四、荣誉证书 ==================== */}
        <section id="sec-honor" className="rs-section rs-reveal">
          <h2 className="rs-sec-title">
            <TrophyOutlined />
            <span>荣誉证书</span>
          </h2>
          <div className="rs-honor-pills">
            <span>大学英语四级（CET-4）</span>
            <span>中国大学生计算机设计大赛省级三等奖</span>
          </div>
        </section>

        {/* ==================== 五、自我评价 ==================== */}
        <section className="rs-section rs-reveal">
          <h2 className="rs-sec-title">
            <UserOutlined />
            <span>自我评价</span>
          </h2>
          <p className="rs-eval-text">
            3 年互联网产研经验，兼具 Java 开发背景的技术产品经理，能从 0 到 1 独立构建 B 端 / G 端产品，以工程师视角拆分需求、以产品思维驱动交付，显著降低产研沟通损耗。善于并倾向于使用 Codex、DeepSeek Harness 等 AI 工具辅助原型设计、文档编写与功能开发，通过明确输入规范与产出校验标准确保 AI 成果质量，大幅度提升产研效率。
          </p>
        </section>

        {/* ==================== 六、作品展示 ==================== */}
        <section id="sec-work-demo" className="rs-section rs-reveal">
          <h2 className="rs-sec-title">
            <AppstoreOutlined />
            <span>作品展示</span>
          </h2>
          <div className="rs-demo-box">
            <div className="rs-demo-info">
              <h3>职场综合管理系统</h3>
              <a
                href="https://niuyangyang.github.io/workplace-system/"
                target="_blank"
                rel="noopener noreferrer"
                className="rs-demo-url"
              >
                https://niuyangyang.github.io/workplace-system/
              </a>
              <p>
                基于 AI Agent 工具生成高保真原型图，涵盖人员组织、制度管理、企业知识库、会议室预定、数据可视化大屏等模块，验证「AI 赋能产品研发」的完整链路。
              </p>
            </div>
            <button type="button" className="rs-demo-cta" onClick={goSystem}>
              <RocketOutlined />
              <span>立即进入体验</span>
              <ArrowRightOutlined />
            </button>
          </div>
        </section>
      </main>
    </div>
  )
}
