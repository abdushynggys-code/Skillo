const svg = document.querySelector('#board');
const content = document.querySelector('#content');
const viewport = document.querySelector('#viewport');
const status = document.querySelector('#save-status');
const storageKey = 'skillo-home-design-board-v6';
const tools = [['select','↖ Select'],['pen','✎ Pen'],['marker','▰ Marker'],['eraser','⌫ Eraser'],['text','T Text'],['note','▤ Note'],['arrow','↗ Arrow'],['line','╱ Connector'],['rect','□ Rectangle'],['ellipse','○ Circle'],['pan','✋ Pan']];
const colors = ['#263954','#3157d5','#e57f56','#e5b94d','#61a88b','#9a6bc3','#ffffff'];
let objects = [], selected = null, tool = 'select', color = colors[0], size = 3;
let camera = { x: 0, y: 0, zoom: 0.78 }, drag = null, history = [], future = [], saveTimer, lastTap = null;
let idCounter = 0;
const id = () => `item-${Date.now()}-${++idCounter}`;
const clone = value => JSON.parse(JSON.stringify(value));
const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const attr = (name, value) => `${name}="${esc(value)}"`;

function seed() {
  const items = [];
  const add = item => { const stored = { id: id(), ...item }; items.push(stored); return stored; };
  const rect = (x,y,w,h,fill='#fff',stroke='#ccd5e2',radius=14) => add({type:'rect',x,y,w,h,fill,stroke,radius,sw:1.5});
  const text = (x,y,value,font=17,weight=500,fill='#263954') => add({type:'text',x,y,text:value,font,weight,fill});
  const line = (x,y,x2,y2,stroke='#c7d2e1',sw=2) => add({type:'line',x,y,x2,y2,stroke,sw});
  const spark = (x,y,w,h) => add({type:'spark',x,y,w,h,family:'fire'});
  text(70,55,'Desktop · Home',20,700); text(1010,55,'Mobile · Home',20,700);
  text(70,80,'Revision 6 · calm Home and a special Spark unlock',13,400,'#74839a');
  text(1010,80,'Revision 6 · same Home layout, unlock concept below',13,400,'#74839a');
  rect(70,105,880,680,'#f9fafc','#bdc9d9',18);
  rect(70,105,880,62,'#fff','#bdc9d9',18); rect(70,149,880,18,'#fff','#fff',0);
  text(94,144,'skillo ✳',21,800,'#3157d5'); text(606,142,'Home    My Path    Practice    Profile',13,600,'#63738a');
  text(100,209,'Welcome back.',30,700); text(100,235,'Your learning, your choice.',14,400,'#7e8da2');
  rect(100,261,820,160,'#fff8eb','#e6c898',16); spark(124,290,64,64);
  text(207,297,'YOUR STREAK',12,700,'#9a642b'); text(207,335,'7 days',30,700,'#a95f22');
  text(207,366,'Equipped Streak Spark',13,450,'#7b6b58');
  line(377,282,377,400,'#e6d2af',1.5);
  text(400,297,'LEVEL PROGRESS',12,700,'#9a642b'); text(400,328,'XP toward next level',15,500,'#6f6253');
  rect(400,348,252,9,'#eadfc9','#eadfc9',5); rect(400,348,126,9,'#c5873d','#c5873d',5);
  text(400,384,'Progress amount shown here',12,400,'#8a775e');
  line(677,282,677,400,'#e6d2af',1.5);
  text(700,297,'COINS',12,700,'#9a642b'); text(700,328,'Balance shown here',15,500,'#6f6253');
  rect(700,355,192,42,'#fff','#d8b983',10); text(716,382,'See streak details →',14,650,'#8c5a1f');
  rect(100,442,820,142,'#fff','#b8c9f1',18); text(126,477,'CONTINUE YOUR LESSON',12,700,'#4163b3');
  text(126,521,'Present Simple',32,700); text(126,551,'English path · Lesson 3',16,450,'#5f7090');
  rect(692,490,198,50,'#3157d5','#3157d5',11); text(711,521,'Continue lesson →',15,650,'#fff');
  rect(100,608,394,153,'#fff','#d5dfeb',15); text(124,646,'Daily Thought',18,650);
  text(124,680,'Thought from the daily feed',14,450,'#64758e'); text(124,730,'Show an author only when verified',12,400,'#8a99ad');
  rect(512,608,408,153,'#fff','#d5dfeb',15); text(536,646,'Daily Question',18,650);
  text(536,680,'Question from the daily feed',14,450,'#64758e');
  text(536,730,'Answer and view details when available',12,400,'#8a99ad');
  rect(1010,105,355,900,'#f9fafc','#bdc9d9',24); rect(1010,105,355,55,'#fff','#bdc9d9',18);
  rect(1010,145,355,15,'#fff','#fff',0); text(1030,140,'skillo ✳',18,800,'#3157d5'); text(1326,140,'☰',17,700);
  text(1030,198,'Welcome back.',24,700); text(1030,222,'Your learning, your choice.',12,400,'#7e8da2');
  rect(1030,241,315,166,'#fff8eb','#e6c898',14); spark(1047,254,48,48);
  text(1108,275,'7-day streak',18,700,'#a56827');
  text(1108,299,'Equipped Spark artwork',12,450,'#8a745b');
  line(1047,319,1328,319,'#e6d2af',1.5);
  text(1047,342,'Level progress',13,650,'#725b3c'); text(1047,365,'XP to next level',12,450,'#8a745b');
  rect(1047,375,177,7,'#eadfc9','#eadfc9',4); rect(1047,375,88,7,'#c5873d','#c5873d',4);
  text(1242,342,'Coins',13,650,'#725b3c'); text(1242,365,'Balance',12,450,'#8a745b');
  text(1242,395,'Details →',12,650,'#8c5a1f');
  rect(1030,425,315,178,'#fff','#b8c9f1',16); text(1047,455,'CONTINUE YOUR LESSON',12,700,'#4163b3');
  text(1047,490,'Present Simple',24,700); text(1047,518,'English path · Lesson 3',14,450,'#5f7090');
  rect(1047,530,281,49,'#3157d5','#3157d5',10); text(1116,560,'Continue lesson →',14,700,'#fff');
  rect(1030,621,315,190,'#fff','#d5dfeb',14); text(1047,657,'Daily Question',18,650);
  text(1047,689,'Question from the daily feed',14,450,'#64758e');
  rect(1047,710,281,44,'#f7f9fc','#d5dfeb',8); text(1061,738,'Answer today’s question',13,500,'#63738a');
  text(1047,783,'Answer and view details when available',12,400,'#8a99ad');
  rect(1030,829,315,126,'#fff','#d5dfeb',14); text(1047,865,'Daily Thought',18,650);
  text(1047,897,'Thought from the daily feed',14,450,'#64758e');
  text(1047,931,'Author shown only when verified',12,400,'#8a99ad');
  line(1030,975,1345,975,'#d5dfeb',1); text(1092,994,'Home       Path       Practice',11,600,'#8090a6');
  // Visual-direction accents stay in the sketch, separate from application UI.
  rect(100,442,5,142,'#3157d5','#3157d5',2);
  rect(1030,425,4,178,'#3157d5','#3157d5',2);
  text(177,285,'✦',18,700,'#e2a43c'); text(1084,256,'✦',15,700,'#e2a43c');
  const rewardCopy = items.find(item => item.type === 'text' && item.text === 'Progress amount shown here');
  if (rewardCopy) rewardCopy.text = 'More XP unlocks more Sparks';
  text(70,1080,'Spark unlock · design exploration',22,700);
  text(70,1105,'A calm celebration for a new collectible. This is a preview, not an unlock rule.',13,400,'#74839a');
  text(1010,1080,'Mobile · Spark unlock',20,700);
  text(1010,1105,'Tap sized actions and clear choices',13,400,'#74839a');
  rect(70,1130,880,645,'#f7f8fb','#bdc9d9',20);
  rect(178,1178,664,530,'#fff','#d5dfeb',22);
  text(462,1222,'NEW SPARK',13,750,'#9a642b');
  const desktopUnlockSpark = spark(469,1262,82,82); desktopUnlockSpark.context = 'unlock-spark';
  const desktopStar1 = text(435,1294,'✦',20,700,'#dda23d'); desktopStar1.context = 'unlock-star'; desktopStar1.phase = 1;
  const desktopStar2 = text(561,1287,'✦',16,700,'#dda23d'); desktopStar2.context = 'unlock-star'; desktopStar2.phase = 2;
  const desktopStar3 = text(552,1361,'✧',17,700,'#dcb66b'); desktopStar3.context = 'unlock-star'; desktopStar3.phase = 3;
  text(438,1392,'First flame',30,700);
  text(363,1423,'Your practice opened a new Spark.',15,450,'#64758e');
  rect(420,1443,180,34,'#fff5e3','#e7c58d',17);
  text(449,1465,'Hearth collection',12,700,'#9a642b');
  line(225,1497,795,1497,'#e8edf3',1.5);
  text(225,1535,'Make it yours',18,650);
  text(225,1563,'Equip it now or keep the Spark you already use.',14,450,'#64758e');
  rect(225,1591,262,52,'#3157d5','#3157d5',11); text(301,1624,'Equip Spark',16,700,'#fff');
  rect(507,1591,288,52,'#fff','#cbd6e5',11); text(575,1624,'Keep current Spark',15,650);
  text(225,1680,'See all Sparks in your collection',13,600,'#4163b3');
  rect(1010,1130,355,645,'#f7f8fb','#bdc9d9',24);
  rect(1030,1170,315,568,'#fff','#d5dfeb',18);
  text(1121,1208,'NEW SPARK',12,750,'#9a642b');
  const mobileUnlockSpark = spark(1157,1232,62,62); mobileUnlockSpark.context = 'unlock-spark';
  const mobileStar1 = text(1128,1261,'✦',15,700,'#dda23d'); mobileStar1.context = 'unlock-star'; mobileStar1.phase = 1;
  const mobileStar2 = text(1225,1250,'✦',13,700,'#dda23d'); mobileStar2.context = 'unlock-star'; mobileStar2.phase = 2;
  text(1105,1335,'First flame',25,700);
  text(1061,1360,'Your practice opened a new Spark.',13,450,'#64758e');
  rect(1111,1378,154,31,'#fff5e3','#e7c58d',16); text(1130,1399,'Hearth collection',11,700,'#9a642b');
  line(1050,1432,1325,1432,'#e8edf3',1.5);
  text(1050,1462,'Make it yours',17,650);
  text(1050,1489,'You can change Sparks later.',12,450,'#64758e');
  rect(1050,1514,275,50,'#3157d5','#3157d5',10); text(1144,1545,'Equip Spark',14,700,'#fff');
  rect(1050,1576,275,46,'#fff','#cbd6e5',10); text(1118,1605,'Keep current Spark',13,650);
  text(1082,1685,'See all Sparks in your collection',12,600,'#4163b3');
  return items;
}

function valid(item) {
  const coordinate = value => Number.isFinite(value) && Math.abs(value) <= 100000;
  if (!item || typeof item.id !== 'string' || item.id.length > 100 || !coordinate(item.x) || !coordinate(item.y)) return false;
  if (item.context !== undefined && !['unlock-spark','unlock-star'].includes(item.context)) return false;
  if (item.phase !== undefined && ![1,2,3].includes(item.phase)) return false;
  if (['rect','ellipse','note','spark'].includes(item.type)) return coordinate(item.w) && coordinate(item.h) && item.w > 0 && item.h > 0;
  if (item.type === 'text') return typeof item.text === 'string' && item.text.length <= 1000 && coordinate(item.font ?? 16);
  if (item.type === 'line' || item.type === 'arrow') return coordinate(item.x2) && coordinate(item.y2);
  if (item.type === 'path') return Array.isArray(item.points) && item.points.length > 0 && item.points.length <= 20000 && item.points.every(p => Array.isArray(p) && p.length === 2 && p.every(coordinate));
  return false;
}
function load() {
  try { const saved = JSON.parse(localStorage.getItem(storageKey)); if (saved?.version === 6 && Array.isArray(saved.objects) && saved.objects.every(valid)) { objects = saved.objects; return; } } catch { /* Start with the seed. */ }
  objects = seed();
}
function save() { try { localStorage.setItem(storageKey, JSON.stringify({version:6,objects})); status.textContent = 'Saved locally'; } catch { status.textContent = 'Local save failed · download JSON'; } }
function changed() { status.textContent = 'Unsaved changes'; clearTimeout(saveTimer); saveTimer = setTimeout(save, 700); render(); }
function checkpoint() { history.push(clone(objects)); if (history.length > 60) history.shift(); future = []; }
function undo() { if (!history.length) return; future.push(clone(objects)); objects = history.pop(); selected = null; changed(); }
function redo() { if (!future.length) return; history.push(clone(objects)); objects = future.pop(); selected = null; changed(); }
function bounds(o) {
  if (o.type === 'rect' || o.type === 'note' || o.type === 'spark') return {x:o.x,y:o.y,w:o.w,h:o.h};
  if (o.type === 'ellipse') return {x:o.x,y:o.y,w:o.w,h:o.h};
  if (o.type === 'text') return {x:o.x-3,y:o.y-(o.font||16),w:Math.max(25,(o.text||'').length*(o.font||16)*.56),h:(o.font||16)+7};
  if (o.type === 'path') { const xs=o.points.map(p=>p[0]), ys=o.points.map(p=>p[1]); return {x:Math.min(...xs),y:Math.min(...ys),w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys)}; }
  return {x:Math.min(o.x,o.x2),y:Math.min(o.y,o.y2),w:Math.abs(o.x2-o.x),h:Math.abs(o.y2-o.y)};
}
function shape(o) {
  const common = `data-id="${esc(o.id)}"${o.context ? ` data-context="${esc(o.context)}"` : ''}${o.phase ? ` data-phase="${esc(o.phase)}"` : ''}`;
  if (o.type === 'spark') {
    const seed = o.family === 'seed';
    const icon = seed
      ? '<path d="M14 9.536V7a4 4 0 0 1 4-4h1.5a.5.5 0 0 1 .5.5V5a4 4 0 0 1-4 4 4 4 0 0 0-4 4c0 2 1 3 1 5a5 5 0 0 1-1 3M4 9a5 5 0 0 1 8 4 5 5 0 0 1-8-4M5 21h14"/>'
      : '<path d="M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4"/>';
    const tone = seed ? '#62984e' : '#cf7c27';
    return `<g ${common} transform="translate(${o.x} ${o.y}) scale(${o.w/54} ${o.h/54})" class="sketch-spark" data-family="${seed?'seed':'fire'}"><circle cx="27" cy="27" r="26" fill="${seed?'#eaf4e6':'#fce7bf'}" stroke="${seed?'#aad1a1':'#dcb87a'}"/><circle class="spark-glow" cx="27" cy="28" r="18" fill="${tone}" opacity=".08"/><circle cx="27" cy="27" r="22" fill="none" stroke="${tone}" stroke-width="1.5" stroke-dasharray="3 5"/><g class="spark-icon" transform="translate(5 5) scale(1.85)" fill="none" stroke="${tone}" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><g class="spark-motion">${icon}</g></g></g>`;
  }
  if (o.type === 'rect' || o.type === 'note') return `<rect ${common} ${attr('x',o.x)} ${attr('y',o.y)} ${attr('width',Math.max(1,o.w))} ${attr('height',Math.max(1,o.h))} ${attr('rx',o.radius??10)} ${attr('fill',o.fill??'#fff')} ${attr('stroke',o.stroke??'#263954')} ${attr('stroke-width',o.sw??2)}/>`;
  if (o.type === 'ellipse') return `<ellipse ${common} ${attr('cx',o.x+o.w/2)} ${attr('cy',o.y+o.h/2)} ${attr('rx',Math.max(1,o.w/2))} ${attr('ry',Math.max(1,o.h/2))} fill="none" ${attr('stroke',o.stroke)} ${attr('stroke-width',o.sw)}/>`;
  if (o.type === 'text') return `<text ${common} ${attr('x',o.x)} ${attr('y',o.y)} ${attr('fill',o.fill)} ${attr('font-size',o.font??16)} ${attr('font-weight',o.weight??500)} font-family="Inter,Arial,sans-serif">${esc(o.text)}</text>`;
  if (o.type === 'path') return `<polyline ${common} points="${esc(o.points.map(p=>p.join(',')).join(' '))}" fill="none" ${attr('stroke',o.stroke)} ${attr('stroke-width',o.sw)} stroke-linecap="round" stroke-linejoin="round" ${o.marker?'opacity="0.55"':''}/>`;
  if (o.type === 'line' || o.type === 'arrow') {
    const base = `<line ${common} ${attr('x1',o.x)} ${attr('y1',o.y)} ${attr('x2',o.x2)} ${attr('y2',o.y2)} ${attr('stroke',o.stroke)} ${attr('stroke-width',o.sw)} stroke-linecap="round"/>`;
    if (o.type === 'line') return base;
    const angle=Math.atan2(o.y2-o.y,o.x2-o.x), len=Math.max(12,o.sw*4), a=[o.x2-len*Math.cos(angle-.5),o.y2-len*Math.sin(angle-.5)], b=[o.x2-len*Math.cos(angle+.5),o.y2-len*Math.sin(angle+.5)];
    return base+`<polyline ${common} points="${esc(`${a[0]},${a[1]} ${o.x2},${o.y2} ${b[0]},${b[1]}`)}" fill="none" ${attr('stroke',o.stroke)} ${attr('stroke-width',o.sw)} stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  return '';
}
function render(includeSelection=true) {
  let markup = objects.map(shape).join('');
  const o = objects.find(item=>item.id===selected);
  if (includeSelection && o) { const b=bounds(o); markup += `<rect class="selection" x="${b.x-4}" y="${b.y-4}" width="${Math.max(8,b.w+8)}" height="${Math.max(8,b.h+8)}"/><rect class="handle" data-handle="${esc(o.id)}" x="${b.x+b.w-5}" y="${b.y+b.h-5}" width="10" height="10"/>`; }
  content.innerHTML=markup;
  svg.setAttribute('viewBox',`${camera.x} ${camera.y} ${viewport.clientWidth/camera.zoom} ${viewport.clientHeight/camera.zoom}`);
  document.querySelector('#zoom-label').textContent=`${Math.round(camera.zoom*100)}%`;
  document.querySelector('#object-count').textContent=`${objects.length} objects`;
  document.querySelector('#undo').disabled=!history.length;
  document.querySelector('#redo').disabled=!future.length;
}
function point(event) { const p=svg.createSVGPoint(); p.x=event.clientX; p.y=event.clientY; const out=p.matrixTransform(svg.getScreenCTM().inverse()); return {x:out.x,y:out.y}; }
function setTool(value) { tool=value; selected=null; document.body.dataset.tool=value; document.querySelectorAll('#tools button').forEach(b=>b.classList.toggle('active',b.dataset.tool===value)); render(); }
function focus(x,y,w,h) { const margin=30; camera.zoom=Math.min((viewport.clientWidth-margin*2)/w,(viewport.clientHeight-margin*2)/h); camera.zoom=Math.max(.15,Math.min(2,camera.zoom)); camera.x=x-(viewport.clientWidth/camera.zoom-w)/2; camera.y=y-(viewport.clientHeight/camera.zoom-h)/2; render(); }
function focusWidth(x,y,w) { camera.zoom=Math.max(.15,Math.min(2,(viewport.clientWidth-24)/w)); camera.x=x-(viewport.clientWidth/camera.zoom-w)/2; camera.y=y; render(); }
function zoomAt(factor,cx=viewport.clientWidth/2,cy=viewport.clientHeight/2) { const before={x:camera.x+cx/camera.zoom,y:camera.y+cy/camera.zoom}; camera.zoom=Math.max(.15,Math.min(3,camera.zoom*factor)); camera.x=before.x-cx/camera.zoom; camera.y=before.y-cy/camera.zoom; render(); }
function move(o,dx,dy) { o.x+=dx; o.y+=dy; if (o.x2!==undefined) {o.x2+=dx;o.y2+=dy;} if (o.points) o.points=o.points.map(p=>[p[0]+dx,p[1]+dy]); }
function resize(o,dx,dy,start) {
  if (o.type==='rect'||o.type==='note'||o.type==='ellipse'||o.type==='spark') {o.w=Math.max(20,start.w+dx);o.h=Math.max(20,start.h+dy);}
  else if(o.type==='line'||o.type==='arrow'){o.x2=start.x2+dx;o.y2=start.y2+dy;}
  else if(o.type==='text'){o.font=Math.max(8,Math.min(80,(start.font||16)+dy));}
  else if(o.type==='path'){const b=bounds(start), sx=Math.max(.1,(b.w+dx)/Math.max(1,b.w)), sy=Math.max(.1,(b.h+dy)/Math.max(1,b.h));o.points=start.points.map(p=>[b.x+(p[0]-b.x)*sx,b.y+(p[1]-b.y)*sy]);}
}
function editObject(o) {
  if (o.type === 'spark') {
    checkpoint();
    const next = o.family === 'seed' ? 'fire' : 'seed';
    if (o.context === 'unlock-spark') {
      objects.filter(item => item.context === 'unlock-spark').forEach(item => { item.family = next; });
      objects.filter(item => item.type === 'text').forEach(item => {
        if (item.text === 'First flame' || item.text === 'First sprout') item.text = next === 'seed' ? 'First sprout' : 'First flame';
        if (item.text === 'Hearth collection' || item.text === 'Garden collection') item.text = next === 'seed' ? 'Garden collection' : 'Hearth collection';
      });
    } else o.family = next;
    changed();
  }
  if (o.type === 'text') { const value=prompt('Edit text:',o.text); if(value!==null && value!==o.text){checkpoint();o.text=value;changed();} }
}

document.querySelector('#tools').innerHTML=tools.map(([key,label])=>`<button data-tool="${key}" title="${label}">${label}</button>`).join('');
document.querySelector('#tools').addEventListener('click',e=>{const button=e.target.closest('[data-tool]');if(button)setTool(button.dataset.tool);});
document.querySelector('#colors').innerHTML=colors.map(value=>`<button data-color="${value}" style="background:${value}" aria-label="Color ${value}" title="${value}"></button>`).join('');
document.querySelector('#colors').addEventListener('click',e=>{const button=e.target.closest('[data-color]');if(!button)return;color=button.dataset.color;document.querySelectorAll('#colors button').forEach(b=>b.classList.toggle('active',b===button));});
document.querySelector('#colors button').classList.add('active');
document.querySelector('#size').addEventListener('input',e=>{size=Number(e.target.value);document.querySelector('#size-value').textContent=size;});
svg.addEventListener('pointerdown',event=>{
  if(event.button!==0 && event.button!==1)return;
  const p=point(event), target=event.target.closest('[data-id]'), handle=event.target.closest('[data-handle]');
  const pan=tool==='pan'||event.button===1||event.ctrlKey&&event.shiftKey||spaceDown;
  if(pan){drag={kind:'pan',clientX:event.clientX,clientY:event.clientY,camera:clone(camera)};svg.setPointerCapture(event.pointerId);return;}
  if(tool==='eraser'){if(target){checkpoint();objects=objects.filter(o=>o.id!==target.dataset.id);selected=null;changed();}return;}
  if(tool==='select'){
    const picked=handle?.dataset.handle||target?.dataset.id||null;
    const o=objects.find(item=>item.id===picked);
    if(o && !handle && lastTap?.id===picked && performance.now()-lastTap.time<400 && Math.hypot(p.x-lastTap.x,p.y-lastTap.y)<10){selected=picked;lastTap=null;editObject(o);render();return;}
    lastTap=null;selected=picked;render();if(!o)return;
    drag={kind:handle?'resize':'move',id:selected,start:p,original:clone(o),changed:false};svg.setPointerCapture(event.pointerId);return;
  }
  if(tool==='text'||tool==='note'){
    const value=prompt(tool==='note'?'Write your note:':'Enter text:');if(!value)return;checkpoint();
    if(tool==='text')objects.push({id:id(),type:'text',x:p.x,y:p.y,text:value,font:17,weight:500,fill:color});
    else{objects.push({id:id(),type:'note',x:p.x,y:p.y,w:Math.max(150,value.length*10),h:52,fill:'#fff9d9',stroke:'#e6cb70',radius:9,sw:2});objects.push({id:id(),type:'text',x:p.x+12,y:p.y+30,text:value,font:16,weight:500,fill:color});}
    changed();return;
  }
  checkpoint();const item={id:id(),type:tool,x:p.x,y:p.y,stroke:color,sw:size};
  if(tool==='pen'||tool==='marker'){item.type='path';item.points=[[p.x,p.y]];item.marker=tool==='marker';item.sw=tool==='marker'?size*3:size;}
  if(tool==='rect'||tool==='ellipse'){item.w=1;item.h=1;item.fill=tool==='rect'?'none':undefined;item.radius=4;}
  if(tool==='arrow'||tool==='line'){item.x2=p.x;item.y2=p.y;}
  objects.push(item);selected=item.id;drag={kind:'draw',id:item.id,start:p};svg.setPointerCapture(event.pointerId);render();
});
svg.addEventListener('pointermove',event=>{
  if(!drag)return;const p=point(event);
  if(drag.kind==='pan'){camera.x=drag.camera.x-(event.clientX-drag.clientX)/camera.zoom;camera.y=drag.camera.y-(event.clientY-drag.clientY)/camera.zoom;render();return;}
  const o=objects.find(item=>item.id===drag.id);if(!o)return;
  const dx=p.x-drag.start.x,dy=p.y-drag.start.y;
  if((drag.kind==='move'||drag.kind==='resize')&&!drag.changed){if(Math.hypot(dx,dy)<2)return;checkpoint();drag.changed=true;}
  if(drag.kind==='move'){Object.assign(o,clone(drag.original));move(o,dx,dy);}
  if(drag.kind==='resize'){Object.assign(o,clone(drag.original));resize(o,dx,dy,drag.original);}
  if(drag.kind==='draw'){
    if(o.type==='path')o.points.push([p.x,p.y]);
    if(o.type==='rect'||o.type==='ellipse'){o.x=Math.min(p.x,drag.start.x);o.y=Math.min(p.y,drag.start.y);o.w=Math.abs(dx);o.h=Math.abs(dy);}
    if(o.type==='line'||o.type==='arrow'){o.x2=p.x;o.y2=p.y;}
  }
  render();
});
function endDrag(event){if(!drag)return;if(svg.hasPointerCapture(event.pointerId))svg.releasePointerCapture(event.pointerId);const was=drag;drag=null;if(was.kind==='move'&&!was.changed){lastTap={id:was.id,time:performance.now(),x:was.start.x,y:was.start.y};return;}if(was.kind==='draw'||was.changed)changed();}
svg.addEventListener('pointerup',endDrag);svg.addEventListener('pointercancel',endDrag);
viewport.addEventListener('wheel',event=>{event.preventDefault();const r=viewport.getBoundingClientRect();zoomAt(event.deltaY<0?1.12:1/1.12,event.clientX-r.left,event.clientY-r.top);},{passive:false});
let spaceDown=false;document.addEventListener('keydown',event=>{
  if(event.code==='Space'&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)){spaceDown=true;event.preventDefault();}
  if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='z'){event.preventDefault();event.shiftKey?redo():undo();}
  if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='y'){event.preventDefault();redo();}
  if((event.key==='Delete'||event.key==='Backspace')&&selected&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)){checkpoint();objects=objects.filter(o=>o.id!==selected);selected=null;changed();}
  if(event.key==='Escape'){selected=null;setTool('select');}
});document.addEventListener('keyup',event=>{if(event.code==='Space')spaceDown=false;});
document.querySelector('#undo').onclick=undo;document.querySelector('#redo').onclick=redo;
document.querySelector('#desktop').onclick=()=>focus(60,45,900,850);
document.querySelector('#mobile').onclick=()=>focus(1000,45,375,1020);
document.querySelector('#fit').onclick=()=>focus(45,30,1340,1050);
document.querySelector('#zoom-in').onclick=()=>zoomAt(1.2);
document.querySelector('#zoom-out').onclick=()=>zoomAt(1/1.2);
document.querySelector('#mobile-desktop').onclick=()=>focusWidth(60,70,900);
document.querySelector('#mobile-mobile').onclick=()=>focusWidth(1000,70,375);
document.querySelector('#mobile-fit').onclick=()=>focus(45,30,1340,1050);
document.querySelector('#mobile-pan').onclick=()=>setTool('pan');
document.querySelector('#mobile-zoom-in').onclick=()=>zoomAt(1.2);
document.querySelector('#mobile-zoom-out').onclick=()=>zoomAt(1/1.2);
function focusUnlock(mobileOnly=false) {
  if (mobileOnly) focus(1000,1050,375,755);
  else focus(45,1050,1340,755);
  svg.classList.remove('unlock-play');
  void svg.getBoundingClientRect();
  svg.classList.add('unlock-play');
}
document.querySelector('#unlock').onclick=()=>focusUnlock();
document.querySelector('#mobile-unlock').onclick=()=>focusUnlock(viewport.clientWidth<=600);
document.querySelector('#replay-unlock').onclick=()=>focusUnlock(viewport.clientWidth<=600);
document.querySelector('#save').onclick=save;
function download(blob,name){const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);}
document.querySelector('#download').onclick=()=>download(new Blob([JSON.stringify({version:6,objects},null,2)],{type:'application/json'}),'skillo-home-sketch-v6.json');
document.querySelector('#open').onclick=()=>document.querySelector('#file').click();
document.querySelector('#file').onchange=async event=>{const file=event.target.files?.[0];if(!file)return;try{const data=JSON.parse(await file.text());if(![1,2,3,4,5,6].includes(data.version)||!Array.isArray(data.objects)||!data.objects.every(valid))throw Error('Invalid sketch');checkpoint();objects=data.objects;selected=null;changed();focus(45,30,1340,1050);}catch{alert('This file is not a valid Skillo design sketch.')}event.target.value='';};
const firstDraft=localStorage.getItem('skillo-home-design-board-v1');
if(firstDraft){const button=document.querySelector('#first-draft');button.hidden=false;button.onclick=()=>download(new Blob([firstDraft],{type:'application/json'}),'skillo-home-sketch-v1.json');}
const secondDraft=localStorage.getItem('skillo-home-design-board-v2');
if(secondDraft){const button=document.querySelector('#second-draft');button.hidden=false;button.onclick=()=>download(new Blob([secondDraft],{type:'application/json'}),'skillo-home-sketch-v2.json');}
const thirdDraft=localStorage.getItem('skillo-home-design-board-v3');
if(thirdDraft){const button=document.querySelector('#third-draft');button.hidden=false;button.onclick=()=>download(new Blob([thirdDraft],{type:'application/json'}),'skillo-home-sketch-v3.json');}
const fourthDraft=localStorage.getItem('skillo-home-design-board-v4');
if(fourthDraft){const button=document.querySelector('#fourth-draft');button.hidden=false;button.onclick=()=>download(new Blob([fourthDraft],{type:'application/json'}),'skillo-home-sketch-v4.json');}
const fifthDraft=localStorage.getItem('skillo-home-design-board-v5');
if(fifthDraft){const button=document.querySelector('#fifth-draft');button.hidden=false;button.onclick=()=>download(new Blob([fifthDraft],{type:'application/json'}),'skillo-home-sketch-v5.json');}
document.querySelector('#export').onclick=()=>{
  const source=`<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="1850" viewBox="0 0 1440 1850"><rect width="1440" height="1850" fill="#eaf0f8"/>${objects.map(shape).join('')}</svg>`;
  const image=new Image();const url=URL.createObjectURL(new Blob([source],{type:'image/svg+xml'}));
  image.onload=()=>{const canvas=document.createElement('canvas');canvas.width=2880;canvas.height=3700;canvas.getContext('2d').drawImage(image,0,0,2880,3700);canvas.toBlob(blob=>{if(blob)download(blob,'skillo-home-and-unlock-sketch.png');URL.revokeObjectURL(url);},'image/png');};
  image.onerror=()=>{URL.revokeObjectURL(url);alert('Could not export this sketch.');};image.src=url;
};
load();setTool('select');requestAnimationFrame(()=>viewport.clientWidth<=600?focusWidth(1000,70,375):focus(45,30,1340,1050));
