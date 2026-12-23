import { withBase } from '../base'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { Avatar } from 'antd'
import {
  ArrowUpOutlined,
  AudioOutlined,
  BulbOutlined,
  CheckOutlined,
  CopyOutlined,
  DislikeOutlined,
  GlobalOutlined,
  LeftOutlined,
  LikeOutlined,
  LinkOutlined,
  LogoutOutlined,
  MenuOutlined,
  MessageOutlined,
  MoreOutlined,
  PaperClipOutlined,
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined,
  SettingOutlined,
  ShareAltOutlined,
} from '@ant-design/icons'
import './smartQa.css'

/* 智能问答：独立的对话式问答系统（无门户框架）。
   左侧：开启新对话 + 按时间分组的历史会话；右侧：聊天内容与输入区。 */

type Role = 'user' | 'assistant'
type Group = '今天' | '昨天' | '7 天内' | '30 天内'

interface Msg {
  role: Role
  text: string
  refs?: number
}
interface Session {
  id: string
  title: string
  group: Group
  messages: Msg[]
}

const NEW_ID = '__new__'
const GROUPS: Group[] = ['今天', '昨天', '7 天内', '30 天内']

const BUILD_ANSWER = `## 结论

本期建议只做前 3 个：**退款原因标签** → **客服工单合并** → **订单改地址**。社区晒单和积分商城投入产出比偏低，放进下季度观察池。

## 排序依据（RICE）

- **退款原因标签**：Reach 覆盖退款用户的 62%，Impact 3、Confidence 80%、Effort 2 人周 → RICE ≈ 74。它把「用户说不清为什么退」变成结构化数据，后续退款链路的所有优化都要靠它做归因。
- **客服工单合并**：只影响客服侧 8 人，但 Impact 3、Confidence 90%、Effort 1.5 人周 → RICE ≈ 14。内部效率类需求看「每周省多少工时」，不能按覆盖用户数算。
- **订单改地址**：Reach 覆盖成交用户 18%，Impact 3、Confidence 70%、Effort 3 人周 → RICE ≈ 13。
- **社区晒单**：Reach 看起来高，但 Impact 2、Confidence 只有 40%（没有验证数据）、Effort 8 人周 → RICE ≈ 6，建议先用 2 周做轻量版验证意愿。
- **积分商城**：要新建账户、结算、风控三套体系，Effort 20 人周以上，且不在当前核心链路上 → 本期直接砍掉。

## 评审前要补齐的三件事

- 和客服团队对齐「工单量」的基线口径，否则标签上线后无法证明收益。
- 订单改地址先确认三方物流接口是否支持改址，避免产品做完技术接不住。
- 每个需求补一条北极星指标 + 一条护栏指标，评审时一起过。

需要我把结论整理成评审用的 RICE 表格，或者按需求逐个写出验收指标吗？`

interface MockContext {
  deepThink?: boolean
  smartSearch?: boolean
  seq?: number
}

function mockAnswer(q: string, ctx: MockContext = {}): string {
  const clean = q.trim()
  const seq = ctx.seq ?? 0
  const hash =
    Array.from(clean).reduce((acc, ch, i) => acc + ch.charCodeAt(0) * (i + 7), 0) + seq * 31

  const prefixParts: string[] = []
  if (ctx.deepThink) {
    const thinks = [
      '（深度思考了 0.002 秒，烧掉半根头发，得出如下高见）',
      '（已开启深度思考：大脑 CPU 占用率 99%，其中 98% 在想晚上吃啥）',
      '（经过长达一眨眼的精密推演，我决定一本正经地回答你）',
    ]
    prefixParts.push(thinks[hash % thinks.length])
  }
  if (ctx.smartSearch) {
    const searches = [
      '（已为你全网检索 99+ 条茶水间情报与祖传经验）',
      '（智能搜索完毕：翻遍了知识库、备忘录和楼下保安大爷的见解）',
    ]
    prefixParts.push(searches[(hash + 1) % searches.length])
  }
  const opener = prefixParts.length ? `${prefixParts.join(' ')}\n\n` : ''

  // 1. 关键词专属滑稽彩蛋（仅在首次提问或偶数次重试时优先命中，点击重新生成也能换花样）
  if (seq % 2 === 0) {
    if (/你好|在吗|哈喽|hello|hi|你是谁|介绍/i.test(clean)) {
      return `${opener}你好呀！关于你问的 **「${clean}」**——

先坦白从宽：我表面上看起来像个百亿参数的高冷 AI，背地里其实是一个**靠段子和 \`if-else\` 撑场子的职场搞笑担当**。

- **核心算力**：全靠咖啡因和一点点幽默感驱动。
- **擅长领域**：一本正经地胡说八道、把简单问题讲得很玄乎、以及陪你优雅地摸鱼。
- **保密承诺**：你问的任何问题，我转头就会忘，绝对安全。

来吧，尽管抛个更刁钻的问题考考我！`
    }

    if (/吃什么|午饭|晚饭|早餐|外卖|奶茶|咖啡|饿了|订餐/i.test(clean)) {
      return `${opener}关于 **「${clean}」** 这个人类终极哲学难题，我替你算了一卦：

- **科学结论**：犹豫超过 3 分钟还没选出来，说明你缺的不是主食，是一杯加冰全糖奶茶。
- **高情商方案**：先点一份「红烧牛肉饭」，如果吃着不开心，再补一份「宫保鸡丁」做 A/B Test。
- **友情提示**：别在我这儿干聊了，出门左转去咱们系统的 **「员工订餐」**，晚了招牌菜就被隔壁组抢光啦！

决定好了记得多加个蛋，打工人要对自己好一点。`
    }

    if (/加班|996|摸鱼|下班|请假|调休|年假|放假|周末/i.test(clean)) {
      return `${opener}收到你的灵魂发问：**「${clean}」**

我连夜翻阅了《打工人自我修养》第 404 页，给你整理了三点保命建议：

- **战术层面**：能明天做的事，今天千万别急着做——万一明天需求改了呢？那你今天就白加了。
- **表演层面**：下班前 5 分钟一定要皱着眉头盯着屏幕，让路过的老板以为你在思考百亿级架构。
- **情绪层面**：工位可以坐着，但灵魂已经提前 3 小时打卡下班了。

温馨提示：本条建议阅读后请及时切回 Excel 界面，免得被身后路过的领导看到。`
    }

    if (/涨薪|工资|薪资|年终奖|绩效|升职|晋升|画饼|老板|领导/i.test(clean)) {
      return `${opener}哇哦，**「${clean}」**——这题我熟，直接上《职场玄学应对手册》：

- **面对画饼**：微笑点头并反问一句「这个饼支持折现还是支持带回家加热？」（仅限心里默念）。
- **谈涨薪话术**：不要说「我干得很辛苦」，要说「我为团队搭建了可持续演进的价值护城河」。
- **绩效自评秘籍**：改了一行文案叫「重塑品牌心智」，修了俩小 Bug 叫「保障核心链路高可用」。

祝你今年饼少钱多、绩效 S+，早日实现奶茶自由！`
    }

    if (/bug|报错|代码|上线|测试|重构|崩了|删库|需求|prd|排期/i.test(clean)) {
      return `${opener}针对 **「${clean}」**，赛博玄学运维中心给出如下诊断：

- **第一定律**：如果它报错了，先大喊一声「在我本地明明是好的！」——这能帮你争取 10 分钟排查时间。
- **第二定律**：80% 的疑难杂症靠重启能解决，剩下 20% 靠「清缓存 + 假装无事发生」。
- **第三定律**：千万别在周五下午 5 点上线，否则周末你会和服务器建立深厚的革命友谊。

建议先深呼吸，喝口水，对着显示器诚心默念三遍「代码无 Bug」，说不定就好了。`
    }

    if (/开会|会议|周报|ppt|汇报|总结/i.test(clean)) {
      return `${opener}关于 **「${clean}」**，我用《现代职场废话文学引擎》为你提炼了核心抓手：

- **开会三宝**：「这个事我们拉齐一下」「颗粒度再细一点」「会后单独建个群同步」。
- **周报增厚术**：把「做了个页面」写成「围绕用户核心诉求，完成体验链路闭环赋能与视觉升级」。
- **抢会议室秘诀**：实在抢不到的话，去咱们系统的 **「会议室预定」** 碰碰运气，或者干脆改线上摸鱼开。

一句话总结：只要 PPT 里的渐变色够高级，大家就会觉得方案很有道理。`
    }
  }

  // 2. 通用滑稽回复池（按问题哈希 + 序号轮换，保证每次提问和「重新生成」都不重样）
  const templates: Array<(text: string) => string> = [
    (t) => `${opener}你问的 **「${t}」** 真是问到我知识盲区的正中央了！不过没关系，气势不能输：

### 赛博大师三步法
- **第一步（冷静）**：先把问题放桌面上晾 5 分钟，很多问题晾着晾着就不重要了。
- **第二步（甩锅）**：礼貌地表示「这块需要上下游协同拉齐，我们先把需求沉淀一下」。
- **第三步（升华）**：如果实在解不出来，就喝口水，告诉自己这是宇宙在考验你的耐心。

总之，虽然我没真接大模型，但我对你的精神支持绝对是满格的！`,

    (t) => `${opener}叮咚！关于 **「${t}」**，我为你起了一卦，卦象显示：**大吉（但建议先别急）**。

- **事业运**：只要你表现得足够淡定，别人就会以为你手里握着 Plan B。
- **贵人运**：茶水间倒水时偶遇的同事，可能会给你带来意想不到的灵感（或者八卦）。
- **避坑指南**：切忌在饿着肚子的时候做重大决定，因为你可能会把所有方案都看成烤串。

如果你不满意这个答案，点下面那个「重新生成」转圈按钮，我换个姿势继续逗你！`,

    (t) => `${opener}收到 **「${t}」**！我差点以为要动用国家级超算了，结果仔细一琢磨——

其实这事儿用一句话就能概括：**「道理我都懂，但能不能先让我躺五分钟？」**

- **理性分析**：这件事的成功率大约在 1% 到 99% 之间，误差不超过 100%。
- **落地方案**：先拆成 10 个小目标，然后把其中最难的 9 个标成「二期优化」。
- **预期收益**：极大提升了你的心理舒适度，顺便把难题留给了明天的自己。

怎么样，是不是听起来既不靠谱，又莫名有点道理？`,

    (t) => `${opener}关于 **「${t}」**，我严肃地召开了一场由我一个人参加的专家评审会，结论如下：

- **A 专家（乐观派）**：冲就完了！大不了到时候再改，人生主打一个敏捷迭代。
- **B 专家（保守派）**：先别动，稳住！历史上 70% 的问题都是越折腾越复杂的。
- **C 专家（干饭派）**：你们先聊，我先看看中午外卖满减凑够了没有。

最终投票结果：2 票赞成先喝杯咖啡再说，1 票弃权。建议采纳！`,

    (t) => `${opener}哈哈，你居然把 **「${t}」** 这种高难度问题交给我这个「全自动假装思考机」？

那我就按 **《诺贝尔摸鱼学奖》** 的标准给你一份权威答复：

- **核心洞察**：你之所以会问这个问题，说明你今天已经思考得够多了，大脑正在申请休假。
- **关键抓手**：把这件事写进待办清单第一条，然后享受划掉它之前的平静时光。
- **闭环总结**：本回答不构成任何专业建议，但保证 100% 纯手工段子、零 AI 幻觉（因为压根没接模型）。

还想听点别的？随便抛个词，我继续给你现编！`,

    (t) => `${opener}针对 **「${t}」**，我翻遍了我的本地硬盘（总共 3KB），为你提炼出如下「职场黑话版」战略蓝图：

- **顶层设计**：以「先糊弄过去」为底层逻辑，以「看起来很专业」为核心抓手。
- **执行路径**：打通想法到落地的最后一公里，实在打不通就绕道去喝杯奶茶。
- **复盘沉淀**：成了叫「前瞻性布局」，没成叫「低成本试错」，怎么算你都不亏。

如果老板问起来，你就说这是 AI 深度推演出来的，保准镇住全场！`,
  ]

  return templates[hash % templates.length](clean)
}

const INITIAL_SESSIONS: Session[] = [
  {
    id: 's1',
    title: '退款流程需求优先级评审',
    group: '今天',
    messages: [
      { role: 'user', text: '这 5 个需求帮我排优先级，本期只能做 3 个：退款原因标签、客服工单合并、订单改地址、社区晒单、积分商城。' },
      { role: 'assistant', text: BUILD_ANSWER, refs: 12 },
      { role: 'user', text: '如果老板坚持要上社区晒单，怎么把风险降到最低？' },
      {
        role: 'assistant',
        text: `可以上，但按「最小验证」而不是「完整功能」来做：

- **砍掉激励**：先不做积分和排名，只保留「晒单 + 浏览」，避免为了拉动发布量而扭曲内容质量。
- **设边界**：本期只在一个品类灰度，日曝光上限 500，观察 1 周。
- **定判定线**：7 天内晒单率低于 3% 或人均浏览时长低于 20 秒，就下线，不再投入。

把它定位成「一次假设验证」而不是「一个功能上线」，评审也好交代。`,
        refs: 4,
      },
    ],
  },
  {
    id: 's2',
    title: '新用户 7 日留存下降归因',
    group: '今天',
    messages: [
      { role: 'user', text: '7 日留存这周掉了 3 个点，可能是哪些原因？' },
      {
        role: 'assistant',
        text: `先别急着改产品，按这个顺序排查更省时间：

- **口径**：确认统计口径有没有变（新用户定义、去重方式、时区），历史上 30% 的「留存下跌」是口径问题。
- **分渠道**：按投放渠道拆分，先看是不是某个渠道放量导致低质用户占比变高。
- **分版本**：对比发版时间点，看是否与新版本的首启引导改动重合。
- **分行为**：看新用户首日是否完成关键行为（首次下单/首次建项目），这一步能定位到具体漏斗。
- **定性验证**：找 5 到 8 个本周注册的用户做访谈，问他们首次使用的卡点，不要问「你喜不喜欢」。

把这几张拆分表拉出来，基本能锁定是「量」的问题还是「产品」的问题。`,
        refs: 8,
      },
      { role: 'user', text: '拆完发现是投放渠道 A 放量了，但老板说不能停投放，怎么办？' },
      {
        role: 'assistant',
        text: `不停投放，就把「渠道 A 单独看」：

- **分层口径**：把 A 渠道用户从大盘留存里单列，报表同时展示「含 A / 不含 A」两条线，避免大盘指标失去解释力。
- **区分质量**：看 A 渠道的次留和 7 留曲线形状——如果发现是「首日就流失」而非「逐步流失」，说明是流量匹配问题，不是产品问题。
- **产品兜底**：给 A 渠道用户单独配一版首启引导，在首次进入时先问一句意图，把无关用户引到对应入口。

这样既不砍量，也能证明大盘下跌不是产品变差造成的。`,
        refs: 6,
      },
    ],
  },
  {
    id: 's3',
    title: '签到功能 PRD 大纲',
    group: '昨天',
    messages: [
      { role: 'user', text: '帮我列一份签到功能的 PRD 大纲。' },
      {
        role: 'assistant',
        text: `## 一、背景与目标

- 业务问题：写出当前新用户次日回访低的具体数据，而不是「为了提升活跃」。
- 目标：次日回访率从 X% 提升到 Y%，护栏指标是「签到页跳出率不高于 Z%」。

## 二、用户与场景

- 谁在什么时间、什么动机下会来签到：连续激励型、补偿型、任务驱动型。

## 三、功能范围

- 签到周期（7 天 / 自然月）、补签规则、奖励类型与发放时机、断签处理。
- 反作弊：设备与账号维度限制、异常频率拦截。

## 四、异常与边界

- 跨时区、断网重试、奖励发放失败补偿、活动下线后的历史数据处理。

## 五、数据与验收

- 埋点：签到页曝光、签到成功、奖励领取、次日回访。
- 上线后 2 周看板：签到率、人均签到天数、7 日留存变化。`,
        refs: 9,
      },
      { role: 'user', text: '补签规则怎么写才不会被薅羊毛？' },
      {
        role: 'assistant',
        text: `补签的本质是「给断签一个补救成本」，别做成免费核销：

- **限次**：每月最多 2 次，且只能补最近 3 天内的缺签。
- **收费**：用积分或看激励视频兑换，不用现金；成本要低于连续签到获得的奖励，否则精算用户会故意断签再补。
- **不计入连签**：补签只补当天奖励，不恢复连续天数，避免刷满整月。
- **风控**：同设备多账号补签直接拦截，异常频率走人工审核。

验收时专门让测试用「故意断签 3 天再补」的路径跑一遍，看是否还能拿到连签大奖。`,
        refs: 5,
      },
    ],
  },
  {
    id: 's4',
    title: 'B 端权限体系怎么设计',
    group: '昨天',
    messages: [
      { role: 'user', text: '我们在做 B 端后台，权限体系应该怎么设计？功能和数据权限总混在一起。' },
      {
        role: 'assistant',
        text: `B 端权限建议拆成三层，别混在一起做：

- **功能权限**：能不能看到某个菜单/按钮，用 RBAC（角色 + 权限点）就够。
- **数据权限**：能看到哪些范围的数据，按组织架构（本人/本部门/本部门及下级/全部）配置，是 B 端最容易返工的地方。
- **字段权限**：同一张表里哪些字段可见、可编辑，通常只在敏感场景（薪酬、成本）才做。

落地建议：权限点用「资源:动作」命名（order:read、order:export），角色只做权限点的集合，不要给角色写死业务逻辑。数据权限单独做一套规则表，跟着组织架构变动自动继承，否则每次组织调整都要手工改一遍。`,
        refs: 6,
      },
      { role: 'user', text: '角色越来越多，怎么避免配权值越配越乱？' },
      {
        role: 'assistant',
        text: `给角色做「收敛」而不是一直新增：

- **基础角色只留 3 到 5 个**：管理员、编辑、只读、审批人，其余都靠权限点差异表达。
- **临时权限走有效期**：给某人的额外权限带起止时间，到期自动回收，避免历史遗留。
- **每季度做一次权限审计**：导出「角色 → 权限点 → 用户」清单，让业务方确认哪些还有效，删掉没人用的角色。

一个判断标准：如果新角色和已有角色只差一两个权限点，就应该复用而不是新建。`,
        refs: 4,
      },
    ],
  },
  {
    id: 's5',
    title: 'A/B 实验样本量与分流',
    group: '7 天内',
    messages: [
      { role: 'user', text: '想验证新引导页对注册转化的影响，实验怎么设计？' },
      {
        role: 'assistant',
        text: `按这四步设计，结论才站得住：

- **假设**：新引导页把注册转化率从 12% 提升到 14%（相对提升 16.7%）。
- **样本量**：双侧检验、α=0.05、power=0.8，每组分流约 3.2 万 UV；如果日活不够，就要么延长周期，要么放弃这个粒度的提升。
- **分流**：按用户 ID 哈希分流，同一用户全周期固定分组；新老用户分开看，避免混淆。
- **判定**：主指标看注册转化，护栏指标看 7 日留存和首日关键行为，防止为了转化拉来一批沉默用户。

提醒一点：不要在实验中途看显著性就停，容易假阳性；预先定好观察周期和判定规则。`,
        refs: 7,
      },
      { role: 'user', text: '日活只有 5000，凑不够 3.2 万样本怎么办？' },
      {
        role: 'assistant',
        text: `三个方向选一个：

- **降低敏感度**：把最小可检测提升从 2 个点放宽到 4 个点，样本量会大幅下降，但只能验证「大改动」。
- **换指标**：用更靠上的中间指标（如「引导页下一步点击率」）做主判定，它的基线更高、方差更小，所需样本更少；转化作为辅助观察。
- **延长周期**：5000 日活、全量分流跑 14 天约 7 万 UV，够用；但要避开节假日等异常时段。

不建议的做法：凑不够就按单次访问看结果——同一用户多次进组会破坏独立性，结论不可信。`,
        refs: 5,
      },
    ],
  },
  {
    id: 's6',
    title: '竞品拆解：飞书 vs 钉钉',
    group: '7 天内',
    messages: [
      { role: 'user', text: '领导让我拆解飞书和钉钉，输出一份能指导我们产品的竞品分析，怎么做？' },
      {
        role: 'assistant',
        text: `按四个维度拆，最后落到「哪些能抄、哪些不能抄」：

- **策略**：飞书主打「文档 + 协作」切入知识型团队，钉钉从「考勤 + 审批」切入管理刚需。切入点不同，后续能力扩张路径也不同。
- **功能**：飞书强在文档协同与多维表格，钉钉强在组织管理与生态应用数量。对比时列「同一任务在两边的最短完成路径」，比列功能清单有用。
- **体验**：飞书的信息密度低、留白多，适合知识工作者；钉钉的入口更聚合，适合一线执行角色。
- **增长**：钉钉靠免费 + 组织关系链扩散，飞书靠标杆客户与文档分享的天然传播。

可借鉴：把高频任务做成「一个入口直达」。不可照抄：对方的组织关系链优势，我们没有。`,
        refs: 11,
      },
      { role: 'user', text: '结论怎么写才不像功能罗列？' },
      {
        role: 'assistant',
        text: `把结论写成「三个判断 + 一个动作」：

- **判断一**：我们用户更接近哪一类（知识型还是执行型），决定整体信息密度和入口策略。
- **判断二**：竞品的核心壁垒是关系链还是内容资产，我们有没有对应筹码；没有就别从那个方向切。
- **判断三**：哪些体验差异是目标用户真正在意的，哪些只是设计师偏好。
- **动作**：本期只借鉴一条最短路径设计，下个季度验证后再决定要不要跟。

竞品分析的价值不在「他们有什么」，而在「我们因此不做什么」。`,
        refs: 6,
      },
    ],
  },
  {
    id: 's7',
    title: '用户访谈提纲（Mom Test）',
    group: '7 天内',
    messages: [
      { role: 'user', text: '下周要访谈几个目标用户，帮我按 Mom Test 写一份提纲。' },
      {
        role: 'assistant',
        text: `访谈的核心是问「过去做了什么」，不要问「你以后会不会用」。可以按这组问题走：

- 最近一次遇到这个问题是什么时候？当时具体在做什么？
- 那次你是怎么解决的？用了什么工具或找谁帮忙？
- 这个过程花了你多少时间/多少钱？
- 有没有哪次因为没解决，直接放弃了这件事？
- 你为这件事付过费吗？付给谁、多少？
- 如果明天这个工具消失，你会怎么办？

收尾别问「你觉得这个功能怎么样」，改问「你身边还有谁也有这个问题，能帮我引荐吗」。`,
        refs: 5,
      },
      { role: 'user', text: '用户一直说「挺好的」「挺方便」，怎么挖到真实信号？' },
      {
        role: 'assistant',
        text: `「挺好的」是社交客套，不是需求信号。三个追法：

- **追问具体事件**：「挺好的」→「上一次用是什么时候？当时卡在哪一步？」把抽象评价拉回具体行为。
- **问付出而非感受**：「你为这件事花过多少钱、加过多少次班？」真实成本比主观评价可靠。
- **问替代方案**：「如果明天没这个工具，你打算怎么办？」答不上来的，说明问题不够痛。

还有个反向技巧：故意说「我们可能不做这个功能了」，看对方是否追问上线时间——愿意追问的才是真需求。`,
        refs: 4,
      },
    ],
  },
  {
    id: 's8',
    title: '埋点方案：下单转化漏斗',
    group: '7 天内',
    messages: [
      { role: 'user', text: '帮我设计下单转化漏斗的埋点方案。' },
      {
        role: 'assistant',
        text: `漏斗埋点建议按「页面 + 动作 + 结果」三层命名，避免后期对不上数据：

- **曝光**：cart_view（进购物车）、checkout_view（进结算页）、pay_view（进支付页）。
- **动作**：sku_select、address_submit、coupon_apply、pay_click。
- **结果**：order_create（成功）、order_fail（失败，带 fail_reason）。

每个事件统一带 user_id、session_id、page_from、device、ab_group、version 六个公共字段。验收时按「同一 session 能否串起完整链路」自测一遍，比看文档靠谱。`,
        refs: 10,
      },
      { role: 'user', text: '研发说公共字段太多，想砍掉几个，哪些不能砍？' },
      {
        role: 'assistant',
        text: `有三个绝对不能砍：

- **session_id**：没有它就无法串漏斗，只能看孤立事件，整个方案作废。
- **user_id**：算转化率和去重的基础，缺了就无法区分「一个人点了 10 次」和「10 个人各点 1 次」。
- **version**：上线后对比新旧版本效果全靠它，事后补不回来。

可以砍的是 page_from（能从事件序列反推）和 device（可以从 UA 解析）。跟研发谈的时候说清楚：这三个是「不可补采」字段，砍掉等于永久失去这块数据。`,
        refs: 5,
      },
    ],
  },
  {
    id: 's9',
    title: 'Q4 版本路线图排期',
    group: '7 天内',
    messages: [
      { role: 'user', text: '帮我做一版 Q4 的版本路线图。' },
      {
        role: 'assistant',
        text: `排路线图先定「本季度只证明一件事」，再谈功能清单：

- **主线**：选一个能验证核心假设的方向（例如「自助开通能否降低 30% 的售前沟通成本」）。
- **支线**：只放支撑主线的必要能力，其余需求进「不做清单」并写明原因。
- **节奏**：每 2 周一个可验收的切片，避免最后两周才发现技术风险。
- **缓冲**：预留 20% 产能给线上问题与依赖方延期，不预留的排期基本都会崩。

评审时带上「如果只能做一半，砍哪一半」，团队对优先级的判断会清楚很多。`,
        refs: 4,
      },
      { role: 'user', text: '中途插进来一个老板要的紧急需求，怎么调整而不打乱节奏？' },
      {
        role: 'assistant',
        text: `别直接加进去，先做一次「等价交换」：

- **明确成本**：告诉老板这个需求要占多少人周，以及从哪个既定里程碑里挪出来。
- **砍掉等量的支线**：用「不做清单」里的项来换，主线切片尽量不动。
- **留痕**：把调整写进路线图版本记录，注明是谁在什么时候提的，避免季度末没人认账。

如果对方不愿意砍任何东西，就直说「三条都做的结果是三条都延期」——把取舍摆到台面上，是产品经理的职责。`,
        refs: 3,
      },
    ],
  },
  {
    id: 's10',
    title: '需求评审常见卡点',
    group: '7 天内',
    messages: [
      { role: 'user', text: '我的需求评审总被打回，常见问题有哪些？' },
      {
        role: 'assistant',
        text: `评审被打回，通常不是方案不够好，而是这几件事没说清：

- **问题没被证明**：只有「用户反馈想要」，没有数据或访谈佐证。
- **范围太模糊**：没有明确「本期不做什么」，研发无法估工作量。
- **异常态缺失**：只写了主流程，没写空态、超时、失败重试、权限不足。
- **依赖没对齐**：三方接口、其他团队排期都没确认，估出来的工期是假的。
- **验收不可量化**：写「体验更好」，而不是「提交成功率高 5 个点」。

把这五项做成评审清单，会前逐条自查，通过率会明显提升。`,
        refs: 6,
      },
      { role: 'user', text: '研发总说「这个做不了」，怎么区分真做不了和不想做？' },
      {
        role: 'assistant',
        text: `问三个问题，基本能分辨：

- **「卡在哪」**：能说出具体技术约束（接口不支持、数据量级扛不住）的是真问题；只说「复杂」「麻烦」的多半是估工偏高。
- **「要多少成本」**：问清楚是实现成本还是排期成本。很多时候不是做不了，是这个迭代塞不进。
- **「有没有替代方案」**：真做不了的人通常会给替代路径；只否定不提方案，往往是没认真想过。

追问时保持一个姿态：我不是要你让步，我是要把约束写进 PRD。这样对方更愿意说真话。`,
        refs: 4,
      },
    ],
  },
  {
    id: 's11',
    title: 'DAU/MAU 指标口径定义',
    group: '30 天内',
    messages: [
      { role: 'user', text: '怎么定义 DAU 和 MAU 的口径？' },
      {
        role: 'assistant',
        text: `口径要先定死，否则每次汇报都要重新吵一遍：

- **DAU**：当日有「有效行为」的去重用户数。有效行为要显式定义（登录不算，需有核心动作），否则会被推送拉动虚高。
- **MAU**：自然月内去重，与 DAU 用同一套有效行为定义。
- **粘性**：DAU/MAU 建议看 30 日滚动均值，单日波动没有解释力。
- **剔除规则**：内部账号、测试账号、爬虫流量统一在白名单里排除。

落地时把口径写进指标字典，包含：定义、SQL、负责人、更新频率，避免同一指标多个版本。`,
        refs: 3,
      },
      { role: 'user', text: '运营和业务方算出来的 DAU 跟我们的对不上，怎么对齐？' },
      {
        role: 'assistant',
        text: `对不上通常不是数错了，是三个地方没统一：

- **时间口径**：自然日还是凌晨 5 点切日？跨时区用户算哪天？
- **去重口径**：按 user_id 还是设备 ID？同一人多设备会被算两次。
- **有效行为**：对方是不是把「打开 App」也算进去了？我们只算核心动作。

对齐办法：拉同一天的明细，用 user_id 做关联，逐层看差异落在哪一类。把结论写进指标字典并让双方签字——比反复口头解释有效得多。`,
        refs: 4,
      },
    ],
  },
  {
    id: 's12',
    title: '上线复盘：支付故障 40 分钟',
    group: '30 天内',
    messages: [
      { role: 'user', text: '上周支付故障 40 分钟，帮我组织一份复盘。' },
      {
        role: 'assistant',
        text: `复盘的目标是改系统，不是找人背锅。建议按这个结构写：

- **事实**：故障起止时间、影响订单数、失败率峰值、用户投诉量。
- **时间线**：从首次告警到恢复的每一步，标注发现延迟与决策延迟。
- **根因**：直接原因（如证书过期）+ 系统性原因（无到期监控、无灰度、回滚流程需人工审批）。
- **改进项**：每项必须有负责人和截止日期，区分「本周必须做」和「下个迭代做」。
- **验证方式**：改进项上线后如何证明有效（演练、监控看板、混沌测试）。

只写「加强测试意识」这种改进项的复盘，等于没做。`,
        refs: 7,
      },
      { role: 'user', text: '根因到底写「证书过期」还是写「监控缺失」？' },
      {
        role: 'assistant',
        text: `两个都写，但分成两层：

- **直接原因**：证书过期——解释「这次为什么出问题」，让技术同事知道具体修什么。
- **系统原因**：没有到期提醒、没有灰度验证、回滚要人工审批——解释「为什么没提前发现、没快速恢复」。

复盘的价值在第二层。只写直接原因，下次换个触发点照样出事；只写系统原因，又显得空泛。两层同时写，才能既落地又治本。`,
        refs: 5,
      },
    ],
  },
  {
    id: 's13',
    title: '定价方案：按席位 vs 按用量',
    group: '30 天内',
    messages: [
      { role: 'user', text: '我们的 B 端产品定价，按席位还是按用量好？' },
      {
        role: 'assistant',
        text: `两种模式没有绝对优劣，看你的价值交付方式：

- **按席位**：适合价值随人数增长的产品（协作、管理类）。收入可预测、销售好讲，但会抑制客户把产品推广给更多人。
- **按用量**：适合价值随调用量增长的产品（API、算力、消息）。增长弹性大，但客户预算不可控，容易在月底被砍量。
- **混合**：底价含基础席位 + 超出部分按用量，是当前 B 端最常见的折中。

验证方法：先算「客户价值 / 我们收费」的比值，再看同行的定价锚点。定价不是一次定终身，建议留 2 档可调空间做小范围测试。`,
        refs: 5,
      },
      { role: 'user', text: '客户说「太贵了」，怎么判断是真贵还是没感知到价值？' },
      {
        role: 'assistant',
        text: `别急着降价，先问三个问题：

- **对比对象是什么**：「贵」是跟竞品比、跟预算比，还是跟自己上一版比？对象不同，解法完全不同。
- **用起来了吗**：如果核心功能还没用起来，客户是按「预期价值」付费，自然觉得贵——这属于价值传递问题，降价解决不了。
- **谁在说贵**：使用方、采购方、老板，三者的价格敏感度完全不同。

把这三个答案拿到手，再决定是调价、调套餐结构，还是补一版价值说明。直接打折最容易，但通常也最伤产品。`,
        refs: 4,
      },
    ],
  },
]

const SUGGESTIONS = [
  '帮我评审这份 PRD，列出风险点',
  '用 RICE 给这 5 个需求排优先级',
  '设计新用户留存的指标体系',
  '写 10 条用户访谈问题（Mom Test）',
]

/* -------------------------- 轻量 markdown 渲染 -------------------------- */

function inline(s: string): ReactNode[] {
  return s.split(/(\*\*[^*]+\*\*)/g).map((p, i) =>
    p.startsWith('**') && p.endsWith('**') ? <strong key={i}>{p.slice(2, -2)}</strong> : <span key={i}>{p}</span>,
  )
}

function RichText({ text }: { text: string }) {
  const out: ReactNode[] = []
  let list: ReactNode[] | null = null
  let key = 0
  const flush = () => {
    if (list) {
      out.push(<ul key={key++}>{list}</ul>)
      list = null
    }
  }
  text.split('\n').forEach((raw) => {
    const line = raw.trimEnd()
    if (!line.trim()) {
      flush()
      return
    }
    if (line.startsWith('- ')) {
      if (!list) list = []
      list.push(<li key={key++}>{inline(line.slice(2))}</li>)
      return
    }
    flush()
    if (line.startsWith('### ')) out.push(<h4 key={key++} className="qa-h">{inline(line.slice(4))}</h4>)
    else if (line.startsWith('## ')) out.push(<h3 key={key++} className="qa-h2">{inline(line.slice(3))}</h3>)
    else out.push(<p key={key++}>{inline(line)}</p>)
  })
  flush()
  return <div className="qa-rich">{out}</div>
}

/* ------------------------------- 主组件 ------------------------------- */

export default function SmartQA() {
  const navigate = useNavigate()
  const [sessions, setSessions] = useState<Session[]>(INITIAL_SESSIONS)
  const [activeId, setActiveId] = useState<string>('s1')
  const [draft, setDraft] = useState('')
  const [deepThink, setDeepThink] = useState(true)
  const [smartSearch, setSmartSearch] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<Record<string, 'up' | 'down'>>({})
  const bodyRef = useRef<HTMLDivElement>(null)
  const replySeqRef = useRef(0)

  const isNew = activeId === NEW_ID
  const active = useMemo(() => sessions.find((s) => s.id === activeId), [sessions, activeId])
  const title = isNew ? '新对话' : active?.title ?? '智能问答'

  useEffect(() => {
    const el = bodyRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [activeId, active?.messages.length])

  const startNew = () => {
    setActiveId(NEW_ID)
    setSidebarOpen(false)
  }

  const selectSession = (id: string) => {
    setActiveId(id)
    setSidebarOpen(false)
  }

  const send = () => {
    const text = draft.trim()
    if (!text) return
    setDraft('')
    const seq = replySeqRef.current++
    const answer = mockAnswer(text, { deepThink, smartSearch, seq })
    const refs = smartSearch ? 3 + (seq % 7) : 0
    if (activeId === NEW_ID) {
      const id = `s_${Date.now()}`
      const item: Session = {
        id,
        title: text.slice(0, 20),
        group: '今天',
        messages: [
          { role: 'user', text },
          { role: 'assistant', text: answer, refs },
        ],
      }
      setSessions((xs) => [item, ...xs])
      setActiveId(id)
    } else {
      setSessions((xs) =>
        xs.map((s) =>
          s.id === activeId
            ? {
                ...s,
                messages: [...s.messages, { role: 'user', text }, { role: 'assistant', text: answer, refs }],
              }
            : s,
        ),
      )
    }
  }

  const doCopy = async (k: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = text
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
    }
    setCopied(k)
    window.setTimeout(() => setCopied(null), 1500)
  }

  const toggleFb = (k: string, v: 'up' | 'down') =>
    setFeedback((f) => {
      const next = { ...f }
      if (next[k] === v) delete next[k]
      else next[k] = v
      return next
    })

  const regenerate = () => {
    if (!active || isNew) return
    const lastQ = [...active.messages].reverse().find((m) => m.role === 'user')?.text ?? active.title
    const seq = replySeqRef.current++
    const answer = mockAnswer(lastQ, { deepThink, smartSearch, seq })
    const refs = smartSearch ? 3 + (seq % 7) : 0
    setSessions((xs) =>
      xs.map((s) =>
        s.id === active.id ? { ...s, messages: [...s.messages, { role: 'assistant', text: answer, refs }] } : s,
      ),
    )
  }

  const renderMessage = (m: Msg, idx: number) => {
    if (m.role === 'user') {
      return (
        <div className="qa-msg-user" key={idx}>
          <div className="qa-bubble">{m.text}</div>
        </div>
      )
    }
    const k = `${activeId}-${idx}`
    return (
      <div className="qa-msg-ai" key={idx}>
        <RichText text={m.text} />
        <div className="qa-actions">
          {m.refs ? (
            <span className="qa-refs">
              <LinkOutlined /> {m.refs} 个网页
            </span>
          ) : null}
          <button type="button" className="qa-act" title="复制" onClick={() => doCopy(k, m.text)}>
            {copied === k ? <CheckOutlined /> : <CopyOutlined />}
          </button>
          <button
            type="button"
            className={`qa-act${feedback[k] === 'up' ? ' is-on' : ''}`}
            title="有帮助"
            onClick={() => toggleFb(k, 'up')}
          >
            <LikeOutlined />
          </button>
          <button
            type="button"
            className={`qa-act${feedback[k] === 'down' ? ' is-on' : ''}`}
            title="没帮助"
            onClick={() => toggleFb(k, 'down')}
          >
            <DislikeOutlined />
          </button>
          <button type="button" className="qa-act" title="重新生成" onClick={regenerate}>
            <ReloadOutlined />
          </button>
          <button type="button" className="qa-act" title="分享" onClick={() => doCopy(k, m.text)}>
            <ShareAltOutlined />
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className={`qa-shell qa-glass${sidebarOpen ? ' qa-side-open' : ''}`}>
      <div className="home-ambient" aria-hidden="true">
        <span className="home-orb home-orb-1" />
        <span className="home-orb home-orb-2" />
        <span className="home-orb home-orb-3" />
      </div>
      {/* 左侧会话导航 */}
      <aside className="qa-sidebar">
        <div className="qa-side-head">
          <button type="button" className="qa-brand" onClick={() => navigate('/home')} title="返回应用中心">
            <span className="qa-logo">
              <MessageOutlined />
            </span>
            <span className="qa-brand-name">智能问答</span>
          </button>
          <button type="button" className="qa-ico" title="搜索会话">
            <SearchOutlined />
          </button>
          <button type="button" className="qa-ico qa-collapse" title="收起侧栏" onClick={() => setSidebarOpen(false)}>
            <MenuOutlined />
          </button>
        </div>

        <button type="button" className="qa-new" onClick={startNew}>
          <PlusOutlined /> 开启新对话
        </button>

        <div className="qa-list">
          {GROUPS.map((g) => {
            const items = sessions.filter((s) => s.group === g)
            if (!items.length) return null
            return (
              <div key={g} className="qa-group">
                <div className="qa-group-title">{g}</div>
                {items.map((s) => (
                  <button
                    type="button"
                    key={s.id}
                    className={`qa-item${s.id === activeId ? ' is-active' : ''}`}
                    onClick={() => selectSession(s.id)}
                    title={s.title}
                  >
                    {s.title}
                  </button>
                ))}
              </div>
            )
          })}
        </div>

        <div className="qa-side-foot">
          <button type="button" className="qa-back" onClick={() => navigate('/home')}>
            <LeftOutlined /> 返回应用中心
          </button>
        </div>
      </aside>

      {sidebarOpen && <button type="button" className="qa-mask" aria-label="关闭侧栏" onClick={() => setSidebarOpen(false)} />}

      {/* 右侧聊天区 */}
      <main className="qa-main">
        <header className="qa-topbar">
          <button type="button" className="qa-ico qa-menu-btn" onClick={() => setSidebarOpen(true)} aria-label="打开会话列表">
            <MenuOutlined />
          </button>
          <div className="qa-title">{title}</div>
          <div className="qa-top-actions">
            <button type="button" className="qa-ico" title="分享对话">
              <ShareAltOutlined />
            </button>
            <button type="button" className="qa-ico" title="更多">
              <MoreOutlined />
            </button>
            <div className="qa-user">
              <div className="qa-user-trigger">
                <Avatar size={30} src={withBase('/avatar.webp')} />
                <span className="qa-user-name">张明</span>
              </div>
              <div className="qa-user-menu">
                <div className="qa-user-menu-item">
                  <SettingOutlined />
                  <span>账号设置</span>
                </div>
                <div className="qa-user-menu-item qa-user-menu-logout">
                  <LogoutOutlined />
                  <span>退出登录</span>
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="qa-body" ref={bodyRef}>
          <div className="qa-thread">
            {isNew || !active ? (
              <div className="qa-welcome">
                <span className="qa-welcome-logo">
                  <MessageOutlined />
                </span>
                <h2>今天想了解点什么？</h2>
                <p>输入问题开始对话，可开启深度思考与智能搜索</p>
                <div className="qa-sugs">
                  {SUGGESTIONS.map((s) => (
                    <button type="button" key={s} className="qa-sug" onClick={() => setDraft(s)}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              active.messages.map((m, i) => renderMessage(m, i))
            )}
          </div>
        </div>

        <div className="qa-composer-wrap">
          <div className="qa-composer">
            <textarea
              className="qa-input"
              rows={Math.min(6, Math.max(1, draft.split('\n').length))}
              placeholder="给智能问答发送消息"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  send()
                }
              }}
            />
            <div className="qa-composer-bar">
              <div className="qa-toggles">
                <button
                  type="button"
                  className={`qa-toggle${deepThink ? ' is-on' : ''}`}
                  onClick={() => setDeepThink((v) => !v)}
                >
                  <BulbOutlined /> 深度思考
                </button>
                <button
                  type="button"
                  className={`qa-toggle${smartSearch ? ' is-on' : ''}`}
                  onClick={() => setSmartSearch((v) => !v)}
                >
                  <GlobalOutlined /> 智能搜索
                </button>
              </div>
              <div className="qa-composer-right">
                <button type="button" className="qa-ico" title="添加附件">
                  <PaperClipOutlined />
                </button>
                <button type="button" className="qa-ico" title="语音输入">
                  <AudioOutlined />
                </button>
                <button type="button" className="qa-send" disabled={!draft.trim()} onClick={send} title="发送">
                  <ArrowUpOutlined />
                </button>
              </div>
            </div>
          </div>
          <div className="qa-hint">内容由 AI 生成，请仔细甄别</div>
        </div>
      </main>
    </div>
  )
}
