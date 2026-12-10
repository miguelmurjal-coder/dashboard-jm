window.addEventListener('hashchange',()=>location.reload());
(async()=>{
try{
 const encoded=location.hash.slice(1);
 if(!encoded||encoded.length>500000||!/^[A-Za-z0-9_-]+$/.test(encoded))throw Error('Link ausente ou inválido.');
 const bytes=Uint8Array.from(atob(encoded.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
 const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')).getReader();
 const chunks=[];let total=0;
 while(true){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>2000000){await reader.cancel();throw Error('Mapa demasiado grande.')}chunks.push(value)}
 const snapshot=JSON.parse(await new Blob(chunks).text());
 if(snapshot.version!==1||!Array.isArray(snapshot.items)||!Array.isArray(snapshot.categories)||snapshot.categories.some(x=>typeof x!=='string')||snapshot.items.some(x=>!x||typeof x.title!=='string'||typeof x.category!=='string'))throw Error('Mapa inválido.');
 const items=snapshot.items,categories=snapshot.categories;
  function categoryColor(category){
    const name=category.trim().normalize('NFC').toLocaleLowerCase('pt-PT');
    if(name==='conformidades')return ['#ff5266','rgba(255,52,76,.55)'];
    const base={'keyinvoice':190,'indicadores':145,'indicador vendas':45,'produção':275,'innux':315,'outras tarefas':28};
    let hash=2166136261;for(const char of name)hash=Math.imul(hash^char.codePointAt(0),16777619)>>>0;
    const hue=Object.hasOwn(base,name)?base[name]:50+(hash%250000)/1000;
    return ['hsl('+hue+' 95% 75%)','hsl('+hue+' 95% 65% / .4)'];
  }
  function jmPdfHTML(){
    const safe=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
    const date=snapshot.date;
    const sections=categories.map(category=>{const list=items.filter(item=>item.category===category);return '<section class="category"><h2 style="color:'+categoryColor(category)[0]+'">'+safe(category)+' <small>'+list.length+' funções</small></h2>'+(!list.length?'<p>Sem funções registadas.</p>':list.map(item=>'<article><div class="row"><b><span class="arrow">➜</span> '+safe(item.title)+'</b>'+(item.periodicity?'<span class="period">'+safe(item.periodicity)+'</span>':'')+'</div>'+([item.legalGroup,item.detail,item.owner?'Responsável: '+item.owner:'',item.deadline?'Prazo: '+item.deadline:'',item.notes?'Notas: '+item.notes:''].filter(Boolean).map(value=>'<p>'+safe(value)+'</p>').join(''))+'</article>').join(''))+'</section>'}).join('');
    return '<!doctype html><html lang="pt-PT"><head><meta charset="utf-8"><title>JM - Mapa de Funções</title><style>@page{size:A4;margin:16mm}*{box-sizing:border-box}body{margin:0;font-family:Segoe UI,Arial,sans-serif;color:#122c40;background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}.toolbar{padding:18px;background:#e7f1f7;font-size:14px}.toolbar button{padding:10px 20px;margin-right:12px;background:#12384e;color:white;border:0;border-radius:8px;cursor:pointer}.cover{background:#081624;color:white;min-height:248mm;padding:22mm 15mm;page-break-after:always;position:relative;overflow:hidden}.cover:before{content:"";position:absolute;width:100mm;height:100mm;border:1px solid #28516b;border-radius:50%;right:-40mm;top:25mm;box-shadow:0 0 0 15mm #102637,0 0 0 16mm #214359}.cover>*{position:relative}.eyebrow{letter-spacing:3px;color:#78ddf8;font-size:11px}.cover h1{font-size:105px;margin:28mm 0 3mm;line-height:1}.cover h2{font-size:34px;color:white;max-width:130mm;margin:0 0 12mm}.intro{color:#bfd4e1;line-height:1.7;max-width:120mm}.stats{display:flex;gap:8mm;margin-top:20mm}.stat{background:#143247;padding:7mm;border-radius:8px;min-width:50mm}.stat b{display:block;color:#7fe5ff;font-size:35px}.stat span{font-size:10px;text-transform:uppercase;letter-spacing:1px}.date{margin-top:20mm;font-size:10px;color:#acc6d5}.category{margin:0 0 12mm}.category h2{background:#102c3f;padding:5mm;font-size:19px;border-radius:7px;break-after:avoid;page-break-after:avoid}.category h2 small{display:block;color:#d8e6ef;font-size:10px;margin-top:4px;font-weight:400}article{border-bottom:1px solid #dce6ee;padding:4mm 2mm;break-inside:avoid;page-break-inside:avoid}.row{display:flex;align-items:start;justify-content:space-between;gap:5mm}b{font-size:12px}.arrow{color:#098dac}.period{background:#e8f5fa;color:#14576a;border-radius:20px;padding:3px 8px;font-size:10px;white-space:nowrap}article p{font-size:10px;line-height:1.5;margin:5px 0 0;color:#526b7b;white-space:pre-wrap;overflow-wrap:anywhere}.footer{font-size:9px;color:#638194;border-top:1px solid #dce6ee;padding-top:5mm}@media print{.toolbar{display:none}}@media screen{body{max-width:800px;margin:auto;padding:20px;background:#f2f6f9}}@media screen and (max-width:600px){body{padding:12px}.cover{padding:48px 24px;min-height:auto}.cover h1{font-size:88px;margin-top:55px}.cover h2{font-size:30px}.stats{gap:12px;margin-top:40px;flex-wrap:wrap}.stat{min-width:0;flex:1;padding:20px}.date{margin-top:48px}.row{flex-wrap:wrap}.toolbar button{margin-bottom:8px}}</style></head><body><div class="toolbar"><button id="print-pdf">Guardar como PDF</button>Na janela de impressão, selecione “Guardar como PDF”.</div><header class="cover"><div class="eyebrow">PKE AUTOMOTIVE / MAPA DE RESPONSABILIDADES</div><h1>JM</h1><h2>O meu mapa de funções.</h2><p class="intro">Uma visão das minhas responsabilidades, da gestão diária ao acompanhamento operacional e às conformidades.</p><div class="stats"><div class="stat"><b>'+items.length+'</b><span>Funções</span></div><div class="stat"><b>'+categories.length+'</b><span>Categorias</span></div></div><div class="date">Exportado em '+safe(date)+' · Conteúdo atual do JM</div></header>'+sections+'<div class="footer">JM / PKE AUTOMOTIVE · '+safe(date)+'</div></body></html>';
  }

 const parsed=new DOMParser().parseFromString(jmPdfHTML(),'text/html');
 document.head.append(parsed.querySelector('style'));
 document.body.replaceChildren(...parsed.body.childNodes);
 document.getElementById('print-pdf').addEventListener('click',()=>window.print());
 const share=document.createElement('button');share.textContent='Copiar link';share.type='button';
 share.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(location.href);share.textContent='Link copiado'}catch(e){window.prompt('Copie o link para partilhar:',location.href)}});
 document.querySelector('.toolbar').append(share);
 const note=document.createElement('p');note.textContent='Cópia partilhada em '+String(snapshot.date||'')+'. As alterações posteriores não aparecem neste link.';document.querySelector('.toolbar').append(note);
}catch(e){document.getElementById('message').textContent='Não foi possível abrir o mapa. Peça um novo link de partilha ou utilize um navegador atualizado.'}
})();
