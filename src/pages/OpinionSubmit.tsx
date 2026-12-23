import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { App as AntdApp, Card, Empty, Modal, Input, Button, Upload, Image, Popover, Tag } from 'antd'
import type { UploadFile } from 'antd/es/upload/interface'
import {
  ArrowLeftOutlined,
  MessageOutlined,
  RightOutlined,
  LeftOutlined,
  UploadOutlined,
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  InfoCircleOutlined,
  PaperClipOutlined,
  CustomerServiceOutlined,
  VideoCameraOutlined,
  UnorderedListOutlined,
} from '@ant-design/icons'
import { withBase } from '../base'
import Navbar from '../components/Navbar'
import PortalNav from '../components/PortalNav'
import AppFooter from '../components/Footer'
import { PORTAL_POLICIES } from './PolicyPortal'
import { buildPolicyVersions } from './PolicyDetail'
import { seedOpinions, opinionStatus, addOpinionFeedback } from '../data/systemSeed'
import type { DocNode } from './DraftWizard'
import './policyPortal.css'
import './opinionSubmit.css'

interface Sec {
  id: string
  title: string
  content: string
  depth: number
}
const flattenSec = (nodes: DocNode[], depth = 0, acc: Sec[] = []): Sec[] => {
  nodes.forEach((n) => {
    acc.push({ id: n.id, title: n.title, content: n.content || '', depth })
    if (n.children) flattenSec(n.children, depth + 1, acc)
  })
  return acc
}

/** 反馈类型：赞成 / 修改 / 删除 */
type FeedbackType = '赞成' | '修改' | '删除'
type FilterType = '全部' | FeedbackType
const FB_TYPES: FeedbackType[] = ['赞成', '修改', '删除']
const FILTER_TYPES: FilterType[] = ['全部', '赞成', '修改', '删除']
const FB_CLASS: Record<FeedbackType, string> = {
  赞成: 'approve',
  修改: 'modify',
  删除: 'delete',
}

/** 反馈附件：图片缩略图预览，其他类型显示名称、点击下载 */
interface FbFile {
  uid: string
  name: string
  kind: 'image' | 'audio' | 'video' | 'file'
  url?: string
}

/** 批注（支持划词批注与整篇通用建议） */
interface Annotation {
  id: string
  secId: string
  secTitle: string
  start: number
  end: number
  quote: string
  type: FeedbackType
  text: string
  files: FbFile[]
  contactName: string
  contactWay: string
  author: string
  time: string
}

/** 鼠标选中文字的位置信息 */
interface SelInfo {
  secId: string
  start: number
  end: number
  quote: string
  x: number
  y: number
}

/** 右侧内联批注编辑态 */
interface DraftTarget {
  mode: 'selection' | 'general' | 'edit'
  editId?: string
  secId: string
  secTitle: string
  start: number
  end: number
  quote: string
}

const pad = (n: number) => String(n).padStart(2, '0')
const fmtNow = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/** 上传文件 → 反馈附件 */
const toFbFile = (f: UploadFile): FbFile => {
  const mime = f.type || ''
  const kind: FbFile['kind'] = mime.startsWith('image/')
    ? 'image'
    : mime.startsWith('audio/')
      ? 'audio'
      : mime.startsWith('video/')
        ? 'video'
        : 'file'
  const url = f.url || (f.originFileObj ? URL.createObjectURL(f.originFileObj) : undefined)
  return { uid: f.uid, name: f.name, kind, url }
}

const toUploadFiles = (files: FbFile[]): UploadFile[] =>
  files.map((f) => ({
    uid: f.uid,
    name: f.name,
    status: 'done',
    url: f.url,
    type:
      f.kind === 'image'
        ? 'image/png'
        : f.kind === 'audio'
          ? 'audio/mpeg'
          : f.kind === 'video'
            ? 'video/mp4'
            : 'application/octet-stream',
  }))

/** 为演示预置 2 条批注 */
const buildSeedAnnotations = (sections: Sec[]): Annotation[] => {
  const picks = sections.filter((s) => s.content && s.content.length > 40).slice(1, 3)
  const seeds: Pick<
    Annotation,
    'type' | 'text' | 'files' | 'contactName' | 'contactWay' | 'author'
  >[] = [
    {
      type: '修改',
      text: '建议进一步明确此处表述，补充具体执行口径。',
      files: [],
      contactName: '张明',
      contactWay: '138-0000-1234',
      author: '张明',
    },
    {
      type: '赞成',
      text: '表述清晰，与现行规定一致，赞成保留。',
      files: [
        { uid: 'seed-img-1', name: '现场照片.webp', kind: 'image', url: withBase('/banner.webp') },
        { uid: 'seed-file-1', name: '执行口径说明.pdf', kind: 'file' },
        { uid: 'seed-audio-1', name: '条款朗读.mp3', kind: 'audio' },
      ],
      contactName: '张明',
      contactWay: '138-0000-1234',
      author: '张明',
    },
  ]
  return picks.map((s, i) => {
    const start = 6 + i * 4
    const end = Math.min(s.content.length, start + 18)
    const seed = seeds[i % seeds.length]
    return {
      id: `seed-${s.id}`,
      secId: s.id,
      secTitle: s.title,
      start,
      end,
      quote: s.content.slice(start, end),
      type: seed.type,
      text: seed.text,
      files: seed.files,
      contactName: seed.contactName,
      contactWay: seed.contactWay,
      author: seed.author,
      time: '2026-12-16 10:30',
    }
  })
}

// 制度前台 · 意见征集详情（方案 A：紧凑顶栏 + 左智能目录 + 中公文正文 + 右内联批注与我的反馈）
export default function OpinionSubmit() {
  const { id } = useParams<{ id: string }>()
  const { message } = AntdApp.useApp()

  const collect = seedOpinions.find((o) => o.id === id)
  const status = collect ? opinionStatus(collect) : '未开始'

  const sections = useMemo(() => {
    if (!collect) return [] as Sec[]
    const policy = PORTAL_POLICIES.find((p) => p.name === collect.policyName)
    if (!policy) return [] as Sec[]
    const versions = buildPolicyVersions(policy)
    const cur = versions[versions.length - 1]
    return cur ? flattenSec(cur.tree) : []
  }, [collect])

  const [annotations, setAnnotations] = useState<Annotation[]>([])
  const [selInfo, setSelInfo] = useState<SelInfo | null>(null)
  const [activeAnn, setActiveAnn] = useState<string | null>(null)
  const [activeSec, setActiveSec] = useState<string>('')
  const [filterType, setFilterType] = useState<FilterType>('全部')
  const [fbCollapsed, setFbCollapsed] = useState(false)
  const docRef = useRef<HTMLElement>(null)

  // 右侧内联批注草稿状态
  const [draft, setDraft] = useState<DraftTarget | null>(null)
  const [fbType, setFbType] = useState<FeedbackType>('修改')
  const [fbText, setFbText] = useState('')
  const [fbFiles, setFbFiles] = useState<UploadFile[]>([])
  const [contactName, setContactName] = useState('张明')
  const [contactWay, setContactWay] = useState('138-0000-1234')
  const [showContactEdit, setShowContactEdit] = useState(false)

  // 进入页面 / 切换征集时初始化演示批注
  useEffect(() => {
    setAnnotations(buildSeedAnnotations(sections))
    setSelInfo(null)
    setActiveAnn(null)
    setDraft(null)
    setFilterType('全部')
    setActiveSec(sections[0]?.id ?? '')
  }, [sections])

  // 滚动时收起浮动的划词菜单 + 同步左侧目录高亮
  useEffect(() => {
    const onScroll = () => {
      setSelInfo(null)
      if (!sections.length) return
      let current = sections[0].id
      for (const s of sections) {
        const el = document.getElementById('sec-' + s.id)
        if (!el) continue
        if (el.getBoundingClientRect().top <= 165) {
          current = s.id
        } else {
          break
        }
      }
      setActiveSec(current)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [sections])

  // 各章节批注计数（用于左侧目录角标）
  const secCountMap = useMemo(() => {
    const map: Record<string, number> = {}
    annotations.forEach((a) => {
      if (a.secId) map[a.secId] = (map[a.secId] || 0) + 1
    })
    return map
  }, [annotations])

  // 筛选后的反馈列表
  const filteredAnnotations = useMemo(
    () => (filterType === '全部' ? annotations : annotations.filter((a) => a.type === filterType)),
    [annotations, filterType],
  )

  // 各类型统计
  const typeCounts = useMemo(() => {
    const counts: Record<FilterType, number> = {
      全部: annotations.length,
      赞成: 0,
      修改: 0,
      删除: 0,
    }
    annotations.forEach((a) => {
      counts[a.type] += 1
    })
    return counts
  }, [annotations])

  const scrollTo = (sid: string) => {
    if (!sid) return
    setActiveSec(sid)
    document.getElementById('sec-' + sid)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  /** 计算选区在段落纯文本中的起止偏移 */
  const getOffsets = (container: HTMLElement, range: Range) => {
    const pre = document.createRange()
    pre.selectNodeContents(container)
    pre.setEnd(range.startContainer, range.startOffset)
    const start = pre.toString().length
    const len = range.toString().length
    return { start, end: start + len }
  }

  /** 鼠标在正文中选中文字后，浮出「赞成 / 修改 / 删除」胶囊工具条 */
  const handleMouseUp = () => {
    window.setTimeout(() => {
      const sel = window.getSelection()
      if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
        setSelInfo(null)
        return
      }
      const range = sel.getRangeAt(0)
      const nodeEl = (node: Node | null) =>
        (node && node.nodeType === 3 ? node.parentElement : (node as Element | null)) ?? null
      const startP = nodeEl(range.startContainer)?.closest('.os-sec-content') as HTMLElement | null
      const endP = nodeEl(range.endContainer)?.closest('.os-sec-content') as HTMLElement | null
      if (!startP || startP !== endP) {
        setSelInfo(null)
        return
      }
      const secId = startP.dataset.sec || ''
      const sec = sections.find((s) => s.id === secId)
      if (!sec || !sec.content) {
        setSelInfo(null)
        return
      }
      let { start, end } = getOffsets(startP, range)
      const raw = sec.content.slice(start, end)
      const lead = raw.length - raw.trimStart().length
      const trail = raw.length - raw.trimEnd().length
      start += lead
      end -= trail
      const quote = sec.content.slice(start, end)
      if (!quote || start >= end) {
        setSelInfo(null)
        return
      }
      const rects = range.getClientRects()
      const rect = rects.length ? rects[rects.length - 1] : range.getBoundingClientRect()
      let x = rect.left + rect.width / 2
      x = Math.max(130, Math.min(x, window.innerWidth - 130))
      let y = rect.bottom + 10
      if (y > window.innerHeight - 60) y = rect.top - 48
      setSelInfo({ secId, start, end, quote, x, y })
    }, 0)
  }

  /** 打开批注弹窗（划词新建） */
  const openFeedbackModal = (type: FeedbackType) => {
    if (!selInfo) return
    const secTitle = sections.find((s) => s.id === selInfo.secId)?.title ?? ''
    setDraft({
      mode: 'selection',
      secId: selInfo.secId,
      secTitle,
      start: selInfo.start,
      end: selInfo.end,
      quote: selInfo.quote,
    })
    setFbType(type)
    setFbText('')
    setFbFiles([])
    setShowContactEdit(false)
    setSelInfo(null)
  }

  /** 打开批注弹窗（整篇通用建议） */
  const openGeneralModal = () => {
    setDraft({
      mode: 'general',
      secId: '',
      secTitle: '整篇通用建议',
      start: -1,
      end: -1,
      quote: '',
    })
    setFbType('修改')
    setFbText('')
    setFbFiles([])
    setShowContactEdit(false)
  }

  /** 打开批注弹窗（二次编辑已有反馈） */
  const openEditModal = (a: Annotation) => {
    setActiveAnn(a.id)
    setDraft({
      mode: 'edit',
      editId: a.id,
      secId: a.secId,
      secTitle: a.secTitle || '整篇通用建议',
      start: a.start,
      end: a.end,
      quote: a.quote,
    })
    setFbType(a.type)
    setFbText(a.text)
    setFbFiles(toUploadFiles(a.files))
    setContactName(a.contactName || '张明')
    setContactWay(a.contactWay || '138-0000-1234')
    setShowContactEdit(false)
  }

  const cancelDraft = () => {
    setDraft(null)
    setFbText('')
    setFbFiles([])
    setShowContactEdit(false)
    window.getSelection()?.removeAllRanges()
  }

  const submitFeedback = () => {
    if (!collect || !draft) return
    if ((draft.mode === 'general' || fbType !== '赞成') && !fbText.trim()) {
      message.warning(
        draft.mode === 'general' ? '请填写您的整篇建议内容' : `请填写「${fbType}」的具体意见`,
      )
      return
    }
    const now = fmtNow()
    const files = fbFiles.map(toFbFile)
    const fileNames = files.map((f) => f.name).join('、')

    if (draft.mode === 'edit' && draft.editId) {
      setAnnotations((prev) =>
        prev.map((a) =>
          a.id === draft.editId
            ? {
                ...a,
                type: fbType,
                text: fbText.trim(),
                files,
                contactName: contactName.trim() || '张明',
                contactWay: contactWay.trim(),
                time: now,
              }
            : a,
        ),
      )
      setActiveAnn(draft.editId)
      message.success('反馈修改已保存')
    } else {
      const item: Annotation = {
        id: 'A' + Date.now(),
        secId: draft.secId,
        secTitle: draft.secTitle,
        start: draft.start,
        end: draft.end,
        quote: draft.quote,
        type: fbType,
        text: fbText.trim(),
        files,
        contactName: contactName.trim() || '张明',
        contactWay: contactWay.trim(),
        author: contactName.trim() || '张明',
        time: now,
      }
      setAnnotations((prev) => [item, ...prev])
      addOpinionFeedback({
        id: 'F' + Date.now(),
        collectId: collect.id,
        sectionTitle: item.secTitle,
        submitter: item.author,
        department: '研发中心',
        submitTime: now,
        content: `【${item.type}】${item.quote ? `「${item.quote}」` : ''}${item.text ? ' ' + item.text : ''}${
          fileNames ? `（附件：${fileNames}）` : ''
        }${item.contactName || item.contactWay ? ` 联系人：${item.contactName} ${item.contactWay}` : ''}`,
      })
      setFilterType('全部')
      setActiveAnn(item.id)
      message.success('反馈已提交，感谢您的参与')
    }

    setDraft(null)
    setFbText('')
    setFbFiles([])
    setShowContactEdit(false)
    window.getSelection()?.removeAllRanges()
  }

  /** 下载非图片附件 */
  const downloadFile = (f: FbFile) => {
    const a = document.createElement('a')
    if (f.url) {
      a.href = f.url
    } else {
      const blob = new Blob([`示例附件：${f.name}\n`], { type: 'application/octet-stream' })
      a.href = URL.createObjectURL(blob)
    }
    a.download = f.name
    document.body.appendChild(a)
    a.click()
    a.remove()
    message.success(`开始下载「${f.name}」`)
  }

  const fileIcon = (kind: FbFile['kind']) => {
    if (kind === 'audio') return <CustomerServiceOutlined />
    if (kind === 'video') return <VideoCameraOutlined />
    return <PaperClipOutlined />
  }

  const removeAnnotation = (aid: string) => {
    setAnnotations((prev) => prev.filter((a) => a.id !== aid))
    setActiveAnn((cur) => (cur === aid ? null : cur))
    if (draft?.editId === aid) setDraft(null)
    message.success('已删除该条反馈')
  }

  /** 渲染段落内容：把已反馈的文字区间按类型高亮为 <mark> */
  const renderContent = (s: Sec) => {
    const content = s.content || '（待补充内容）'
    if (!s.content) return content
    const anns = annotations
      .filter((a) => a.secId === s.id && a.start >= 0 && a.end <= content.length && a.end > a.start)
      .sort((a, b) => a.start - b.start)
    if (!anns.length) return content
    const parts: ReactNode[] = []
    let pos = 0
    anns.forEach((a) => {
      if (a.start < pos) return
      if (a.start > pos) parts.push(content.slice(pos, a.start))
      parts.push(
        <mark
          key={a.id}
          id={'ann-' + a.id}
          className={`os-mark os-mark-${FB_CLASS[a.type]}${activeAnn === a.id ? ' on' : ''}`}
          title={`${a.type} · ${a.author}：${a.text || '无补充内容'}`}
          onClick={(e) => {
            e.stopPropagation()
            setFbCollapsed(false)
            setFilterType('全部')
            setActiveAnn(a.id)
            window.setTimeout(() => {
              document
                .getElementById('ann-item-' + a.id)
                ?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
            }, 40)
          }}
        >
          {content.slice(a.start, a.end)}
        </mark>,
      )
      pos = a.end
    })
    if (pos < content.length) parts.push(content.slice(pos))
    return parts
  }

  if (!collect) {
    return (
      <div className="os-page pp-glass os-glass">
        <div className="home-ambient" aria-hidden="true">
          <span className="home-orb home-orb-1" />
          <span className="home-orb home-orb-2" />
          <span className="home-orb home-orb-3" />
        </div>
        <Navbar solid blue sticky nav={<PortalNav />} />
        <Empty description="未找到该意见征集" style={{ marginTop: 120, position: 'relative', zIndex: 2 }} />
        <AppFooter />
      </div>
    )
  }

  const notOpen = status !== '进行中'

  const infoPopoverContent = (
    <div className="os-info-pop">
      {collect.description && <p className="os-info-pop-desc">{collect.description}</p>}
      <div className="os-info-pop-grid">
        <div>
          <label>关联制度</label>
          <b>{collect.policyName}</b>
        </div>
        <div>
          <label>制度版本</label>
          <b>{collect.version}</b>
        </div>
        <div>
          <label>发起部门</label>
          <b>{collect.owner}</b>
        </div>
        <div>
          <label>征集时间</label>
          <b>
            {collect.startTime} ~ {collect.endTime}
          </b>
        </div>
      </div>
    </div>
  )

  return (
    <div className="os-page pp-glass os-glass">
      <div className="home-ambient" aria-hidden="true">
        <span className="home-orb home-orb-1" />
        <span className="home-orb home-orb-2" />
        <span className="home-orb home-orb-3" />
      </div>
      <Navbar solid blue sticky nav={<PortalNav />} />

      {/* 方案 A 紧凑玻璃信息顶栏：把首屏 85% 高度留给目录、正文阅读与批注 */}
      <section className="os-topbar">
        <div className="os-topbar-inner">
          <Link to="/app/policy/opinions" className="os-back-pill">
            <ArrowLeftOutlined />
            <span>返回列表</span>
          </Link>
          <div className="os-topbar-main">
            <h1 className="os-topbar-title">{collect.title}</h1>
            <Tag
              className="os-status-tag"
              color={status === '进行中' ? 'blue' : status === '未开始' ? 'default' : 'green'}
            >
              {status}
            </Tag>
            <span className="os-topbar-deadline">截止 {collect.endTime.slice(0, 10)}</span>
          </div>
          <div className="os-topbar-right">
            <Popover
              content={infoPopoverContent}
              title="征集详情与说明"
              trigger="click"
              placement="bottomRight"
            >
              <button type="button" className="os-top-btn">
                <InfoCircleOutlined />
                <span>征集说明</span>
              </button>
            </Popover>
            {!notOpen && (
              <button
                type="button"
                className="os-top-btn os-top-btn-primary"
                onClick={() => setFbCollapsed((c) => !c)}
              >
                <MessageOutlined />
                <span>我的反馈 ({annotations.length})</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {notOpen ? (
        <main className="os-main">
          <Card className="os-closed">
            {status === '未开始'
              ? '该意见征集尚未开始，敬请期待。'
              : '该意见征集已结束，感谢您的参与。'}
          </Card>
        </main>
      ) : (
        <div className="os-layout">
          {/* 左侧：智能联动目录（高亮当前章节 + 已批注章节角标） */}
          <aside className="os-side">
            <div className="os-toc">
              <div className="os-toc-title">
                <UnorderedListOutlined />
                <span>目录导航</span>
              </div>
              <ul>
                {sections.map((s) => {
                  const cnt = secCountMap[s.id] || 0
                  return (
                    <li
                      key={s.id}
                      className={`os-toc-item lv${s.depth}${activeSec === s.id ? ' is-active' : ''}`}
                      onClick={() => scrollTo(s.id)}
                      title={s.title}
                    >
                      <span className="os-toc-label">{s.title}</span>
                      {cnt > 0 && <i className="os-toc-badge">{cnt}</i>}
                    </li>
                  )
                })}
                {!sections.length && <li className="os-toc-empty">暂无正文</li>}
              </ul>
            </div>
          </aside>

          {/* 中间：宽敞公文阅读区（划词直接浮出胶囊工具条） */}
          <main className="os-body" ref={docRef} onMouseUp={handleMouseUp}>
            <div className="os-tip">
              <MessageOutlined />
              <span>
                鼠标划选任意正文内容，松开后点击「赞成 / 修改 / 删除」即可弹窗填写并提交批注。
              </span>
            </div>
            <div className="os-doc">
              <h2 className="os-doc-title">{collect.policyName}</h2>
              <div className="os-doc-meta">
                {collect.version} · 征求意见稿 · {collect.owner}
              </div>
              {sections.length ? (
                sections.map((s) => (
                  <section key={s.id} id={'sec-' + s.id} className={`os-sec lv${s.depth}`}>
                    <h3 className="os-sec-title">{s.title}</h3>
                    <p className="os-sec-content" data-sec={s.id}>
                      {renderContent(s)}
                    </p>
                  </section>
                ))
              ) : (
                <Empty description="暂无正文内容" />
              )}
            </div>
          </main>

          {/* 右侧：我的反馈联动工作台（内联批注卡 + 分类筛选 + 原文引用 + 编辑/删除） */}
          <aside className={`os-fb-panel${fbCollapsed ? ' collapsed' : ''}`}>
            {fbCollapsed ? (
              <button
                type="button"
                className="os-fb-expand"
                title="展开我的反馈"
                onClick={() => setFbCollapsed(false)}
              >
                <MessageOutlined />
                <span className="os-fb-expand-txt">我的反馈</span>
                <i className="os-fb-expand-cnt">{annotations.length}</i>
                <LeftOutlined className="os-fb-expand-arrow" />
              </button>
            ) : (
              <>
                <div className="os-fb-head">
                  <MessageOutlined className="os-fb-head-ico" />
                  <span className="os-fb-head-title">我的反馈</span>
                  <i className="os-fb-head-cnt">{annotations.length}</i>
                  <button
                    type="button"
                    className="os-fb-toggle"
                    title="收起面板以拓宽正文"
                    onClick={() => setFbCollapsed(true)}
                  >
                    收起
                    <RightOutlined />
                  </button>
                </div>

                {/* 反馈类型快捷筛选 */}
                <div className="os-fb-filters">
                  {FILTER_TYPES.map((t) => (
                    <button
                      key={t}
                      type="button"
                      className={`os-filter-pill${filterType === t ? ' on' : ''}`}
                      onClick={() => setFilterType(t)}
                    >
                      <span>{t}</span>
                      {typeCounts[t] > 0 && <em>{typeCounts[t]}</em>}
                    </button>
                  ))}
                </div>

                {/* 反馈列表 */}
                {filteredAnnotations.length === 0 ? (
                  <div className="os-fb-empty">
                    {annotations.length === 0
                      ? '暂无反馈，划选正文文字即可添加批注'
                      : `暂无「${filterType}」类型的反馈`}
                  </div>
                ) : (
                  <ul className="os-fb-list">
                    {filteredAnnotations.map((a) => (
                      <li
                        key={a.id}
                        id={'ann-item-' + a.id}
                        className={`os-fb-card${activeAnn === a.id ? ' on' : ''}`}
                        onClick={() => {
                          setActiveAnn(a.id)
                          if (a.secId) scrollTo(a.secId)
                        }}
                      >
                        <div className="os-fb-card-top">
                          <span className={`os-annot-type t-${FB_CLASS[a.type]}`}>{a.type}</span>
                          <span className="os-fb-sec-tag" title={a.secTitle}>
                            {a.secTitle || '整篇建议'}
                          </span>
                          <div className="os-fb-card-ops">
                            <button
                              type="button"
                              className="os-annot-op"
                              title="编辑该条反馈"
                              onClick={(e) => {
                                e.stopPropagation()
                                openEditModal(a)
                              }}
                            >
                              <EditOutlined />
                            </button>
                            <button
                              type="button"
                              className="os-annot-op is-del"
                              title="删除该条反馈"
                              onClick={(e) => {
                                e.stopPropagation()
                                removeAnnotation(a.id)
                              }}
                            >
                              <DeleteOutlined />
                            </button>
                          </div>
                        </div>

                        {a.quote && (
                          <blockquote className={`os-fb-quote t-${FB_CLASS[a.type]}`}>
                            “{a.quote}”
                          </blockquote>
                        )}

                        <div className="os-fb-text">{a.text || '（无补充文字说明）'}</div>

                        {a.files.length > 0 && (
                          <div className="os-fb-attach os-fb-attach-block">
                            {a.files.map((f) =>
                              f.kind === 'image' ? (
                                <span
                                  key={f.uid}
                                  className="os-fb-thumb"
                                  onClick={(e) => e.stopPropagation()}
                                  title={`点击预览 ${f.name}`}
                                >
                                  <Image
                                    src={f.url}
                                    alt={f.name}
                                    width={48}
                                    height={48}
                                    className="os-fb-thumb-img"
                                  />
                                </span>
                              ) : (
                                <button
                                  key={f.uid}
                                  type="button"
                                  className="os-fb-attach-chip"
                                  title={`点击下载 ${f.name}`}
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    downloadFile(f)
                                  }}
                                >
                                  {fileIcon(f.kind)}
                                  <span>{f.name}</span>
                                </button>
                              ),
                            )}
                          </div>
                        )}

                        <div className="os-fb-meta">
                          <span>{a.contactName || a.author}</span>
                          <span>·</span>
                          <span>{a.time}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}

                {/* 底部整篇通用建议快捷入口 */}
                <button type="button" className="os-add-general-btn" onClick={openGeneralModal}>
                  <PlusOutlined />
                  <span>补充整篇 / 通用建议</span>
                </button>
              </>
            )}
          </aside>
        </div>
      )}

      {/* 选中文字后浮出的磨砂玻璃胶囊工具条 */}
      {selInfo && (
        <div
          className="os-fb-menu"
          style={{ left: selInfo.x, top: selInfo.y }}
          onMouseDown={(e) => e.preventDefault()}
        >
          {FB_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              className={`os-fb-opt t-${FB_CLASS[t]}`}
              onClick={() => openFeedbackModal(t)}
            >
              {t === '赞成' ? '✓ 赞成' : t === '修改' ? '✎ 修改' : '✕ 删除'}
            </button>
          ))}
        </div>
      )}

      {/* 提交 / 编辑批注弹窗 */}
      <Modal
        title={
          draft?.mode === 'edit'
            ? '编辑反馈'
            : draft?.mode === 'general'
              ? '补充整篇 / 通用建议'
              : '提交批注反馈'
        }
        open={!!draft}
        onCancel={cancelDraft}
        onOk={submitFeedback}
        okText={draft?.mode === 'edit' ? '保存修改' : '提交反馈'}
        cancelText="取消"
        width={580}
        destroyOnHidden
      >
        <div className="os-fb-form">
          {draft?.quote ? (
            <div className={`os-modal-quote t-${FB_CLASS[fbType]}`}>
              <span className="os-modal-quote-sec">引用条款：{draft.secTitle}</span>
              <p>“{draft.quote}”</p>
            </div>
          ) : (
            <div className="os-modal-general-bar">针对整份《{collect.policyName}》提交通用建议</div>
          )}

          <div className="os-fb-row">
            <span className="os-fb-label">反馈类型</span>
            <div className="os-fb-ctrl">
              <div className="os-modal-types">
                {FB_TYPES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    className={`os-modal-type t-${FB_CLASS[t]}${fbType === t ? ' on' : ''}`}
                    onClick={() => setFbType(t)}
                  >
                    {t === '赞成' ? '✓ 赞成' : t === '修改' ? '✎ 修改' : '✕ 删除'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="os-fb-row">
            <span className="os-fb-label">
              反馈内容{(draft?.mode === 'general' || fbType !== '赞成') && <i className="os-fb-req">*</i>}
            </span>
            <div className="os-fb-ctrl">
              <Input.TextArea
                autoFocus
                rows={4}
                value={fbText}
                onChange={(e) => setFbText(e.target.value)}
                placeholder={
                  draft?.mode === 'general'
                    ? '请填写对本制度的整体修改或补充建议…'
                    : fbType === '赞成'
                      ? '可补充您的赞成理由（选填）'
                      : `请填写「${fbType}」的具体内容或修改后的表述…`
                }
                maxLength={300}
                showCount
              />
            </div>
          </div>

          <div className="os-fb-row">
            <span className="os-fb-label">上传附件</span>
            <div className="os-fb-ctrl">
              <Upload
                multiple
                maxCount={5}
                accept="image/*,audio/*,video/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip"
                fileList={fbFiles}
                beforeUpload={(file) => {
                  if (file.size > 50 * 1024 * 1024) {
                    message.warning(`「${file.name}」超过 50MB，请压缩后再上传`)
                    return Upload.LIST_IGNORE
                  }
                  return false
                }}
                onChange={({ fileList }) => setFbFiles(fileList)}
              >
                <Button icon={<UploadOutlined />}>上传附件</Button>
              </Upload>
              <div className="os-fb-hint">
                支持图片、音频、视频及 PDF / Word / Excel 文档，单个不超过 50MB，最多 5 个。
              </div>
            </div>
          </div>

          <div className="os-fb-row">
            <span className="os-fb-label">反馈人</span>
            <div className="os-fb-ctrl">
              {!showContactEdit ? (
                <div className="os-modal-contact-bar">
                  <span>
                    {contactName || '张明'}
                    {contactWay ? ` · ${contactWay}` : ''}
                  </span>
                  <button
                    type="button"
                    className="os-link-btn"
                    onClick={() => setShowContactEdit(true)}
                  >
                    修改联系方式
                  </button>
                </div>
              ) : (
                <div className="os-modal-contact-grid">
                  <Input
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="联系人姓名"
                  />
                  <Input
                    value={contactWay}
                    onChange={(e) => setContactWay(e.target.value)}
                    placeholder="手机号或邮箱"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </Modal>

      <AppFooter />
    </div>
  )
}
