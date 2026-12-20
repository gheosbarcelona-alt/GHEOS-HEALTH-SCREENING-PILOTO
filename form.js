"use strict";
const sections=document.getElementById('sections'), form=document.getElementById('form'), scale=[['0','Nunca'],['1','Ocasionalmente'],['2','Frecuentemente'],['3','Casi siempre'],['NP','No me corresponde'],['NS','No lo sé']], yesno=[['Sí','Sí'],['No','No']];
const records=[];const panels=[];const conditionalFields=[];let current=0, serial=0;let startTime=null,elapsedSeconds=null,previousProfiles=[];
const el=(tag,cls,txt)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(txt!==undefined)a.textContent=txt;return a};
function panel(title,desc){const p=el('section','panel');p.dataset.title=title;p.append(el('h2','',title));if(desc)p.append(el('p','note',desc));sections.append(p);panels.push(p);return p}
function heading(p,t){p.append(el('h3','',t));records.push({panel:p,heading:t})}
function note(p,t,cls='note'){p.append(el('p',cls,t))}
function field(p,label,type='text',opts={}){const l=el('label','field',label),i=el(type==='textarea'?'textarea':type==='select'?'select':'input');i.name='f'+(++serial);if(type==='select'){i.append(new Option('Selecciona una opción',''));opts.values.forEach(x=>i.append(new Option(x,x)))}else if(type!=='textarea'){i.type=type;if(opts.min!==undefined)i.min=opts.min;if(opts.max!==undefined)i.max=opts.max;if(opts.placeholder)i.placeholder=opts.placeholder}l.append(i);p.append(l);records.push({panel:p,label,inputs:[i]});return i}
function choice(p,label,options=scale,id='',kind='radio'){const fs=el('fieldset',options===scale?'scale':'');const lg=el('legend');if(id)lg.append(el('span','number',id));lg.append(document.createTextNode(label));fs.append(lg);const box=el('div','options');const name='f'+(++serial),inputs=[];options.forEach(([v,t])=>{const l=el('label',options===scale&&['NP','NS'].includes(v)?'choice long-choice':'choice'),i=el('input');i.type=kind;i.name=name;i.value=v;i.setAttribute('aria-label',t);i.title=t;inputs.push(i);l.append(i,el('span','',options===scale&&/^\d+$/.test(v)?v:t));box.append(l)});fs.append(box);p.append(fs);records.push({panel:p,label:(id?id+' · ':'')+label,inputs,options,id});return inputs}
function check(p,label){const l=el('label','check'),i=el('input');i.type='checkbox';i.name='f'+(++serial);l.append(i,document.createTextNode(label));p.append(l);records.push({panel:p,label,inputs:[i],check:true});return i}
function range(p,a,b){for(let i=a;i<=b;i++)choice(p,questions[i],scale,String(i))}
function guide(p){const g=el('div','scale-guide');scale.forEach(([v,t])=>g.append(el('span','',/^\d+$/.test(v)?v+' · '+t:t)));p.append(g)}
let p=panel('Información previa','Este cuestionario ayuda a conocer tu estado de salud y preparar tu consulta. No es un diagnóstico.');
note(p,'Esta es una versión de prueba. Utiliza datos ficticios hasta que tu centro o profesional haya completado y entregado la información de privacidad. Las respuestas permanecen en esta página mientras está abierta; no se envían ni guardan en un servidor. Al cerrar o recargar se pierden.','notice');
heading(p,'Protección de datos');
note(p,'GHEOS PROYECTO NATURAL, S.L. · NIF B65823791 · C/ Nápoles, 216, Local 1, 08013 Barcelona · info@gheosnatural.com.'); 
const privacy=el('p','note');const privacyLink=el('a','','Política de protección de datos de Gheos Natural');privacyLink.href='https://gheosnatural.com/politica-de-proteccion-de-datos/';privacyLink.target='_blank';privacyLink.rel='noopener noreferrer';privacy.append(privacyLink);p.append(privacy);
note(p,'Este formulario no transmite tus respuestas a Gheos ni las guarda en ningún servidor. Si decides entregar el PDF, el profesional o centro que lo reciba deberá facilitarte su información específica sobre el tratamiento de datos de salud.');
heading(p,'Participación opcional en el piloto');
note(p,'La participación es voluntaria y no condiciona la atención. Solicita previamente información específica sobre la entidad responsable, uso de datos seudonimizados, acceso, conservación y retirada. Puedes retirar tu consentimiento sin afectar a la asistencia.');
check(p,'He recibido y comprendido la información de protección de datos.');
check(p,'Consiento expresamente el uso de mis respuestas de salud seudonimizadas para mejorar el cuestionario en la prueba piloto, según la información específica recibida.');
field(p,'Nombre y apellidos (solo si procede)');field(p,'Firma (se recabará con el profesional; no se formaliza aquí)');field(p,'Fecha','date');

p=panel('Antes de empezar','Síntomas que requieren atención · No puntúa');
heading(p,'Atención inmediata');
note(p,'Si tienes alguno de estos síntomas ahora, o signos neurológicos súbitos recientes aunque hayan cedido, detén el cuestionario y llama al 112 (España).','danger');
const emergency=[
'¿Tienes dolor u opresión en el pecho de inicio reciente, persistente o intenso?',
'¿Tienes dificultad respiratoria intensa?',
'¿Has iniciado de forma súbita un dolor de cabeza extremadamente intenso?',
'¿Has presentado debilidad súbita de un lado del cuerpo, dificultad para hablar o confusión repentina, aunque hayan cedido?',
'¿Estás vomitando sangre o presentas sangrado abundante con mareo o desmayo?',
'¿Estás en peligro inmediato de hacerte daño?'];
const immediate=emergency.map(t=>choice(p,t,yesno)[0]);
note(p,'Si tienes pensamientos de hacerte daño, también puedes llamar al 024, línea de atención a la conducta suicida, gratuita, confidencial y disponible las 24 horas.','danger');
heading(p,'Valoración médica sin esperar a una consulta programada');
const medical=['¿Has perdido peso sin proponértelo?','¿Has visto sangre en las heces o heces negras?','¿Tienes fiebre o sudores nocturnos sin causa clara?','¿Has notado algún bulto nuevo?','¿Tienes dificultad para tragar o vómitos repetidos?','¿Has tenido un dolor de cabeza nuevo, intenso o distinto del habitual?','¿Has presentado recientemente dolor u opresión en el pecho que ya ha cedido?'].map(t=>choice(p,t,yesno)[0]);
note(p,'Si has marcado Sí, contacta con un servicio sanitario para determinar la urgencia. Las heces negras y el dolor torácico reciente, aunque haya cedido, requieren valoración urgente. Si reaparece el dolor torácico o hay deterioro grave, llama al 112.','notice');

p=panel('Datos y motivo de consulta');
field(p,'Nombre / código de paciente (usa un código en la prueba)');const emailField=field(p,'Correo electrónico','email',{placeholder:'nombre@ejemplo.com'});field(p,'Fecha','date');field(p,'Edad','number',{min:0,max:120});field(p,'Sexo (opcional)');choice(p,'¿Estás embarazada o en periodo de lactancia?',[...yesno,['NP','No procede']]);field(p,'Profesional');
heading(p,'Motivo de consulta');
['¿Qué es lo que más te preocupa de tu salud ahora mismo?','¿Desde cuándo lo notas?','¿Qué te gustaría conseguir en los próximos tres meses?','¿Qué has probado ya y con qué resultado?'].forEach(t=>field(p,t,'textarea'));
choice(p,'¿Has vivido en el último año una pérdida o un cambio vital importante?',yesno);

heading(p,'Suplementos y medicación');
function detailIfYes(p,label,detail){
  const [yes,no]=choice(p,label,yesno);
  const input=field(p,detail,'textarea');const wrapper=input.closest('label');wrapper.hidden=true;
  const sync=()=>{wrapper.hidden=!yes.checked;if(!yes.checked)input.value='';};
  yes.addEventListener('change',sync);no.addEventListener('change',sync);conditionalFields.push(sync);
}
detailIfYes(p,'¿Tomas suplementos alimenticios?','¿Cuáles?');
detailIfYes(p,'¿Tomas fármacos o medicación?','¿Cuáles?');
heading(p,'Hábitos');
choice(p,'¿Fumas?',yesno);
choice(p,'¿Consumes alcohol?',yesno);
choice(p,'¿Practicas deporte o actividad física?',yesno);
field(p,'Otros hábitos que quieras indicar','textarea');
heading(p,'Antecedentes personales');
detailIfYes(p,'¿Tienes antecedentes patológicos o enfermedades diagnosticadas?','¿Cuáles?');
detailIfYes(p,'¿Has tenido alguna intervención quirúrgica?','¿Qué intervención o intervenciones?');
detailIfYes(p,'¿Tienes alergias conocidas?','¿A qué?');
field(p,'Otros antecedentes relevantes','textarea');

p=panel('Digestión, alimentación y energía','Piensa en las últimas cuatro semanas. Marca una única opción por pregunta.');guide(p);heading(p,'Digestión');range(p,1,9);heading(p,'Alimentación y energía');range(p,10,15);
p=panel('Descanso, estrés y concentración','Piensa en las últimas cuatro semanas.');guide(p);heading(p,'Descanso y estrés');range(p,16,24);heading(p,'Sobre tu sueño (no puntúa)');choice(p,'¿Roncas intensamente de forma habitual?',yesno);choice(p,'¿Alguien ha observado pausas en tu respiración mientras duermes?',yesno);heading(p,'Concentración y memoria');range(p,25,27);
p=panel('Temperatura, hormonas, defensas y dolor','Piensa en las últimas cuatro semanas.');guide(p);heading(p,'Temperatura, piel y cabello');range(p,28,33);heading(p,'Bienestar hormonal');range(p,34,36);heading(p,'Defensas y piel');range(p,37,39);heading(p,'Dolor y movilidad');range(p,40,42);
p=panel('Boca, estado de ánimo y líquidos','Piensa en las últimas cuatro semanas.');guide(p);heading(p,'Boca');range(p,43,46);heading(p,'Estado de ánimo');range(p,47,49);heading(p,'Líquidos');range(p,50,52);
heading(p,'Información complementaria · no puntúa');
field(p,'Antecedentes de hígado o vesícula');field(p,'Protector de estómago (nombre y tiempo de uso)');field(p,'Horario habitual de acostarte','time');field(p,'Horario habitual de levantarte','time');choice(p,'¿Trabajas por turnos?',yesno);choice(p,'¿Horarios de sueño regulares?',yesno);choice(p,'Dificultad de concentración',['Mañana','Tarde','Noche','Todo el día','No procede'].map(t=>[t,t]));field(p,'Situación emocional: desde cuándo');choice(p,'¿Tienes apoyo?',[...yesno,['NS','No lo sé']]);field(p,'Dolor: localización');field(p,'Rigidez al despertar: minutos','number',{min:0});field(p,'Cambios de grasa abdominal, acné u otros cambios de vello');
p=panel('Preguntas complementarias','Responde solo lo que corresponda a tu situación. No puntúan en el perfil principal.');guide(p);
heading(p,'Ciclo menstrual y transición menopáusica');for(let i=1;i<=5;i++)choice(p,questions['M'+i],scale,'M'+i);field(p,'Situación actual: ciclo regular / irregular / perimenopausia / menopausia / no procede. Especificar.');
heading(p,'Salud sexual y urinaria masculina');for(let i=1;i<=3;i++)choice(p,questions['H'+i],scale,'H'+i);
heading(p,'Tránsito intestinal y vida diaria');field(p,'Deposiciones por semana','number',{min:0});choice(p,'Sensación de evacuación incompleta',yesno);field(p,'De 0 a 10, ¿cuánto afectan estos síntomas a tu vida cotidiana, trabajo, descanso o relaciones?','number',{min:0,max:10});
const finish=panel('Tu perfil funcional','Resultados orientativos a partir de tus respuestas. No es un diagnóstico ni una medición de la función de tus órganos.');
const profile=el('div','profile');finish.append(profile);
const summary=el('div','summary');finish.append(summary);const missing=el('p','note');finish.append(missing);
const elapsedText=el('p','notice');finish.append(elapsedText);
heading(finish,'Seguimiento');note(finish,'Guarda un archivo de seguimiento para compararlo en otra evaluación. No contiene nombre ni correo, pero sí puntuaciones de salud: consérvalo en un lugar seguro.');
const exportProfile=el('button','secondary','Guardar archivo de seguimiento');exportProfile.type='button';finish.append(exportProfile);
const importLabel=el('label','field','Importar hasta dos evaluaciones previas del mismo paciente (Rev. 08)');const importProfile=el('input');importProfile.type='file';importProfile.accept='.json,application/json';importProfile.multiple=true;importLabel.append(importProfile);finish.append(importLabel);
const importStatus=el('p','note');importStatus.setAttribute('role','status');finish.append(importStatus);
const clearComparison=el('button','secondary','Quitar comparación');clearComparison.type='button';clearComparison.hidden=true;finish.append(clearComparison);

heading(finish,'Tu valoración del resultado');
const identify=choice(finish,'¿Te identificas con el resultado del test?',yesno);
const lack=choice(finish,'¿Echas en falta algo?',yesno);
const feedbackDetail=field(finish,'¿Qué echas en falta o qué cambiarías?','textarea');const feedbackWrap=feedbackDetail.closest('label');feedbackWrap.hidden=true;
const syncFeedback=()=>{feedbackWrap.hidden=!lack[0].checked;if(!lack[0].checked)feedbackDetail.value='';};
lack.forEach(i=>i.addEventListener('change',syncFeedback));conditionalFields.push(syncFeedback);
const duration=choice(finish,'¿Cuánto tiempo has tardado en rellenarlo?',[['<5','Menos de 5 minutos'],['5–10','De 5 a 10 minutos'],['>10–15','Más de 10 y hasta 15 minutos'],['>15','Más de 15 minutos']]);
const difficult=choice(finish,'¿Ha habido alguna pregunta difícil de entender?',yesno);
const difficultDetail=field(finish,'¿Cuál o cuáles?','textarea');const difficultWrap=difficultDetail.closest('label');difficultWrap.hidden=true;
const syncDifficult=()=>{difficultWrap.hidden=!difficult[0].checked;if(!difficult[0].checked)difficultDetail.value='';};difficult.forEach(i=>i.addEventListener('change',syncDifficult));conditionalFields.push(syncDifficult);
const useful=choice(finish,'¿Consideras que este cuestionario puede ayudar a tu profesional a conocer mejor tu estado de salud?',yesno);
heading(finish,'Tu informe');
note(finish,'Puedes guardar el informe en PDF con el perfil, las respuestas y tu valoración. El envío se realiza desde tu aplicación de correo. Si contiene datos de salud, utiliza un canal seguro o un archivo cifrado; adjunta el PDF protegido antes de enviarlo.');
const share=choice(finish,'¿Autorizas compartir el informe y tu valoración con GHEOS PROYECTO NATURAL, S.L. (gheosbarcelona@gmail.com)?',yesno);
const shareMode=choice(finish,'¿Cómo prefieres compartirlo?',[['anonymous','Sin datos identificativos'],['full','Informe completo']]);
const modeWrap=shareMode[0].closest('fieldset');modeWrap.hidden=true;
const anonInfo=el('p','notice','La copia sin datos identificativos contiene el perfil y las 52 respuestas principales, además de tu valoración. Se excluyen nombre, correo, fecha, edad, profesional y textos libres. El destinatario podrá ver la dirección desde la que envíes el correo; no es anonimato completo.');anonInfo.hidden=true;finish.append(anonInfo);
const anonFeedback=field(finish,'Comentario para la copia sin datos identificativos (opcional; no incluyas nombres, lugares ni datos personales)','textarea');const anonFeedbackWrap=anonFeedback.closest('label');anonFeedbackWrap.hidden=true;
note(finish,'Compartirlo es voluntario. Si marcas No, podrás descargar el informe y enviártelo igualmente. Utiliza datos ficticios durante esta prueba.','notice');
const download=el('button','','Guardar mi informe completo en PDF');download.type='button';finish.append(download);
const mailSelf=el('button','secondary','Enviarme el informe por correo');mailSelf.type='button';finish.append(mailSelf);
const downloadGheos=el('button','','Guardar copia para Gheos');downloadGheos.type='button';downloadGheos.hidden=true;finish.append(downloadGheos);
const mailGheos=el('button','secondary','Compartir informe con Gheos');mailGheos.type='button';mailGheos.disabled=true;finish.append(mailGheos);
const deliveryStatus=el('p','note');deliveryStatus.setAttribute('role','status');finish.append(deliveryStatus);
function sharingSync(){
 const allowed=share[0].checked;
 if(!allowed){shareMode.forEach(i=>i.checked=false);anonFeedback.value=''}
 const anonymous=allowed&&shareMode[0].checked,ready=allowed&&shareMode.some(i=>i.checked);
 modeWrap.hidden=!allowed;anonInfo.hidden=!anonymous;anonFeedbackWrap.hidden=!anonymous;
 if(!anonymous)anonFeedback.value='';
 downloadGheos.hidden=!ready;mailGheos.disabled=!ready;
 downloadGheos.textContent=anonymous?'Guardar copia sin datos identificativos':'Guardar copia completa para Gheos';
}
[...share,...shareMode].forEach(i=>i.addEventListener('change',sharingSync));conditionalFields.push(sharingSync);

const revise=el('button','secondary','Revisar preguntas pendientes');revise.type='button';finish.append(revise);
const exitBtn=el('button','exit-btn','Salir');exitBtn.type='button';finish.append(exitBtn);
const scored=records.filter(r=>r.id&&/^\d+$/.test(r.id));
function makeProfile(interactive,includePrevious=true){return buildProfile(scored,interactive,includePrevious?previousProfiles:[])}
function elapsedLabel(){return elapsedSeconds===null?'Tiempo real: no registrado':'Tiempo real hasta el primer resultado: '+Math.floor(elapsedSeconds/60)+' min '+elapsedSeconds%60+' s (incluye pausas).'}
function refreshProfile(){profile.replaceChildren(makeProfile(true))}
function validateComparison(data){return data&&data.format==='gheos-health-screening-08'&&typeof data.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(data.date)&&Array.isArray(data.areas)&&data.areas.length===17&&data.areas.every((a,i)=>a&&a.i===i+1&&(a.score===null||Number.isInteger(a.score)&&a.score>=0&&a.score<=9)&&Array.isArray(a.validIds)&&a.validIds.length<=areas[i][2]-areas[i][1]+1&&a.validIds.every((n,j)=>Number.isInteger(n)&&n>=areas[i][1]&&n<=areas[i][2]&&(j===0||n>a.validIds[j-1])))}
exportProfile.onclick=()=>{if(!stats()){importStatus.textContent='Responde al menos una pregunta antes de guardar.';return;}const data={format:'gheos-health-screening-08',date:new Date().toISOString().slice(0,10),areas:calculateAreas(scored).map(({i,score,validIds})=>({i,score,validIds}))};const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=el('a');a.href=url;a.download='GHEOS-seguimiento-'+data.date+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);importStatus.textContent='Archivo preparado para guardar en tu dispositivo.';};
importProfile.onchange=async()=>{const files=Array.from(importProfile.files||[]);if(!files.length)return;if(files.length>2||files.some(f=>f.size>30000)){importStatus.textContent='Selecciona uno o dos archivos válidos.';importProfile.value='';return;}try{const data=await Promise.all(files.map(async f=>JSON.parse(await f.text())));if(!data.every(validateComparison))throw Error('invalid');previousProfiles=data.sort((a,b)=>a.date.localeCompare(b.date));refreshProfile();clearComparison.hidden=false;importStatus.textContent='Evaluaciones cargadas. Comprueba que pertenecen a la misma persona.';}catch{importStatus.textContent='Archivo no válido o de otra revisión; utiliza archivos generados por Rev. 08.';}finally{importProfile.value='';}};
clearComparison.onclick=()=>{previousProfiles=[];importProfile.value='';importStatus.textContent='';clearComparison.hidden=true;refreshProfile();};
function clearPilot(){startTime=null;elapsedSeconds=null;previousProfiles=[];importProfile.value='';importStatus.textContent='';clearComparison.hidden=true;elapsedText.textContent='';}

function response(r){if(r.check)return r.inputs[0].checked?'Marcado':'No marcado';if(r.options){const i=r.inputs.find(i=>i.checked);return i?(r.options===scale?(/^\d+$/.test(i.value)?i.value+' · ':'')+scale.find(x=>x[0]===i.value)[1]:r.options.find(x=>x[0]===i.value)[1]):'Sin respuesta'}return r.inputs[0].value.trim()||'Sin respuesta'}
function stats(){return scored.filter(r=>r.inputs.some(i=>i.checked)).length}
function safety(){const a=document.getElementById('alert');if(immediate.some(i=>i.checked)){a.hidden=false;a.textContent='Detén el cuestionario y llama al 112 (España). No esperes a completar el formulario.';return true}if(medical.some(i=>i.checked)&&current===1){a.hidden=false;a.textContent='Contacta con un servicio sanitario para determinar la urgencia. Si hay deterioro grave, llama al 112.'}else a.hidden=true;return false}
function render(scroll=true){panels.forEach((p,i)=>p.hidden=i!==current);document.getElementById('step-label').textContent=(current+1)+' de '+panels.length+' · '+panels[current].dataset.title;document.getElementById('progress').style.width=((current+1)/panels.length*100)+'%';document.getElementById('count').textContent=stats()+'/'+scored.length+' respuestas';document.getElementById('prev').disabled=current===0;const next=document.getElementById('next');next.hidden=current===panels.length-1;next.disabled=safety();if(current===panels.length-1){if(elapsedSeconds===null&&startTime!==null)elapsedSeconds=Math.max(0,Math.round((performance.now()-startTime)/1000));elapsedText.textContent=elapsedLabel();refreshProfile();const n=stats();summary.replaceChildren();[[n,'Preguntas respondidas'],[scored.length-n,'Sin responder']].forEach(([v,t])=>{const d=el('div');d.append(el('strong','',v),el('span','',t));summary.append(d)});missing.textContent=n===scored.length?'Has respondido las '+scored.length+' preguntas principales.':'Las preguntas sin respuesta se conservarán como omitidas; puedes revisarlas antes de descargar.';revise.hidden=n===scored.length}if(scroll)window.scrollTo({top:0,behavior:'instant'})}
document.getElementById('prev').onclick=()=>{if(current>0){current--;render()}};
document.getElementById('next').onclick=()=>{if(safety())return;if(current===1){const unanswered=[...immediate,...medical].some(i=>!Array.from(form.elements).some(x=>x.name===i.name&&x.checked));if(unanswered){alert('Responde a todas las preguntas de seguridad antes de continuar.');return}}if(current<panels.length-1){if(current===panels.length-2&&stats()<scored.length&&!confirm('Quedan '+(scored.length-stats())+' preguntas principales sin responder. ¿Quieres ver igualmente los resultados?'))return;if(current===0&&startTime===null)startTime=performance.now();current++;render()}};
form.addEventListener('change',()=>{document.getElementById('count').textContent=stats()+'/'+scored.length+' respuestas';document.getElementById('next').disabled=safety()});
form.addEventListener('submit',e=>e.preventDefault());
revise.onclick=()=>{const r=scored.find(r=>!r.inputs.some(i=>i.checked));if(r){current=panels.indexOf(r.panel);render();r.inputs[0].focus();r.inputs[0].closest('fieldset').scrollIntoView({block:'center'})}};
function printReport(anonymous=false){
 const out=document.getElementById('print');
 out.replaceChildren(el('h1','','GHEOS Health Screening · Rev. 08'),el('p','',anonymous?'Copia sin datos identificativos · Valoración del cuestionario':'Cuestionario del paciente · Respuestas · '+new Date().toLocaleDateString('es-ES')),el('p','','Versión de prueba. No constituye un diagnóstico.'));
 out.append(makeProfile(false,!anonymous),el('p','',elapsedLabel()));
 const addLine=(r)=>{const line=el('p');line.append(el('strong','',r.label+': '),document.createTextNode(response(r)));out.append(line)};
 if(anonymous){
  out.append(el('h2','','Respuestas principales'));
  scored.forEach(addLine);
  out.append(el('h2','','Valoración del cuestionario'));
  records.filter(r=>!r.heading&&[identify[0],lack[0],duration[0],difficult[0],useful[0]].includes(r.inputs[0])).forEach(addLine);
  if(anonFeedback.value.trim())out.append(el('p','','Comentario voluntario: '+anonFeedback.value.trim()));
  out.append(el('p','','Autorización de compartir con Gheos: Sí. Modalidad: sin datos identificativos.'));
 }else{
  for(const p of panels){out.append(el('h2','',p.dataset.title));records.filter(r=>r.panel===p).forEach(r=>{if(!r.heading&&(r.inputs[0].closest('.field')?.hidden||r.inputs[0].closest('fieldset')?.hidden||r.inputs[0]===anonFeedback))return;if(r.heading){out.append(el('h3','',r.heading));return}addLine(r)})}
 }
 const prevTitle=document.title;document.title=anonymous?'GHEOS Health Screening - copia sin datos identificativos':'GHEOS Health Screening - informe personal';
 window.print();document.title=prevTitle;
}
function feedbackComplete(){if(![identify,lack,duration,difficult,useful].every(options=>options.some(i=>i.checked))){deliveryStatus.textContent='Responde las cinco preguntas de valoración antes de preparar el informe.';return false}if(lack[0].checked&&!feedbackDetail.value.trim()){deliveryStatus.textContent='Indica qué echas en falta o qué cambiarías.';feedbackDetail.focus();return false}if(difficult[0].checked&&!difficultDetail.value.trim()){deliveryStatus.textContent='Indica qué pregunta fue difícil de entender.';difficultDetail.focus();return false}deliveryStatus.textContent='';return true}
download.onclick=()=>{if(feedbackComplete())printReport(false)};
downloadGheos.onclick=()=>{if(share[0].checked&&shareMode.some(i=>i.checked)&&feedbackComplete())printReport(shareMode[0].checked)};
function prepareMail(recipient,forGheos=false){if(!feedbackComplete())return;if(!recipient||(!forGheos&&(!emailField.value.trim()||!emailField.checkValidity()))){deliveryStatus.textContent='Introduce un correo electrónico válido en Datos y motivo de consulta.';return}const subject='GHEOS Health Screening · Informe';const body='Hola,\n\nAdjunto mi informe GHEOS Health Screening en PDF.\n';deliveryStatus.textContent=forGheos&&shareMode[0].checked?'Adjunta exclusivamente la copia sin datos identificativos. Gheos verá tu dirección de remitente.':'Se abre tu aplicación de correo. Adjunta el PDF que has guardado antes de enviar el mensaje. No se envía automáticamente.';location.href='mailto:'+encodeURIComponent(recipient)+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)}
mailSelf.onclick=()=>prepareMail(emailField.value.trim());
mailGheos.onclick=()=>{if(share[0].checked&&shareMode.some(i=>i.checked))prepareMail('gheosbarcelona@gmail.com',true)};

const exitScreen=document.getElementById('exit-screen');
const progressBar=document.querySelector('.progressbar'),progressMeta=document.querySelector('.progress-meta'),resetBtn=document.getElementById('reset');
exitBtn.onclick=()=>{
 if(!confirm('¿Seguro que quieres salir? Se borrarán todas las respuestas de esta sesión. Antes de salir, guarda el informe si deseas conservarlo.'))return;
 form.reset();clearPilot();conditionalFields.forEach(fn=>fn());
 document.getElementById('print').replaceChildren();profile.replaceChildren();summary.replaceChildren();missing.textContent='';deliveryStatus.textContent='';
 current=0;render(false);form.hidden=true;progressBar.hidden=true;progressMeta.hidden=true;resetBtn.hidden=true;
 exitScreen.hidden=false;document.getElementById('exit-title').focus();window.scrollTo({top:0,behavior:'instant'});
};
document.getElementById('restart').onclick=()=>{
 exitScreen.hidden=true;form.hidden=false;progressBar.hidden=false;progressMeta.hidden=false;resetBtn.hidden=false;current=0;render();
};
document.getElementById('reset').onclick=()=>{if(confirm('¿Borrar todas las respuestas del formulario? Esta acción no se puede deshacer.')){form.reset();clearPilot();conditionalFields.forEach(fn=>fn());document.getElementById('print').replaceChildren();current=0;render()}};
render(false);
