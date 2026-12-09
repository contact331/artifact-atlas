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
    const icon=x?.icon==='pimp-fashion-collage'?'<ellipse cx="16" cy="28.4" rx="13" ry="2.1" fill="#100d22" opacity=".8" stroke="none"/><path d="M5 24V14a11 11 0 0 1 22 0v10Z" fill="#6ba6c1" opacity=".21" stroke="none"/><path d="M7.4 15.6l6.3-3.5 4.1 8-7 3.6Z" fill="#ba70ba" opacity=".68" stroke="none"/><path d="m18.7 12.3 5.7 1.7-2.1 8.3-6.1-1.6Z" fill="#647bba" opacity=".77" stroke="none"/><path d="M10 15.8l3.4-1.8m-2.6 3.5 3.4-1.8m6.6-1.3 2.2.7m-2.7 1 2.3.6" stroke="#f4c8ee" stroke-width=".34" opacity=".8"/><path d="M16 12.9v-1.6c0-.7.4-1.1 1-1.1s1 .42.95.98m-1.95 1.7-4.1 2.6h8.2l-4.1-2.6Z" fill="none" stroke="#e9c585" stroke-width=".62"/><path d="m13.3 14.8-2.1 1-1.7 5.3 1.7.7 1.6-3.2-.3 5.1h7l-.3-5.1 1.6 3.2 1.7-.7-1.7-5.3-2.1-1-2.7 1.3Z" fill="#78377e" stroke="#d994c7" stroke-width=".48"/><path d="m13.3 14.9 1.1 2.8 1.6-1.6 1.6 1.6 1.1-2.8-2.7 1.3Z" fill="#f3c8d6" stroke="none"/><path d="m13.2 15.5 2.5 2.2-.8 4.9m3.9-7.1-2.5 2.2.9 4.9" fill="none" stroke="#db8cbb" stroke-width=".34"/><path d="M18 18.9h1.1m-1.3 1.2h1.3" stroke="#f0c77e" stroke-width=".35"/><path d="M5 24V14a11 11 0 0 1 22 0v10" fill="none" stroke="#a1d6e5" stroke-width=".82"/><path d="M6.9 18.9v-4.7a9.1 9.1 0 0 1 3.6-7.3m1.7-1a9.8 9.8 0 0 1 7.7-.2" fill="none" stroke="#e7fafd" stroke-width=".8" opacity=".92"/><path d="M25.2 17.2v5.6" fill="none" stroke="#8bd0f0" stroke-width=".62" opacity=".9"/><path d="M9.6 8.3v3.2m-1.6-1.6h3.2" fill="none" stroke="#f1fbff" stroke-width=".52"/><ellipse cx="16" cy="24.35" rx="11.8" ry="2.05" fill="#bc8f68" stroke="#f1d395" stroke-width=".44"/><path d="M4.2 24.7c2.4 1.9 21.1 1.9 23.6 0v2.05c-2.3 2.2-20.9 2.2-23.6 0Z" fill="#443250" stroke="#b48171" stroke-width=".45"/><rect x="13.4" y="26" width="5.2" height="1.5" rx=".45" fill="#eed18e" stroke="none"/><path d="M14.4 27.1v-.75h.9v.4h-.9m1.7.35v-.75h.9m-.9.4h.65" fill="none" stroke="#775047" stroke-width=".24"/>':'';
    if(!u)return '';
    return '<a class="link-block" href="'+esc(u)+'" target="_blank" rel="noopener noreferrer"><svg aria-hidden="true" focusable="false" width="38" height="38" viewBox="0 0 32 32" style="flex:none;margin-inline-end:.65rem;color:#d4a9f4;background:#151525;border-radius:8px" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'+icon+'</svg><span class="lb-main"><strong>'+esc(x.label)+'</strong><small>'+esc(x.context)+'</small></span><span class="arrow">↗</span></a>';

  }
  `;
  once(routeStart, client + routeStart);
  return src;
}
