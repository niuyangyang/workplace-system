import { useLocation, useNavigate } from 'react-router-dom'
import './homeNav.css'

/* 门户顶部导航：仅保留「首页」。
   待办事项 / 通知公告 / 工作流程 已并入首页 tab 面板（HomeTabs）；
   对应路由 /todos、/notices、/workflow 保留，可直达。
   结构与交互与 sjtu-admin 门户一致 —— <a onClick={() => navigate(to)}>、
   hover 为半透明白底圆角、active 为白色加粗（无下划线）。 */
const ITEMS: { label: string; to: string }[] = [{ label: '首页', to: '/home' }]

export default function HomeNav() {
  const navigate = useNavigate()
  const { pathname } = useLocation()

  const activeLabel = pathname === '/' || pathname.startsWith('/home') ? '首页' : ''

  return (
    <nav className="topnav-menu">
      {ITEMS.map((item) => (
        <a
          key={item.label}
          className={`topnav-link${activeLabel === item.label ? ' active' : ''}`}
          onClick={() => navigate(item.to)}
        >
          {item.label}
        </a>
      ))}
    </nav>
  )
}
