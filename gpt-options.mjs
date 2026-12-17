// 只把本机 Codex 的 GPT 名称和推理档位传给页面。登录信息和其他配置留在本机。
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { readJsonSafe } from './config.mjs';

const isGpt = name => typeof name==='string' && /^gpt-[a-z0-9][a-z0-9._-]{0,95}$/i.test(name);
const levels = new Set(['none','minimal','low','medium','high','xhigh','max','ultra','persistent']);

function preferences(home) {
  const result={};
  try {
    for (const line of fs.readFileSync(path.join(home,'config.toml'),'utf8').split(/\r?\n/)) {
      if (/^\s*\[/.test(line)) break;
      const pair=line.match(/^\s*(model|model_reasoning_effort)\s*=\s*(["'])([^"']+)\2\s*(?:#.*)?$/);
      if (pair) result[pair[1]]=pair[3];
    }
  } catch { /* 没有本机偏好时仍允许使用已缓存的模型 */ }
  return result;
}

export function gptOptions(runtime, home=process.env.CODEX_HOME || path.join(os.homedir(),'.codex')) {
  if (runtime.info.id!=='codex') return null;
  const prefs=preferences(home);
  const model=runtime.info.model || prefs.model || '';
  if (model && !isGpt(model)) return null;
  const cache=readJsonSafe(path.join(home,'models_cache.json'));
  const models=[];
  for (const item of Array.isArray(cache?.models) ? cache.models : []) {
    if (item?.visibility!=='list' || !isGpt(item.slug) || !Array.isArray(item.supported_reasoning_levels)) continue;
    const allowed=[...new Set(item.supported_reasoning_levels.map(x=>x?.effort).filter(x=>levels.has(x)))];
    if (!allowed.length) continue;
    models.push({id:item.slug,levels:allowed,defaultEffort:allowed.includes(item.default_reasoning_level)?item.default_reasoning_level:''});
  }
  const effort=runtime.info.effort || prefs.model_reasoning_effort || '';
  if (!models.length && model && !cache?.models?.length) {
    const fallback=['low','medium','high'];
    if (levels.has(effort) && !fallback.includes(effort)) fallback.push(effort);
    models.push({id:model,levels:fallback,defaultEffort:''});
  }
  if (!models.length) return null;
  const current=models.find(m=>m.id===model);
  return {model,effort:levels.has(effort)?effort:current?.defaultEffort || '',models};
}

// 每次调用单独传入选择，另一个标签页和已经生成中的回答不受影响。
export function selectGpt(runtime, options, selection) {
  if (selection==null) return runtime;
  const item=options?.models.find(m=>m.id===selection.model);
  if (runtime.info.id!=='codex' || !item?.levels.includes(selection.effort)) return null;
  const args={model:item.id,effort:selection.effort};
  return {...runtime,info:{...runtime.info,...args},agentCfg:{...runtime.agentCfg,...args}};
}
