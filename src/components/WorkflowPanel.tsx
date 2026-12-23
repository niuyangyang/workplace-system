import { withBase } from '../base'
import '../pages/workflow.css'

/* 工作流程内容面板（时间轴 + 5 阶段 + 交付物清单）
   供 /workflow 页面与首页「工作流程」tab 共用，不含页面外壳。 */

interface Stage {
  no: string
  name: string
  goal: string
  actions: string[]
  output: string
  evidence: { text: string; app?: string }[]
}

const STAGES: Stage[] = [
  {
    no: '01',
    name: '需求分析',
    goal: '把模糊诉求变成可评审、可排期、可验收的需求。',
    actions: ['按角色拆分用户场景与痛点', '用 RICE 排优先级并写明取舍理由', '撰写 PRD、补充异常态与权限边界', '评审前按清单自查问题是否被证明'],
    output: 'PRD 文档 · 功能权限矩阵 · 数据权限矩阵 · 需求优先级表',
    evidence: [{ text: '工作总结 → PRD 文档 / 功能权限 / 数据权限', app: '/app/worksummary' }],
  },
  {
    no: '02',
    name: '原型设计',
    goal: '把需求转成信息架构清晰、状态完整、可点击走查的原型。',
    actions: ['收敛信息架构，减少并列入口', '定义导航、页面骨架与跳转方式', '补齐空态、失败态、权限不足等边界', '输出设计锚点与视觉规范，进入走查'],
    output: '高保真交互原型 · 设计说明 · 走查清单',
    evidence: [{ text: '应用中心各应用（会议室预订 / 员工订餐 / 企业文档等）', app: '/' }, { text: '工作总结 → 走查清单', app: '/app/worksummary' }],
  },
  {
    no: '03',
    name: '开发排期',
    goal: '把范围拆成能验收的迭代，并让依赖与环境对齐。',
    actions: ['模块拆解与依赖方梳理', '确定 dev / test / master 分支模型', '里程碑排期并预留缓冲', '对齐开发、测试、正式三套环境配置'],
    output: '开发文档 · 分支图谱 · 环境配置表 · 里程碑计划',
    evidence: [{ text: '工作总结 → 开发文档（Git 仓库 / 三套环境 / 分支图谱）', app: '/app/worksummary' }],
  },
  {
    no: '04',
    name: '测试部署',
    goal: '让每次发布都能验证、能追溯、能回滚。',
    actions: ['走查清单逐项确认状态与验证结果', '功能分支合回 dev → dev 合 test 发测试', 'test 合 master 发布正式环境', '准备灰度策略与回滚预案'],
    output: '走查记录 · 发布记录 · 部署产物',
    evidence: [{ text: '工作总结 → 走查清单（状态 / 验证结果 / 截图）', app: '/app/worksummary' }],
  },
  {
    no: '05',
    name: '上线运维',
    goal: '上线后用口径一致的指标判断改动是否有效。',
    actions: ['先定义指标口径，再看图表', '监控北极星指标与护栏指标', '回收线上问题并进入下一轮需求', '记录版本变更与复盘结论'],
    output: '指标体系 · 数据看板 · 复盘记录 · 版本日志',
    evidence: [{ text: '数据大屏 → 员工结构可视化', app: '/app/bigscreen-glass' }, { text: '通知公告 → 版本与变更记录', app: '/notices' }],
  },
]

const DELIVERABLES = [
  { name: 'PRD 文档', stage: '需求分析', where: '工作总结 / PRD 文档', note: '背景、目标、功能范围与验收标准' },
  { name: '功能权限矩阵', stage: '需求分析', where: '工作总结 / 功能权限', note: '按角色定义菜单与操作权限' },
  { name: '数据权限矩阵', stage: '需求分析', where: '工作总结 / 数据权限', note: '按组织范围定义可见数据' },
  { name: '走查清单', stage: '原型设计 · 测试部署', where: '工作总结 / 走查清单', note: '所属模块、问题描述、状态与验证结果' },
  { name: '开发文档', stage: '开发排期', where: '工作总结 / 开发文档', note: 'Git 仓库、环境配置、服务器部署目录' },
  { name: '分支图谱', stage: '开发排期 · 测试部署', where: '工作总结 / 开发文档 / Git 仓库地址', note: 'dev → test → master 与功能分支流向' },
  { name: '指标看板', stage: '上线运维', where: '数据大屏', note: '口径先定义，再可视化' },
]

function openApp(path: string) {
  window.open(withBase(path), '_blank')
}

export default function WorkflowPanel() {
  return (
    <div className="wf-panel">
      <div className="wf-timeline" aria-label="流程阶段">
        {STAGES.map((s, i) => (
          <div className="wf-tl-item" key={s.no}>
            <span className="wf-tl-dot">{s.no}</span>
            <span className="wf-tl-name">{s.name}</span>
            {i < STAGES.length - 1 && <span className="wf-tl-line" aria-hidden="true" />}
          </div>
        ))}
      </div>

      <div className="wf-intro">
        本页汇总一个产品从想法到上线所经历的工作流程。每一阶段都给出目标、关键动作与产出物，
        并指向本项目内可直接打开的对应交付物，方便对照查看。全部业务数据为演示数据。
      </div>

      <div className="wf-stages" id="wf-stages">
        {STAGES.map((s) => (
          <article className="wf-stage" key={s.no}>
            <div className="wf-stage-head">
              <span className="wf-stage-no">{s.no}</span>
              <h2>{s.name}</h2>
            </div>
            <p className="wf-goal">{s.goal}</p>
            <div className="wf-stage-body">
              <div className="wf-block">
                <h3>关键动作</h3>
                <ul>
                  {s.actions.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </div>
              <div className="wf-block">
                <h3>产出物</h3>
                <p className="wf-output">{s.output}</p>
                <h3 className="wf-evidence-title">项目内可查证</h3>
                {s.evidence.map((e) => (
                  <button
                    type="button"
                    className="wf-link"
                    key={e.text}
                    onClick={() => e.app && openApp(e.app)}
                  >
                    {e.text}
                    <span>↗</span>
                  </button>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>

      <section className="wf-deliverables" id="wf-deliverables">
        <div className="wf-sec-head">
          <span className="wf-sec-no">＋</span>
          <h2>交付物清单</h2>
        </div>
        <div className="wf-table-wrap">
          <table className="wf-table">
            <thead>
              <tr>
                <th>交付物</th>
                <th>所属阶段</th>
                <th>位置</th>
                <th>说明</th>
              </tr>
            </thead>
            <tbody>
              {DELIVERABLES.map((d) => (
                <tr key={d.name}>
                  <td className="wf-strong">{d.name}</td>
                  <td>{d.stage}</td>
                  <td>{d.where}</td>
                  <td className="wf-muted">{d.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
