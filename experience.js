'use strict';
/* Original interactive HUD layer. No external assets or dependencies. */
(() => {
const body = document.body;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
let motionEnabled = !reduceMotion.matches && safeGet('sk-motion','on') !== 'off';
let startedBoot = false, bootRaf = 0, bootTimeout = 0, bootFocus = null;
const boot = $('#bootScreen'), skipBoot = $('#skipBoot'), commandDialog = $('#commandDialog');
const module = $('.core-module'), coreStatus = $('#coreStatus span:last-child');
const commandSearch = $('#commandSearch'), commandList = $('#commandList');
let toastTimer=0;
function toast(text) {
  const el=$('#motionToast'); el.textContent=text;el.classList.add('open');clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>el.classList.remove('open'),2600);
}
function setMotion(enabled,notify=true) {
  motionEnabled=enabled && !reduceMotion.matches;
  body.classList.toggle('motion-off',!motionEnabled);
  safeSet('sk-motion',motionEnabled?'on':'off');
  if (!motionEnabled) {
    $$('.reveal-ready').forEach(e=>e.classList.add('revealed'));
    module.style.removeProperty('--hero-tilt-x');module.style.removeProperty('--hero-tilt-y');
    $$('.project').forEach(e=>{e.style.removeProperty('--tilt-x');e.style.removeProperty('--tilt-y');});
    stopField(); if (startedBoot) endBoot();
  } else {startField();}
  if(notify)toast(motionEnabled?'Motion effects enabled':reduceMotion.matches?'Motion reduced by your device preference':'Motion effects disabled');
}
body.classList.toggle('motion-off',!motionEnabled);
function endBoot() {
  if(!startedBoot)return;
  startedBoot=false;cancelAnimationFrame(bootRaf);clearTimeout(bootTimeout);
  boot.classList.add('leaving');body.classList.add('intro-ready');
  setTimeout(()=>{boot.hidden=true;boot.classList.remove('leaving');body.style.overflow='';$$('body > header,body > main,body > footer,.floating-assistant').forEach(el=>el.inert=false);if(bootFocus?.isConnected && bootFocus!==document.body)bootFocus.focus({preventScroll:true});}, motionEnabled?340:0);
}
function startBoot(manual=false) {
  if(!motionEnabled){body.classList.add('intro-ready');if(manual)toast('Enable motion to replay the startup');return;}
  if(startedBoot)return;
  startedBoot=true;bootFocus=document.activeElement;
  body.classList.remove('intro-ready');boot.hidden=false;boot.classList.remove('leaving');body.style.overflow='hidden';
  $$('body > header,body > main,body > footer,.floating-assistant').forEach(el=>el.inert=true);
  skipBoot.focus({preventScroll:true});
  const start=performance.now(), duration=2200, states=['Initializing interface','Loading project archive','Connecting NOVA','Interface ready'];
  let previous=-1;
  const frame=now=>{
    if(!startedBoot)return; const ratio=Math.min(1,(now-start)/duration), value=Math.min(100,Math.floor(ratio*100));
    $('#bootProgress').style.width=value+'%';$('#bootPercent').textContent=value+'%';
    const idx= Math.min(states.length-1, Math.floor(ratio*states.length));if(idx!==previous){$('#bootStatus').textContent=states[idx];previous=idx;}
    if(ratio<1)bootRaf=requestAnimationFrame(frame);else bootTimeout=setTimeout(endBoot,140);
  };
  bootRaf=requestAnimationFrame(frame);
}
skipBoot.addEventListener('click',endBoot);
boot.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();endBoot();}if(e.key==='Tab'){e.preventDefault();skipBoot.focus();}});
let sessionSeen=false;try{sessionSeen=sessionStorage.getItem('sk-experience-boot')==='yes';sessionStorage.setItem('sk-experience-boot','yes');}catch{}
if(!sessionSeen && motionEnabled)startBoot();else body.classList.add('intro-ready');

// Reactor pulse, scan and overdrive are simulated interface controls, not hardware telemetry.
let overdrive=false, scanTimer=0,pulseTimer=0;
function status(text){coreStatus.textContent=text;}
function toggleBoost(force) {
  const next=typeof force==='boolean'?force:!overdrive;
  overdrive=next;module.classList.toggle('overdrive',next);$('#boostCore').setAttribute('aria-pressed',String(next));
  $('#coreState').textContent=next?'OVERDRIVE':'ACTIVE';
  $('#coreReadout').textContent=next?'BOOST':'READY';
  status(next?'Overdrive engaged · visual simulation':'Normal core mode · interface ready');
  if(next)pulseCore(false);
  return next;
}
function pulseCore(report=true){
  module.classList.remove('pulsing');void module.offsetWidth;module.classList.add('pulsing');clearTimeout(pulseTimer);
  if(report)status('Energy pulse dispatched · visual effect');
  pulseTimer=setTimeout(()=>{module.classList.remove('pulsing');if(report)status(overdrive?'Overdrive engaged · visual simulation':'Core pulse complete · tap the core for NOVA');},1100);
}
function scanCore(){
  if(module.classList.contains('scanning'))return;
  const count=$$('.project').length, skills=$$('.skill-row').length;
  module.classList.add('scanning');$('#scanCore').disabled=true;$('#coreReadout').textContent='SCAN';status('Scanning the portfolio archive…');
  if(!motionEnabled){module.classList.remove('scanning');$('#scanCore').disabled=false;$('#coreReadout').textContent=overdrive?'BOOST':'READY';status('Scan complete: '+count+' projects · '+skills+' skill areas');return;}
  clearTimeout(scanTimer);scanTimer=setTimeout(()=>{module.classList.remove('scanning');$('#scanCore').disabled=false;$('#coreReadout').textContent=overdrive?'BOOST':'READY';status('Scan complete: '+count+' projects · '+skills+' skill areas');},1600);
}
$('#boostCore').addEventListener('click',()=>toggleBoost());
$('#pulseCore').addEventListener('click',()=>pulseCore());
$('#scanCore').addEventListener('click',scanCore);

// Pointer-driven parallax and light tracking, only when appropriate for the input device.
const finePointer=matchMedia('(hover:hover) and (pointer:fine)');
const hero=$('.hero');
let pointer={x:-1000,y:-1000,active:false};
hero.addEventListener('pointermove',e=>{
  if(!motionEnabled || !finePointer.matches)return;
  const box=hero.getBoundingClientRect(), x=(e.clientX-box.left)/box.width,y=(e.clientY-box.top)/box.height;
  hero.style.setProperty('--mx',x*100+'%');hero.style.setProperty('--my',y*100+'%');
  module.style.setProperty('--hero-tilt-x',((.5-y)*11)+'deg');module.style.setProperty('--hero-tilt-y',((x-.5)*13)+'deg');
  pointer={x:e.clientX-box.left,y:e.clientY-box.top,active:true};
});
hero.addEventListener('pointerleave',()=>{hero.style.removeProperty('--mx');hero.style.removeProperty('--my');module.style.removeProperty('--hero-tilt-x');module.style.removeProperty('--hero-tilt-y');pointer.active=false;});
$$('.project').forEach(card=>{
  card.addEventListener('pointermove',e=>{
    if(!motionEnabled || !finePointer.matches)return;
    const bounds=card.getBoundingClientRect(),x=Math.max(0,Math.min(1,(e.clientX-bounds.left)/bounds.width)),y=Math.max(0,Math.min(1,(e.clientY-bounds.top)/bounds.height));
    card.style.setProperty('--tilt-x',((.5-y)*8)+'deg');card.style.setProperty('--tilt-y',((x-.5)*9)+'deg');card.style.setProperty('--card-x',x*100+'%');card.style.setProperty('--card-y',y*100+'%');
  });
  card.addEventListener('pointerleave',()=>{card.style.setProperty('--tilt-x','0deg');card.style.setProperty('--tilt-y','0deg');});
});

// Lightweight holographic network canvas; pauses offscreen and when motion is disabled.
const canvas=$('#neuralField'), ctx=canvas.getContext('2d');let width=0,height=0,particles=[],fieldRaf=0,fieldVisible=true,lastFrame=0;
function resizeField(){
  if(!ctx)return;
  const rect=hero.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,1.6);
  width=rect.width;height=rect.height;canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
  const count=Math.min(66,Math.max(20,Math.round(width/23)));
  particles=Array.from({length:count},(_,i)=>({x:Math.random()*width,y:Math.random()*height,vx:(Math.random()-.5)*.23,vy:(Math.random()-.5)*.23,r:i%9===0?1.8:1+Math.random()*.65,warm:i%7===0,phase:Math.random()*6.28}));
  drawField(performance.now(),false);
}
function drawField(now,update=true){
  if(!ctx||!width||!height)return;
  ctx.clearRect(0,0,width,height);const style=getComputedStyle(body),cold=style.getPropertyValue('--accent-rgb').trim(),warm=style.getPropertyValue('--warm-rgb').trim();
  for(let i=0;i<particles.length;i++){
    const p=particles[i];
    if(update){p.x+=p.vx*(overdrive?2.1:1);p.y+=p.vy;if(p.x<0||p.x>width)p.vx*=-1;if(p.y<0||p.y>height)p.vy*=-1;}
    const rgb=p.warm?warm:cold;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle='rgba('+rgb+','+(0.24+0.24*(Math.sin(now*.0014+p.phase)+1)/2)+')';ctx.fill();
    for(let j=i+1;j<particles.length;j++){
      const q=particles[j],dx=p.x-q.x,dy=p.y-q.y,d2=dx*dx+dy*dy;if(d2>125*125)continue;
      ctx.strokeStyle='rgba('+cold+','+(.16*(1-Math.sqrt(d2)/125))+')';ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();
    }
    if(pointer.active){const dx=p.x-pointer.x,dy=p.y-pointer.y,d2=dx*dx+dy*dy;if(d2<155*155){ctx.strokeStyle='rgba('+cold+','+(.29*(1-Math.sqrt(d2)/155))+')';ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(pointer.x,pointer.y);ctx.stroke();}}
  }
}
function frame(t){fieldRaf=0;if(!motionEnabled||!fieldVisible||document.hidden)return;if(t-lastFrame>26){drawField(t);lastFrame=t;}fieldRaf=requestAnimationFrame(frame);}
function startField(){if(ctx&&motionEnabled&&fieldVisible&&!document.hidden&&!fieldRaf)fieldRaf=requestAnimationFrame(frame);}
function stopField(){if(fieldRaf)cancelAnimationFrame(fieldRaf);fieldRaf=0;if(ctx)drawField(performance.now(),false);}
resizeField();startField();
if('ResizeObserver'in window)new ResizeObserver(resizeField).observe(hero);else window.addEventListener('resize',resizeField);
if('IntersectionObserver'in window)new IntersectionObserver(entries=>{fieldVisible=entries[0].isIntersecting;fieldVisible?startField():stopField();},{threshold:0}).observe(hero);
document.addEventListener('visibilitychange',()=>document.hidden?stopField():startField());
reduceMotion.addEventListener?.('change',e=>setMotion(!e.matches,false));

// Animated reveal and scroll-meter, with content visible without motion.
if('IntersectionObserver'in window){
  const reveals=$$('.section-head,.project,.skill-feature,.skill-row,.about-panel,.contact-copy,.contact-form');
  const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){entry.target.classList.add('revealed');observer.unobserve(entry.target);}}},{threshold:.08,rootMargin:'0px 0px -10px 0px'});
  reveals.forEach((el,i)=>{if(motionEnabled){el.classList.add('reveal-ready');el.style.setProperty('--reveal-delay',(i%3)*65+'ms');observer.observe(el);} });
}
function scrollProgress(){const max=document.documentElement.scrollHeight-window.innerHeight;$('#scrollTrace').style.transform='scaleX('+(max>0?Math.max(0,Math.min(1,window.scrollY/max)):0)+')';}
window.addEventListener('scroll',scrollProgress,{passive:true});window.addEventListener('resize',scrollProgress);scrollProgress();
$$('.filter').forEach(b=>b.addEventListener('click',()=>{$$('.project:not([hidden])').forEach((el,i)=>{el.classList.add('revealed');el.classList.remove('filter-in');void el.offsetHeight;if(motionEnabled){el.style.animationDelay=i*60+'ms';el.classList.add('filter-in');setTimeout(()=>{el.classList.remove('filter-in');el.style.animationDelay='';},650);}});}));

// A selectable skill matrix shares more context without inventing numerical proficiency.
const skillInfo=[
 {icon:'PY',category:'PROGRAMMING',title:'Programming fundamentals',description:'Python supports data-driven development and ML experiments; C++ is used for problem solving and data structures, with ongoing Java fundamentals.',tags:['Python','C++','Java','OOP'],filter:'all'},
 {icon:'ML',category:'MACHINE LEARNING',title:'Intelligent systems',description:'Exploring recommendation algorithms, computer vision, and regression to turn data into useful predictions and applications.',tags:['Recommendation','Computer vision','Regression'],filter:'ml'},
 {icon:'DB',category:'DATA & DATABASES',title:'Understand the data',description:'Working with data cleaning, exploratory analysis, structured queries, and database concepts to prepare reliable information for decisions.',tags:['Pandas','MySQL','Data analysis'],filter:'data'},
 {icon:'UI',category:'APPLICATION DEVELOPMENT',title:'Make ideas usable',description:'Exploring practical interfaces through Streamlit and web development, alongside Spring and application architecture fundamentals.',tags:['Streamlit','Web technology','Spring'],filter:'app'},
 {icon:'DS',category:'COMPUTER SCIENCE',title:'Build strong foundations',description:'Practising algorithms, data structures, object-oriented programming, and cloud computing concepts to solve problems systematically.',tags:['DSA','OOP','Cloud'],filter:'all'}
];
let selectedSkill=0;
const skillRows=$$('.skill-row').map((old,i)=>{
  const button=document.createElement('button');button.type='button';button.className=old.className;button.classList.remove('reveal-ready','revealed');button.setAttribute('aria-pressed','false');
  while(old.firstChild)button.append(old.firstChild);old.replaceWith(button);
  button.addEventListener('click',()=>selectSkill(i));return button;
});
function selectSkill(i){
 const s=skillInfo[i];if(!s)return;selectedSkill=i;
 skillRows.forEach((row,index)=>row.setAttribute('aria-pressed',String(i===index)));
 $('#skillCategory').textContent=s.category;$('#skillTitle').textContent=s.title;$('#skillDescription').textContent=s.description;$('.skill-emblem span').textContent=s.icon;const tags=$('#skillTags');tags.replaceChildren(...s.tags.map(t=>{const span=document.createElement('span');span.textContent=t;return span;}));$('#skillAction').hidden=false;
 const feature=$('.skill-feature');feature.classList.remove('switching');void feature.offsetWidth;feature.classList.add('switching');
}
selectSkill(1);
$('#skillAction').addEventListener('click',()=>{filterProjects(skillInfo[selectedSkill].filter);go('projects');});

// Searchable command palette, navigable by keyboard and mouse.
const commands=[
 {name:'Explore projects',desc:'Open the mission archive',glyph:'◇',type:'Navigate',run:()=>{filterProjects('all');go('projects');}},
 {name:'Explore skills',desc:'Open the interactive skill matrix',glyph:'⌘',type:'Navigate',run:()=>go('skills')},
 {name:'About Shubham',desc:'Read the developer profile',glyph:'SK',type:'Navigate',run:()=>go('about')},
 {name:'Contact',desc:'Open communication channel',glyph:'✉',type:'Navigate',run:()=>go('contact')},
 {name:'Talk to NOVA',desc:'Launch the voice-enabled portfolio guide',glyph:'◉',type:'Assistant',run:()=>openAssistant()},
 {name:'Overdrive',desc:'Toggle the faster, glowing core',glyph:'⚡',type:'Core',run:()=>{go('home');toggleBoost();}},
 {name:'Scan portfolio',desc:'Count the projects and skill areas',glyph:'◎',type:'Core',run:()=>{go('home');scanCore();}},
 {name:'Pulse core',desc:'Trigger an energy wave',glyph:'◉',type:'Core',run:()=>{go('home');pulseCore();}},
 {name:'Cycle color theme',desc:'Hybrid, cyan, and ember modes',glyph:'◐',type:'Settings',run:()=>{setMode(modes[(modes.indexOf(mode)+1)%modes.length]);toast(mode.toUpperCase()+' theme selected');}},
 {name:'Toggle motion',desc:'Enable or reduce visual animations',glyph:'≋',type:'Settings',run:()=>setMotion(!motionEnabled)},
 {name:'Replay startup',desc:'Watch the cinematic initialization',glyph:'⟲',type:'Experience',run:()=>{if(assistant.classList.contains('open'))closeAssistant();go('home');setTimeout(()=>startBoot(true),180);}}
];
let filtered=commands, selected=0;
function renderCommands(){
  const search=commandSearch.value.toLowerCase().trim();filtered=commands.filter(c=>(c.name+' '+c.desc+' '+c.type).toLowerCase().includes(search));selected=0;
  commandList.replaceChildren();
  if(!filtered.length){const no=document.createElement('div');no.className='command-empty';no.textContent='No matching commands.';commandList.append(no);return;}
  filtered.forEach((c,i)=>{
    const b=document.createElement('button');b.type='button';b.className='command-option';b.dataset.index=i;
    const glyph=document.createElement('span');glyph.className='command-glyph';glyph.textContent=c.glyph;glyph.setAttribute('aria-hidden','true');
    const text=document.createElement('span'),name=document.createElement('b'),desc=document.createElement('small');name.textContent=c.name;desc.textContent=c.desc;text.append(name,desc);
    const type=document.createElement('span');type.className='command-type';type.textContent=c.type;b.append(glyph,text,type);
    b.addEventListener('mouseenter',()=>setSelected(i,false));b.addEventListener('click',()=>activateCommand(i));commandList.append(b);
  });setSelected(0,false);
}
function setSelected(i,scroll=true){if(!filtered.length)return;selected=(i+filtered.length)%filtered.length;$$('.command-option').forEach((b,index)=>{b.setAttribute('aria-current',String(index===selected));});if(scroll)commandList.children[selected]?.scrollIntoView({block:'nearest'});}
function activateCommand(i){const command=filtered[i];if(!command)return;commandDialog.close();command.run();}
function openCommands(){if(startedBoot||dialog.open)return;if(commandDialog.open){commandDialog.close();return;}commandSearch.value='';renderCommands();commandDialog.showModal();commandSearch.focus({preventScroll:true});}
$('#commandTrigger').addEventListener('click',openCommands);$('#closeCommand').addEventListener('click',()=>commandDialog.close());
commandDialog.addEventListener('click',e=>{if(e.target===commandDialog)commandDialog.close();});
commandSearch.addEventListener('input',renderCommands);
commandDialog.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();setSelected(selected+1);}else if(e.key==='ArrowUp'){e.preventDefault();setSelected(selected-1);}else if(e.key==='Enter'&&document.activeElement===commandSearch){e.preventDefault();activateCommand(selected);}});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openCommands();}});

// NOVA command hooks and waveform status.
window.neuralExperience={toggleBoost,scanCore,pulseCore,replay:()=>{if(assistant.classList.contains('open'))closeAssistant();go('home');setTimeout(()=>startBoot(true),200);},setMotion,currentMotion:()=>motionEnabled,openCommands};
const voiceObserver=new MutationObserver(()=>{const listening=$('#mic').classList.contains('listening');assistant.classList.toggle('listening',listening);if(listening)$('#novaState').textContent='Listening…';else if(!assistant.classList.contains('thinking')&&!assistant.classList.contains('speaking'))$('#novaState').textContent='Portfolio assistant · Online';});
voiceObserver.observe($('#mic'),{attributes:true,attributeFilter:['class']});
})();
