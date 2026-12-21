import { useMemo, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  Button,
  Card,
  Layout,
  Typography,
  Radio,
  Input,
  Upload,
  Select,
  Checkbox,
  Slider,
  Steps,
  Space,
  Divider,
  message,
  Empty,
  Alert,
} from 'antd'
import {
  LeftOutlined,
  AuditOutlined,
  CheckCircleOutlined,
  FormOutlined,
  StarOutlined,
  ClockCircleOutlined,
  UserOutlined,
  ApartmentOutlined,
  FileTextOutlined,
  PaperClipOutlined,
  SafetyCertificateOutlined,
  SendOutlined,
} from '@ant-design/icons'
import Navbar from '../components/Navbar'
import HomeNav from '../components/HomeNav'
import AppFooter from '../components/Footer'
import { todos, type TodoItem } from '../data/portal'
import './todoHandle.css'

const { Content } = Layout
const { Text, Paragraph } = Typography
const { TextArea } = Input

type TodoType = TodoItem['type']

const TYPE_META: Record<TodoType, { color: string; icon: React.ReactNode; verb: string }> = {
  审批: { color: 'red', icon: <AuditOutlined />, verb: '审批' },
  确认: { color: 'blue', icon: <CheckCircleOutlined />, verb: '确认' },
  填写: { color: 'orange', icon: <FormOutlined />, verb: '填写' },
  评审: { color: 'purple', icon: <StarOutlined />, verb: '评审' },
}

/** 根据来源系统生成关联信息（让办理页内容更具体） */
function relatedInfo(t: TodoItem): { label: string; value: string; icon: React.ReactNode }[] {
  const base = [
    { label: '来源系统', value: t.system, icon: <ApartmentOutlined /> },
    { label: '发起人', value: t.id.startsWith('TD-1') ? '制度管理部 · 王磊' : t.id.startsWith('TD-2') ? '人事中心 · 李静' : '业务负责人 · 陈宇', icon: <UserOutlined /> },
  ]
  if (t.system === '制度管理') {
    return [
      ...base,
      { label: '关联制度', value: t.title.match(/《([^》]+)》/)?.[1] ?? '制度年度修订计划', icon: <FileTextOutlined /> },
      { label: '流程节点', value: '部门负责人 → 法务审查 → 我的办理', icon: <SafetyCertificateOutlined /> },
    ]
  }
  if (t.system === '人员组织') {
    return [
      ...base,
      { label: '涉及对象', value: t.title.includes('3 人') ? '数据科技部 3 人' : '相关人员', icon: <UserOutlined /> },
      { label: '流程节点', value: '部门初评 → HRBP 复核 → 我的办理', icon: <SafetyCertificateOutlined /> },
    ]
  }
  if (t.system === '企业文档') {
    return [
      ...base,
      { label: '关联文档', value: t.title.match(/《([^》]+)》/)?.[1] ?? '文档空间迁移清单', icon: <FileTextOutlined /> },
      { label: '文档密级', value: '内部 · 仅授权可见', icon: <SafetyCertificateOutlined /> },
    ]
  }
  if (t.system === '评审管理') {
    return [
      ...base,
      { label: '关联评审', value: t.title.match(/《([^》]+)》/)?.[1] ?? '评审事项', icon: <FileTextOutlined /> },
      { label: '评审形式', value: '线上评审 + 书面意见', icon: <SafetyCertificateOutlined /> },
    ]
  }
  if (t.system === '意见征集') {
    return [
      ...base,
      { label: '征集状态', value: '进行中', icon: <FileTextOutlined /> },
      { label: '参与人数', value: '214 人已提交', icon: <UserOutlined /> },
    ]
  }
  return [
    ...base,
    { label: '关联需求', value: t.title.match(/「([^」]+)」/)?.[1] ?? '需求事项', icon: <FileTextOutlined /> },
    { label: '优先级', value: 'P1 · 本迭代', icon: <SafetyCertificateOutlined /> },
  ]
}

const CONFIRM_ITEMS = [
  '内容与现行制度/数据一致，无重复或冲突',
  '涉及的范围、对象与责任部门表述准确',
  '时间节点与执行要求明确、可执行',
  '涉密与个人信息已按规范处理',
]

const REVIEW_DIMS = ['完整性', '合理性', '合规性', '可执行性']

export default function TodoHandle() {
  const { id } = useParams<{ id: string }>()
  const todo = useMemo(() => todos.find((t) => t.id === id), [id])

  // 办理表单状态
  const [decision, setDecision] = useState<string>('')
  const [opinion, setOpinion] = useState('')
  const [confirmChecked, setConfirmChecked] = useState<string[]>([])
  const [fillTitle, setFillTitle] = useState('')
  const [fillBody, setFillBody] = useState('')
  const [fillPriority, setFillPriority] = useState('普通')
  const [scores, setScores] = useState<number[]>(REVIEW_DIMS.map(() => 80))
  const [reviewResult, setReviewResult] = useState<string>('')
  const [avoid, setAvoid] = useState(false)
  const [done, setDone] = useState(false)

  if (!todo) {
    return (
      <Layout className="th-layout">
        <Navbar solid nav={<HomeNav />} />
        <Content className="th-content">
          <Empty description="未找到该待办" style={{ marginTop: 120 }} />
        </Content>
        <AppFooter />
      </Layout>
    )
  }

  const meta = TYPE_META[todo.type]
  const related = relatedInfo(todo)
  const isOverdue = todo.time.slice(0, 10) < '2026-09-19'

  const validate = (): boolean => {
    if (todo.type === '审批') {
      if (!decision) {
        message.warning('请选择审批结论')
        return false
      }
      if (!opinion.trim()) {
        message.warning('请填写审批意见')
        return false
      }
    } else if (todo.type === '确认') {
      if (confirmChecked.length < CONFIRM_ITEMS.length) {
        message.warning('请逐项勾选确认事项')
        return false
      }
      if (!decision) {
        message.warning('请选择确认结论')
        return false
      }
    } else if (todo.type === '填写') {
      if (!fillTitle.trim() || !fillBody.trim()) {
        message.warning('请填写标题与内容')
        return false
      }
    } else if (todo.type === '评审') {
      if (!reviewResult) {
        message.warning('请选择评审结论')
        return false
      }
      if (!opinion.trim()) {
        message.warning('请填写评审意见')
        return false
      }
    }
    return true
  }

  const submit = () => {
    if (!validate()) return
    setDone(true)
    message.success(`${meta.verb}已提交，处理结果将实时回写来源系统`)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <Layout className="th-layout">
      {/* 顶部导航 */}
      <Navbar solid nav={<HomeNav />} />

      {/* 页头 */}
      <section className="th-hero">
        <div className="th-hero-inner">
          <Link to="/todos" className="th-back">
            <LeftOutlined /> 返回待办中心
          </Link>
          <div className="th-hero-line">
            <span className="th-hero-tag" style={{ color: meta.color }}>
              {meta.icon} {todo.type}
            </span>
            <span className="th-hero-id">编号 {todo.id}</span>
          </div>
          <h1>{todo.title}</h1>
          <div className="th-hero-meta">
            <span><ClockCircleOutlined /> 截止 {todo.time}</span>
            <span><ApartmentOutlined /> {todo.system}</span>
            {isOverdue && <span className="th-overdue">已逾期</span>}
          </div>
        </div>
      </section>

      <Content className="th-content">
        <div className="th-wrap">
          {done && (
            <Alert
              type="success"
              showIcon
              icon={<CheckCircleOutlined />}
              message={`${meta.verb}已提交`}
              description={`「${todo.title}」已办理完成，结果已回写至${todo.system}，可在「已办事项」中查看。`}
              className="th-done-alert"
              action={
                <Link to="/todos">
                  <Button size="small" type="primary">返回待办中心</Button>
                </Link>
              }
            />
          )}

          <div className="th-grid">
            {/* 左侧：详情 + 办理表单 */}
            <div className="th-main">
              <Card className="th-card" title="事项详情" variant="outlined">
                <div className="th-detail-title">{todo.title}</div>
                <Paragraph className="th-detail-content">{todo.content}</Paragraph>
                <div className="th-related">
                  {related.map((r) => (
                    <div className="th-related-item" key={r.label}>
                      <span className="th-related-ico">{r.icon}</span>
                      <span className="th-related-label">{r.label}</span>
                      <span className="th-related-value">{r.value}</span>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="th-card" title={`办理 · ${meta.verb}`} variant="outlined">
                {todo.type === '审批' && (
                  <div className="th-form">
                    <div className="th-field">
                      <div className="th-label">审批结论 <i>*</i></div>
                      <Radio.Group value={decision} onChange={(e) => setDecision(e.target.value)}>
                        <Radio.Button value="同意">同意</Radio.Button>
                        <Radio.Button value="驳回">驳回</Radio.Button>
                        <Radio.Button value="退回修改">退回修改</Radio.Button>
                      </Radio.Group>
                    </div>
                    <div className="th-field">
                      <div className="th-label">审批意见 <i>*</i></div>
                      <TextArea
                        rows={4}
                        value={opinion}
                        onChange={(e) => setOpinion(e.target.value)}
                        placeholder="请说明审批依据、结论理由，或需要补充调整的内容"
                        maxLength={500}
                        showCount
                      />
                    </div>
                    <div className="th-field">
                      <div className="th-label">补充材料</div>
                      <Upload beforeUpload={() => false} showUploadList>
                        <Button icon={<PaperClipOutlined />}>上传附件</Button>
                      </Upload>
                      <div className="th-hint">支持 PDF、Word、图片，可多选</div>
                    </div>
                  </div>
                )}

                {todo.type === '确认' && (
                  <div className="th-form">
                    <div className="th-field">
                      <div className="th-label">逐项确认 <i>*</i></div>
                      <div className="th-check-list">
                        {CONFIRM_ITEMS.map((item) => (
                          <label key={item} className="th-check-item">
                            <Checkbox
                              checked={confirmChecked.includes(item)}
                              onChange={(e) =>
                                setConfirmChecked((prev) =>
                                  e.target.checked ? [...prev, item] : prev.filter((x) => x !== item),
                                )
                              }
                            />
                            <span>{item}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                    <div className="th-field">
                      <div className="th-label">确认结论 <i>*</i></div>
                      <Radio.Group value={decision} onChange={(e) => setDecision(e.target.value)}>
                        <Radio.Button value="确认无误">确认无误</Radio.Button>
                        <Radio.Button value="有异议">有异议</Radio.Button>
                      </Radio.Group>
                    </div>
                    <div className="th-field">
                      <div className="th-label">补充说明</div>
                      <TextArea
                        rows={3}
                        value={opinion}
                        onChange={(e) => setOpinion(e.target.value)}
                        placeholder="如有异议或需要说明的事项，请在此填写"
                        maxLength={500}
                        showCount
                      />
                    </div>
                  </div>
                )}

                {todo.type === '填写' && (
                  <div className="th-form">
                    <div className="th-field">
                      <div className="th-label">标题 <i>*</i></div>
                      <Input
                        value={fillTitle}
                        onChange={(e) => setFillTitle(e.target.value)}
                        placeholder="请输入填写内容的标题"
                        maxLength={60}
                      />
                    </div>
                    <div className="th-field">
                      <div className="th-label">内容 <i>*</i></div>
                      <TextArea
                        rows={6}
                        value={fillBody}
                        onChange={(e) => setFillBody(e.target.value)}
                        placeholder="请按事项要求填写具体内容，做到清晰、可执行"
                        maxLength={1000}
                        showCount
                      />
                    </div>
                    <div className="th-field">
                      <div className="th-label">优先级</div>
                      <Select
                        value={fillPriority}
                        onChange={setFillPriority}
                        style={{ width: 200 }}
                        options={['紧急', '普通', '较低'].map((v) => ({ value: v, label: v }))}
                      />
                    </div>
                    <div className="th-field">
                      <div className="th-label">相关附件</div>
                      <Upload beforeUpload={() => false} showUploadList>
                        <Button icon={<PaperClipOutlined />}>上传附件</Button>
                      </Upload>
                      <div className="th-hint">支持 PDF、Word、Excel、图片，可多选</div>
                    </div>
                  </div>
                )}

                {todo.type === '评审' && (
                  <div className="th-form">
                    <div className="th-field">
                      <div className="th-label">评审维度打分</div>
                      <div className="th-score-list">
                        {REVIEW_DIMS.map((dim, i) => (
                          <div className="th-score-row" key={dim}>
                            <span className="th-score-name">{dim}</span>
                            <Slider
                              min={0}
                              max={100}
                              value={scores[i]}
                              onChange={(v) =>
                                setScores((prev) => prev.map((s, idx) => (idx === i ? (v as number) : s)))
                              }
                            />
                            <span className="th-score-val">{scores[i]}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="th-field">
                      <div className="th-label">评审结论 <i>*</i></div>
                      <Radio.Group value={reviewResult} onChange={(e) => setReviewResult(e.target.value)}>
                        <Radio.Button value="通过">通过</Radio.Button>
                        <Radio.Button value="修改后再审">修改后再审</Radio.Button>
                        <Radio.Button value="不通过">不通过</Radio.Button>
                      </Radio.Group>
                    </div>
                    <div className="th-field">
                      <div className="th-label">评审意见 <i>*</i></div>
                      <TextArea
                        rows={4}
                        value={opinion}
                        onChange={(e) => setOpinion(e.target.value)}
                        placeholder="请结合评审维度说明优点、问题与修改建议"
                        maxLength={500}
                        showCount
                      />
                    </div>
                    <div className="th-field">
                      <Checkbox checked={avoid} onChange={(e) => setAvoid(e.target.checked)}>
                        本人与该事项存在利益关联，申请回避
                      </Checkbox>
                    </div>
                  </div>
                )}

                <Divider className="th-divider" />
                <div className="th-submit-row">
                  <Text type="secondary" className="th-submit-tip">
                    提交后处理方式将回写至「{todo.system}」，可在已办事项中查看
                  </Text>
                  <Space>
                    <Link to="/todos"><Button>取消</Button></Link>
                    <Button type="primary" icon={<SendOutlined />} onClick={submit} disabled={done}>
                      {done ? '已提交' : `提交${meta.verb}`}
                    </Button>
                  </Space>
                </div>
              </Card>
            </div>

            {/* 右侧：流程 + 须知 */}
            <aside className="th-side">
              <Card className="th-card" title="办理流程" variant="outlined">
                <Steps
                  direction="vertical"
                  size="small"
                  current={2}
                  items={[
                    { title: '发起申请', description: `${todo.system} · 已提交` },
                    { title: '前置审核', description: '部门负责人已通过' },
                    { title: '我的办理', description: `待${meta.verb} · 当前环节` },
                    { title: '归档回写', description: '办理后自动完成' },
                  ]}
                />
              </Card>
              <Card className="th-card" title="办理须知" variant="outlined">
                <ul className="th-notice-list">
                  <li>请在截止时间前完成办理，逾期将计入部门时效考核。</li>
                  <li>结论与意见将实时回写来源系统，请确认无误后提交。</li>
                  <li>涉及敏感信息的事项请勿通过外部渠道传递。</li>
                  <li>办理过程中如遇疑问，可联系事项发起人或系统管理员。</li>
                </ul>
              </Card>
            </aside>
          </div>
        </div>
      </Content>
      <AppFooter />
    </Layout>
  )
}
