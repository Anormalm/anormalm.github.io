import {TASKS, VARIANTS, escapeHTML as esc, percent, selectRecords, summarize, csv} from './leaderboard-core.js';


const paths = {
  hard: 'data/hard-v1/leaderboard.json',
  pilot: 'data/family-pilot/leaderboard.json',
  budget: 'downloads/calibration-v1/summary.json',
  ordering: 'downloads/ordering-panel-v1/summary.json',
};
const sources = new Map();
const $ = selector => document.querySelector(selector);

function source(key) {
  if (!sources.has(key)) {
    sources.set(key, fetch(paths[key]).then(response => {
      if (!response.ok) throw Error('Results unavailable');
      return response.json();
    }).catch(error => { sources.delete(key); throw error; }));
  }
  return sources.get(key);
}

// Keep the original graph as the denominator, including invalid outputs and cutoffs.
export function hardGrid(data, byTask, size = 'all', statistic = 'correct') {
  const keys = byTask ? data.tasks : data.variants;
  const labels = byTask ? TASKS : VARIANTS;
  const rows = data.models.map(model => {
    const records = selectRecords(data.records, {model:model.id, size});
    const cells = keys.map(key => {
      const group = records.filter(r => byTask ? r.task === key && r.variant === 'original' : r.variant === key);
      const count = group.filter(r => statistic === 'correct' ? r.correct : !r.correct && r.finish_reason === 'length').length;
      return [count,group.length];
    });
    return {id:model.id, name:model.name, cells, rank:records.filter(r=>r.variant==='original' && r.correct).length};
  });
  return {labels:keys.map(k=>labels[k]),rows:rows.sort((a,b)=>b.rank-a.rank || a.name.localeCompare(b.name))};
}

export function pilotGrid(data) {
  const rows = data.models.map(m => {
    const r = summarize(selectRecords(data.records,{model:m.id}));
    return {name:m.name, id:m.id, note:m.reused?'Reused reference':'',
      cells:[[r.counts.correct,r.returned],[m.original_correct,r.original.n],[r.counts.cutoff,r.returned],[r.returned,r.total]]};
  });
  rows.sort((a,b)=>b.cells[0][0]/b.cells[0][1]-a.cells[0][0]/a.cells[0][1] || a.name.localeCompare(b.name));
  return {labels:['Correct','Original correct','Cutoffs','Returned'],rows};
}

export function orderGrid(data) {
  const rows = data.configurations.filter(r=>r.status==='complete').map(r => ({
    id:r.snapshot,name:r.model,note:r.reused?'Reused reference':'',
    cells:[[r.bfs.exact,r.pairs],[r.frontier.exact,r.pairs],[r.bfs.cutoff,r.pairs],[r.frontier.cutoff,r.pairs]]
  }));
  rows.sort((a,b)=>b.cells[0][0]-a.cells[0][0] || b.cells[1][0]-a.cells[1][0] || a.name.localeCompare(b.name));
  return {labels:['BFS correct','Frontier correct','BFS cutoffs','Frontier cutoffs'],rows};
}

export function budgetGrid(data) {
  const names = {
    'deepseek/deepseek-v4.1-flash-1017':'DeepSeek V4.1 Flash',
    'minimax/minimax-m3.1-flash':'MiniMax M3.1 Flash',
    'inclusionai/ling-3.1-flash':'Ling 3.1 Flash',
    'ibm-granite/granite-4.2-8b':'Granite 4.2 8B'
  };
  const complete=data.models.filter(r=>r.expected_responses===96 && r.returned_responses===96 && r.original_accuracy.n===24);
  const rows=[];
  for(const a of complete.filter(r=>r.completion_cap===16384)){
    const b=complete.find(r=>r.completion_cap===32768 && r.model===a.model && r.endpoint===a.endpoint && r.precision===a.precision);
    if(!b)continue;
    const correct=r=>[Math.round(r.original_accuracy.value*r.original_accuracy.n),r.original_accuracy.n];
    const cutoff=r=>[r.counts.cutoff,r.returned_responses];
    rows.push({id:a.model,name:names[a.model]||a.model,note:a.endpoint,cells:[correct(a),correct(b),cutoff(a),cutoff(b)]});
  }
  return {labels:['16K correct','32K correct','16K cutoffs','32K cutoffs'],rows};
}

const views = {
  budget: {source:'budget',title:'Token budget',description:'At 32K tokens, all four models had fewer cutoffs and three got more original questions right. Accuracy covers 24 original graphs. Cutoffs cover all 96 prompts per limit. GLM returned only 1 of 192 responses and is excluded.',link:'calibration.html',action:'Full study'},
  experiments: {source:'hard',title:'Hard v1 by condition',description:'Across all 120 graphs, each of the five models scored lower and hit the token limit more often with degree-reversed names than when we repeated the original prompt.',link:'methodology.html#metrics',action:'How conditions work'},
  tasks: {source:'hard',title:'Hard v1 by task',description:'Each task has 20 original questions, split evenly between 32 and 64 nodes. Models appear in overall accuracy order for the selected graph size.',link:'methodology.html',action:'Task definitions'},
  pilot: {source:'pilot',title:'21-model pilot',description:'Six graphs, four naming conditions and 502 of 504 responses. Two Claude runs reuse earlier answers. Step had two provider errors. This pilot used a smaller token budget than Hard v1.',link:'pilot.html',action:'Full pilot'},
  ordering: {source:'ordering',title:'Edge order',description:'19 of 26 configurations completed both layouts on six graphs. Breadth-first order scored 66/114 and edge frontier scored 64/114. Qwen responses were reused.',link:'ordering.html',action:'Study and exclusions'}
};

function renderGrid(grid, key, statistic) {
  const head = grid.labels.map(label=>`<th scope="col">${esc(label)}</th>`).join('');
  const body = grid.rows.map(row=>{
    const cells = row.cells.map(([num,den],index)=>{
      const label=grid.labels[index], value=den ? num/den : null;
      const warm=statistic==='cutoffs' || /cutoff/i.test(label);
      const rgb=warm?'201,75,39':'43,79,200';
      const tint=label==='Returned'?0:.04+.19*(value||0);
      return `<td data-label="${esc(label)}" style="background:rgba(${rgb},${tint})">
        <b>${percent(value)}</b><small>${num} / ${den}</small></td>`;
    }).join('');
    const name=esc(row.name);
    const run=key==='pilot'?'family-pilot':'hard-v1';
    const link=['ordering','budget'].includes(key) ? name : `<a href="history.html?run=${run}&amp;model=${encodeURIComponent(row.id)}">${name}</a>`;
    return `<tr><th scope="row">${link}${row.note?`<small>${esc(row.note)}</small>`:''}</th>${cells}</tr>`;
  }).join('');
  $('#study-table').innerHTML=`<thead><tr><th scope="col">Model</th>${head}</tr></thead><tbody>${body}</tbody>`;
  $('#study-table').setAttribute('aria-label',views[key].title+' · '+statistic);
  $('#study-export').onclick=async()=>{
    const {download}=await import('./leaderboard.js');
    const headers=['study','model','model_id','note','node_size','metric','condition','numerator','denominator'];
    const rows=grid.rows.flatMap(row=>row.cells.map(([n,d],i)=>[key,row.name,row.id,row.note||'',
      views[key].source==='hard'?$('#study-size').value:'all',statistic,grid.labels[i],n,d]));
    download('misgraph-'+key+'-'+statistic+'.csv',csv([headers,...rows]),'text/csv');
  };
}

let request=0;
async function showView() {
  const key=location.hash.slice(1);
  const spec=Object.hasOwn(views,key)?views[key]:null;
  const token=++request;
  $('#hard-panel').hidden=!!spec;
  $('#study-panel').hidden=!spec;
  for (const link of document.querySelectorAll('.view-switch a')) {
    if (link.hash===(spec?'#'+key:'#leaderboard')) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
  if (!spec) return;
  const hard=spec.source==='hard';
  $('#study-title').textContent=spec.title;
  $('#study-description').textContent=spec.description;
  $('#study-source').href=spec.link;
  $('#study-source').textContent=spec.action+' ↗';
  $('#study-controls').hidden=!hard;
  $('#study-export').disabled=true;
  $('#study-table').replaceChildren();
  $('#study-message').textContent='Loading results…';
  try {
    const data=await source(spec.source);
    if(token!==request)return;
    const metric=hard?$('#study-metric').value:'outcomes';
    const grid=hard ? hardGrid(data,key==='tasks',$('#study-size').value,metric) :
      key==='pilot'?pilotGrid(data):key==='budget'?budgetGrid(data):orderGrid(data);
    renderGrid(grid,key,metric);
    $('#study-message').textContent='';
    $('#study-export').disabled=false;
  } catch {
    if(token===request)$('#study-message').textContent='The table could not load. Open the linked study for the full results.';
  }
}

export function parsePairs(text) {
  const pairs=new Map();
  for(const line of text.trim().split(/\r?\n/).slice(1)){
    const [id,variant,truth,answer]=line.split(',');
    if(!['original_0','neutral_0'].includes(variant))continue;
    const pair=pairs.get(id)||{id,truth:Number(truth)};
    pair[variant]=Number(answer);
    pairs.set(id,pair);
  }
  return [...pairs.values()].map(p=>{
    const a=p.original_0===p.truth,b=p.neutral_0===p.truth;
    return {...p,category:a?(b?'kept':'lost'):(b?'gained':'missed')};
  });
}

async function loadPairs(){
  const response=await fetch('downloads/triangle-v1/scores.csv');
  if(!response.ok)throw Error();
  const pairs=parsePairs(await response.text());
  if(pairs.length!==96)throw Error();
  const grid=$('#pair-grid'),info=$('#pair-note');
  const initial=info.textContent+' · Select a tile to see both answers.';
  info.textContent=initial;
  function select(i) {
    const pair=pairs[i];
    info.textContent=`Graph ${i+1} · Correct count ${pair.truth} · Model ${pair.original_0} → ${pair.neutral_0}`;
  }
  grid.replaceChildren(...pairs.map((pair,i)=>{
    const cell=document.createElement('button');
    cell.className=pair.category;
    cell.type='button';
    cell.tabIndex=i===0?0:-1;
    cell.setAttribute('aria-label',`Graph ${i+1}. Correct count ${pair.truth}. Original ${pair.original_0}. Renamed ${pair.neutral_0}.`);
    cell.onfocus=cell.onpointerenter=cell.onclick=()=>select(i);
    cell.onkeydown=e=>{
      const delta={ArrowRight:1,ArrowLeft:-1,ArrowUp:-16,ArrowDown:16}[e.key];
      if(!delta)return;
      e.preventDefault();
      const next=grid.children[(i+delta+pairs.length)%pairs.length];
      cell.tabIndex=-1;next.tabIndex=0;next.focus();
    };
    return cell;
  }));
  grid.onpointerleave=()=>{if(!grid.contains(document.activeElement))info.textContent=initial;};
  grid.onfocusout=()=>{info.textContent=initial;};
}

if(typeof document!=='undefined'){
  $('#view-switch').hidden=false;
  $('#study-metric').onchange=$('#study-size').onchange=showView;
  window.addEventListener('hashchange',showView);
  showView();
  loadPairs().catch(()=>{$('#pair-note').textContent='See the linked study for individual responses.';});
}
