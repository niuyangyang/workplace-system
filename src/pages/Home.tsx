import { withBase } from '../base'
import { Layout } from 'antd'
import Navbar from '../components/Navbar'
import HomeNav from '../components/HomeNav'
import Banner from '../components/Banner'
import HomeTabs from '../components/HomeTabs'
import AppFooter from '../components/Footer'
import './home.css'

const { Content } = Layout

export default function Home() {
  return (
    <Layout className="site-layout">
      <section className="hero" style={{ backgroundImage: `url(${withBase('/banner.webp')})` }}>
        {/* 顶部导航：logo + 标题之后接 首页 / 待办事项 / 通知公告 / 工作流程 */}
        <Navbar nav={<HomeNav />} />
        <Banner />
      </section>
      {/* banner 下方：待办事项 / 通知公告 / 应用中心 三个 tab 面板 */}
      <Content className="site-content">
        <HomeTabs />
      </Content>
      <AppFooter />
    </Layout>
  )
}
