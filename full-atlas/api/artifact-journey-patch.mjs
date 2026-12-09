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
    // The forum masthead is SMF branding; use the actual first-party site favicon.
    const icon=x?.icon==='bitcointalk-favicon'?'<span aria-hidden="true" style="flex:none;display:inline-grid;place-items:center;width:34px;height:34px;margin-inline-end:.65rem;background:#272031;border:1px solid #645044;border-radius:8px"><img alt="" width="20" height="20" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAC+0lEQVR4nG2TW2gcdRTGf/Of2ZmdXXd2s5c0Jk2bZEsSqzVpbUu9BESxFgSfWqpoH/pYUcQHFX0VxDdBEEQRHwIRegFpKqLrrbWm6BJs0w027ZJC026z1+7Odq+zO38fFivSnMeP7/w4h3M+hQ3qj/n3pGxlkU4BRTXpiihPHvxU2cj7P3Hh1FtyMFpn80gcoWq4rgRACIVyMc+fC0kOHPtR2RBwfu6I3LV7At3QyVxbot5UKN5cJjw0id8Q9I8+hG6aJH8/y41ilEOvfakAiH9H3rV3ErfTZOH0LEsXfsE/sJOcLbA27+NO9jb2jWXqdok9Tz2Dpab54fgH8h4gFrTRdS+pc9/j4Ce4ZS9en48Hxx7Fo3toCgtXUWnnVmnWqsw8u5+lXz/prfdX4kM5Eh+nuHYdQzfpiw0ztuMJwtEovkCIerXA7udeIde0cDoN7JsreL0mO6a2c2b2fSlkcw2AWmEdw/Di7VYo304DcHUxwdrFeap2mQf6+qlWKrgNm06rwWg8TnopgSa7FQA00cUK+nGlRtswAHh43wv0RWIErBCLv33LJq2O4qq0Ww38gSClbBpB71IIBVRNYAV9mGYPcHV5kVTyZzJrq8w8f5hCRdJqthGaB4CO00a4BADwhYJ4NGg7Dk6nC4BHNrD0Fu1aGVXTkB4ThIHXF6CQy2JFhtGEP06zcRcjNEDpeo6iG2R85zQAjx84guE10Q2Ty8mzhL1t+rdsA0XlSirF1skZxGP731H+vnQRw4qh+UPU8tdInPyM9VsZzidOUy7Z/DT3EVopSSSyCWtwlHz2FqnLK7z8+heKBkBgD4Vshlh8Gk038a2mcZ0GPk8X12kw/cg4qCahkQkkcObkKcamXoS5E/+98rnjb8ptIx4GhoZp1qpU8+t0HAepaEQHB9EDYRr1u3zz9SyZgsLbH19S7gtTLxOH5MT2cSKx/p6g6tTsO6yupEh8lyCy9WmOvnviXt+GEQWY//xVWc5eoVLOIzwRwkNTvPTGV/f5/wFedCh9xea8KQAAAABJRU5ErkJggg=="></span>':'';
    if(!u)return '';
    return '<a class="link-block" href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">'+icon+'<span class="lb-main"><strong>'+esc(x.label)+'</strong><small>'+esc(x.context)+'</small></span><span class="arrow">↗</span></a>';

  }
  `;
  once(routeStart, client + routeStart);
  return src;
}
