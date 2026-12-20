const lessons=[
["Normal heart sounds","S1 starts systole. S2 ends it. Listen for the longer pause after S2 at this resting rate.","S1 is clearest at the apex. S2 is more prominent at the base.","Mitral and tricuspid closure produce S1. Aortic and pulmonic closure produce S2.","The carotid upstroke follows S1. Use it to identify systole."],
["Physiologic S2 split","Two closely spaced sounds at the end of systole. This loop illustrates inspiration.","Upper left sternal border, with the diaphragm.","Inspiration increases right ventricular filling and delays pulmonic closure (P2) relative to aortic closure (A2).","Normal splitting narrows on expiration. A wide, fixed split suggests an atrial septal defect."],
["Third heart sound","Low-pitched S3 just after S2 during rapid filling.","Apex with the bell in the left lateral position for a left-sided S3.","Rapid early diastolic filling produces vibrations in the ventricle.","Can be normal in children and young adults. In an older adult with dyspnea, consider volume overload or heart failure."],
["Fourth heart sound","Low-pitched S4 just before the next S1.","Apex with the bell for a left-sided S4.","Atrial contraction pushes blood into a stiff ventricle late in diastole.","Think chronic hypertension with LV hypertrophy. Atrial fibrillation eliminates organized atrial contraction and S4."],
["Aortic stenosis","Harsh crescendo–decrescendo systolic murmur that radiates to the carotids.","Right second intercostal space near the sternum.","A narrow aortic valve accelerates blood leaving the left ventricle.","Exertional syncope, angina or dyspnea plus a weak, delayed carotid pulse points to aortic stenosis."],
["Mitral regurgitation","High-pitched blowing murmur extending from S1 to S2.","Apex, often radiating to the left axilla.","An incompetent mitral valve allows systolic backflow from LV to LA.","Axillary radiation favors MR over a ventricular septal defect. Chronic severe MR can add an S3."],
["Aortic regurgitation","High-pitched, blowing decrescendo beginning immediately after S2.","Left sternal border, leaning forward at end expiration.","Blood returns from the aorta into the LV during diastole.","Bounding pulses and a wide pulse pressure suggest significant chronic regurgitation."],
["Mitral stenosis","Opening snap after S2, then a low diastolic rumble with late accentuation in sinus rhythm.","Apex with the bell in the left lateral position.","Restricted mitral opening obstructs filling from LA to LV.","A shorter A2-to-opening-snap interval suggests higher LA pressure. Look for prior rheumatic fever."],
["Mitral valve prolapse","Midsystolic click followed here by a late systolic murmur.","Apex, with the diaphragm.","Leaflets bow into the LA. Sudden tension produces the click and associated leakage produces the murmur.","A click can occur alone. Late systolic regurgitation differs from classic holosystolic MR."],
["Obstructive HCM","Harsh crescendo–decrescendo systolic murmur.","Lower left sternal border or apex.","Septal hypertrophy and systolic anterior mitral motion narrow the LV outflow tract.","Exertional syncope in a young athlete with a family history of sudden death is a red flag."],
["Still’s murmur","Soft musical or vibrating early-to-mid systolic murmur.","Lower left sternal border toward the apex.","An innocent vibratory sound in a structurally normal heart. Its exact origin is uncertain.","Typical in a well preschooler with normal pulses and S2. A thrill or diastolic murmur needs evaluation."],
["Atrial septal defect","Systolic ejection murmur with a wide, fixed split S2.","Upper left sternal border.","Left-to-right atrial shunting increases flow across the pulmonary valve. That flow generates the murmur.","The key clue is persistent A2–P2 separation through respiration. This loop shows a representative beat."],
["Ventricular septal defect","Harsh holosystolic murmur, sometimes with a palpable thrill.","Lower left sternal border.","LV pressure drives blood through a restrictive septal opening into the RV during systole.","A small restrictive defect can be loud. Large defects can cause poor feeding and tachypnea as pulmonary resistance falls."],
["Patent ductus arteriosus","Continuous machinery-like murmur peaking near S2 and extending into diastole.","Below the left clavicle.","A persistent duct carries blood from the aorta to the pulmonary artery throughout the cycle.","Bounding pulses and wide pulse pressure reflect diastolic runoff. Prematurity is a classic clue."],
["Pulmonary stenosis","Harsh crescendo–decrescendo ejection murmur with delayed P2.","Upper left sternal border, often radiating toward the back.","A narrow pulmonary valve obstructs RV ejection and prolongs systole on the right.","An ejection click can accompany valvular stenosis. Severe obstruction may soften P2."]]
let index=0,ctx,source,start=0,pos=0,baseDuration,duration,data,marks,sys,playing=false,last=-1
const group=i=>i<4?'Core sounds':i<10?'Adult murmurs':'Pediatric murmurs'
list.innerHTML=lessons.map((l,i)=>([0,4,10].includes(i)?'<b>'+group(i)+'</b>':'')+'<button onclick="choose('+i+')">'+String(i+1).padStart(2,'0')+'　'+l[0]+'</button>').join('')
const hz=24000,pi=Math.PI
function choose(i){
stop();index=i%15;pos=0;last=-1;library.close()
let [title,...parts]=lessons[index]
nameTitle.textContent=title;counter.textContent=group(index)+'　 /　'+String(index+1).padStart(2,'0')+' of 15'
notes.innerHTML='<h2>Listening guide</h2>'+parts.map((p,j)=>j===3?'<div class=pearl><b>Board pearl</b>'+p+'</div>':'<b>'+['Timing & quality','Best heard at','Mechanism'][j]+'</b><p>'+p+'</p>').join('')
Array.from(list.querySelectorAll('button')).forEach((b,j)=>b.classList.toggle('active',j===index))
baseDuration=index>=10?.625:5/6;sys=index>=10?.43:.38;rate.textContent=Math.round(60/baseDuration)+' BPM'

marks=[[.045,'S1',65,.095,.7],[sys+.045,'S2',94,.072,.64]]
if([1,11,14].includes(index)){marks[1][1]='A2';marks.push([sys+.045+(index===1?.052:.075)/baseDuration,'P2',107,.052,index===14?.23:.49])}
if(index===2)marks.push([.62,'S3',39,.105,.52])
if(index===3)marks.push([.88,'S4',42,.09,.48])
if(index===7)marks.push([.54,'OS',170,.038,.6])
if(index===8)marks.push([.245,'Click',202,.031,.65])
synthesize()
pos=.045;selected=events.findIndex(e=>e.n==='S1');shown=null;hole.setAttribute('d',index===11?'M205 161L280 161':index===12?'M226 239L261 239':index===13?'M290 62L310 93':'')
draw()
}
// Stretch phase-based envelopes, keeping oscillators and filters on the sample clock.
// Preserve contrast at moderate levels and round off only the peaks.
function mix(x){
 const a=Math.abs(x)*1.29
 return Math.sign(x)*(a<.72?a:.72+.27*Math.tanh((a-.72)/.27))
}
function synthesize(){
data=new Float32Array(Math.round(hz*baseDuration/Number(speed.value)))
duration=data.length/hz
setupEvents();let noise=0,prev=0
for(let k=0;k<data.length;k++){
let t=k/data.length,x=(t-.045)/sys,y=(t-sys-.045)/(.955-sys),v=0,flowGain=1
for(let [p,label,f,d,a] of marks){
let z=(k-Math.round(p*data.length))/hz
const closure=label==='S1'||label==='S2'||label==='A2'||label==='P2'
// Give each closure room without cutting a gap in continuous murmurs.
if(closure && z>-.012 && z<d+.010){
 const edge=Math.min(1,(z+.012)/.019,(d+.010-z)/.028)
 flowGain=Math.min(flowGain,1-.68*Math.sin(edge*pi/2)**2)
}
if(z>=0&&z<d){
 const phase=2*pi*f*z
 let tone=Math.sin(phase)+.38*Math.sin(1.65*phase)
 if(closure)tone=1.68*(tone+.31*Math.sin(3*phase)+.18*Math.sin(4*phase))
 v+=partsByName[label][k]=a*Math.sin(pi*z/d)**.65*Math.exp(-11*z)*tone
}}
let e=0
if(x>=0&&x<=1){
if([4,9,11,14].includes(index))e=Math.sin(pi*Math.max(0,(x-.14)/.86))**1.4*(index===11?.22:.46)
if([5,12].includes(index))e=.32
if(index===8&&t>.245)e=.34
if(index===10&&x<.73)partsByName.flow[k]=.16*Math.sin(pi*x/.73)*Math.sin(2*pi*123*k/hz)}
if(y>0&&t<1&&index===6)e=.42*(1-y)**3
if(t>.56&&index===7)e=.23*(.6+Math.cos(2*pi*(t-.56)/.44)*.4)
if(index===13)e=.12+.29*(1-Math.abs(t-sys-.045)*1.8)
prev+=.025*(noise-prev);noise+=(index===7?.03:.11)*(Math.random()*2-1-noise)
partsByName.flow[k]=(partsByName.flow[k]+e*(noise-prev)*3)*flowGain;data[k]=mix(v+partsByName.flow[k])}
 }
function time(){return playing?(pos+(ctx.currentTime-start)/duration)%1:pos}
function stop(){
pos=time()
if(source){source.onended=null;source.stop();source.disconnect()}
source=null;playing=false;isolated=false;play.textContent='▶　Play'
}
function begin(single=false){
isolated=single
ctx??=new AudioContext()
ctx.resume()
const buf=ctx.createBuffer(1,data.length,hz)
buf.copyToChannel(single?events[selected].samples.map(mix):data,0)
source=ctx.createBufferSource()
source.buffer=buf
source.loop=!single
source.connect(ctx.destination)
start=ctx.currentTime
if(single){
 const event=events[selected],node=source
 node.onended=()=>{if(source===node)focusEvent(selected)}
 node.start(start,event.p*duration,(event.end-event.p)*duration)
}else source.start(start,(pos%1)*duration)
playing=true;play.textContent='Ⅱ　Pause'
}
play.onclick=()=>playing?stop():begin()
function seek(t){let on=playing;stop();pos=t;selected=-1;if(on)begin();draw()}
speed.oninput=()=>{
 const resume=playing,single=isolated
 stop()
 synthesize()
 shown=null
 if(single)isolate()
 else if(resume)begin()
 draw()
}
trace.onclick=e=>{if(e.offsetY<32){let x=e.offsetX/trace.clientWidth;let dif=events.map(a=>Math.abs(x-(a.flow?(index===13?.73:(a.p+a.end)/2):a.p)));return focusEvent(dif.indexOf(Math.min(...dif)))}stop();selected=-1;pos=Math.min(.999,e.offsetX/trace.clientWidth);draw()}
function draw(){
let t=time(),f=(t%1+.955+1e-8)%1,s=f<sys,q=s?f/sys:(f-sys)/(1-sys)
phase.textContent=s?'Systole':'Diastole'
muscle.setAttribute('transform','translate(240 180) scale('+(1-.065*(s?Math.sin(q*pi/2):Math.max(0,1-q*2)))+') translate(-240 -180)')
let transit=f<.054||(!s&&f<sys+.075),stage=Number(s)+2*Number(transit);if(last!==stage){
last=stage
av.setAttribute('d',s?'M151 213Q178 211 203 201M283 190Q305 198 329 204':'M151 213L170 235M203 201L200 226M283 190L277 218M329 204L313 226')
sl.setAttribute('d',s?'M202 178L196 160M230 175L224 157M249 172L243 151M273 164L269 146':'M202 178Q216 186 230 175M249 172Q263 177 273 164')
if(transit){av.setAttribute('d','M151 213Q178 211 203 201M283 190Q305 198 329 204');sl.setAttribute('d','M202 178Q216 186 230 175M249 172Q263 177 273 164')}
let paths=s?['M199 253Q218 230 215 165T257 109L328 89','M295 278Q284 216 249 138T276 59']:['M160 80Q152 151 174 192L191 252','M361 143Q304 148 302 182L291 270']
let jet=({4:'M271 195L239 117',5:'M300 252L315 147',6:'M242 138L278 238',7:'M306 169L289 254',8:'M299 243L313 150',9:'M286 236L253 161',11:'M297 160L178 160',12:'M282 239L197 239',13:'M290 61L311 94',14:'M215 200L224 129'})[index]
if(transit)paths=['','']
gold.textContent=jet?'　● Abnormal flow':''
if(!transit&&s&&index===4)sl.setAttribute('d','M202 178L196 160M230 175L224 157M249 172L254 157M273 164L263 154')
if(!transit&&s&&index===14)sl.setAttribute('d','M202 178L211 160M230 175L221 160M249 172L243 151M273 164L269 146')
if(!transit&&!s&&index===7)av.setAttribute('d','M151 213L170 235M203 201L200 226M283 190L302 214M329 204L312 216')
if(jet&&(!transit||[5,6,11,12,13].includes(index))&&([11,13].includes(index)||s!==[6,7].includes(index)))paths.push(jet)
flows.innerHTML=paths.map((p,j)=>'<path d="'+p+'" marker-end="url(#tip)" stroke-dasharray="6 6" '+(j===2?'stroke="#ffda71" stroke-width="6"':'')+'/>').join('')
if(flows.children[2]&&[4,7,9,14].includes(index)){
let [x,y]=({4:[239,117],7:[289,254],9:[253,161],14:[224,129]})[index]
for(let j=0;j<10;j++){
let dot=document.createElementNS('http://www.w3.org/2000/svg','circle')
dot.setAttribute('cx',x+Math.sin(j*4)*11);dot.setAttribute('cy',y+Math.cos(j*3)*13);dot.setAttribute('r',1.8);dot.setAttribute('stroke','#ffdf76');flows.append(dot)}
}
}
flows.setAttribute('stroke-dashoffset',-q*72)
flows.children[2]?.setAttribute('opacity',index===8&&f<.2?0:.83+.17*Math.sin(q*60))
for(let j=3;j<flows.children.length;j++)flows.children[j].setAttribute('opacity',.5+.5*Math.sin(j+q*32))
render(t%1)
}
let events,partsByName,selected,shown,isolated
const colors=['#256495','#aa500f','#b02c47','#72429a','#067357','#946606']
const sources={
S1:[0,'Mitral & tricuspid closure','Rising ventricular pressure closes both atrioventricular valves. Tension in the valve apparatus and surrounding tissue produces S1.','LV pressure exceeds LA pressure. RV pressure exceeds RA pressure.',[[176,207],[306,198]]],
S2:[0,'Aortic & pulmonary closure','As ejection ends, the aortic and pulmonary valves close. Their vibrations usually blend into S2.','Aortic pressure exceeds LV pressure. Pulmonary artery pressure exceeds RV pressure.',[[260,168],[215,177]]],
A2:[0,'Aortic valve closure','The left ventricle finishes ejecting first. Listen for the first component of S2.','Aortic pressure rises above falling LV pressure.',[[260,168]]],
P2:[0,'Pulmonary valve closure','Right ventricular ejection ends later. The second component of S2 is now distinct.','Pulmonary artery pressure exceeds RV pressure.',[[215,177]]],
S3:[3,'Rapid ventricular filling','Early diastolic inflow decelerates and sets the ventricular wall and supporting structures vibrating.','Atrial pressure exceeds ventricular pressure after the AV valves open.',[[286,253]]],
S4:[3,'Atrial kick into a stiff LV','Atrial contraction forces the last portion of blood into a poorly compliant ventricle just before S1.','Atrial contraction raises LA pressure. Even a small filling volume sharply increases LV pressure.',[[290,252]]],
OS:[5,'Mitral opening snap','The stenotic but mobile leaflets abruptly tense as they open. The low rumble follows.','Falling LV pressure drops below elevated LA pressure.',[[306,201]]],
Click:[5,'Mitral leaflet prolapse','The leaflet bows into the atrium. Sudden tension on the valve apparatus produces the click.','LV pressure exceeds LA pressure during systole.',[[306,201]]]}
function setupEvents(){
partsByName={flow:new Float32Array(data.length)}
events=marks.map(([p,n,f,d])=>{partsByName[n]=new Float32Array(data.length);return {p,n,end:Math.min(1,p+d/duration),info:sources[n],samples:partsByName[n]}})
let b=.045+sys
let m=({
4:[.099,b,'Aortic stenosis',1,'LV → aorta across a narrowed valve','LV systolic pressure exceeds aortic pressure across the obstruction.',260,165],
5:[.045,b,'Mitral leak',2,'LV → LA through an incompetent valve','LV pressure exceeds LA pressure throughout systole.',306,199],
6:[b,1,'Aortic leak',2,'Aorta → LV through an incompetent valve','Aortic pressure exceeds LV pressure after S2. The gradient usually falls as diastole progresses.',260,165],
7:[.56,1,'Mitral stenosis',1,'LA → LV across a narrowed valve','LA pressure stays above LV pressure during filling. Atrial contraction increases the gradient.',306,199],
8:[.245,b,'Late leak',2,'LV → LA after prolapse','LV pressure exceeds LA pressure. Leakage starts once the leaflets lose contact.',306,199],
9:[.099,b,'LV outflow',1,'Dynamic outflow obstruction','LV pressure upstream of the narrowing exceeds pressure in the aorta.',269,198],
10:[.045,.045+sys*.73,'Vibration',4,'Innocent systolic vibration','Normal systolic ejection occurs without a fixed pathological pressure gradient. The highlighted area is approximate.',275,224],
11:[.099,b,'Pulmonary flow',4,'Extra flow across the pulmonary valve','Higher LA than RA pressure and greater RV compliance favor a left-to-right shunt. The sound comes from increased RV output.',215,175],
12:[.045,b,'Septal jet',4,'LV → RV through the septum','Higher LV systolic pressure drives a high-velocity jet into the RV.',244,239],
13:[0,1,'Ductal flow',4,'Aorta → pulmonary artery','Aortic pressure exceeds pulmonary artery pressure in both phases in this example.',300,78],
14:[.099,b,'Pulmonary stenosis',1,'RV → pulmonary artery through a narrow valve','RV systolic pressure exceeds pulmonary artery pressure across the obstruction.',215,175]
})[index]
if(m){let [p,end,n,color,title,pr,x,y]=m;events.push({p,end,n,info:[color,title,lessons[index][3],pr,[[x,y]]],samples:partsByName.flow,flow:true})}
events.sort((a,b)=>a.p-b.p)
events.forEach(e=>e.color=colors[e.info[0]])
labels.innerHTML=events.map((e,i)=>'<button style="--t:'+e.color+'" onclick="focusEvent('+i+')">'+e.n+'</button>').join('')
}
function focusEvent(i){stop();selected=i;let e=events[i];pos=e.flow?(e.p+e.end)/2:e.p+.008;draw()}
function step(d){focusEvent((selected+d+events.length)%events.length)}
function isolate(){
stop();let e=events[selected];pos=e.p;begin(true)

}
function render(t){
let active=events.findLast(e=>!e.flow&&t>=e.p&&t<e.end)||events.find(e=>e.flow&&t>=e.p&&t<e.end)
if(!isolated&&(playing||selected<0))selected=events.indexOf(active||events.filter(e=>e.p<=t).pop()||events[0])
let e=events[selected]
if(shown!==e){
shown=e;let [color,title,msg,pr,points]=e.info
document.body.style.setProperty('--ink',e.color);number.textContent=e.n+'  /  '+(selected+1)+' of '+events.length
eventName.textContent=title;why.textContent=msg;pressure.textContent=pr
halo.innerHTML=points.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="21" stroke="white" stroke-width="6" fill="none"/><circle cx="'+x+'" cy="'+y+'" r="21" stroke="'+e.color+'" stroke-width="4" fill="none"/>').join('')
Array.from(labels.children).forEach((btn,i)=>btn.classList.toggle('chosen',i===selected))
}
halo.style.opacity=playing&&!active&&!isolated?0:1
let [c,w,h]=surface(trace),b=sys+.045,mid=h*.51
for(let [l,r,bg,label] of [[0,.045,'#edf4f8',''],[.045,b,'#fceeea','SYSTOLE'],[b,1,'#edf4f8','DIASTOLE']]){
c.fillStyle=bg;c.fillRect(l*w,32,(r-l)*w,h-56);c.fillStyle='#536774';c.fillText(label,(l+r)*w/2,h-7)}
let flow=events.find(x=>x.flow)
if(flow){
let rect=(t)=>{let x=(t-.045)/sys,y=(t-b)/(1-b)
return mid*.41*({4:1,9:1,11:.55,14:1}[index]?Math.sin(Math.PI*Math.max(0,(x-.14)/.86))**1.4*(index===11?.6:1):index===6?(1-y)**3:index===7?.6*(.6+.4*Math.cos(2*pi*(t-.56)/.44)):index===13?1-.98*Math.abs(t-b):index===10?.6*Math.sin(pi*x/.73):.75)}
c.beginPath();for(let i=0;i<=200;i++){let t=flow.p+(flow.end-flow.p)*(i<=100?i:200-i)/100;c.lineTo(t*w,mid+rect(t)*(i<=100?-1:1))}c.closePath();c.fillStyle=flow.color+'20';c.fill();c.strokeStyle=flow.color;c.stroke()
}
for(let k=0;k<w;k++){
let peak=0;for(let j=Math.floor(k*data.length/w);j<(k+1)*data.length/w&&j<data.length;j++)peak=Math.max(peak,Math.abs(data[j]))
let pt=k/w,owner=events.findLast(a=>!a.flow&&pt>=a.p&&pt<a.end)||events.find(a=>a.flow&&pt>=a.p&&pt<a.end)
c.fillStyle=owner?.color||'#60747a';c.fillRect(k,mid-peak*h*.29,1,1+2*peak*h*.29)}
for(let a of events){
let x=w*(a.flow?(index===13?.73:(a.p+a.end)/2):a.p),y=a.n==='P2'||a.n==='OS'?27:13
c.fillStyle=a.color;c.fillText(a.n,x,y);c.fillRect(x,y+3,1,37-y)}
cursor(c,w*t,31,h-23)
if(layers.open)timing(t,b)
}
function surface(el){let w=el.clientWidth,h=el.clientHeight;el.width=w*2;el.height=h*2;let c=el.getContext('2d');c.scale(2,2);c.textAlign='center';c.font='600 '+(w<480?10:12)+'px system-ui';return [c,w,h]}
function cursor(c,x,y,end){c.fillStyle='#b33c36';c.fillRect(x,y,2,end-y);c.beginPath();c.arc(x+1,y,3,0,7);c.fill()}
function timing(t,b){
let [c,w,h]=surface(tracks),p2=marks.find(m=>m[1]==='P2')?.[0]||b
c.strokeStyle='#297974';c.beginPath()
for(let k=0;k<w;k++){let u=k/w,g=(p,s)=>Math.exp(-(((u-p)/s)**2));c.lineTo(k,35-7*g(.86,.033)+5*g(.009,.007)-26*g(.022,.008)+9*g(.036,.008)-11*g(b-.08,.055))}c.stroke()
let names=['Mitral','Tricuspid','Aortic','Pulmonary'],states={14:[3,'Stenotic'],4:[2,'Stenotic'],5:[0,'Leaking'],6:[2,'Leaking'],7:[0,'Stenotic'],8:[0,'Prolapse']},ab=states[index]||(index===14?[3,'Stenotic']:[])
names.forEach((n,i)=>{
let y=59+i*32,start=i<2?(i===0&&index===7?.54:(i?p2:b)+.075):.099,end=i===3?p2:b
c.fillStyle='#edf0f2';c.fillRect(0,y,w,26);c.fillStyle='#bde5dc'
if(i<2){c.fillRect(0,y,.045*w,26);c.fillRect(start*w,y,(1-start)*w,26)}else c.fillRect(start*w,y,(end-start)*w,26)
c.fillStyle='#203d44';c.fillText(n,w*.24,y+17);c.fillText(i<2?'Open':'Closed',w*.76,y+17)
})
cursor(c,t*w,2,h-6)
key.textContent='Schematic ECG · Green = open, gray = closed. All four closed during pressure transitions in a normal heart. '+(ab.length?names[ab[0]]+' valve — '+ab[1].toLowerCase()+'. Bars show expected opening times.':'')
}
layers.ontoggle=draw
choose(0);function tick(){if(playing)draw();requestAnimationFrame(tick)}tick();onresize=draw
