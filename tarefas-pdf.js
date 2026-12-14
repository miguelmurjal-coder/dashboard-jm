(()=>{
 const button=document.getElementById('monthPDF'),message=document.getElementById('monthMessage');
 button.onclick=async()=>{
  button.disabled=true;
  message.textContent='A gerar o PDF…';
  try{
   const {PDFDocument,StandardFonts,rgb}=PDFLib;
   const cursor=new Date(taskCursor),month=agendaLabel(cursor,{month:'long',year:'numeric'});
   const last=new Date(cursor.getFullYear(),cursor.getMonth()+1,0).getDate(),days=[];
   for(let n=1;n<=last;n++){
    const date=new Date(cursor.getFullYear(),cursor.getMonth(),n,12);
    const entries=taskData.filter(t=>taskOccursOn(t,taskDateKey(date)));
    if(entries.length)days.push({date,entries});
   }
   const doc=await PDFDocument.create();
   doc.setTitle('Tarefas · '+month);
   const regular=await doc.embedFont(StandardFonts.Helvetica),bold=await doc.embedFont(StandardFonts.HelveticaBold);
   const ink=rgb(.06,.17,.26),muted=rgb(.27,.38,.45),teal=rgb(.01,.39,.36);
   const supported=new Set(regular.getCharacterSet());
   const clean=s=>Array.from(String(s).normalize('NFC'),c=>supported.has(c.codePointAt(0))?c:'?').join('');
   let page,y;
   function draw(text,x,size,font=regular,color=ink){
    page.drawText(text,{x,y,size,font,color});
   }
   function nextPage(){
    page=doc.addPage([595,842]);y=790;
    draw('PKE AUTOMOTIVE   /   AGENDA MENSAL',40,9,bold,teal);
    y-=31;draw(month,40,22,bold);
    y-=19;draw('Tarefas por dia   ·   '+days.length+' dias com tarefas   ·   Todos os estados',40,10,regular,muted);
    y-=34;
   }
   function heading(label){
    page.drawRectangle({x:40,y:y-8,width:515,height:26,color:rgb(.87,.96,.94)});
    draw(label,49,12,bold,teal);y-=29;
   }
   const states={todo:'Por fazer',doing:'Em curso',done:'Concluída'},priorities={low:'Baixa',normal:'Normal',high:'Alta',urgent:'Urgente'};
   nextPage();
   if(!days.length)draw('Sem tarefas programadas neste mês.',40,12);
   for(const {date,entries} of days){
    const label=agendaLabel(date,{dateStyle:'full'});
    let first=true;
    for(const t of entries){
     const rows=[];
     function wrap(value,x,size,font,color){
      for(const paragraph of value.split(/\r?\n/)){
       let line='';
       for(const ch of clean(paragraph)){
        if(font.widthOfTextAtSize(line+ch,size)>548-x){
         const cut=line.lastIndexOf(' ');
         const split=cut>0?cut:line.length;
         rows.push([line.slice(0,split),x,size,font,color]);line=line.slice(split).trimStart();
        }
        line+=ch;
       }
       if(line.trim())rows.push([line,x,size,font,color]);
      }
     }
     wrap(t.title,49,12,bold,ink);
     wrap((states[t.status]||'Por fazer')+'   ·   Prioridade '+(priorities[t.priority]||'Normal')+'   ·   Prazo '+dpt(t.deadline||t.date),49,10,regular,teal);
     if(t.notes)wrap(t.notes,49,10,regular,muted);
     for(const sub of t.subtasks||[])wrap((sub.done?'[x]  ':'[  ]  ')+sub.title,64,10,regular,sub.done?teal:ink);
     if(first){
      if(y-29-Math.min(16*rows.length,610)<48)nextPage();
      heading(label);first=false;
     }else if(y-16*rows.length<48&&y<675){nextPage();heading(label+' (continuação)')}
     for(const row of rows){
      if(y<60){nextPage();heading(label+' (continuação)')}
      draw(...row);y-=16;
     }
     y-=10;
    }
    y-=8;
   }
   doc.getPages().forEach((p,i)=>{page=p;y=26;draw('JM   /   Tarefas',40,9,regular,muted);draw((i+1)+' / '+doc.getPageCount(),492,9,regular,muted)});
   const a=document.createElement('a');
   a.href=URL.createObjectURL(new Blob([await doc.save()],{type:'application/pdf'}));
   a.download='Tarefas-'+taskDateKey(cursor).slice(0,7)+'.pdf';a.click();
   setTimeout(()=>URL.revokeObjectURL(a.href),30000);
   message.textContent='PDF gerado · '+month;
  }catch(error){console.error(error);message.textContent='Não foi possível gerar o PDF. Atualiza a página e tenta novamente.'}
  finally{button.disabled=false}
 };
})();
