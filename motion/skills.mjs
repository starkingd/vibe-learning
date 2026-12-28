import { readFileSync } from 'node:fs';
export {catalog,skillHome,loadSkills} from './package.mjs';
export const types=JSON.parse(readFileSync(new URL('./charts.json',import.meta.url),'utf8'));
const local=[
  ['trace','追因果','过程与对照'],['stack','拆结构','分层与装配'],['flow','看流量','产能与积压']
].map(([id,name,label])=>({id,name,label,ready:true,local:true,
    guide:readFileSync(new URL('./lessons/'+id+'/SKILL.md',import.meta.url),'utf8')}));
export function publicSkills(skills) {
  return {types,catalog:[...local.map(({guide,...entry})=>entry),...skills.map(({id, name, label, ready, example}) => ({id, name, label, ready, example})),
    {id:'paper',name:'Vibe 图表',label:'28 种图表',ready:true}]};
}

// This supplement leaves the original protocol, including sources and turns, intact.
// In auto mode the answering model selects a skill for each illustration in context.
export function motionBrief(value, skills) {
  if (value === undefined || value === 'basic') return '';
  const choices=local.filter(s=>value==='auto'||value===s.id);
  if(choices.length)return [
    '【升级动画】讲解、SVG 和动画数据一起生成，保持原回答协议，不输出动画代码。每个 draw、steps 图块按主题附一个同级 motion 对象。服从原有配图与备注约束。画面要直接回答问题和讲解中的关键判断。比较时交互只改变关键条件，具体展示结果。保留原题对象、数值、单位与不确定性，禁用样例代替原题。',
    value==='auto'?'每图仅从 trace、stack、flow 选择一种。原理与变化选 trace，部件关系选 stack，串行吞吐量数据选 flow。':'仅使用 '+value+'。',
    '每组 items 有 2 到 6 项，名称简短，文字用中文，why 可写一句明确的操作提示，避免写死会随操作变化的读数。',
    ...choices.map(s=>s.guide)
  ].join('\n');
  const active = skills.filter(s => s.ready && value === s.id);
  const chart = typeof value==='string' && types.find(x=>'paper:'+x[0]===value);
  const allowPaper = value==='paper' || chart;
  if (!active.length && !allowPaper) return null;
  const paper = allowPaper && [
    '[paper] Vibe 自研图表。涉及量、过程、条件或关系时可用。在 motion 中给 skill:"paper"、chart、why、unit、items 和可选 links。图表类型只选下列之一。',
    (chart?[chart]:types).map(t=>t[0]+'='+t[1]).join('、'),
    'items 为 2 到 8 项，每项 [名称,数值或null,简短说明,辅助值或null]。links 为 [[起点序号,终点序号,条件或消息]]，序号从0起。决策、分支和时序关系须填 links。使用真实数据或在 why 写明教学示例，不能伪称实测。数值有单位就填 unit。',
    'clock 用 0 到 24 之间的小时数，不含 24。parallel 数值为时长，辅助值为起点。timing 数值填0，说明写等长01串。scene/route/zoom/quadrant 数值、辅助值分别为0到100的横纵位置。kanban 辅助值填0待开始、1进行中、2完成。sankey 只列同一总量的去向分支及其正值，省略总计项与 links，funnel 给非负递减值，stock 给每期净变化，breakeven 数值为收入、辅助值为成本。bands、bubble 需要数值。',
    '例如 {"skill":"paper","chart":"'+(chart?.[0] || 'flow')+'","why":"解释选图理由","items":[["甲",1,"说明",0],["乙",2,"说明",1]]}。按所选图表调整字段。'
  ].join('\n');
  return [
    '【Vibe Learning 升级版动画 · 分镜】保留原有 JSON 行格式、讲解与可独立阅读的 SVG，完整主动画随后由专门的原版 Skill 生成。适合配图必须带图。备注、复述等原有约束仍然优先。',
    '先提炼本题问的结果和造成差异的关键变量，画面的变化要直接回答问题。只能用指定的 '+(chart?'paper 的 '+chart[0]:value)+'，不得改选。',
    ...active.map(s=>'['+s.id+'] '+s.guide),
    paper,
    '每个 draw 或 steps 的 view 必须另加同级 motion 对象。用原版时给出 {"skill":"指定 id","why":"选用理由","brief":"独立的制作要求，保留本题对象、要解释的因果、具体数据和单位、动作先后、交互和观察重点","type":"可选的绘图类型英文名"}。不要把源码放进回答，不用 parts、stations 或 data-motion。只在 paper 时按上面图表数据协议。'
  ].filter(Boolean).join('\n');
}
