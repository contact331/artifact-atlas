import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import master from '../api/artifact-journeys.master.json' with { type: 'json' };
import { patchArtifactJourneys } from '../api/artifact-journey-patch.mjs';

test('master covers all 71 canonical IDs with honest statuses',()=>{
 const rows=master.artifacts;
 assert.deepEqual(Object.keys(rows).sort(),Array.from({length:71},(_,i)=>'ART-'+String(i+1).padStart(2,'0')));
 assert.equal(Object.values(rows).filter(x=>x.status==='existing_custom').length,31);
 assert.equal(rows['ART-04'].authority.artifact_id,'ART-04');
 assert.equal(Object.values(rows).filter(x=>x.status==='needs_research').length,39);
 assert.equal(Object.values(rows).filter(x=>x.status==='source_backed').length,1);
});
test('ART-55 has five evidence-linked stages and one contextual Finished product link',()=>{
 const j=master.artifacts['ART-55'];
 assert.deepEqual(j.steps.map(x=>x.phase),['idea','problem','method','solution','completion']);
 for(const x of j.steps) assert.equal(new URL(j.sources[x.source].url).protocol,'https:');
 assert.equal(j.finished_link.icon,'bitcointalk-source-mark');
 assert.equal(j.finished_link.source,'announcement');
 assert.ok(!('finished_links' in j));
 assert.equal(j.sources.announcement.url,'https://bitcointalk.org/index.php?topic=2970288.0');
});
test('drift fails closed before touching the served response',()=>{
 assert.throws(()=>patchArtifactJourneys('different app'),/drift/);
});
test('pinned production JS: scope, section numbering and correct rendering',{skip:!process.env.ATLAS_BASELINE_JS},()=>{
 const src=fs.readFileSync(process.env.ATLAS_BASELINE_JS,'utf8');
 const next=patchArtifactJourneys(src);
 assert.doesNotThrow(()=>new vm.Script(next));
 const cut=(s,start,end)=>s.slice(s.indexOf(start),s.indexOf(end,s.indexOf(start)+1));
 for (const [a,b] of [['  function renderArtifactDirectory','  function clearInspectorSelection'],['  function renderBreakthroughCandidates','  function relatedFor'],['    const body4=','\n    const badge='],['  function cubeHtml','  function ']]) assert.equal(cut(next,a,b),cut(src,a,b));
 assert.doesNotMatch(next,/\$\$\('\.inspector-section',EL.content\)\[index-1\]/);
 assert.equal((next.match(/querySelector\('\.inspector-section\[data-section-number/g)||[]).length,2);
 assert.match(next,/section\(4,'Source chat genealogy',body4,false\).*section\(5,'Publication footprint',body5,false\).*section\(6,'Evidence, versions & limits',body6,false\)/);
 assert.doesNotMatch(next,/section\(3,'Artifact family & relationships'/);
 const helpers=cut(next,'  const ATLAS_JOURNEYS=','  function renderFlywheelRoute');
 const {route,finish}=vm.runInNewContext(helpers+'\n({route:renderEditorialJourney,finish:renderFinishedCards})',{esc:x=>x,linkSafe:x=>x});
 assert.match(route({id:'ART-55'}),/The collage series comes first/);
 const authored=route({id:'ART-04',methodology:{curated_route:['Assemble','Reference','Preflight','Gate','Correct','Ship']}});
 assert.match(authored,/Assemble.*Reference.*Preflight.*Gate.*Correct.*Ship/);
 assert.doesNotMatch(authored,/Discover|FLY.WHEEL|Feedback/);
 assert.match(route({id:'ART-48',methodology:{}}),/not ready/);
 assert.match(finish({id:'ART-55'}),/bitcointalk\.org/);
 assert.equal((finish({id:'ART-55'}).match(/<svg /g)||[]).length,1);
 assert.equal((finish({id:'ART-55'}).match(/<a /g)||[]).length,1);
 assert.equal(finish({id:'ART-04'}),'');
});
