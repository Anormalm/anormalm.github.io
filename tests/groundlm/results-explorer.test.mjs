import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {hardGrid,pilotGrid,orderGrid,budgetGrid,parsePairs} from '../../public/misgraph/results-explorer.js';
import {parseHardAnswer} from '../../public/misgraph/hard-runner-core.js';

const read = path => readFileSync(new URL('../../public/misgraph/'+path, import.meta.url),'utf8');
const json = path => JSON.parse(read(path));
const data=json('data/hard-v1/leaderboard.json');
test('every saved Hard v1 answer reproduces its score against the frozen fixture',()=>{
  const prompts = new Map(json('data/hard-v1/manifest.json').cases.flatMap(c=>
    json('data/hard-v1/'+c.file).map(p=>[p.id,p.ground_truth])));
  const history=json('data/history/hard-v1.json');
  const archived=new Map(history.map(row=>[row.model+'|'+row.id,row]));
  assert.equal(archived.size,4800);
  for(const row of data.records){
    const saved=archived.get(row.model+'|'+row.id);
    const parsed=parseHardAnswer(saved.text||'');
    assert.equal(parsed,row.parsed_answer);
    assert.equal(prompts.get(row.id),row.ground_truth);
    assert.equal(parsed===prompts.get(row.id),row.correct);
    assert.equal(row.finish_reason,saved.finish_reason);
  }
});
test('condition and task grids reconcile by size, model and outcome',()=>{
  const reference=json('downloads/hard-v1/summary.json').models;
  for (const byTask of [true,false]) {
    for (const metric of ['correct','cutoffs']) {
      const [total,small,large]=['all','32','64'].map(size=>hardGrid(data,byTask,size,metric));
      assert.equal(total.rows.length,5);
      for (const row of total.rows) {
        const sizes=[small,large].map(t=>t.rows.find(m=>m.id===row.id).cells);
        const expected=reference[row.id];
        assert.equal(row.cells.length,byTask?6:8);
        for (const [i,[value,n]] of row.cells.entries()){
          assert.equal(n,byTask?20:120);
          assert.equal(sizes[0][i][0]+sizes[1][i][0],value);
          assert.equal(sizes[0][i][1]+sizes[1][i][1],n);
          if(!byTask && metric==='correct')assert.equal(value/n,expected.metrics['accuracy_'+data.variants[i]].value);
        }
        const count=row.cells.reduce((sum,[v])=>sum+v,0);
        if(!byTask)assert.equal(count,expected[metric]);
        else if(metric==='correct')assert.equal(count/120,expected.metrics.accuracy_original.value);
      }
    }
  }
});
test('separate pilot and ordering views retain their published denominators',()=>{
  const pilot=pilotGrid(json('data/family-pilot/leaderboard.json')).rows;
  assert.equal(pilot.length,21);
  assert.equal(pilot.reduce((sum,r)=>sum+r.cells[0][1],0),502);
  assert.equal(pilot.filter(r=>r.note).length,2);
  const ordering=orderGrid(json('downloads/ordering-panel-v1/summary.json')).rows;
  assert.equal(ordering.length,19);
  assert.deepEqual([0,1,2,3].map(i=>ordering.reduce((sum,r)=>sum+r.cells[i][0],0)),[66,64,46,49]);
  assert.ok(ordering.every(r=>r.cells.every(([,n])=>n===6)));
});
test('each square uses the first designated pair on one of the 96 graphs',()=>{
  const cases=parsePairs(read('downloads/triangle-v1/scores.csv'));
  assert.equal(new Set(cases.map(c=>c.id)).size,96);
  assert.deepEqual(['kept','lost','gained','missed'].map(t=>cases.filter(c=>c.category===t).length),[51,32,9,4]);
});

test('token budget compares only complete pairs on the same endpoint',()=>{
  const data=json('downloads/calibration-v1/summary.json');
  const {rows}=budgetGrid(data);
  assert.deepEqual(rows.map(row=>row.cells.map(([value])=>value)),[
    [15,18,37,15],[16,13,19,10],[10,12,60,44],[5,8,78,63]
  ]);
  for(const row of rows)assert.deepEqual(row.cells.map(([,n])=>n),[24,24,96,96]);
  data.models[1].endpoint='different';
  assert.equal(budgetGrid(data).rows.length,3);
});
