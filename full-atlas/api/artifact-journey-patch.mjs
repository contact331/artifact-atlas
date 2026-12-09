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
    const artwork={forum:'<path d="M5 6h22v15H15l-6 5v-5H5z"/><path d="M9 10h14m-14 4h9m-9 4h12"/>',book:'<path d="M5 7h8l3 2 3-2h8v17h-8l-3 2-3-2H5zM16 9v17"/><path d="M8 11h4m-4 4h4m8-4h4m-4 4h4"/>'};
    return j.finished_links.map(x=>{
      const source=j.sources[x.source],u=linkSafe(source.url);
      if(!u||!artwork[x.icon])return '';
      return '<a class="link-block" href="'+esc(u)+'" target="_blank" rel="noopener noreferrer"><svg aria-hidden="true" focusable="false" width="38" height="38" viewBox="0 0 32 32" style="flex:none;margin-inline-end:.65rem;color:#d4a9f4;background:#342047;border-radius:8px" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'+artwork[x.icon]+'</svg><span class="lb-main"><strong>'+esc(x.label)+'</strong><small>'+esc(x.context)+'</small></span><span class="arrow">↗</span></a>';
    }).join('');
  }
  `;
  once(routeStart, client + routeStart);
  return src;
}
