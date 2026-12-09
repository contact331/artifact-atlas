import master from './artifact-journeys.master.json' with { type: 'json' };

// Runs after the deployed T44 transforms. Treat each expected anchor as a lease.
export function patchArtifactJourneys(src) {
  function once(before, after) {
    if (src.split(before).length !== 2) throw new Error('Artifact journey source drift: '+before.slice(0, 62));
    src = src.replace(before, () => after);
  }
  const lookup = "$$('.inspector-section',EL.content)[index-1]";
  if (src.split(lookup).length !== 3) throw new Error('Artifact inspector lookup drift');
  src = src.replaceAll(lookup, "EL.content.querySelector('.inspector-section[data-section-number=\"'+index+'\"]')");
  once('<details class="inspector-section" ${open?', '<details class="inspector-section" data-section-number="${Number(n)}" ${open?');
  once("${section(3,'Artifact family & relationships',body3,false)}", '');
  // Keep the relationship registry and other relationship consumers intact.
  const routeStart = '  function renderFlywheelRoute(a){';
  const routeEnd = '  function renderBreakthroughCandidates(a){';
  if(src.split(routeStart).length!==2 || src.split(routeEnd).length!==2 || src.indexOf(routeEnd)<src.indexOf(routeStart)) throw new Error('Artifact route boundaries changed');
  src = src.slice(0,src.indexOf(routeStart)) + '  function renderFlywheelRoute(a){return renderEditorialJourney(a);}\n' + src.slice(src.indexOf(routeEnd));
  once('${pubLink}<div class="url-evidence">', '${renderFinishedCards(a)||pubLink}<div class="url-evidence">');
  const catalogue = JSON.stringify(master.artifacts).replace(/</g,'\\u003c');
  const client = `
  const ATLAS_JOURNEYS=${catalogue};
  function renderEditorialJourney(a){
    const j=ATLAS_JOURNEYS[a.id];
    if(j?.status!=='source_backed'){
      const steps=a.methodology.curated_route?.length?a.methodology.curated_route:(['ART-11','ART-24','ART-71'].includes(a.id)?['Anchor','Scope','Patch','Verify','Release','Reuse']:[]);
      if(!steps.length)return '<p class="section-note">A source-backed production sequence is not ready for this artifact. See the documented case notes and dossier below.</p>';
      return '<section class="fw-route-card"><h3 class="fw-route-heading">How it was made</h3><ol style="padding-inline-start:1.55rem;margin:.5rem 0 0">'+steps.map(x=>'<li style="padding:.15rem 0">'+esc(x)+'</li>').join('')+'</ol></section>';
    }
    const items=j.steps.map((x,i)=>{
      const source=j.sources[x.source];
      const url=linkSafe(source.url);
      const n=String(i+1).padStart(2,'0');
      return '<li style="margin:0 0 .55rem"><details class="fw-route-card" style="padding:.65rem .85rem"><summary style="cursor:pointer"><span class="summary-index">'+n+'</span> <strong>'+esc(x.title)+'</strong></summary><p class="section-note" style="margin:.6rem 0">'+esc(x.copy)+'</p>'+(url?'<a class="inline-link" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(source.label)+' ↗</a>':'')+'</details></li>';
    }).join('');
    return '<h3 class="fw-route-heading">How it was made</h3><p class="section-note">'+esc(j.intro)+'</p><ol aria-label="Production journey" style="list-style:none;padding:0;margin:.8rem 0">'+items+'</ol><p class="tiny-note">'+esc(j.limit)+'</p>';
  }
  function renderFinishedCards(a){
    const j=ATLAS_JOURNEYS[a.id];
    if(j?.status!=='source_backed')return '';
    const x=j.finished_link;
    const source=j.sources[x?.source],u=source&&linkSafe(source.url);
    // Vector adaptation of the forum favicon’s gold coin motif; not an official logo file.
    const icon=x?.icon==='bitcointalk-source-mark'?'<span aria-hidden="true" style="flex:none;display:inline-grid;place-items:center;width:34px;height:34px;margin-inline-end:.65rem;background:#272031;border:1px solid #645044;border-radius:8px"><svg viewBox="0 0 32 32" width="21" height="21" focusable="false"><circle cx="16" cy="16" r="13.5" fill="#9d6225"/><circle cx="16" cy="15.45" r="12.15" fill="#e2aa43" stroke="#ffe0a2" stroke-width=".92"/><circle cx="16" cy="15.45" r="10.15" fill="#ce9031" stroke="#a97028" stroke-width=".65"/><path d="M7.9 11.6a8.95 8.95 0 0 1 10.2-4.9" fill="none" stroke="#ffe0a0" stroke-width=".72" opacity=".8"/><path d="M13.45 10.25h3.45c2.35 0 3.45.95 3.45 2.53 0 1.33-1.08 2.13-2.2 2.32 1.77.22 2.88 1.16 2.88 2.67 0 1.7-1.23 2.79-3.74 2.79h-3.84m.46-10.3v10.3m0-5.45h3.17m-3.63-4.85h-1.38m1.38 10.3h-1.38m3.45-12.14v1.84m2.8-1.84v1.84m-2.8 10.3v1.82m2.8-1.93v1.93" fill="none" stroke="#fff1ce" stroke-width="1.32" stroke-linecap="round" stroke-linejoin="round"/></svg></span>':'';
    if(!u)return '';
    return '<a class="link-block" href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">'+icon+'<span class="lb-main"><strong>'+esc(x.label)+'</strong><small>'+esc(x.context)+'</small></span><span class="arrow">↗</span></a>';

  }
  `;
  once(routeStart, client + routeStart);
  return src;
}
