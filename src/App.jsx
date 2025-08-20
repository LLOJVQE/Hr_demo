import React, { useMemo, useState } from "react";

/* —— 轻组件 —— */
const Pill = ({ children }) => (<span className="pill">{children}</span>);
const Stat = ({ title, value, sub }) => (
  <div className="stat">
    <div className="text-slate-500 text-sm">{title}</div>
    <div className="text-3xl font-semibold mt-1">{value}</div>
    {sub && <div className="text-xs text-slate-400 mt-1">{sub}</div>}
  </div>
);
const Card = ({ children }) => (<div className="card p-5 shadow-lg min-h-56 flex flex-col">{children}</div>);
const Button = ({ children, onClick, variant = "primary", disabled }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`btn ${variant === "primary" ? "btn-primary"
                     : variant === "ghost" ? "btn-ghost" : "btn-emerald"}`}
  >
    {children}
  </button>
);

/* —— 迷你图表 —— */
const MiniBars = ({ data = [], max, height = 80 }) => {
  const H = height;
  const W = 240;
  const m = 6; // margin
  const M = max ?? Math.max(1, ...data.map(d => d.value));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full mt-3">
      {data.map((d, i) => {
        const y = 8 + i * ((H - 16) / data.length);
        const barW = ((W - 80) * d.value) / M;
        return (
          <g key={i}>
            <text x={m} y={y} dominantBaseline="middle" fontSize="10" className="fill-slate-500">{d.label}</text>
            <rect x={60} y={y - 6} width={W - 80} height={12} rx={6} className="fill-slate-100" />
            <rect x={60} y={y - 6} width={barW} height={12} rx={6} fill={d.color || '#64748b'} />
            <text x={60 + barW + 6} y={y} fontSize="10" dominantBaseline="middle" className="fill-slate-500">{d.value}</text>
          </g>
        );
      })}
    </svg>
  );
};

const MiniDonut = ({ segments = [], size = 120, stroke = 12 }) => {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const total = segments.reduce((s, a) => s + a.value, 0) || 1;
  let offset = 0;
  return (
    <div className="flex items-center gap-4 mt-3">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size/2} cy={size/2} r={radius} stroke="#e2e8f0" strokeWidth={stroke} fill="none" />
        {segments.map((s, i) => {
          const frac = s.value / total;
          const len = circumference * frac;
          const el = (
            <circle
              key={i}
              cx={size/2}
              cy={size/2}
              r={radius}
              stroke={s.color || '#0ea5e9'}
              strokeWidth={stroke}
              fill="none"
              strokeDasharray={`${len} ${circumference - len}`}
              strokeDashoffset={-offset}
              strokeLinecap="butt"
              transform={`rotate(-90 ${size/2} ${size/2})`}
            />
          );
          offset += len;
          return el;
        })}
      </svg>
      <div className="text-xs text-slate-500 space-y-1">
        {segments.map((s, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="inline-block w-2.5 h-2.5 rounded-sm" style={{ background: s.color || '#0ea5e9' }} />
            <span>{s.label}</span>
            <span className="ml-1 text-slate-400">{s.value}（{Math.round((s.value / (total || 1)) * 100)}%）</span>
          </div>
        ))}
      </div>
    </div>
  );
};

/* —— Demo 数据 —— */
const seedPeople = [
  // —— 开发生产部（多一些） ——
  { id:"p1", name:"张岚", age:33, gender:"女", political:"党员", dept:"开发生产部", role:"工艺工程师",
    domain:["工艺优化","HSE"], projects:["海上平台节能改造","装置达标提效"], pool:"业务骨干", tags:["党务示范","融合推进"] },
  { id:"p2", name:"李昂", age:36, gender:"男", political:"群众", dept:"开发生产部", role:"钻完井专家",
    domain:["深水钻井","井控"], projects:["BMC-33 钻井一体化","深水井控优化","井口节流改造"], pool:"业务骨干", tags:["深水作业","风险控制"] },
  { id:"p3", name:"王一帆", age:31, gender:"男", political:"党员", dept:"开发生产部", role:"生产运行工程师",
    domain:["设备维护","能效"], projects:["FPSO 能效优化"], pool:"业务骨干", tags:["数据治理"] },
  { id:"p4", name:"赵宁", age:31, gender:"女", political:"党员", dept:"开发生产部", role:"组织干事",
    domain:["组织建设","青年培养"], projects:["党员责任区建设"], pool:"党建骨干", tags:["三基固本"] },
  { id:"p5", name:"周林", age:41, gender:"男", political:"党员", dept:"开发生产部", role:"设备主管",
    domain:["腐蚀与防护"], projects:["管线阴保改造","海水注入系统维护"], pool:"业务骨干", tags:["设备可靠性"] },
  { id:"p6", name:"高洋", age:30, gender:"女", political:"群众", dept:"开发生产部", role:"海工见习工程师",
    domain:["结构分析"], projects:["导管架加固评估"], pool:"业务骨干", tags:[] },
  { id:"p7", name:"陈博", age:35, gender:"男", political:"预备党员", dept:"开发生产部", role:"值班长",
    domain:["安全管理"], projects:["应急预案演练","H2S 风险排查"], pool:"党建骨干", tags:["安全示范"] },
  { id:"p8", name:"钱浩", age:38, gender:"男", political:"群众", dept:"开发生产部", role:"仪控工程师",
    domain:["DCS","SIS"], projects:["SIS 升级"], pool:"业务骨干", tags:["自动化"] },
  { id:"p9", name:"罗晨", age:32, gender:"女", political:"党员", dept:"开发生产部", role:"生产计划",
    domain:["计划调度"], projects:["检维修统筹","物资协同"], pool:"党建骨干", tags:["统筹协同"] },

  // —— 工程工艺所（中等） ——
  { id:"p10", name:"许畅", age:37, gender:"男", political:"党员", dept:"工程工艺所", role:"工艺所副主任",
    domain:["流程模拟","节能评估"], projects:["气顶油藏注气论证","流程瓶颈诊断"], pool:"业务骨干", tags:["流程优化"] },
  { id:"p11", name:"柏颖", age:30, gender:"女", political:"群众", dept:"工程工艺所", role:"热工工程师",
    domain:["换热网络"], projects:["换热网络综合优化"], pool:"业务骨干", tags:[] },
  { id:"p12", name:"闫子墨", age:45, gender:"男", political:"党员", dept:"工程工艺所", role:"总工",
    domain:["本安设计","标准化"], projects:["本安设计审查","设计优化导则"], pool:"业务骨干", tags:["标准引领"] },
  { id:"p13", name:"唐越", age:34, gender:"男", political:"群众", dept:"工程工艺所", role:"结构工程师",
    domain:["疲劳分析"], projects:["立管疲劳寿命评估","井口平台改造可行性"], pool:"业务骨干", tags:["有限元"] },
  { id:"p14", name:"顾婧", age:38, gender:"女", political:"预备党员", dept:"党委组织部", role:"薪酬经理",
    domain:["薪酬管理","人员绩效"], projects:["薪酬管理制度制定"], pool:"党建骨干", tags:[] },

  // —— 财务资产部（若干） ——
  { id:"p15", name:"崔明", age:39, gender:"男", political:"党员", dept:"财务资产部", role:"财务经理",
    domain:["资金管理","税务合规"], projects:["资金集中管理优化","发票管理系统对接"], pool:"党建骨干", tags:["合规示范"] },
  { id:"p16", name:"韩露", age:31, gender:"女", political:"群众", dept:"财务资产部", role:"成本会计",
    domain:["成本核算"], projects:["材料成本核算规范化"], pool:"业务骨干", tags:[] },
  { id:"p17", name:"梁凯", age:33, gender:"男", political:"群众", dept:"财务资产部", role:"税务专员",
    domain:["国际税制"], projects:["巴西预提税梳理","税收协定适用研究"], pool:"业务骨干", tags:["税制差异"] },

  // —— 党群工作部（少量） ——
  { id:"p18", name:"苏婧", age:31, gender:"女", political:"党员", dept:"党群工作部", role:"组织干事",
    domain:["组织建设","青年培养"], projects:["青创赛组织","导师带徒考核优化"], pool:"党建骨干", tags:["青年培养"] },
  { id:"p19", name:"温野", age:35, gender:"男", political:"党员", dept:"党群工作部", role:"宣传主管",
    domain:["品牌传播"], projects:["典型选树","融媒体专题"] , pool:"党建骨干", tags:["典型引领"] },

  // —— 党委组织部（更少） ——
  { id:"p20", name:"宁珂", age:42, gender:"男", political:"党员", dept:"党委组织部", role:"组织部长助理",
    domain:["干部管理"], projects:["后备干部库建设"], pool:"党建骨干", tags:["选育用留"] },

  // —— 继续补充若干，拉开年龄/性别/项目差异 ——
  { id:"p21", name:"贺青", age:30, gender:"女", political:"群众", dept:"工程工艺所", role:"见习工艺",
    domain:["流程基础"], projects:["脱硫单元摸底"], pool:"业务骨干", tags:[] },
  { id:"p22", name:"乔峥", age:48, gender:"男", political:"党员", dept:"开发生产部", role:"海工经理",
    domain:["海工管理","承包商管理"], projects:["船期统筹","系泊系统检修","潜水作业审批"], pool:"业务骨干", tags:["统筹"] },
  { id:"p23", name:"卢瑶", age:38, gender:"女", political:"党员", dept:"财务资产部", role:"资金主管",
    domain:["资金计划"], projects:["跨币种资金头寸优化"], pool:"党建骨干", tags:["稳健运营"] },
  { id:"p24", name:"冯屹", age:44, gender:"男", political:"群众", dept:"开发生产部", role:"设备专家",
    domain:["旋转设备"], projects:["压缩机大修","燃机性能恢复"], pool:"业务骨干", tags:["可靠性"] },
  { id:"p25", name:"尹可", age:31, gender:"女", political:"预备党员", dept:"工程工艺所", role:"安全工程师",
    domain:["工艺安全"], projects:["LOPA 分析","SIL 核查"], pool:"业务骨干", tags:["本质安全"] },
  { id:"p26", name:"马驰", age:40, gender:"男", political:"群众", dept:"开发生产部", role:"仪表班长",
    domain:["仪表维护"], projects:["现场回路梳理"], pool:"业务骨干", tags:[] },
  { id:"p27", name:"翁礼", age:34, gender:"男", political:"党员", dept:"开发生产部", role:"化学品工程师",
    domain:["药剂优化"], projects:["降凝剂切换试验","防蜡一体化"], pool:"业务骨干", tags:["降本增效"] },
  { id:"p28", name:"戴雨", age:39, gender:"女", political:"群众", dept:"工程工艺所", role:"设备选型工程师",
    domain:["设备选型"], projects:["泵选型复核"], pool:"业务骨干", tags:[] },
  { id:"p29", name:"莫寒", age:46, gender:"男", political:"党员", dept:"党委组织部", role:"组织主管",
    domain:["基层组织"], projects:["支部达标创建"], pool:"党建骨干", tags:["组织力"] },
  { id:"p30", name:"金珂", age:30, gender:"女", political:"群众", dept:"党群工作部", role:"团委干事",
    domain:["青年工作"], projects:["青年突击队"], pool:"党建骨干", tags:[] },

  // —— 业务骨干：销售/商务类（五花八门） ——
  { id:"p31", name:"何峥", age:37, gender:"男", political:"群众", dept:"开发生产部", role:"商务经理",
    domain:["商务谈判","定价策略"], projects:["FPSO 租赁商务谈判","供应商长协价格重谈","年度价格对冲方案设计"], pool:"业务骨干", tags:["谈判","定价"] },
  { id:"p32", name:"苗霖", age:30, gender:"女", political:"党员", dept:"财务资产部", role:"销售经理",
    domain:["国际招投标","客户拓展"], projects:["中东市场招标入围","拉美地区油田化学品打样与转化","海外框架协议签订"], pool:"业务骨干", tags:["招标","拓展"] },
  { id:"p33", name:"沈科", age:41, gender:"男", political:"群众", dept:"开发生产部", role:"渠道经理",
    domain:["渠道管理","代理体系"], projects:["区域代理商网络建设","联合销售激励方案","经销商信用评估模型"], pool:"业务骨干", tags:["渠道"] },
  { id:"p34", name:"袁岚", age:34, gender:"女", political:"预备党员", dept:"财务资产部", role:"招投标专员",
    domain:["投标管理","合规"], projects:["海上平台运维服务国际招标","全流程电子化投标模板","招投标合规培训"], pool:"业务骨干", tags:["合规","投标"] },
  { id:"p35", name:"邵辰", age:30, gender:"男", political:"群众", dept:"开发生产部", role:"市场开发专员",
    domain:["市场开拓","客户画像"], projects:["数字化营销落地","重点客户画像与ABM策略","技术日路演转化"], pool:"业务骨干", tags:["营销","转化"] },
  { id:"p36", name:"苏杭", age:39, gender:"女", political:"党员", dept:"财务资产部", role:"商务拓展经理",
    domain:["跨境结算","税费筹划"], projects:["关税减免方案谈判","贸易条款 Incoterms 优化","跨币种结算通道打通"], pool:"业务骨干", tags:["结算","筹划"] },
  { id:"p37", name:"谷越", age:33, gender:"男", political:"群众", dept:"开发生产部", role:"客户成功经理",
    domain:["售后与续约","满意度"], projects:["FPSO 运维续约包设计","SLA 绩效关联回款","关键客户满意度NPS提升"], pool:"业务骨干", tags:["续约","NPS"] },
  { id:"p38", name:"闻絮", age:32, gender:"女", political:"群众", dept:"财务资产部", role:"供应链金融专员",
    domain:["保理方案","回款加速"], projects:["供应链票据保理落地","回款周期缩短专项","高风险客户授信收紧机制"], pool:"业务骨干", tags:["回款","风控"] },
  { id:"p39", name:"林硕", age:45, gender:"男", political:"党员", dept:"开发生产部", role:"大客户经理",
    domain:["关键客户","方案定制"], projects:["深水气田整体服务包打包销售","跨部门联合投标项目群","年度最高客户折扣边界设定"], pool:"业务骨干", tags:["大客户","方案"] },
  { id:"p40", name:"江恬", age:30, gender:"女", political:"群众", dept:"财务资产部", role:"数据化销售专员",
    domain:["数据分析","线索评分"], projects:["商机线索评分模型","销售漏斗可视化","冷启动邮件 A/B 测试"], pool:"业务骨干", tags:["线索","漏斗"] },
];

/* —— 标签处理工具 —— */
function normalizeTag(t) {
  return String(t || "")
    .replace(/[\s\-_/··•.,，。!！?？:：;；~～]/g, "")
    .toLowerCase();
}
// 余弦近似：使用双字切分的Dice相似度，兼容中英混合
function bigrams(s) {
  const arr = [];
  for (let i = 0; i < s.length - 1; i++) arr.push(s.slice(i, i + 2));
  return arr;
}
function diceSim(a, b) {
  if (!a || !b) return 0;
  if (a === b) return 1;
  const A = bigrams(a);
  const B = bigrams(b);
  const setB = new Set(B);
  let inter = 0;
  for (const x of A) if (setB.has(x)) inter++;
  return (2 * inter) / (A.length + B.length || 1);
}
function mergeSimilarTags(tags, existing = []) {
  // 优先用已有标签池里的近似项替换
  const pool = Array.from(new Set(existing.filter(Boolean)));
  const result = [];
  for (const raw of tags) {
    const t = String(raw).trim();
    if (!t) continue;
    const nt = normalizeTag(t);
    // 查找池中可替代项
    let chosen = t;
    let best = 0;
    for (const p of pool) {
      const sim = diceSim(nt, normalizeTag(p));
      if (sim > best) { best = sim; chosen = p; }
    }
    // 与已选进行去重/合并：相似度阈值 0.6
    let dup = false;
    for (let i = 0; i < result.length; i++) {
      const r = result[i];
      const s = diceSim(normalizeTag(r), normalizeTag(chosen));
      if (s >= 0.6 || r.includes(chosen) || chosen.includes(r)) { dup = true; break; }
    }
    if (!dup) result.push(chosen);
  }
  return result;
}

/* —— LLM 标签生成 —— */
async function generateTagsWithSiliconFlow({
  apiKey,
  model = "deepseek-ai/DeepSeek-V3",
  endpoint = "https://api.siliconflow.com/v1/chat/completions",
  person,
}) {
  if (!apiKey) throw new Error("缺少 API Key");
  const content = `请基于以下信息，生成 4-6 个中文短标签（每个不超过6字），用于人才画像筛选：
姓名:${person.name}
部门:${person.dept}
岗位:${person.role}
专业领域:${person.domain.join("、")}
项目经历:${person.projects.join("、")}
要求：
1) 数量≤项目条目数，且上限为4个；
2) 同类/相近表述尽量合并为更通用的短词；
3) 以 JSON 数组返回标签，如 ["标签1","标签2"]，不要额外解释。
`;

  const resp = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey.trim?.() || apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: "你是一个人力画像标签助手。" },
        { role: "user", content },
      ],
      temperature: 0.2,
    }),
  });

  if (!resp.ok) throw new Error("请求失败：" + (await resp.text()));
  const data = await resp.json();
  const text = data.choices?.[0]?.message?.content?.trim() || "[]";
  try {
    const tags = JSON.parse(text);
    return Array.isArray(tags) ? tags : [];
  } catch {
    const match = text.match(/\[(.|\n)*\]/);
    if (match) { try { return JSON.parse(match[0]); } catch {} }
    return [];
  }
}

/* —— 智能导师推荐 —— */
async function recommendMentor({ apiKey, model = "deepseek-ai/DeepSeek-V3", endpoint = "https://api.siliconflow.com/v1/chat/completions", people, question }) {
  if (!apiKey) throw new Error("缺少 API Key");
  const roster = people.map(p => ({
    id: p.id, name: p.name, dept: p.dept, role: p.role, pool: p.pool,
    domain: p.domain, projects: p.projects, tags: p.tags
  }));
  const content = `我将提供人员名册，请根据“我的情况/我的需求”推荐最多3位适合作为我的导师。
名册(简表, JSON)：${JSON.stringify(roster)}
我的情况与需求：${question}
请给出最多3位推荐，按匹配度从高到低，返回 JSON 数组，每项包含：id,name,reason 三个字段，不要多余解释。`;

  const resp = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey.trim?.() || apiKey}` },
    body: JSON.stringify({ model, messages: [
      { role: "system", content: "你是企业内部的导师匹配顾问，擅长根据需求在人员名册中推荐合适导师。" },
      { role: "user", content }
    ], temperature: 0.1 })
  });
  if (!resp.ok) throw new Error("请求失败：" + (await resp.text()));
  const data = await resp.json();
  const text = data.choices?.[0]?.message?.content?.trim() || "[]";
  try {
    const arr = JSON.parse(text);
    return Array.isArray(arr) ? arr : [];
  } catch {
    const match = text.match(/\[(.|\n)*\]/);
    if (match) { try { return JSON.parse(match[0]); } catch {} }
    return [];
  }
}

/* —— 过滤排序 —— */
const DeptFilterBar = ({ q, setQ, dept, setDept, tag, setTag, sort, setSort }) => (
  <div className="flex flex-wrap items-center gap-2 mb-4">
    <input
      value={q}
      onChange={(e) => setQ(e.target.value)}
      placeholder="搜索姓名/部门/岗位/领域/项目"
      className="px-3 py-2 border rounded-xl w-64"
    />
    <select value={dept} onChange={(e) => setDept(e.target.value)} className="px-3 py-2 border rounded-xl">
      <option value="全部">全部部门</option>
      <option value="党委组织部">党委组织部</option>
      <option value="党群工作部">党群工作部</option>
      <option value="开发生产部">开发生产部</option>
      <option value="工程工艺所">工程工艺所</option>
      <option value="财务资产部">财务资产部</option>
    </select>
    <input value={tag} onChange={(e) => setTag(e.target.value)} placeholder="标签筛选（含即可）" className="px-3 py-2 border rounded-xl w-48"/>
    <select value={sort} onChange={(e) => setSort(e.target.value)} className="px-3 py-2 border rounded-xl">
      <option value="name">姓名</option>
      <option value="age">年龄</option>
      <option value="dept">部门</option>
    </select>
  </div>
);

const FilterBar = ({ q, setQ, pool, setPool, tag, setTag, sort, setSort }) => (
  <div className="flex flex-wrap items-center gap-2 mb-4">
    <input
      value={q}
      onChange={(e) => setQ(e.target.value)}
      placeholder="搜索姓名/部门/岗位/领域/项目"
      className="px-3 py-2 border rounded-xl w-64"
    />
    <select value={pool} onChange={(e) => setPool(e.target.value)} className="px-3 py-2 border rounded-xl">
      <option value="全部">全部</option>
      <option value="党建骨干">党建骨干</option>
      <option value="业务骨干">业务骨干</option>
    </select>
    <input value={tag} onChange={(e) => setTag(e.target.value)} placeholder="标签筛选（含即可）" className="px-3 py-2 border rounded-xl w-48"/>
    <select value={sort} onChange={(e) => setSort(e.target.value)} className="px-3 py-2 border rounded-xl">
      <option value="name">姓名</option>
      <option value="age">年龄</option>
      <option value="dept">部门</option>
    </select>
  </div>
);

const PersonCard = ({ p, onEdit, onGen }) => (
  <Card>
    <div className="group flex items-start justify-between gap-4">
      <div>
        <div className="text-lg font-semibold group-hover:text-indigo-600 transition">
          {p.name} <span className="text-slate-400 text-sm">· {p.gender} · {p.age}</span>
        </div>
        <div className="text-slate-500 text-sm mt-1">{p.political}｜{p.dept}｜{p.role}</div>
        <div className="mt-1">
          <span className={`inline-flex items-center px-2 py-0.5 text-xs rounded-full border ${p.pool === '党建骨干' ? 'border-emerald-300 text-emerald-600 bg-emerald-50' : 'border-amber-300 text-amber-600 bg-amber-50'}`}>
            {p.pool === '党建骨干' ? '党建专家' : '业务专家'}
          </span>
        </div>
        <div className="text-slate-500 text-sm mt-1">领域：{p.domain.join("、")}</div>
        <div className="text-slate-500 text-sm">项目：{p.projects.join("、")}</div>
        <div className="mt-2">
          {(p.tags || []).map((t, i) => <Pill key={i}>{t}</Pill>)}
        </div>
      </div>
      <div className="flex gap-2">
        <Button variant="ghost" onClick={() => onEdit(p)}>编辑</Button>
        <Button onClick={() => onGen(p)}>生成标签</Button>
      </div>
    </div>
    <MiniBars
      data={[
        { label: '项目数', value: (p.projects||[]).length, color: '#06b6d4' },
      ]}
    />
  </Card>
);

const Sidebar = ({ tab, setTab }) => (
  <div className="w-64 shrink-0 h-dvh glass p-5 sticky top-0 overflow-y-auto">
    <div className="text-lg font-semibold mb-4">双融双创 · 控制台</div>
    {[
      { id: "home", name: "首页" },
      { id: "party", name: "党建骨干库" },
      { id: "biz", name: "业务骨干库" },
      { id: "ops", name: "数据操作" },
    ].map((i) => (
      <button
        key={i.id}
        className={`sidebar-item ${tab === i.id ? "sidebar-item--active" : "sidebar-item--normal"}`}
        onClick={() => setTab(i.id)}
      >
        {i.name}
      </button>
    ))}
  </div>
);

export default function App() {
  const [people, setPeople] = useState(seedPeople);
  const [tab, setTab] = useState("home");
  const [q, setQ] = useState("");
  const [pool, setPool] = useState("全部");
  const [deptFilter, setDeptFilter] = useState("全部");
  const [tag, setTag] = useState("");
  const [sort, setSort] = useState("name");
  const [editing, setEditing] = useState(null);
  const [apiKey, setApiKey] = useState("sk-jvauwchmxgltnsfthxzzkxrvnohdmvtdrzmreacpcmmswdsl");
  const [model, setModel] = useState("deepseek-ai/DeepSeek-V3");
  const [busy, setBusy] = useState(false);
  const [mentorQ, setMentorQ] = useState("");
  const [mentorRes, setMentorRes] = useState([]);
  const [mentorBusy, setMentorBusy] = useState(false);

  const stats = useMemo(() => {
    const total = people.length;
    const party = people.filter((p) => p.pool === "党建骨干").length;
    const biz = people.filter((p) => p.pool === "业务骨干").length;
    const female = people.filter((p) => p.gender === "女").length;
    const male = people.filter((p) => p.gender === "男").length;
    const partyMember = people.filter((p) => p.political === "党员").length;
    return { total, party, biz, female, male, partyMember };
  }, [people]);

  const filtered = useMemo(() => {
    let arr = [...people];
    if (pool !== "全部") arr = arr.filter((p) => p.pool === pool);
    if (q) {
      const k = q.trim();
      arr = arr.filter((p) =>
        [p.name, p.dept, p.role, ...(p.domain||[]), ...(p.projects||[])].join("|").includes(k)
      );
    }
    if (tag) arr = arr.filter((p) => (p.tags||[]).some((t) => t.includes(tag)));
    if (deptFilter !== "全部") arr = arr.filter((p) => p.dept === deptFilter);
    arr.sort((a, b) => (sort === "age" ? a.age - b.age : String(a[sort]||"").localeCompare(String(b[sort]||""), "zh")));
    return arr;
  }, [people, q, pool, tag, sort, deptFilter]);

  const onSavePerson = (form) => {
    setPeople((prev) => prev.map((p) => (p.id === form.id ? { ...p, ...form } : p)));
    setEditing(null);
  };

  const onGenerate = async (person) => {
    try {
      setBusy(true);
      const tags = await generateTagsWithSiliconFlow({ apiKey, model, person });
      // 构造已有标签池（便于复用相近标签）
      const existingPool = Array.from(new Set(people.flatMap(x => x.tags || [])));
      let merged = mergeSimilarTags(tags, existingPool);
      const maxTags = Math.min((person.projects || []).length, 6);
      if (merged.length > maxTags) merged = merged.slice(0, Math.max(0, maxTags));
      // 如果模型返回为空或被全部合并掉，尝试用项目名提取2-3个默认标签
      if (!merged.length) {
        merged = (person.projects || []).slice(0, 3).map(p => String(p).replace(/【.*?】/g, '').replace(/[\s]/g, '')).filter(Boolean);
      }
      if (!merged.length) return alert("未生成到可用标签，请检查模型/Key/配额。");
      setPeople((prev) => prev.map((p) => (p.id === person.id ? { ...p, tags: merged } : p)));
    } catch (e) {
      alert(e.message);
    } finally {
      setBusy(false);
    }
  };

  const onAskMentor = async () => {
    if (!mentorQ.trim()) return alert("请先描述你的情况与需求");
    try {
      setMentorBusy(true);
      const res = await recommendMentor({ apiKey, model, people, question: mentorQ });
      setMentorRes(res.slice(0, 3));
    } catch (e) {
      alert(e.message);
    } finally {
      setMentorBusy(false);
    }
  };

  return (
    <div className="h-dvh app-gradient-bg text-slate-800 flex">
      <Sidebar tab={tab} setTab={setTab} />

      <div className="flex-1 p-6 space-y-6">
        <header className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">“双骨干库”演示 · 青年人才画像</h1>
          <div className="flex items-center gap-2">
            <input className="px-3 py-2 border rounded-xl w-64" placeholder="SILICONFLOW_API_KEY" value={apiKey} onChange={(e)=>setApiKey(e.target.value)} />
            <input className="px-3 py-2 border rounded-xl w-56" value={model} onChange={(e)=>setModel(e.target.value)} />
            <Button variant="ghost" onClick={()=>navigator.clipboard?.writeText(model)}>复制模型名</Button>
          </div>
        </header>

        {tab === "home" && (
          <div className="space-y-6">
            <div className="grid grid-cols-3 gap-5">
              <Stat title="总人数" value={stats.total} />
              <Stat title="党建骨干" value={stats.party} />
              <Stat title="业务骨干" value={stats.biz} />
            </div>
            <div className="grid grid-cols-3 gap-5">
              <Stat title="男比例" value={`${Math.round((stats.male / stats.total) * 100)}%`} sub={`${stats.male} 人`} />
              <Stat title="女比例" value={`${Math.round((stats.female / stats.total) * 100)}%`} sub={`${stats.female} 人`} />
              <Stat title="党员比例" value={`${Math.round((stats.partyMember / stats.total) * 100)}%`} sub={`${stats.partyMember} 人`} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <div className="text-sm font-medium text-slate-600">部门分布</div>
                <MiniDonut
                  segments={(function(){
                    const palette = ['#6366f1','#06b6d4','#10b981','#f59e0b','#ef4444','#8b5cf6','#14b8a6','#84cc16'];
                    const groups = {};
                    people.forEach(p => { groups[p.dept] = (groups[p.dept]||0)+1; });
                    const labels = Object.keys(groups);
                    return labels.map((label, i) => ({ label, value: groups[label], color: palette[i % palette.length] }));
                  })()}
                />
              </Card>
              <Card>
                <div className="text-sm font-medium text-slate-600">骨干库占比</div>
                <MiniDonut
                  segments={[
                    { label: '党建骨干', value: stats.party, color: '#10b981' },
                    { label: '业务骨干', value: stats.biz, color: '#f59e0b' },
                  ]}
                />
              </Card>
              <Card>
                <div className="text-sm font-medium text-slate-600">年龄结构</div>
                <MiniBars
                  data={(function(){
                    const b20 = people.filter(p=>p.age<30).length;
                    const b30 = people.filter(p=>p.age>=30 && p.age<40).length;
                    const b40 = people.filter(p=>p.age>=40 && p.age<50).length;
                    const b50 = people.filter(p=>p.age>=50).length;
                    return [
                      { label: '<30', value: b20, color: '#60a5fa' },
                      { label: '30-39', value: b30, color: '#34d399' },
                      { label: '40-49', value: b40, color: '#fbbf24' },
                      { label: '50+', value: b50, color: '#f472b6' },
                    ];
                  })()}
                />
              </Card>
            </div>
            <Card>
              <div className="space-y-3">
                <div className="text-sm font-medium text-slate-700">智能导师匹配（自然语言）</div>
                <textarea
                  className="px-3 py-2 border rounded-xl w-full h-28 overflow-y-auto"
                  placeholder="用自然语言描述你的情况与诉求，如：我是新入职生产运行工程师，想找在深水井控和设备可靠性方面有经验的导师，最好在开发生产部。"
                  value={mentorQ}
                  onChange={(e)=>setMentorQ(e.target.value)}
                />
                <div className="flex items-center gap-2">
                  <Button onClick={onAskMentor} disabled={mentorBusy}>智能推荐导师</Button>
                  {mentorBusy && <span className="text-slate-500 text-sm">正在分析与匹配…</span>}
                </div>
                {mentorRes?.length > 0 && (
                  <div className="mt-2 space-y-2">
                    {mentorRes.map((r, i) => {
                      const p = people.find(x => x.id === r.id || x.name === r.name);
                      return (
                        <div key={i} className="p-3 rounded-xl border flex items-start justify-between gap-3">
                          <div>
                            <div className="font-medium">{p?.name || r.name} <span className="text-slate-400 text-xs">{p ? `· ${p.dept} · ${p.role}` : ''}</span></div>
                            <div className="text-xs text-slate-500 mt-1 leading-relaxed">{r.reason}</div>
                          </div>
                          {p && (
                            <Button variant="ghost" onClick={() => { setQ(p.name); setDeptFilter("全部"); setTab(p.pool === '党建骨干' ? 'party' : 'biz'); }}>去骨干库查看</Button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </Card>

          </div>
        )}

        {(tab === "party" || tab === "biz") && (
          <div>
            <DeptFilterBar q={q} setQ={setQ} dept={deptFilter} setDept={setDeptFilter} tag={tag} setTag={setTag} sort={sort} setSort={setSort} />
            <div className="grid grid-cols-3 gap-6">
              {filtered
                .filter((p) => p.pool === (tab === "party" ? "党建骨干" : "业务骨干"))
                .map((p) => (
                  <PersonCard key={p.id} p={p} onEdit={setEditing} onGen={onGenerate} />
                ))}
            </div>
          </div>
        )}

        {tab === "ops" && (
          <div className="space-y-4">
            <FilterBar q={q} setQ={setQ} pool={pool} setPool={setPool} tag={tag} setTag={setTag} sort={sort} setSort={setSort} />
            <div className="grid grid-cols-3 gap-6">
              {filtered.map((p) => (
                <PersonCard key={p.id} p={p} onEdit={setEditing} onGen={onGenerate} />
              ))}
            </div>
          </div>
        )}

        {busy && (
          <div className="fixed bottom-4 right-4">
            <Button>正在调用模型生成标签…</Button>
          </div>
        )}
      </div>

      {/* 编辑抽屉 */}
      {editing && (
        <div className="fixed inset-0 bg-black/30 flex justify-end">
          <div className="w-[520px] h-full bg-white p-6 overflow-auto glass">
            <div className="flex items-center justify-between mb-4">
              <div className="text-lg font-semibold">编辑：{editing.name}</div>
              <Button variant="ghost" onClick={() => setEditing(null)}>关闭</Button>
            </div>
            <Editor person={editing} onCancel={() => setEditing(null)} onSave={(form)=>{ onSavePerson(form); }} />
          </div>
        </div>
      )}
    </div>
  );
}

function Editor({ person, onSave, onCancel }) {
  const [form, setForm] = useState({ ...person });
  const upd = (k, v) => setForm((s) => ({ ...s, [k]: v }));
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <Field label="姓名" value={form.name} onChange={(v)=>upd("name", v)} />
        <Field label="性别" value={form.gender} onChange={(v)=>upd("gender", v)} />
        <Field label="年龄" value={String(form.age)} onChange={(v)=>upd("age", Number(v)||0)} />
        <label className="block">
          <div className="text-sm text-slate-500 mb-1">政治面貌</div>
          <select className="px-3 py-2 border rounded-xl w-full" value={form.political} onChange={(e)=>upd('political', e.target.value)}>
            <option value="党员">党员</option>
            <option value="预备党员">预备党员</option>
            <option value="群众">群众</option>
          </select>
        </label>
        <label className="block">
          <div className="text-sm text-slate-500 mb-1">部门</div>
          <select className="px-3 py-2 border rounded-xl w-full" value={form.dept} onChange={(e)=>upd('dept', e.target.value)}>
            <option value="党委组织部">党委组织部</option>
            <option value="党群工作部">党群工作部</option>
            <option value="开发生产部">开发生产部</option>
            <option value="工程工艺所">工程工艺所</option>
            <option value="财务资产部">财务资产部</option>
          </select>
        </label>
        <Field label="岗位" value={form.role} onChange={(v)=>upd("role", v)} />
        <label className="block">
          <div className="text-sm text-slate-500 mb-1">骨干类别</div>
          <select className="px-3 py-2 border rounded-xl w-full" value={form.pool} onChange={(e)=>upd('pool', e.target.value)}>
            <option value="党建骨干">党建骨干</option>
            <option value="业务骨干">业务骨干</option>
          </select>
        </label>
      </div>
      <label className="block">
        <div className="text-sm text-slate-500 mb-1">专业领域（回车分隔）</div>
        <textarea className="px-3 py-2 border rounded-xl w-full h-28 overflow-y-auto" value={(form.domain||[]).join("\n")} onChange={(e)=>upd('domain', e.target.value.split(/\n+/).map(s=>s.trim()).filter(Boolean))} />
      </label>
      <label className="block">
        <div className="text-sm text-slate-500 mb-1">项目经历（回车分隔）</div>
        <textarea className="px-3 py-2 border rounded-xl w-full h-28 overflow-y-auto" value={(form.projects||[]).join("\n")} onChange={(e)=>upd('projects', e.target.value.split(/\n+/).map(s=>s.trim()).filter(Boolean))} />
      </label>

      <div>
        <div className="text-sm text-slate-500 mb-1">标签：</div>
        <div className="flex flex-wrap gap-2">
          {(form.tags||[]).map((t, i) => (<Pill key={i}>{t}</Pill>))}
        </div>
      </div>

      <div className="flex gap-2 mt-4">
        <Button onClick={() => onSave(form)}>保存</Button>
        <Button variant="ghost" onClick={onCancel}>取消</Button>
      </div>
    </div>
  );
}

function Field({ label, value, onChange }) {
  return (
    <label className="block">
      <div className="text-sm text-slate-500 mb-1">{label}</div>
      <input className="px-3 py-2 border rounded-xl w-full" value={value ?? ""} onChange={(e)=>onChange(e.target.value)} />
    </label>
  );
}