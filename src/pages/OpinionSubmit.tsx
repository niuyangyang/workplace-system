import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { App as AntdApp, Card, Empty, Modal, Input, Button, Radio, Upload, Image } from 'antd'
import type { UploadFile } from 'antd/es/upload/interface'
import {
  ArrowLeftOutlined,
  MessageOutlined,
  RightOutlined,
  LeftOutlined,
  UploadOutlined,
  DeleteOutlined,
  PaperClipOutlined,
  CustomerServiceOutlined,
  VideoCameraOutlined,
} from '@ant-design/icons'
import { withBase } from '../base'
import Navbar from '../components/Navbar'
import PortalNav from '../components/PortalNav'
import AppFooter from '../components/Footer'
import { PORTAL_POLICIES } from './PolicyPortal'
import { buildPolicyVersions } from './PolicyDetail'
import { seedOpinions, opinionStatus, addOpinionFeedback } from '../data/systemSeed'
import type { DocNode } from './DraftWizard'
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
const FB_TYPES: FeedbackType[] = ['赞成', '修改', '删除']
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
  /** 本地对象 URL 或示例资源地址 */
  url?: string
}

/** 批注（针对正文中选中文字提交的反馈） */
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

const pad = (n: number) => String(n).padStart(2, '0')
const fmtNow = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/** 上传文件 → 反馈附件（按 MIME 区分图片 / 音频 / 视频 / 普通文件） */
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

/** 为演示预置 2 条批注（取正文中一段文字作为选中内容） */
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
      contactName: '李静',
      contactWay: '021-8888-1234',
      author: '李静',
    },
    {
      type: '赞成',
      text: '表述清晰，与现行规定一致，赞成保留。',
      files: [
        { uid: 'seed-img-1', name: '现场照片.webp', kind: 'image', url: withBase('/banner.webp') },
        { uid: 'seed-file-1', name: '执行口径说明.pdf', kind: 'file' },
        { uid: 'seed-audio-1', name: '条款朗读.mp3', kind: 'audio' },
      ],
      contactName: '王磊',
      contactWay: 'wangl@xinghui-tech.com',
      author: '王磊',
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

// 制度前台 · 意见详情：banner 介绍 + 左目录/反馈列表 + 右公文正文，鼠标选中内容可反馈（赞成 / 修改 / 删除）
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
  /** 右侧「我的反馈」面板是否收起 */
  const [fbCollapsed, setFbCollapsed] = useState(false)
  const docRef = useRef<HTMLElement>(null)

  // 反馈弹窗状态
  const [fbTarget, setFbTarget] = useState<SelInfo | null>(null)
  const [fbType, setFbType] = useState<FeedbackType>('修改')
  const [fbText, setFbText] = useState('')
  const [fbFiles, setFbFiles] = useState<UploadFile[]>([])
  const [contactName, setContactName] = useState('张明')
  const [contactWay, setContactWay] = useState('138-0000-1234')

  // 进入页面 / 切换征集时初始化演示批注
  useEffect(() => {
    setAnnotations(buildSeedAnnotations(sections))
    setSelInfo(null)
    setActiveAnn(null)
  }, [sections])

  // 滚动时收起浮动的反馈菜单
  useEffect(() => {
    const onScroll = () => setSelInfo(null)
    window.addEventListener('scroll', onScroll, true)
    return () => window.removeEventListener('scroll', onScroll, true)
  }, [])

  const scrollTo = (sid: string) => {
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

  /** 鼠标在正文中选中文字后，浮出「赞成 / 修改 / 删除」菜单 */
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
      x = Math.max(110, Math.min(x, window.innerWidth - 110))
      let y = rect.bottom + 10
      if (y > window.innerHeight - 56) y = rect.top - 46
      setSelInfo({ secId, start, end, quote, x, y })
    }, 0)
  }

  const openFeedbackModal = (type: FeedbackType) => {
    if (!selInfo) return
    setFbTarget(selInfo)
    setFbType(type)
    setFbText('')
    setFbFiles([])
    setContactName('张明')
    setContactWay('138-0000-1234')
    setSelInfo(null)
  }

  const closeFeedbackModal = () => {
    setFbTarget(null)
    window.getSelection()?.removeAllRanges()
  }

  const submitFeedback = () => {
    if (!collect || !fbTarget) return
    if (fbType !== '赞成' && !fbText.trim()) {
      message.warning(`请填写「${fbType}」的反馈内容`)
      return
    }
    const now = fmtNow()
    const files = fbFiles.map(toFbFile)
    const fileNames = files.map((f) => f.name).join('、')
    const item: Annotation = {
      id: 'A' + Date.now(),
      secId: fbTarget.secId,
      secTitle: sections.find((s) => s.id === fbTarget.secId)?.title ?? '',
      start: fbTarget.start,
      end: fbTarget.end,
      quote: fbTarget.quote,
      type: fbType,
      text: fbText.trim(),
      files,
      contactName: contactName.trim(),
      contactWay: contactWay.trim(),
      author: '张明',
      time: now,
    }
    setAnnotations((prev) => [...prev, item])
    // 同步进入后台意见列表
    addOpinionFeedback({
      id: 'F' + Date.now(),
      collectId: collect.id,
      sectionTitle: item.secTitle,
      submitter: '张明',
      department: '研发中心',
      submitTime: now,
      content: `【${item.type}】「${item.quote}」${item.text ? ' ' + item.text : ''}${
        fileNames ? `（附件：${fileNames}）` : ''
      }${item.contactName || item.contactWay ? ` 联系人：${item.contactName} ${item.contactWay}` : ''}`,
    })
    setActiveAnn(item.id)
    message.success('反馈已提交，感谢您的参与')
    setFbTarget(null)
    setFbText('')
    setFbFiles([])
    window.getSelection()?.removeAllRanges()
  }

  /** 下载非图片附件（有真实地址直接下载；示例附件生成占位文件下载） */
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

  /** 附件图标：音频 / 视频 / 普通文件 */
  const fileIcon = (kind: FbFile['kind']) => {
    if (kind === 'audio') return <CustomerServiceOutlined />
    if (kind === 'video') return <VideoCameraOutlined />
    return <PaperClipOutlined />
  }

  /** 删除某条反馈（同时移除正文高亮） */
  const removeAnnotation = (aid: string) => {
    setAnnotations((prev) => prev.filter((a) => a.id !== aid))
    setActiveAnn((cur) => (cur === aid ? null : cur))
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
            setActiveAnn(a.id)
            document
              .getElementById('ann-item-' + a.id)
              ?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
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
      <div className="os-page">
        <Navbar solid blue sticky nav={<PortalNav />} />
        <Empty description="未找到该意见征集" style={{ marginTop: 120 }} />
        <AppFooter />
      </div>
    )
  }

  const notOpen = status !== '进行中'

  return (
    <div className="os-page">
      <Navbar solid blue sticky nav={<PortalNav />} />

      {/* 顶部 banner：征集标题 + 介绍 + 基本信息 */}
      <section className="os-banner">
        <div className="os-banner-inner">
          <Link to="/app/policy/opinions" className="os-banner-back">
            <ArrowLeftOutlined />
            <span>返回意见征集</span>
          </Link>
          <h1 className="os-banner-title">{collect.title}</h1>
          <p className="os-banner-desc">{collect.description}</p>
          <div className="os-banner-meta">
            <span className="os-banner-cell">
              <label>关联制度</label>
              <b>{collect.policyName}</b>
            </span>
            <span className="os-banner-cell">
              <label>制度版本</label>
              <b>{collect.version}</b>
            </span>
            <span className="os-banner-cell">
              <label>发起部门</label>
              <b>{collect.owner}</b>
            </span>
            <span className="os-banner-cell">
              <label>征集时间</label>
              <b>
                {collect.startTime} ~ {collect.endTime}
              </b>
            </span>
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
          {/* 左侧：目录（拉长占满视口高度，独立滚动） */}
          <aside className="os-side">
            <div className="os-toc">
              <div className="os-toc-title">
                <RightOutlined className="os-toc-caret" />
                <span>目录</span>
              </div>
              <ul>
                {sections.map((s) => (
                  <li
                    key={s.id}
                    className={`os-toc-item lv${s.depth}`}
                    onClick={() => scrollTo(s.id)}
                  >
                    {s.title}
                  </li>
                ))}
                {!sections.length && <li className="os-toc-empty">暂无正文</li>}
              </ul>
            </div>
          </aside>

          {/* 中间：公文版式正文 */}
          <main className="os-body" ref={docRef} onMouseUp={handleMouseUp}>
            <div className="os-tip">
              <MessageOutlined />
              <span>
                用鼠标选中正文中的文字，松开后选择「赞成 / 修改 / 删除」，即可对选中内容提交反馈。
              </span>
            </div>
            <div className="os-doc">
              <h2 className="os-doc-title">{collect.policyName}</h2>
              <div className="os-doc-meta">{collect.version} · 征求意见稿</div>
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

          {/* 右侧：我的反馈（可收起/展开，支持删除） */}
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
                    title="收起我的反馈"
                    onClick={() => setFbCollapsed(true)}
                  >
                    收起
                    <RightOutlined />
                  </button>
                </div>
                {annotations.length === 0 ? (
                  <div className="os-fb-empty">暂无反馈，选中正文文字即可提交</div>
                ) : (
                  <ul className="os-fb-list">
                    {annotations.map((a) => (
                      <li
                        key={a.id}
                        id={'ann-item-' + a.id}
                        className={`os-fb-card${activeAnn === a.id ? ' on' : ''}`}
                        onClick={() => {
                          setActiveAnn(a.id)
                          scrollTo(a.secId)
                        }}
                      >
                        <div className="os-fb-card-top">
                          <span className="os-fb-type-label">反馈类型</span>
                          <span className={`os-annot-type t-${FB_CLASS[a.type]}`}>{a.type}</span>
                          <button
                            type="button"
                            className="os-annot-del"
                            title="删除该条反馈"
                            onClick={(e) => {
                              e.stopPropagation()
                              removeAnnotation(a.id)
                            }}
                          >
                            <DeleteOutlined />
                          </button>
                        </div>
                        <div className="os-fb-field">
                          <label>反馈内容</label>
                          <div className="os-fb-text">{a.text || '—'}</div>
                        </div>
                        <div className="os-fb-field">
                          <label>联系人</label>
                          <div className="os-fb-val">{a.contactName || '—'}</div>
                        </div>
                        <div className="os-fb-field">
                          <label>联系方式</label>
                          <div className="os-fb-val">{a.contactWay || '—'}</div>
                        </div>
                        {a.files.length > 0 && (
                          <div className="os-fb-field">
                            <label>附件</label>
                            <div className="os-fb-attach">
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
                                      width={56}
                                      height={56}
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
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </aside>
        </div>
      )}

      {/* 选中文字后浮出的反馈类型菜单 */}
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
              {t}
            </button>
          ))}
        </div>
      )}

      {/* 反馈弹窗：反馈类型 / 反馈内容 / 附件（图片、音频、视频）/ 联系人 / 联系方式 */}
      <Modal
        title="提交反馈"
        open={!!fbTarget}
        onCancel={closeFeedbackModal}
        onOk={submitFeedback}
        okText="提交"
        cancelText="取消"
        width={600}
      >
        <div className="os-fb-form">
          <div className="os-fb-row">
            <span className="os-fb-label">反馈类型</span>
            <div className="os-fb-ctrl">
              <Radio.Group
                optionType="button"
                buttonStyle="solid"
                value={fbType}
                options={FB_TYPES.map((t) => ({ value: t, label: t }))}
                onChange={(e) => setFbType(e.target.value as FeedbackType)}
              />
            </div>
          </div>
          <div className="os-fb-row">
            <span className="os-fb-label">
              反馈内容{fbType !== '赞成' && <i className="os-fb-req">*</i>}
            </span>
            <div className="os-fb-ctrl">
              <Input.TextArea
                rows={4}
                value={fbText}
                onChange={(e) => setFbText(e.target.value)}
                placeholder={
                  fbType === '赞成'
                    ? '可补充您的赞成理由（选填）'
                    : `请填写「${fbType}」的具体内容`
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
                支持上传图片（JPG / PNG / GIF 等）、音频（MP3 / WAV 等）、视频（MP4 / MOV 等）以及
                PDF、Word、Excel 等常见文档；单个文件不超过 50MB，最多上传 5 个文件，可多选。
              </div>
            </div>
          </div>
          <div className="os-fb-row">
            <span className="os-fb-label">联系人</span>
            <div className="os-fb-ctrl">
              <Input
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="请输入联系人姓名"
              />
            </div>
          </div>
          <div className="os-fb-row">
            <span className="os-fb-label">联系方式</span>
            <div className="os-fb-ctrl">
              <Input
                value={contactWay}
                onChange={(e) => setContactWay(e.target.value)}
                placeholder="请输入手机号或邮箱"
              />
            </div>
          </div>
        </div>
      </Modal>

      <AppFooter />
    </div>
  )
}
