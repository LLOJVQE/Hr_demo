// Quick Demo: 双融双创 · 骨干库 & 标签生成（SiliconFlow · Kimi）
// 使用说明：
// 1) 将 SILICONFLOW_API_KEY 放到 .env 或直接在浏览器里填入输入框。
// 2) 默认使用 OpenAI 兼容 Chat Completions 接口（https://api.siliconflow.cn/v1/chat/completions）。
// 3) 仅演示前端：数据保存在内存；可改为后端 API/DB。
// 4) 侧栏：主页、党建骨干库、业务骨干库、数据操作。卡片支持筛选/排序；主页展示统计看板。
// 5) “生成标签”会根据部门/岗位/项目经历，调用大模型给出若干标签，落库后可用于筛选。

import React, { useMemo, useState } from "react";

// —— 轻量样式（Tailwind） ——
const Pill = ({ children }) => (
  <span className="inline-flex items-center rounded-full px-2 py-0.5 text-xs bg-slate-100 border border-slate-200 mr-1 mb-1">
    {children}
  </span>
);

const Stat = ({ title, value, sub }) => (
  <div className="flex flex-col justify-between rounded-2xl border p-4 shadow-sm bg-white">
    <div className="text-slate-500 text-sm">{title}</div>
    <div className="text-3xl font-semibold mt-1">{value}</div>
    {sub && <div className="text-xs text-slate-400 mt-1">{sub}</div>}
  </div>
);

const Card = ({ children }) => (
  <div className="rounded-2xl border p-4 shadow-sm bg-white hover:shadow-md transition-shadow">{children}</div>
);

const Button = ({ children, onClick, variant = "primary", disabled }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`px-3 py-2 rounded-xl text-sm font-medium border transition active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed 
      ${
        variant === "primary"
          ? "bg-indigo-600 text-white border-indigo-600 hover:bg-indigo-700"
          : variant === "ghost"
          ? "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
          : "bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700"
      }`}
  >
    {children}
  </button>
);

// —— Demo 数据 ——
const seedPeople = [
  {
    id: "p1",
    name: "张岚",
    age: 33,
    gender: "女",
    political: "党员",
    dept: "生产运行部",
    role: "工艺工程师",
    domain: ["工艺优化", "HSE"],
    projects: ["海上平台节能改造", "装置达标提效"],
    pool: "党建骨干",
    tags: ["党务示范", "融合推进"],
  },
  {
    id: "p2",
    name: "李昂",
    age: 36,
    gender: "男",
    political: "群众",
    dept: "工程技术部",
    role: "钻完井专家",
    domain: ["深水钻井", "井控"],
    projects: ["BMC-33 钻井一体化", "深水井控优化"],
    pool: "业务骨干",
    tags: ["深水作业", "风险控制"],
  },
  {
    id: "p3",
    name: "王一帆",
    age: 29,
    gender: "男",
    political: "党员",
    dept: "投资管理部",
    role: "经济评价专员",
    domain: ["项目经济性", "税制差异"],
    projects: ["盐下油田经济评价", "汇率敏感性分析"],
    pool: "业务骨干",
    tags: ["模型搭建", "数据治理"],
  },
  {
    id: "p4",
    name: "赵宁",
    age: 31,
    gender: "女",
    political: "党员",
    dept: "党群工作部",
    role: "组织干事",
    domain: ["组织建设", "青年培养"],
    projects: ["青创赛组织", "党员责任区建设"],
    pool: "党建骨干",
    tags: ["三基固本", "导师培育"],
  },
];

// —— LLM 标签生成 ——
async function generateTagsWithSiliconFlow({
  apiKey,
  model = "moonshot-v1-32k", // 可改：如 Moonshot/Kimi 或其他可用模型
  endpoint = "https://api.siliconflow.cn/v1/chat/completions",
  person,
}) {
  if (!apiKey) throw new Error("缺少 API Key");
  const content = `请基于以下信息，生成 4-6 个中文短标签（每个不超过6字），用于人才画像筛选：\n姓名:${person.name}\n部门:${person.dept}\n岗位:${person.role}\n专业领域:${person.domain.join("、")}\n项目经历:${person.projects.join("、")}\n要求：以 JSON 数组返回标签，如 ["标签1","标签2"]，不要额外解释。`;

  const resp = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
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
    // 容错：若不是纯 JSON，则尝试提取 [] 段落
    const match = text.match(/\[(.|\n)*\]/);
    if (match) {
      try { return JSON.parse(match[0]); } catch {}
    }
    return [];
  }
}

// —— 过滤排序 ——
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
    <div className="flex items-start justify-between gap-4">
      <div>
        <div className="text-lg font-semibold">{p.name} <span className="text-slate-400 text-sm">· {p.gender} · {p.age}</span></div>
        <div className="text-slate-500 text-sm mt-1">{p.political}｜{p.dept}｜{p.role}</div>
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
  </Card>
);

const Sidebar = ({ tab, setTab }) => (
  <div className="w-60 shrink-0 h-full border-r bg-white/80 backdrop-blur p-4">
    <div className="text-lg font-semibold mb-4">双融双创 · 控制台</div>
    {[
      { id: "home", name: "首页" },
      { id: "party", name: "党建骨干库" },
      { id: "biz", name: "业务骨干库" },
      { id: "ops", name: "数据操作" },
    ].map((i) => (
      <button
        key={i.id}
        className={`w-full text-left px-3 py-2 rounded-xl mb-1 border ${
          tab === i.id ? "bg-indigo-600 text-white border-indigo-600" : "bg-white hover:bg-slate-50"
        }`}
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
  const [tag, setTag] = useState("");
  const [sort, setSort] = useState("name");
  const [editing, setEditing] = useState(null);
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState("moonshot-v1-32k");
  const [busy, setBusy] = useState(false);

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
      arr = arr.filter((p) => [p.name, p.dept, p.role, ...(p.domain||[]), ...(p.projects||[])].join("|").includes(k));
    }
    if (tag) {
      arr = arr.filter((p) => (p.tags||[]).some((t) => t.includes(tag)));
    }
    arr.sort((a, b) => {
      if (sort === "age") return a.age - b.age;
      return String(a[sort] || "").localeCompare(String(b[sort] || ""), "zh");
    });
    return arr;
  }, [people, q, pool, tag, sort]);

  const onSavePerson = (form) => {
    setPeople((prev) => prev.map((p) => (p.id === form.id ? { ...p, ...form } : p)));
    setEditing(null);
  };

  const onGenerate = async (person) => {
    try {
      setBusy(true);
      const tags = await generateTagsWithSiliconFlow({ apiKey, model, person });
      if (!tags.length) return alert("未生成到可用标签，请检查模型/Key/配额。");
      setPeople((prev) => prev.map((p) => (p.id === person.id ? { ...p, tags } : p)));
    } catch (e) {
      alert(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="h-full min-h-screen bg-slate-50 text-slate-800 flex">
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
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <Stat title="总人数" value={stats.total} />
              <Stat title="党建骨干" value={stats.party} />
              <Stat title="业务骨干" value={stats.biz} />
              <Stat title="男比例" value={`${Math.round((stats.male / stats.total) * 100)}%`} sub={`${stats.male} 人`} />
              <Stat title="女比例" value={`${Math.round((stats.female / stats.total) * 100)}%`} sub={`${stats.female} 人`} />
              <Stat title="党员比例" value={`${Math.round((stats.partyMember / stats.total) * 100)}%`} sub={`${stats.partyMember} 人`} />
            </div>
            <Card>
              <div className="text-sm text-slate-600">
                左侧选择“党建骨干库 / 业务骨干库”查看卡片、筛选排序；在“数据操作”中可编辑人员信息并调用大模型生成标签。
              </div>
            </Card>
          </div>
        )}

        {(tab === "party" || tab === "biz") && (
          <div>
            <FilterBar q={q} setQ={setQ} pool={tab === "party" ? "党建骨干" : "业务骨干"} setPool={()=>{}} tag={tag} setTag={setTag} sort={sort} setSort={setSort} />
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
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
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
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
          <div className="w-[520px] h-full bg-white p-6 overflow-auto">
            <div className="flex items-center justify-between mb-4">
              <div className="text-lg font-semibold">编辑：{editing.name}</div>
              <Button variant="ghost" onClick={() => setEditing(null)}>关闭</Button>
            </div>
            <Editor person={editing} onCancel={() => setEditing(null)} onSave={onSavePerson} />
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
        <Field label="政治面貌" value={form.political} onChange={(v)=>upd("political", v)} />
        <Field label="部门" value={form.dept} onChange={(v)=>upd("dept", v)} />
        <Field label="岗位" value={form.role} onChange={(v)=>upd("role", v)} />
        <Field label="人才库" value={form.pool} onChange={(v)=>upd("pool", v)} />
      </div>
      <Field label="专业领域（逗号分隔）" value={(form.domain||[]).join(",")} onChange={(v)=>upd("domain", v.split(",").map(s=>s.trim()).filter(Boolean))} />
      <Field label="项目经历（逗号分隔）" value={(form.projects||[]).join(",")} onChange={(v)=>upd("projects", v.split(",").map(s=>s.trim()).filter(Boolean))} />

      <div>
        <div className="text-sm text-slate-500 mb-1">标签：</div>
        <div className="flex flex-wrap gap-2">
          {(form.tags||[]).map((t, i) => (
            <Pill key={i}>{t}</Pill>
          ))}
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
