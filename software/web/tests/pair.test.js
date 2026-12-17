import {test} from 'node:test';
import assert from 'node:assert/strict';
import {previousFrame} from '../assets/pair.js';
const frame=i=>({id:i,source:'simulator',preset_id:'p1',preset_revision:1,configuration_status:'current',
  device_at:`2026-01-01T12:00:0${i}Z`, evidence_url:'/api/evidence/'+i});
test('latest eligible earlier device time, independent of receive order',()=>{
  const earlier=frame(2);
  assert.equal(previousFrame(frame(3),[frame(4),earlier,frame(1)],1),earlier);
});
test('no unrelated, unresolved, duplicated or unverified frames',()=>{
  const now=frame(3);
  for(const patch of [{source:'hardware'},{preset_id:'p2'},{preset_revision:2},{configuration_status:'unresolved'},
    {device_at:now.device_at},{device_at:'invalid'},{evidence_url:null},{evidence_url:now.evidence_url},
    {evidence_url:'https://example.org/api/evidence/2'}]) {
    assert.equal(previousFrame(now,[{...frame(2),...patch}],1),null);
  }
  assert.equal(previousFrame(now,[frame(2)],2),null);
});
