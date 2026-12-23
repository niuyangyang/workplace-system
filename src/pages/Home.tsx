import { Layout } from 'antd'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import HomeNav from '../components/HomeNav'
import Banner from '../components/Banner'
import HomeWorkbench, { HOME_APP_IDS } from '../components/HomeWorkbench'
import AppFooter from '../components/Footer'
import { todos } from '../data/portal'
import { newsList } from '../data/news'
import './home.css'

const { Content } = Layout

export default function Home() {
  const navigate = useNavigate()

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
        {/* 顶部导航：logo + 标题之后接 首页 / 待办事项 / 通知公告 / 工作流程 */}
        <Navbar nav={<HomeNav />} />
        <Banner
          sub={
            <div className="hh-sub-wrap">
              <span>一站式职场服务，从这里开启高效的一天。</span>
              <div className="hh-kpis">
                <button type="button" className="hh-kpi" onClick={() => navigate('/todos')}>
                  <b>{todos.length}</b><span>待办事项</span>
                </button>
                <button type="button" className="hh-kpi" onClick={() => navigate('/notices')}>
                  <b>{newsList.length}</b><span>企业资讯</span>
                </button>
                <a href="#app-grid" className="hh-kpi">
                  <b>{HOME_APP_IDS.length}</b><span>在线应用</span>
                </a>
              </div>
            </div>
          }
        />
      </section>
      {/* 经典左右分栏液态玻璃工作台：左（常用应用+新闻动态） / 右（待办+流程+热榜） */}
      <Content className="site-content">
        <HomeWorkbench />
      </Content>
      <AppFooter />
    </Layout>
  )
}
