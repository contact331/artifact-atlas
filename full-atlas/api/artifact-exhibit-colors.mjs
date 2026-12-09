// Scope to the text-only artifact subject modal. No lattice, Quickpad, or inspector rules.
export function patchArtifactExhibitColors(html) {
  const end='</head>';
  if(html.split(end).length!==2)throw new Error('Artifact exhibit HTML anchor drift');
  return html.replace(end, `<style id="atlas-exhibit-reader-colors">
#mcubeOverlay[data-mini-kind="exhibit"]{
 --reader-idea:#eadcf4;--reader-context:#dae0f1;--reader-question:#f4cba9;
 --reader-work:#bce6df;--reader-evidence:#e6cfa4;
}
#mcubeOverlay[data-mini-kind="exhibit"] .atlas-exhibit-lede p{color:var(--reader-idea);color:color-mix(in srgb,var(--mc-accent) 19%,#f2eaf7)}
#mcubeOverlay[data-mini-kind="exhibit"] [data-exhibit-panel="context"] h3{color:#d9cef1}
#mcubeOverlay[data-mini-kind="exhibit"] [data-exhibit-panel="context"] p{color:var(--reader-context)}
#mcubeOverlay[data-mini-kind="exhibit"] .atlas-exhibit-question :is(span,strong){color:var(--reader-question)}
#mcubeOverlay[data-mini-kind="exhibit"] .atlas-exhibit-panel--bridge :is(h3,.atlas-exhibit-bridge-primary){color:var(--reader-work)}
#mcubeOverlay[data-mini-kind="exhibit"] .atlas-exhibit-object strong{color:#d3d8ef}
#mcubeOverlay[data-mini-kind="exhibit"] .atlas-exhibit-caution strong{color:var(--reader-evidence)}
</style>`+end);
}
