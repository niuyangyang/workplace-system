import { withBase } from '../base'
import { announcements } from './portal'

/* 首页「新闻动态」数据：复用通知中心的公告正文，补充门户展示所需字段
   （分类 / 摘要 / 浏览量 / 置顶 / 封面图），保证与通知中心同源、不重复维护。 */

export type NewsCategory = '公司要闻' | '通知公告' | '制度发布' | '人事信息' | '部门动态' | 'IT 服务'

export const NEWS_CATEGORIES: NewsCategory[] = [
  '公司要闻',
  '通知公告',
  '制度发布',
  '人事信息',
  '部门动态',
  'IT 服务',
]

/** 正文富文本块：图片 / 表格 / 思维导图，穿插在正文段落之间 */
export type NewsBlock =
  | { type: 'image'; src: string; caption: string }
  | { type: 'table'; title: string; headers: string[]; rows: string[][] }
  | { type: 'mindmap'; title: string; root: string; branches: { label: string; items: string[] }[] }

export interface NewsItem {
  id: string
  title: string
  summary: string
  category: NewsCategory
  date: string
  unit: string
  source: string
  views: number
  pinned: boolean
  image?: string
  content: string
  blocks?: NewsBlock[]
  attachments?: { name: string; size: string; url: string }[]
}

/** 按标题关键词判定新闻分类 */
function detectCategory(title: string): NewsCategory {
  if (/放假|演练|邮件签名|通知$/.test(title)) return '通知公告'
  if (/办法|细则|制度|规范|红线/.test(title)) return '制度发布'
  if (/绩效|培训|体检|入职|餐厅|薪酬|休假/.test(title)) return '人事信息'
  if (/数据|规划|中台|资产|报销系统/.test(title)) return '公司要闻'
  if (/网络|割接|维护|系统|IT|平台/.test(title)) return 'IT 服务'
  return '部门动态'
}

/** 正文首段作为摘要（跳过称呼行） */
function makeSummary(content: string): string {
  const lines = content
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean)
  const body = lines.find((l) => !/^(各位|各部门|C 座)/.test(l)) || lines[1] || ''
  return body.length > 86 ? `${body.slice(0, 86)}…` : body
}

/** 少量重点新闻配封面图（其余用色块占位，避免应用截图与新闻内容错配） */
function detectImage(title: string): string | undefined {
  if (/数据中台|数据资产|数字化规划/.test(title)) return withBase('/intro/bigscreen.webp')
  if (/绩效|培训|入职|体检|餐厅/.test(title)) return withBase('/intro/persona.webp')
  if (/报销系统|费用/.test(title)) return withBase('/intro/portal.webp')
  return undefined
}

/** 未命中标题关键词时，按分类给一张相关配图，保证详情页/图片新闻都有图 */
function categoryImage(category: NewsCategory): string {
  const map: Record<NewsCategory, string> = {
    公司要闻: '/intro/bigscreen.webp',
    通知公告: '/intro/portal.webp',
    制度发布: '/intro/portal.webp',
    人事信息: '/intro/persona.webp',
    部门动态: '/intro/threeui.webp',
    'IT 服务': '/intro/bigscreen3d.webp',
  }
  return withBase(map[category])
}

/** 代表性新闻的丰富正文内容（图片 / 表格 / 思维导图），按 id 关联 */
const RICH_BLOCKS: Record<string, NewsBlock[]> = {
  'news-1': [
    { type: 'image', src: withBase('/news/office.webp'), caption: '办公区实景 · 节前请关闭电源与门窗' },
    { type: 'table', title: '2026 年国庆节放假安排', headers: ['日期', '星期', '安排', '备注'], rows: [
      ['10 月 1 日 - 7 日', '周四 - 周三', '放假', '共 7 天'],
      ['10 月 8 日', '周四', '正常上班', '调休'],
      ['9 月 26 日前', '—', '提交值班表', '报人事中心备案'],
      ['假期期间', '—', '安排值班人员', '确保业务连续'],
    ] },
    { type: 'mindmap', title: '假期注意事项一览', root: '国庆假期', branches: [
      { label: '工作安排', items: ['值班表 9/26 前备案', '业务连续性保障', '紧急事务联系负责人'] },
      { label: '安全事项', items: ['关闭电源', '关好门窗', '保管重要文件'] },
      { label: '出行提示', items: ['注意出行安全', '保持通讯畅通', '按时返岗'] },
    ] },
  ],
  'news-2': [
    { type: 'table', title: '考勤管理办法 2026 修订要点', headers: ['修订项', '原规定', '新规定'], rows: [
      ['弹性上下班', '仅部分岗位', '全部职能与研发岗位'],
      ['外勤打卡', '人工登记', '移动端定位打卡'],
      ['请假审批', '统一多级审批', '3 天内直属上级审批'],
    ] },
    { type: 'mindmap', title: '考勤制度要点', root: '考勤管理', branches: [
      { label: '考勤方式', items: ['弹性上下班', '移动端定位打卡', '外勤登记'] },
      { label: '请假审批', items: ['3 天内直属上级', '3 天以上逐级审批', '调休规则'] },
      { label: '执行监督', items: ['部门组织学习', '月度考勤公示', '异常情况核查'] },
    ] },
  ],
  'news-3': [
    { type: 'image', src: withBase('/news/team.webp'), caption: '数据中台二期上线 · 业务人员自助取数' },
    { type: 'table', title: '二期新增能力', headers: ['能力', '说明', '使用方'], rows: [
      ['自助取数', '可视化配置生成取数任务', '业务人员'],
      ['指标口径管理', '统一维护口径与计算逻辑', '数据团队'],
      ['数据血缘追溯', '查看字段上游来源与加工链路', '分析师'],
    ] },
    { type: 'mindmap', title: '数据中台能力地图', root: '数据中台二期', branches: [
      { label: '取数', items: ['自助配置', '无需提需求', '可视化任务'] },
      { label: '治理', items: ['指标口径统一', '避免同名歧义', '血缘追溯'] },
      { label: '支持', items: ['问题反馈入口', '数据科技部对接', '使用培训'] },
    ] },
  ],
  'news-4': [
    { type: 'image', src: withBase('/news/meeting.webp'), caption: '一号会议室 · 第 3 期制度评审会' },
    { type: 'table', title: '评审会议程', headers: ['时间', '议题', '地点'], rows: [
      ['14:00 - 15:10', '《供应商准入制度》评审', '一号会议室'],
      ['15:20 - 16:30', '《员工手册》（2026 版）评审', '一号会议室'],
    ] },
  ],
  'news-10': [
    { type: 'image', src: withBase('/news/team.webp'), caption: '新员工入职培训 · 团队协作环节' },
    { type: 'mindmap', title: '入职培训安排', root: '新员工培训', branches: [
      { label: '培训内容', items: ['公司制度', '系统操作', '团队协作'] },
      { label: '培训形式', items: ['集中授课', '实操演练', '导师带教'] },
      { label: '考核方式', items: ['在线测试', '实操任务', '培训反馈'] },
    ] },
  ],
}

export const newsList: NewsItem[] = announcements.map((a, i) => {
  const category = detectCategory(a.title)
  return {
    id: `news-${i + 1}`,
    title: a.title,
    summary: makeSummary(a.content),
    category,
    date: a.date,
    unit: a.unit,
    source: a.source,
    views: Math.max(320, 9680 - i * 372 + ((i * 137) % 260)),
    pinned: i === 0 || i === 1,
    image: detectImage(a.title) || categoryImage(category),
    content: a.content,
    blocks: RICH_BLOCKS[`news-${i + 1}`],
    attachments: a.attachments,
  }
})

/** 浏览量格式化：过万显示「x.x万」 */
export const formatViews = (n: number): string => (n >= 10000 ? `${(n / 10000).toFixed(1)}万` : `${n}`)

/** 头条：优先取有封面的要闻，否则第一条 */
export const headlineNews: NewsItem =
  newsList.find((n) => n.image && n.category === '公司要闻') || newsList[0]

/** 阅读排行（按浏览量倒序） */
export const hotNews: NewsItem[] = newsList
  .slice()
  .sort((a, b) => b.views - a.views)
  .slice(0, 6)

/** 图片新闻（有封面的） */
export const pictureNews: NewsItem[] = newsList.filter((n) => n.image).slice(0, 4)
