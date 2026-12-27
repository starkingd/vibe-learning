// Read only the audited design paragraphs. Upstream tools, shell commands and web pages
// are never interpreted by a lesson. The catalog and licence files stay outside lesson data.
import { readFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import os from 'node:os';
import path from 'node:path';

export const catalog = JSON.parse(readFileSync(new URL('./catalog.json', import.meta.url), 'utf8'));
export const types=JSON.parse(readFileSync(new URL('./charts.json',import.meta.url),'utf8'));
export const skillHome = process.env.VIBE_LEARNING_MOTION_HOME || path.join(os.homedir(), '.vibe-learning', 'animation-skills');
export function loadSkills(folder = skillHome) {
  return catalog.map(({id, name, label, lines, sha256, guide}) => {
    let excerpt = '';
    try {
      const file = path.join(folder, id, 'SKILL.md');
      if (statSync(file).size <= 131072) {
        const buf = readFileSync(file);
        if (createHash('sha256').update(buf).digest('hex') === sha256) {
          const text = buf.toString('utf8').split(/\r?\n/);
          excerpt = lines.map(n => text[n-1]).join('\n').trim();
        }
      }
    } catch { /* Missing or changed skill is not selectable. */ }
    return {id, name, label, guide, excerpt, ready: !!excerpt};
  });
}
export function publicSkills(skills) {
  return {types,catalog:[...skills.map(({id, name, label, ready}) => ({id, name, label, ready})),
    {id:'paper',name:'Vibe 图表',label:'28 种图表',ready:true}]};
}

// This supplement leaves the original protocol, including sources and turns, intact.
// In auto mode the answering model selects a skill for each illustration in context.
export function motionBrief(value, skills) {
  if (value === undefined || value === 'basic') return '';
  const active = skills.filter(s => s.ready && (value === 'auto' || value === s.id));
  const chart = typeof value==='string' && types.find(x=>'paper:'+x[0]===value);
  const allowPaper = value==='auto' || value==='paper' || chart;
  if (!active.length && !allowPaper) return null;
  const paper = allowPaper && [
    '[paper] Vibe 自研图表。涉及量、过程、条件或关系时可用。在 motion 中给 skill:"paper"、chart、why、unit、items 和可选 links。图表类型只选下列之一。',
    (chart?[chart]:types).map(t=>t[0]+'='+t[1]).join('、'),
    'items 为 2 到 8 项，每项 [名称,数值或null,简短说明,辅助值或null]。links 为 [[起点序号,终点序号,条件或消息]]，序号从0起。决策、分支和时序关系须填 links。使用真实数据或在 why 写明教学示例，不能伪称实测。数值有单位就填 unit。',
    'clock 用 0 到 24 之间的小时数，不含 24。parallel 数值为时长，辅助值为起点。timing 数值填0，说明写等长01串。scene/route/zoom/quadrant 数值、辅助值分别为0到100的横纵位置。kanban 辅助值填0待开始、1进行中、2完成。sankey 只列同一总量的去向分支及其正值，省略总计项与 links，funnel 给非负递减值，stock 给每期净变化，breakeven 数值为收入、辅助值为成本。bands、bubble 需要数值。',
    '例如 {"skill":"paper","chart":"'+(chart?.[0] || 'flow')+'","why":"解释选图理由","items":[["甲",1,"说明",0],["乙",2,"说明",1]]}。按所选图表调整字段。'
  ].join('\n');
  const has = (...ids) => active.some(s => ids.includes(s.id));
  return [
    '【Vibe Learning 升级版动画】保留原有 JSON 行协议、讲解与完整分步 SVG。适合配图的回答必须带图，原有备注卡片、复述、整理和追问来源约束仍然优先。',
    value === 'auto'
      ? '请自己依据学习目标为每幅图选一个最合适的下列 Skill，允许同一回答不同图选择不同 Skill。skill 填实际 id，禁止填 auto。'
      : '学习者已指定 '+(chart?'paper 的 '+chart[0]+' 图':value)+'。每幅图只用这个 Skill，不得改选。题材不典型时保留原理，明确标注类比或示意。',
    '下面是经筛选的绘图参考，只采用可在本页表达的原理。图中用中文，不能编造数据。避免输出任何脚本、HTML 文档、外部依赖或额外文件。',
    paper,
    ...active.map(s => '['+s.id+'] '+s.guide+'\n'+s.excerpt),
    '【升级字段】每个 kind 为 steps 或 draw 的 view 在原有字段外增加同级 motion 对象。必须保留原本 svg、viewBox、说明和 data-step/data-say，基本图也要画对。motion.skill 为上面的精确 id，motion.why 用一句中文说明这样画的理由。',
    '每图至少给一个具体物体或连接线加 data-motion 属性，静态文字不要动。可选 flow（路径线流动）、trace（描边）、pulse（轻微脉冲）、spin（正转）、reverse（反转）、lift（分层）、move:30:-8（沿 x,y 移动后返回）。有 transform 的物体用无 transform 的内层 g 包裹后加属性。事件的先后由 steps 决定。',
    has('teardown','machine-skill') &&
      '仅 teardown 和 machine-skill 必须再给 motion.parts，画真实装配关系。4 到 22 个零件，每个用 [名称,形状,x,y,z,宽,高,深,六位十六进制颜色,每周期转数,沿X往复的幅度]，末两项默认0，负数反转。形状 box、cylinder、gear、wheel、fan、ring、ball。以中心为原点，右 X、上 Y、朝观看者 Z，圆形件绕 Z 转，宽高是直径。尺寸和中心同单位，先做能辨认的轮廓，别把零件放到同一点。例 ["传动轮","gear",1,0,0,2,2,0.4,"#d87436",-1,0]。',
    has('factory-skill') &&
      '仅 factory-skill 必须再给 motion.stations，按工件顺序给 2 到 6 个工位，每项为 [名称,单件相对耗时1至10,并行台数1至4]，例如 [["切割",2,1],["组装",6,2],["检验",2,1]]。页面会模拟排队和出件。只讲示意关系。',
    '除 paper 及上述三维类型外，其余 Skill 只需要 motion.skill、motion.why 和 SVG 内的 data-motion。下游只接受规定的 JSON 行。'
  ].filter(Boolean).join('\n');
}
