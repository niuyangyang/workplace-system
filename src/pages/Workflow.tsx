import { withBase } from '../base'
import { Layout, Typography } from 'antd'
import Navbar from '../components/Navbar'
import HomeNav from '../components/HomeNav'
import Banner from '../components/Banner'
import AppFooter from '../components/Footer'
import WorkflowPanel from '../components/WorkflowPanel'
import './home.css'
import './msgCenter.css'
import './workflow.css'

const { Content } = Layout
const { Title } = Typography

/* 工作流程独立页（/workflow）：内容面板与首页「工作流程」tab 共用 WorkflowPanel */
export default function Workflow() {
  return (
    <Layout className="mc-layout wf-layout">
      <section className="hero" style={{ backgroundImage: `url(${withBase('/banner.webp')})` }}>
        <Navbar nav={<HomeNav />} />
        <Banner
          tag="WORKFLOW"
          title="从需求到上线的完整流程"
          sub="5 个阶段 · 每阶段的目标、关键动作、产出物，以及本项目内可查证的交付物"
        />
      </section>

      <Content>
        <div className="portal wf-portal">
          <div className="page-head">
            <Title level={3} style={{ margin: 0 }}>工作流程总览</Title>
          </div>
          <WorkflowPanel />
        </div>
      </Content>

      <AppFooter />
    </Layout>
  )
}
