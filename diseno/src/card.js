function cardHTML(p,id,x){
  const nom=(p.n||'').trim()||'Pieza',d=x.dim[p.s],ar=d?d[0]+'/'+d[1]:'9/16',n=x.esc(nom),msg='Hola Lira’s Joyería, me interesa: '+nom+(p.p?' ('+p.p+')':'');
  return '<button class="ph" data-i="'+id+'" style="aspect-ratio:'+ar+'" aria-label="Ver '+n+' en grande"><img loading="lazy" decoding="async" src="'+x.thumb(p.s)+'" alt="'+n+'"><span class="zoom" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></span></button>'
  +'<div class="cb"><div class="nm"><h3>'+n+'</h3>'+(p.p?'<span class="pr">'+x.esc(p.p)+'</span>':'')+'</div><a class="ask" target="_blank" rel="noopener" aria-label="Preguntar por '+n+'" href="'+x.link(msg)+'">Consultar<svg viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9"/></svg></a></div>'
  +(x.can?'<div class="ctl" data-k="'+x.k+'" data-j="'+x.j+'"><button data-a="e">Editar</button><button data-a="l" aria-label="Mover antes">←</button><button data-a="r" aria-label="Mover después">→</button></div>':'');
}
