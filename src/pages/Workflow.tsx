import { Layout } from 'antd'
import Navbar from '../components/Navbar'
import HomeNav from '../components/HomeNav'
import Banner from '../components/Banner'
import AppFooter from '../components/Footer'
import WorkflowPanel from '../components/WorkflowPanel'
import './home.css'
import './workflow.css'

const { Content } = Layout

/* 工作流程独立页（/workflow）：与首页共用液态玻璃视觉体系，
   内容面板与首页「工作流程」tab 共用 WorkflowPanel。 */
export default function Workflow() {
  return (
    <Layout className="site-layout home-liquid">
      <div className="home-ambient" aria-hidden="true">
        <span className="home-orb home-orb-1" />
        <span className="home-orb home-orb-2" />
        <span className="home-orb home-orb-3" />
      </div>
      <section className="hero home-hero-custom">
        <div className="home-hero-scene" aria-hidden="true">
          <span className="hh-glow hh-glow-1" />
          <span className="hh-glow hh-glow-2" />
          <span className="hh-ray hh-ray-1" />
          <span className="hh-ray hh-ray-2" />
          {/* 右侧：专属工作台液态玻璃悬浮视觉组 */}
          <div className="hh-stage">
            <span className="hh-arc hh-arc-1" />
            <span className="hh-arc hh-arc-2" />
            <span className="hh-drop hh-drop-1" />
            <span className="hh-drop hh-drop-2" />
            <div className="hh-card hh-card-main">
              <div className="hh-card-bar"><i /><i /><i /></div>
              <div className="hh-card-grid">
                <div className="hh-ring-wrap">
                  <svg viewBox="0 0 64 64" className="hh-ring-svg">
                    <circle cx="32" cy="32" r="24" fill="none" stroke="rgba(47,118,246,0.14)" strokeWidth="6" />
                    <circle cx="32" cy="32" r="24" fill="none" stroke="url(#hhRingGrad)" strokeWidth="6" strokeLinecap="round" strokeDasharray="116 151" transform="rotate(-90 32 32)" />
                    <defs>
                      <linearGradient id="hhRingGrad" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#38bdf8" />
                        <stop offset="100%" stopColor="#2f76f6" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <span className="hh-ring-val">87%</span>
                </div>
                <div className="hh-bars">
                  <i style={{ height: '42%' }} />
                  <i style={{ height: '68%' }} />
                  <i style={{ height: '54%' }} />
                  <i style={{ height: '86%' }} />
                  <i style={{ height: '72%' }} />
                  <i style={{ height: '94%' }} />
                </div>
              </div>
              <div className="hh-lines"><i /><i /></div>
            </div>
            <div className="hh-card hh-card-top">
              <span className="hh-pill-dot" />
              <div className="hh-top-lines"><i /><i /></div>
            </div>
            <div className="hh-card hh-card-float">
              <div className="hh-dots"><i /><i /><i /></div>
              <div className="hh-float-bars"><i /><i /></div>
            </div>
          </div>
        </div>
        <Navbar nav={<HomeNav />} />
        <Banner
          tag="WORKFLOW"
          title="从需求到上线的完整流程"
          sub={
            <div className="hh-sub-wrap">
              <span>5 个阶段 · 每阶段的目标、关键动作、产出物，以及本项目内可查证的交付物。</span>
              <div className="hh-kpis">
                <a href="#wf-stages" className="hh-kpi">
                  <b>5</b><span>流程阶段</span>
                </a>
                <a href="#wf-deliverables" className="hh-kpi">
                  <b>7</b><span>交付物</span>
                </a>
                <a href="#wf-stages" className="hh-kpi">
                  <b>7</b><span>可查证入口</span>
                </a>
              </div>
            </div>
          }
        />
      </section>

      <Content className="site-content">
        <div className="wf-wrap">
          <WorkflowPanel />
        </div>
      </Content>

      <AppFooter />
    </Layout>
  )
}
