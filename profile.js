"use strict";
const areas = [
['Hepatobiliar',1,3],['Digestiva alta',4,6],['Intestinal',7,9],['Glucémica',10,12],['Energía y tolerancia ortostática',13,15],
['Sueño y biorritmos',16,18],['Estrés y activación',19,21],['Bloqueo y conexión social',22,24],['Cognitiva',25,27],['Tiroidea · tendencia lenta',28,30],['Tiroidea · tendencia acelerada',31,33],['Hormonal',34,36],['Inmunitaria',37,39],['Dolor y función musculoesquelética',40,42],['Salud oral',43,46],['Psicoemocional',47,49],['Equilibrio hídrico',50,52]
];
const explanations=['Tolerancia a grasas, náuseas y sabor amargo.','Pesadez, reflujo y saciedad precoz.','Evacuación, consistencia de heces y molestias asociadas al estrés.','Mareo, bajones de energía y deseos de dulce relacionados con comidas.','Cansancio, recuperación tras el esfuerzo y mareo al incorporarse.','Conciliación, continuidad y sensación de descanso.','Preocupación, tensión muscular y dificultad para recuperar la calma.','Bloqueo, desconexión emocional y seguridad en las relaciones.','Concentración, memoria y fatiga mental.','Frío y cambios en piel o cabello; no mide la función tiroidea.','Calor, palpitaciones y temblor; no mide la función tiroidea.','Deseo sexual, cambios en vello y sofocos.','Infecciones de repetición, reacciones alérgicas y molestias cutáneas.','Dolor, rigidez y limitación de actividades.','Sangrado, llagas, sequedad o mal sabor e inflamación o retracción de encías.','Disfrute, carga emocional y estado de ánimo.','Hinchazón, necesidad de orinar de noche y sed.'];
function calculateAreas(scored){
 return areas.map(([name,start,end],i)=>{
 const rows=scored.filter(r=>Number(r.id)>=start&&Number(r.id)<=end),valid=rows.filter(r=>/^[0-3]$/.test(r.inputs.find(x=>x.checked)?.value??'')),values=valid.map(r=>Number(r.inputs.find(x=>x.checked).value));
 const total=end-start+1,min=total===4?3:2,score=values.length>=min?Math.round(values.reduce((a,b)=>a+b,0)*3/values.length):null;
 return {i:i+1,name,score,count:values.length,total,estimated:score!==null&&values.length<total,rows,validIds:valid.map(r=>Number(r.id))};
 });
}
function buildProfile(scored,interactive,previous=[]){
 const root=document.createElement('section');root.className='profile-result';
 const create=(tag,cls,t)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(t!==undefined)a.textContent=t;return a};
 const results=calculateAreas(scored);
  const title=create('h3','','Perfil de las 17 áreas');root.append(title,create('p','note','Frecuencia referida de síntomas en las últimas cuatro semanas, escala 0–9. No mide gravedad clínica ni confirma enfermedades.'));
  const priorities=results.filter(a=>a.score!==null&&a.score>=3).sort((a,b)=>b.score-a.score||a.i-b.i);
  const priorityBox=create('div','priority-box');priorityBox.append(create('h4','','Áreas a comentar en la consulta'));
  if(priorities.length){const top=priorities.slice(0,3);top.forEach(a=>{const line=create('div','priority-line');line.append(create('span','',a.name),create('strong','',a.score+'/9'+(a.estimated?'*':'')));priorityBox.append(line)});if(priorities.length>3&&priorities[3].score===top[top.length-1].score)priorityBox.append(create('p','note','Hay otras áreas con la misma puntuación; consulta la lista completa.'));}else priorityBox.append(create('p','note',results.every(a=>a.score===null)?'No hay datos suficientes.':'Ninguna de las áreas evaluables alcanza la banda moderada. Los síntomas individuales también merecen atención.'));
  root.append(priorityBox);
  const NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox','0 0 360 360');svg.setAttribute('role','img');svg.setAttribute('aria-label','Gráfico radial de 17 áreas. Consulta los valores correspondientes en la lista.');svg.classList.add('radar');
  const shape=(tag,attrs,text)=>{const el=document.createElementNS(NS,tag);Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v));if(text!==undefined)el.textContent=text;svg.append(el);return el};
  const cx=180,cy=180,R=145,theta=i=>-Math.PI/2+i*2*Math.PI/17,point=(i,r)=>[cx+r*Math.cos(theta(i)),cy+r*Math.sin(theta(i))];
  for(const [r,fill] of [[R,'#edc3bf'],[R*5.5/9,'#f3d9a1'],[R*2.5/9,'#cde4c8']])shape('circle',{cx,cy,r,fill,stroke:'#fff','stroke-width':1});
  [3,6,9].forEach(v=>shape('circle',{cx,cy,r:v*R/9,fill:'none',stroke:'#60705f','stroke-width':.45,'stroke-dasharray':'3 3'}));
  results.forEach((a,i)=>{const [x,y]=point(i,R),[lx,ly]=point(i,R+17);shape('line',{x1:cx,y1:cy,x2:x,y2:y,stroke:'#82917f','stroke-width':.6});shape('text',{x:lx,y:ly,'text-anchor':'middle','dominant-baseline':'central','font-size':11,fill:'#2b392c','font-weight':'650'},String(a.i).padStart(2,'0'));});
  function plot(values,color,dash=''){
  if(values.every(v=>v!==null))shape('polygon',{points:values.map((v,i)=>point(i,v*R/9).join(',')).join(' '),fill:'none',stroke:color,'stroke-width':2,'stroke-dasharray':dash});
  else values.forEach((v,i)=>{const b=values[(i+1)%17];if(v!==null&&b!==null){const [x1,y1]=point(i,v*R/9),[x2,y2]=point((i+1)%17,b*R/9);shape('line',{x1,y1,x2,y2,stroke:color,'stroke-width':2,'stroke-dasharray':dash})}});
  values.forEach((v,i)=>{if(v===null)return;const [x,y]=point(i,v*R/9);shape('circle',{cx:x,cy:y,r:3.7,fill:color,stroke:'white','stroke-width':1.2})});
  }
  const comparable=(a,b)=>a.score!==null&&b.score!==null&&a.validIds.join(',')===b.validIds.join(',');
  const colors=['#2464a7','#7b4ca0'];
  previous.forEach((p,j)=>plot(p.areas.map((a,i)=>comparable(results[i],a)?a.score:null),colors[j],'5 3'));
  plot(results.map(a=>a.score),'#34463d');
  root.append(svg);
  const legend=create('div','bands');[['Baja · 0–2','low'],['Moderada · 3–5','mid'],['Elevada · 6–9','high'],['No evaluable','none']].forEach(([t,c])=>legend.append(create('span','band '+c,t)));root.append(legend);if(previous.length){const keys=create('div','bands');keys.append(create('span','band','Actual · negro'));previous.forEach((p,j)=>{const k=create('span','band',p.date+' · '+(j===0?'azul':'violeta'));k.style.color=colors[j];keys.append(k)});root.append(keys,create('p','note','Solo se comparan áreas con los mismos ítems válidos y la misma versión.'));}
  const list=create('div','area-list');
  results.forEach(a=>{const code=a.score===null?'none':a.score<=2?'low':a.score<=5?'mid':'high';
    const row=create(interactive?'button':'div','area-row');if(interactive)row.type='button';
    row.append(create('span','area-num',String(a.i).padStart(2,'0')),create('span','area-name',a.name),create('span','area-value '+code,a.score===null?'N/E':String(a.score)+(a.estimated?'*':'')+'/9'));
    row.append(create('span','area-description',explanations[a.i-1]));if(previous.length){const cmp=create('span','area-comparison');previous.forEach(p=>{const b=p.areas[a.i-1];cmp.append(create('span','',p.date+': '+(comparable(a,b)?b.score+'/9 → '+a.score+'/9':'No comparable')))});row.append(cmp)}const detail=create('div','area-detail');detail.hidden=true;detail.append(create('p','note',a.count+' de '+a.total+' respuestas válidas'+(a.estimated?' · puntuación estimada':'')+'.'+(a.score===null?' Datos insuficientes para puntuar.':'')));
    a.rows.forEach(r=>{const v=r.inputs.find(i=>i.checked);detail.append(create('p','',r.label+' — '+(v?v.getAttribute('aria-label'):'Sin respuesta')))});
    if(interactive){row.setAttribute('aria-expanded','false');row.onclick=()=>{detail.hidden=!detail.hidden;row.setAttribute('aria-expanded',String(!detail.hidden));};}
    list.append(row);if(interactive)list.append(detail)
  });
  root.append(list,create('p','note','* Puntuación estimada con respuestas válidas suficientes. N/E: no evaluable. Las áreas de tres ítems requieren al menos dos válidos; salud oral (cuatro ítems) requiere al menos tres. Se normalizan a 0–9. Criterio provisional pendiente de validación.'));
  return root;
}
