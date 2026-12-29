'use strict';
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const safeGet = (k, fallback) => {try{return localStorage.getItem(k) || fallback;}catch{return fallback;}};
const safeSet = (k,v) => {try{localStorage.setItem(k,v);}catch{}};
const modes = ['hybrid','cyan','ember'];
let mode = safeGet('sk-mode','hybrid'); if (!modes.includes(mode)) mode='hybrid';
function setMode(next){mode=next;document.body.dataset.mode=next;$('#modeText').textContent=next.toUpperCase();safeSet('sk-mode',next);}
setMode(mode);
$('#mode').addEventListener('click',()=>setMode(modes[(modes.indexOf(mode)+1)%modes.length]));
function tick(){const t=new Date();$('#clock').textContent='LOCAL TIME '+new Intl.DateTimeFormat('en-IN',{hour:'2-digit',minute:'2-digit',hour12:false}).format(t);}
tick();setInterval(tick,15000);
const nav = $('#nav'), menu = $('#menu');
menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');});
$$('#nav a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open navigation');}));
function markActive(id){$$('#nav a').forEach(a=>{const active=a.getAttribute('href')==='#'+id;a.classList.toggle('active',active);active?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current');});}
if ('IntersectionObserver' in window){const observer=new IntersectionObserver((entries)=>{entries.forEach(e=>{if(e.isIntersecting)markActive(e.target.id);});},{rootMargin:'-25% 0px -60% 0px',threshold:0});$$('main > section').forEach(s=>observer.observe(s));}
function filterProjects(f){const filters=$$('.filter');filters.forEach(b=>{const active=b.dataset.filter===f;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});$$('.project').forEach(p=>p.hidden=f!=='all'&&!p.dataset.category.split(' ').includes(f));}
$$('.filter').forEach(b=>b.addEventListener('click',()=>filterProjects(b.dataset.filter)));filterProjects('all');
const projects={
 recommender:{title:'Movie & Book Recommender',kind:'ML & WEB APPLICATION',description:'A learning project combining two recommendation domains in a single experience: movies and books. The movie recommender uses similarity-based recommendations and poster retrieval; the book recommender explores collaborative or hybrid approaches.',steps:['Represent movies and books using relevant features.','Calculate similarity or use collaborative filtering to select relevant recommendations.','Display recommended titles in a Streamlit interface.'],tags:['Python','Streamlit','Pandas','Pickle','TMDB API'],note:'Portfolio summary based on the project topics and earlier technical work. No live demo or repository link has been provided.'},
 attendance:{title:'Face Recognition Attendance',kind:'COMPUTER VISION / AUTOMATION',description:'A facial recognition attendance system project exploring how computer vision can streamline attendance records by identifying enrolled faces.',steps:['Capture and detect faces in a camera frame.','Compare a recognized face with enrolled face information.','Record attendance once a match is confirmed, with appropriate privacy safeguards.'],tags:['Python','Computer Vision','Machine Learning'],note:'Illustrative workflow. Implementation details and repository links can be added after verification.'},
 prediction:{title:'Predictive Analytics',kind:'DATA SCIENCE / EXPLORATION',description:'An exploration of laptop and car price prediction, using structured data and regression to estimate prices from relevant attributes.',steps:['Clean and explore the input dataset.','Prepare feature variables and train a regression model.','Evaluate predictions on held-out data and present estimates.'],tags:['Python','Pandas','Data analysis','Regression'],note:'Exploration summary; no accuracy metrics or model deployment claims have been added.'}
};
const dialog=$('#projectDialog');
function openProject(id){const p=projects[id];if(!p)return;const holder=$('#dialogContent');holder.replaceChildren();const make=(tag,t,cls)=>{const el=document.createElement(tag);el.textContent=t;if(cls)el.className=cls;return el;};holder.append(make('span',p.kind,'category'),make('h2',p.title),make('p',p.description),make('h3','Project approach'));const ul=document.createElement('ul');p.steps.forEach(s=>ul.append(make('li',s)));holder.append(ul);const tags=document.createElement('div');tags.className='tags';p.tags.forEach(t=>tags.append(make('span',t)));holder.append(tags);if(!dialog.open)dialog.showModal();}
$$('[data-project]').forEach(b=>b.addEventListener('click',()=>openProject(b.dataset.project)));
$('#closeDialog').addEventListener('click',()=>dialog.close());$('#backProjects').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
const assistant=$('#assistant'), messages=$('#messages'), chat=$('#chatInput'), speech=$('#speech'), voiceStatus=$('#voiceStatus'), mic=$('#mic');
let recognition=null, lastAssistantTrigger=null;const recognitionType=window.SpeechRecognition||window.webkitSpeechRecognition;
function openAssistant(){if(!assistant.classList.contains('open'))lastAssistantTrigger=document.activeElement;assistant.classList.add('open');assistant.setAttribute('aria-hidden','false');setTimeout(()=>chat.focus({preventScroll:true}),100);}
function closeAssistant(){assistant.classList.remove('open','speaking');assistant.setAttribute('aria-hidden','true');if(recognition){try{recognition.stop();}catch{}}if('speechSynthesis'in window)window.speechSynthesis.cancel();if(lastAssistantTrigger instanceof HTMLElement)lastAssistantTrigger.focus({preventScroll:true});}
$$('[data-open-assistant]').forEach(b=>b.addEventListener('click',openAssistant));$('#core').addEventListener('click',openAssistant);$('#closeAssistant').addEventListener('click',closeAssistant);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dialog.open&&assistant.classList.contains('open'))closeAssistant();});
function bubble(text,user=false){const el=document.createElement('div');el.className='bubble '+(user?'user':'bot');const label=document.createElement('b');label.textContent=user?'YOU':'NOVA';const p=document.createElement('p');p.textContent=text;el.append(label,p);messages.append(el);messages.scrollTop=messages.scrollHeight;}
function speak(text){if(speech.checked&&'speechSynthesis' in window){try{window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='en-IN';u.rate=.94;u.pitch=.88;u.onstart=()=>{assistant.classList.add('speaking');const state=$('#novaState');if(state)state.textContent='Speaking…';};u.onend=u.onerror=()=>{assistant.classList.remove('speaking');const state=$('#novaState');if(state)state.textContent='Portfolio assistant · Online';};window.speechSynthesis.speak(u);}catch{voiceStatus.textContent='Speech output is unavailable.';}}}
if(!('speechSynthesis' in window)){speech.disabled=true;}
function go(id){document.getElementById(id)?.scrollIntoView({behavior:document.body.classList.contains('motion-off')||matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});markActive(id);}
function answer(raw){const q=raw.toLowerCase().trim();let response, action=null;
 if(window.neuralExperience){
  const exp=window.neuralExperience;
  if(/overdrive|boost core/.test(q)){go('home');const on=exp.toggleBoost(/disable|turn off|stop|normal/.test(q)?false:/activate|enable|turn on|start/.test(q)?true:undefined);return on?'Overdrive activated. Core animation accelerated.':'Overdrive deactivated. Core returned to normal.';}
  if(/scan portfolio|scan core|system scan/.test(q)){go('home');exp.scanCore();return 'Scanning the archive. There are '+$$('.project').length+' projects and '+$$('.skill-row').length+' skill areas to explore.';}
  if(/pulse core|energy pulse/.test(q)){go('home');exp.pulseCore();return 'Energy pulse dispatched. Watch the core.';}
  if(/disable motion|reduce motion|stop animation/.test(q)){exp.setMotion(false);return 'Motion effects reduced.';}
  if(/enable motion|start animation/.test(q)){exp.setMotion(true);return exp.currentMotion()?'Motion effects enabled.':'Motion remains reduced by your device preference.';}
  if(/command center|command palette/.test(q)){exp.openCommands();return 'Command center opened.';}
 }
 if(/theme|color|colour|hybrid mode|cyan mode|ember mode/.test(q)){const next=q.includes('hybrid')?'hybrid':q.includes('cyan')||q.includes('blue')?'cyan':q.includes('ember')||q.includes('red')||q.includes('gold')?'ember':modes[(modes.indexOf(mode)+1)%modes.length];setMode(next);return 'Interface switched to '+next+' mode.';}
 if(/recommender|recommendation|movie|book/.test(q)){response='Shubham’s combined movie and book recommender explores similarity-based and hybrid recommendations. His movie recommender work uses Python, Streamlit, Pandas, and the TMDB API.';action='projects';}
 else if(/face|attendance|vision/.test(q)){response='The Face Recognition Attendance project explores using computer vision to identify enrolled faces and simplify attendance recording.';action='projects';}
 else if(/laptop|car price|regression|predict/.test(q)){response='Shubham is exploring regression-based laptop and car price estimation, including data preparation, feature selection, and evaluation.';action='projects';}
 else if(/projects?|missions?|portfolio work|show work/.test(q)){response='Opening the project archive. Explore the Movie & Book Recommender, Face Recognition Attendance, and Predictive Analytics.';action='projects';}
 else if(/skills?|tools?|technology|technologies|language|programming|python|c\+\+|java|stack/.test(q)){response='Shubham’s learning toolkit includes Python, C++, data structures, Pandas, machine learning, MySQL, Streamlit, Java and Spring fundamentals. Opening the skill matrix.';action='skills';}
 else if(/contact|email|hire|collab|connect|linkedin|github|resume|cv/.test(q)){response='Opening the contact section. Direct email, profile, and résumé links have not been supplied yet. You can copy a prepared introduction there.';action='contact';}
 else if(/about|shubham|education|background|who|yourself|student/.test(q)){response='Shubham Kumar is a computer science learner in India with interests in machine learning, software development, programming and data analysis.';action='about';}
 else if(/home|overview|top/.test(q)){response='Returning to the overview.';action='home';}
 else if(/hello|hey|^hi\b|welcome/.test(q)){response='Hello. Welcome to SKYVERSE. Ask me about Shubham’s projects, skills, background or contact options.';}
 else if(/time|clock/.test(q)){response='Your local time is '+new Intl.DateTimeFormat('en-IN',{hour:'numeric',minute:'2-digit'}).format(new Date())+'.';}
 else if(/help|commands|what can you|assistant|nova|jarvis/.test(q)){response='I’m NOVA, a rule-based portfolio guide. Try “Show projects”, “Tell me about Shubham”, “What are your skills?”, “Contact Shubham”, “Switch to ember theme”, “Activate overdrive”, “Scan portfolio”, or “Pulse core”.';}
 else if(/thank/.test(q)){response='You’re welcome. Ready whenever you are.';}
 else{response='I’m designed to guide you through this portfolio, rather than answer general questions. Try asking about projects, technical skills, background, contact or changing the theme.';}
 if(action==='projects')filterProjects('all');if(action)go(action);return response;
}
let pendingResponses=0;
function send(raw){const q=raw.trim().slice(0,500);if(!q)return;bubble(q,true);chat.value='';const response=answer(q);pendingResponses++;assistant.classList.add('thinking');const state=$('#novaState');if(state)state.textContent='Processing command…';const typing=document.createElement('div');typing.className='bubble bot';typing.setAttribute('aria-hidden','true');typing.innerHTML='<b>NOVA</b><div class="typing-dots"><i></i><i></i><i></i></div>';messages.append(typing);messages.scrollTop=messages.scrollHeight;
setTimeout(()=>{typing.remove();pendingResponses--;bubble(response);if(!pendingResponses){assistant.classList.remove('thinking');if(state)state.textContent='Portfolio assistant · Online';}if(assistant.classList.contains('open'))speak(response);},document.body.classList.contains('motion-off')?0:420);
}
$('#chatForm').addEventListener('submit',e=>{e.preventDefault();send(chat.value);});
$$('[data-prompt]').forEach(b=>b.addEventListener('click',()=>send(b.dataset.prompt)));
if(!recognitionType){mic.disabled=true;voiceStatus.textContent='Voice input is not supported in this browser. Text commands work.';}
else{mic.addEventListener('click',()=>{
 if(recognition){try{recognition.stop();}catch{}return;}
 try{recognition=new recognitionType();recognition.lang='en-IN';recognition.interimResults=false;recognition.maxAlternatives=1;recognition.onstart=()=>{voiceStatus.textContent='Listening…';mic.classList.add('listening');mic.setAttribute('aria-label','Stop listening');};recognition.onresult=e=>{const t=e.results[0][0].transcript;send(t);voiceStatus.textContent='Voice command received.';};recognition.onerror=e=>{voiceStatus.textContent=e.error==='not-allowed'?'Microphone permission was denied. You can type instead.':'Voice recognition unavailable. You can type instead.';};recognition.onend=()=>{recognition=null;mic.classList.remove('listening');mic.setAttribute('aria-label','Voice input');if(voiceStatus.textContent==='Listening…')voiceStatus.textContent='Listening ended. Try again or type a command.';};recognition.start();}catch{recognition=null;voiceStatus.textContent='Voice recognition could not start. Text commands work.';}
});}
$('#contactForm').addEventListener('submit',async e=>{e.preventDefault();const form=e.currentTarget;const text='Introduction from '+$('#sender').value.trim()+'\nEmail: '+$('#email').value.trim()+'\n\n'+$('#message').value.trim();const status=$('#formStatus');try{if(!navigator.clipboard?.writeText)throw new Error('Clipboard unavailable');await navigator.clipboard.writeText(text);status.textContent='Introduction copied. Nothing was sent.';}catch{const ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.left='-9999px';document.body.appendChild(ta);ta.select();let ok=false;try{ok=document.execCommand('copy');}catch{}ta.remove();status.textContent=ok?'Introduction copied. Nothing was sent.':'Clipboard unavailable. Please select and copy your message manually.';}});
