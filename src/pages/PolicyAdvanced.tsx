import { useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  Button,
  Card,
  DatePicker,
  Divider,
  Empty,
  Input,
  Pagination,
  Select,
  Tag,
  Typography,
} from 'antd'
import {
  AppstoreOutlined,
  ArrowLeftOutlined,
  BankOutlined,
  CalendarOutlined,
  CloseOutlined,
  SearchOutlined,
  SlidersOutlined,
  TagsOutlined,
} from '@ant-design/icons'
import Navbar from '../components/Navbar'
import PortalNav from '../components/PortalNav'
import AppFooter from '../components/Footer'
import { CATEGORIES, OWNERS, draftCategoryColor } from '../data/systemSeed'
import {
  PORTAL_POLICIES,
  Highlight,
  tokenize,
  SORT_OPTIONS,
  LOGIC_OPTIONS,
  EMPTY_ADV,
  dstr,
  type AdvState,
  type AdvRange,
  type AdvSort,
  type AdvLogic,
  type AdvCondKey,
} from './PolicyPortal'
import './policyPortal.css'

const { Title, Text, Paragraph } = Typography

const PAGE_SIZE = 10

/** 参与「并且 / 或者」组合的条件字段（与表单行顺序一致，不含排序方式） */
const COND_ORDER: AdvCondKey[] = ['name', 'docNo', 'summary', 'category', 'owner', 'pub', 'eff']

const hasCond = (s: AdvState, k: AdvCondKey): boolean => {
  if (k === 'name') return !!s.name.trim()
  if (k === 'docNo') return !!s.docNo.trim()
  if (k === 'summary') return !!s.summary.trim()
  if (k === 'category') return s.category.length > 0
  if (k === 'owner') return s.owner.length > 0
  if (k === 'pub') return !!s.pub
  return !!s.eff
}

type SubKey = 'category' | 'owner' | 'year'
type SubState = Record<SubKey, Set<string>>

const EMPTY_SUB: SubState = {
  category: new Set(),
  owner: new Set(),
  year: new Set(),
}

const SUB_FACETS: { key: 'category' | 'owner'; label: string; icon: ReactNode; options: string[] }[] = [
  { key: 'category', label: '按制度分类', icon: <TagsOutlined />, options: CATEGORIES },
  { key: 'owner', label: '按发布部门', icon: <BankOutlined />, options: OWNERS },
]

const YEARS = Array.from(new Set(PORTAL_POLICIES.map((p) => p.publishDate.slice(0, 4)))).sort(
  (a, b) => Number(b) - Number(a),
)

/* 高级检索独立页面（/app/policy/advanced）：
   上方 = 各检索条件的组合（表单，一行一个条件），下方 = 左侧二次筛选 + 右侧命中列表（高亮 + 分页）。
   条件点击「查询」后生效；「重置」清空全部条件；「返回普通查询」回到制度库首页（同标签页）。 */

export default function PolicyAdvanced() {
  const [draft, setDraft] = useState<AdvState>(EMPTY_ADV)
  const [applied, setApplied] = useState<AdvState>(EMPTY_ADV)
  const [sub, setSub] = useState<SubState>(EMPTY_SUB)
  const [page, setPage] = useState(1)

  const set = <K extends keyof AdvState>(k: K, v: AdvState[K]) =>
    setDraft((p) => ({ ...p, [k]: v }))

  /** 设置某个条件字段与前面条件的关系（并且 / 或者） */
  const setLogic = (k: AdvCondKey, v: AdvLogic) =>
    setDraft((p) => ({ ...p, logics: { ...p.logics, [k]: v } }))

  /** 排序方式在结果区，改动立即生效（同时同步表单与结果状态） */
  const setSort = (v: AdvSort) => {
    setDraft((p) => ({ ...p, sort: v }))
    setApplied((p) => ({ ...p, sort: v }))
    setPage(1)
  }

  /** 表单中第一个已填写的条件：它前面没有条件，关系下拉不可用 */
  const firstDraftKey = COND_ORDER.find((k) => hasCond(draft, k))
  /** 已生效条件中的第一个（chips 里不显示关系前缀） */
  const firstAppliedKey = COND_ORDER.find((k) => hasCond(applied, k))

  /** 每个条件字段后面的「并且 / 或者」下拉：第一个已填条件前面无条件，置灰固定为「并且」 */
  const logicSelect = (k: AdvCondKey) => {
    const isFirst = firstDraftKey === k
    return (
      <Select
        className="pa-logic-sel"
        style={{ width: 92, flex: 'none' }}
        value={isFirst ? 'and' : draft.logics[k]}
        options={LOGIC_OPTIONS}
        disabled={isFirst}
        title={isFirst ? '第一个条件无需选择关系' : '与前面已填条件的关系'}
        onChange={(v: AdvLogic) => setLogic(k, v)}
      />
    )
  }

  const apply = () => {
    setApplied(draft)
    setSub(EMPTY_SUB)
    setPage(1)
  }
  const resetAll = () => {
    setDraft(EMPTY_ADV)
    setApplied(EMPTY_ADV)
    setSub(EMPTY_SUB)
    setPage(1)
  }
  /** 移除某个已生效条件：同步更新表单与结果 */
  const removeCond = (patch: Partial<AdvState>) => {
    setDraft((p) => ({ ...p, ...patch }))
    setApplied((p) => ({ ...p, ...patch }))
    setPage(1)
  }

  /* ——— 二次筛选（左侧条件） ——— */
  const toggleSub = (k: SubKey, v: string) => {
    setSub((prev) => {
      const next: SubState = {
        category: new Set(prev.category),
        owner: new Set(prev.owner),
        year: new Set(prev.year),
      }
      if (next[k].has(v)) next[k].delete(v)
      else next[k].add(v)
      return next
    })
    setPage(1)
  }
  const resetSub = () => {
    setSub(EMPTY_SUB)
    setPage(1)
  }
  const subCount = sub.category.size + sub.owner.size + sub.year.size

  const hlTerms = useMemo(
    () =>
      Array.from(
        new Set([
          ...tokenize(applied.name),
          ...tokenize(applied.docNo),
          ...tokenize(applied.summary),
        ]),
      ),
    [applied.name, applied.docNo, applied.summary],
  )

  /** 高级检索条件命中的全集（排序后） */
  const baseList = useMemo(() => {
    const aName = tokenize(applied.name)
    const aDoc = tokenize(applied.docNo)
    const aSum = tokenize(applied.summary)
    const pubFrom = applied.pub ? dstr(applied.pub[0]) : ''
    const pubTo = applied.pub ? dstr(applied.pub[1]) : ''
    const effFrom = applied.eff ? dstr(applied.eff[0]) : ''
    const effTo = applied.eff ? dstr(applied.eff[1]) : ''

    type Pred = (p: (typeof PORTAL_POLICIES)[number]) => boolean
    const conds: { key: AdvCondKey; pred: Pred }[] = []
    if (aName.length)
      conds.push({ key: 'name', pred: (p) => aName.every((t) => p.name.toLowerCase().includes(t)) })
    if (aDoc.length)
      conds.push({ key: 'docNo', pred: (p) => aDoc.every((t) => p.docNo.toLowerCase().includes(t)) })
    if (aSum.length)
      conds.push({ key: 'summary', pred: (p) => aSum.every((t) => p.summary.toLowerCase().includes(t)) })
    if (applied.category.length)
      conds.push({ key: 'category', pred: (p) => applied.category.includes(p.category) })
    if (applied.owner.length)
      conds.push({ key: 'owner', pred: (p) => applied.owner.includes(p.owner) })
    if (pubFrom || pubTo)
      conds.push({
        key: 'pub',
        pred: (p) =>
          (!pubFrom || p.publishDate >= pubFrom) && (!pubTo || p.publishDate <= pubTo),
      })
    if (effFrom || effTo)
      conds.push({
        key: 'eff',
        pred: (p) =>
          (!effFrom || p.effectiveDate >= effFrom) && (!effTo || p.effectiveDate <= effTo),
      })

    // 每个条件各自的关系：按顺序与前面的结果做「并且 / 或者」运算（从左到右）
    const list = conds.length
      ? PORTAL_POLICIES.filter((p) => {
          let acc = conds[0].pred(p)
          for (let i = 1; i < conds.length; i++) {
            const v = conds[i].pred(p)
            acc = applied.logics[conds[i].key] === 'or' ? acc || v : acc && v
          }
          return acc
        })
      : PORTAL_POLICIES.slice()

    if (applied.sort === 'newest') {
      return list.slice().sort((a, b) => b.publishDate.localeCompare(a.publishDate))
    }
    if (applied.sort === 'effective') {
      return list.slice().sort((a, b) => b.effectiveDate.localeCompare(a.effectiveDate))
    }
    return list
  }, [applied])

  /** 二次筛选后的最终结果 */
  const filtered = useMemo(
    () =>
      baseList.filter((p) => {
        if (sub.category.size && !sub.category.has(p.category)) return false
        if (sub.owner.size && !sub.owner.has(p.owner)) return false
        if (sub.year.size && !sub.year.has(p.publishDate.slice(0, 4))) return false
        return true
      }),
    [baseList, sub],
  )

  /** 二次筛选项计数（基于高级检索命中的全集） */
  const countOf = useMemo(() => {
    const cat = new Map<string, number>()
    const own = new Map<string, number>()
    const yr = new Map<string, number>()
    baseList.forEach((p) => {
      cat.set(p.category, (cat.get(p.category) ?? 0) + 1)
      own.set(p.owner, (own.get(p.owner) ?? 0) + 1)
      const y = p.publishDate.slice(0, 4)
      yr.set(y, (yr.get(y) ?? 0) + 1)
    })
    return { category: cat, owner: own, year: yr }
  }, [baseList])

  /** 当前生效的条件 chips（可逐个移除）；非首个条件带「并且 / 或者」前缀 */
  const chips: { key: string; label: string; onRemove: () => void }[] = []
  const logicPrefix = (k: AdvCondKey) =>
    k === firstAppliedKey ? '' : applied.logics[k] === 'or' ? '或者 · ' : '并且 · '
  if (applied.name.trim()) {
    chips.push({
      key: 'name',
      label: `${logicPrefix('name')}名称含：${applied.name.trim()}`,
      onRemove: () => removeCond({ name: '' }),
    })
  }
  if (applied.docNo.trim()) {
    chips.push({
      key: 'doc',
      label: `${logicPrefix('docNo')}文号含：${applied.docNo.trim()}`,
      onRemove: () => removeCond({ docNo: '' }),
    })
  }
  if (applied.summary.trim()) {
    chips.push({
      key: 'sum',
      label: `${logicPrefix('summary')}摘要含：${applied.summary.trim()}`,
      onRemove: () => removeCond({ summary: '' }),
    })
  }
  applied.category.forEach((v) =>
    chips.push({
      key: `cat-${v}`,
      label: `${logicPrefix('category')}分类：${v}`,
      onRemove: () => removeCond({ category: applied.category.filter((x) => x !== v) }),
    }),
  )
  applied.owner.forEach((v) =>
    chips.push({
      key: `own-${v}`,
      label: `${logicPrefix('owner')}部门：${v}`,
      onRemove: () => removeCond({ owner: applied.owner.filter((x) => x !== v) }),
    }),
  )
  if (applied.pub) {
    chips.push({
      key: 'pub',
      label: `${logicPrefix('pub')}发布：${applied.pub[0]?.format('YYYY-MM-DD') ?? '不限'} ~ ${applied.pub[1]?.format('YYYY-MM-DD') ?? '不限'}`,
      onRemove: () => removeCond({ pub: null }),
    })
  }
  if (applied.eff) {
    chips.push({
      key: 'eff',
      label: `${logicPrefix('eff')}生效：${applied.eff[0]?.format('YYYY-MM-DD') ?? '不限'} ~ ${applied.eff[1]?.format('YYYY-MM-DD') ?? '不限'}`,
      onRemove: () => removeCond({ eff: null }),
    })
  }
  if (applied.sort !== 'default') {
    chips.push({
      key: 'sort',
      label: `排序：${SORT_OPTIONS.find((s) => s.value === applied.sort)?.label ?? ''}`,
      onRemove: () => removeCond({ sort: 'default' }),
    })
  }
  sub.category.forEach((v) =>
    chips.push({
      key: `s-cat-${v}`,
      label: `分类：${v}`,
      onRemove: () => toggleSub('category', v),
    }),
  )
  sub.owner.forEach((v) =>
    chips.push({
      key: `s-own-${v}`,
      label: `部门：${v}`,
      onRemove: () => toggleSub('owner', v),
    }),
  )
  sub.year.forEach((v) =>
    chips.push({
      key: `s-year-${v}`,
      label: `年份：${v}`,
      onRemove: () => toggleSub('year', v),
    }),
  )

  return (
    <div className="pp-page pp-glass">
      <div className="home-ambient" aria-hidden="true">
        <span className="home-orb home-orb-1" />
        <span className="home-orb home-orb-2" />
        <span className="home-orb home-orb-3" />
      </div>
      <Navbar sticky nav={<PortalNav />} />

      <div className="pa-wrap">
        {/* 检索条件组合：一行一个条件 */}
        <section className="pa-cond">
          <div className="pa-cond-head">
            <SlidersOutlined />
            <span>检索条件</span>
          </div>
          <div className="pa-cond-body">
            <div className="pa-grid">
            <div className="pa-field">
              <span className="pa-label">制度名称</span>
              <div className="pa-ctrl">
                <Input
                  allowClear
                  placeholder="如：考勤、报销"
                  value={draft.name}
                  onChange={(e) => set('name', e.target.value)}
                  onPressEnter={apply}
                />
              </div>
              {logicSelect('name')}
            </div>
            <div className="pa-field">
              <span className="pa-label">文号</span>
              <div className="pa-ctrl">
                <Input
                  allowClear
                  placeholder="如：2026、018"
                  value={draft.docNo}
                  onChange={(e) => set('docNo', e.target.value)}
                  onPressEnter={apply}
                />
              </div>
              {logicSelect('docNo')}
            </div>
            <div className="pa-field">
              <span className="pa-label">摘要关键词</span>
              <div className="pa-ctrl">
                <Input
                  allowClear
                  placeholder="多个词用空格分隔"
                  value={draft.summary}
                  onChange={(e) => set('summary', e.target.value)}
                  onPressEnter={apply}
                />
              </div>
              {logicSelect('summary')}
            </div>
            <div className="pa-field">
              <span className="pa-label">制度分类</span>
              <div className="pa-ctrl">
                <Select
                  mode="multiple"
                  allowClear
                  style={{ width: '100%' }}
                  placeholder="全部（可多选）"
                  maxTagCount="responsive"
                  options={CATEGORIES.map((c) => ({ value: c, label: c }))}
                  value={draft.category}
                  onChange={(vals: string[]) => set('category', vals)}
                />
              </div>
              {logicSelect('category')}
            </div>
            <div className="pa-field">
              <span className="pa-label">发布部门</span>
              <div className="pa-ctrl">
                <Select
                  mode="multiple"
                  allowClear
                  style={{ width: '100%' }}
                  placeholder="全部（可多选）"
                  maxTagCount="responsive"
                  options={OWNERS.map((o) => ({ value: o, label: o }))}
                  value={draft.owner}
                  onChange={(vals: string[]) => set('owner', vals)}
                />
              </div>
              {logicSelect('owner')}
            </div>
            <div className="pa-field">
              <span className="pa-label">发布日期</span>
              <div className="pa-ctrl">
                <DatePicker.RangePicker
                  style={{ width: '100%' }}
                  value={draft.pub}
                  allowEmpty={[true, true]}
                  placeholder={['开始日期', '结束日期']}
                  onChange={(v) => set('pub', v as AdvRange)}
                />
              </div>
              {logicSelect('pub')}
            </div>
            <div className="pa-field">
              <span className="pa-label">生效日期</span>
              <div className="pa-ctrl">
                <DatePicker.RangePicker
                  style={{ width: '100%' }}
                  value={draft.eff}
                  allowEmpty={[true, true]}
                  placeholder={['开始日期', '结束日期']}
                  onChange={(v) => set('eff', v as AdvRange)}
                />
              </div>
              {logicSelect('eff')}
            </div>
            </div>

            <aside className="pa-guide" aria-label="高级检索使用方法">
              <div className="pa-guide-title">高级检索使用方法</div>
              <ol className="pa-guide-list">
                <li>
                  <b>填写条件</b>
                  <span>可只填一项，也可组合多项；关键词有多个时用空格分隔，条件之间取交集或并集。</span>
                </li>
                <li>
                  <b>选择关系</b>
                  <span>
                    每个条件后的下拉决定它与前面条件的关系：「并且」需同时满足，「或者」满足其一即可；第一个已填条件固定为「并且」。
                  </span>
                </li>
                <li>
                  <b>执行查询</b>
                  <span>点击「查询」生效，命中的检索词会在结果中高亮；结果区右上角可切换最新发布 / 最新生效排序。</span>
                </li>
                <li>
                  <b>二次筛选</b>
                  <span>结果左侧可按制度分类、发布部门、发布年份继续缩小范围；「当前条件」中点击任意条件可单独移除。</span>
                </li>
                <li>
                  <b>重置</b>
                  <span>点击「重置」清空全部条件与二次筛选，恢复展示全部制度。</span>
                </li>
              </ol>
            </aside>
          </div>
          <div className="pa-actions">
            <Button onClick={resetAll}>重置</Button>
            <Button type="primary" icon={<SearchOutlined />} onClick={apply}>
              查询
            </Button>
            <Link to="/app/policy" className="pa-link">
              <ArrowLeftOutlined />
              <span>返回普通查询</span>
            </Link>
          </div>
        </section>

        {/* 结果：左二次筛选 + 右列表 */}
        <section className="pa-result">
          <div className="pa-res-body">
            <aside className="pa-side">
              <div className="pp-side-head">
                <AppstoreOutlined />
                <span>筛选条件</span>
                {subCount > 0 && (
                  <Button type="link" size="small" className="pp-side-reset" onClick={resetSub}>
                    重置（{subCount}）
                  </Button>
                )}
              </div>
              <Divider className="pp-side-divider" />

              {SUB_FACETS.map((f) => {
                const counts = countOf[f.key]
                const options = f.options.filter(
                  (o) => (counts.get(o) ?? 0) > 0 || sub[f.key].has(o),
                )
                if (!options.length) return null
                return (
                  <div className="pp-facet" key={f.key}>
                    <div className="pp-facet-title">
                      {f.icon}
                      <span>{f.label}</span>
                    </div>
                    <ul className="pp-facet-list">
                      {options.map((opt) => {
                        const checked = sub[f.key].has(opt)
                        return (
                          <li
                            key={opt}
                            className={`pp-facet-item${checked ? ' on' : ''}`}
                            onClick={() => toggleSub(f.key, opt)}
                          >
                            <span className={`pp-check${checked ? ' on' : ''}`} />
                            <span className="pp-facet-text">{opt}</span>
                            <span className="pa-facet-cnt">{counts.get(opt) ?? 0}</span>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                )
              })}

              {YEARS.some((y) => (countOf.year.get(y) ?? 0) > 0 || sub.year.has(y)) && (
                <div className="pp-facet">
                  <div className="pp-facet-title">
                    <CalendarOutlined />
                    <span>按发布年份</span>
                  </div>
                  <ul className="pp-facet-list">
                    {YEARS.filter((y) => (countOf.year.get(y) ?? 0) > 0 || sub.year.has(y)).map(
                      (y) => {
                        const checked = sub.year.has(y)
                        return (
                          <li
                            key={y}
                            className={`pp-facet-item${checked ? ' on' : ''}`}
                            onClick={() => toggleSub('year', y)}
                          >
                            <span className={`pp-check${checked ? ' on' : ''}`} />
                            <span className="pp-facet-text">{y} 年</span>
                            <span className="pa-facet-cnt">{countOf.year.get(y) ?? 0}</span>
                          </li>
                        )
                      },
                    )}
                  </ul>
                </div>
              )}
            </aside>

            <main className="pa-res-main">
              <div className="pa-res-head">
                <Title level={4} className="pa-res-title">
                  检索结果
                </Title>
                <div className="pa-res-tools">
                  <Text type="secondary" className="pa-res-count">
                    共 <b>{filtered.length}</b> 项制度
                    {subCount > 0 && (
                      <Button type="link" size="small" onClick={resetSub}>
                        清除筛选
                      </Button>
                    )}
                  </Text>
                  <span className="pa-sort">
                    <span className="pa-sort-label">排序</span>
                    <Select
                      size="small"
                      style={{ width: 112 }}
                      value={applied.sort}
                      options={SORT_OPTIONS}
                      onChange={(v: AdvSort) => setSort(v)}
                    />
                  </span>
                </div>
              </div>

              {chips.length > 0 && (
                <div className="pp-active">
                  <span className="pp-active-label">当前条件</span>
                  {chips.map((c) => (
                    <button
                      key={c.key}
                      type="button"
                      className="pp-chip"
                      onClick={c.onRemove}
                      title="移除该条件"
                    >
                      {c.label}
                      <CloseOutlined />
                    </button>
                  ))}
                </div>
              )}

              {baseList.length === 0 ? (
                <Empty description="没有符合条件的制度" className="pp-empty">
                  <Button type="primary" onClick={resetAll}>
                    清空检索条件
                  </Button>
                </Empty>
              ) : filtered.length === 0 ? (
                <Empty description="当前筛选条件下没有命中制度" className="pp-empty">
                  <Button type="primary" onClick={resetSub}>
                    清除筛选条件
                  </Button>
                </Empty>
              ) : (
                <>
                  <div className="pp-list">
                    {filtered
                      .slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
                      .map((p) => (
                        <Link
                          key={p.id}
                          to={`/app/policy/detail/${p.id}`}
                          className="pp-item-link"
                        >
                          <Card className="pp-item" hoverable>
                            <div className="pp-item-top">
                              <span className="pp-item-name">
                                <Highlight text={p.name} terms={hlTerms} />
                              </span>
                            </div>
                            <div className="pp-item-meta">
                              <span className="pp-item-docno">
                                <Highlight text={p.docNo} terms={hlTerms} />
                              </span>
                              <Tag color={draftCategoryColor[p.category] ?? 'default'}>
                                <Highlight text={p.category} terms={hlTerms} />
                              </Tag>
                              <span className="pp-item-owner">
                                <Highlight text={p.owner} terms={hlTerms} />
                              </span>
                            </div>
                            <Paragraph className="pp-item-summary" ellipsis={{ rows: 2 }}>
                              <Highlight text={p.summary} terms={hlTerms} />
                            </Paragraph>
                            <div className="pp-item-foot">
                              <Text type="secondary" className="pp-item-date">
                                发布：{p.publishDate}　|　生效：{p.effectiveDate}
                              </Text>
                            </div>
                          </Card>
                        </Link>
                      ))}
                  </div>
                  <div className="pp-pager">
                    <Pagination
                      current={page}
                      pageSize={PAGE_SIZE}
                      total={filtered.length}
                      showSizeChanger={false}
                      showQuickJumper
                      showTotal={(t) => `共 ${t} 项制度`}
                      onChange={(p) => setPage(p)}
                    />
                  </div>
                </>
              )}
            </main>
          </div>
        </section>
      </div>
      <AppFooter />
    </div>
  )
}
