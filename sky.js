(()=>{
const panel=$('#cosmos'),g=panel.getContext('2d'),hero=$('.hero'),mod=$('.core-module'),stars=document.createElement('canvas');
stars.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:-1';hero.prepend(stars);
let w,h,active=true,angle=0,last=0,accent,warm,raf=0;
const tau=2*Math.PI, dust=Array.from({length:1350},(_,i)=>[Math.random()*tau,Math.pow(Math.random(),2)*.11,Math.random()*1.2+.24,i%3,Math.random()]);
function resize(){
 const d=Math.min(devicePixelRatio,2);w=panel.clientWidth;h=panel.clientHeight;panel.width=w*d;panel.height=h*d;g.setTransform(d,0,0,d,0,0);
 const c=stars.getContext('2d'),a=hero.clientWidth,b=hero.clientHeight;stars.width=a*d;stars.height=b*d;c.setTransform(d,0,0,d,0,0);
 for(let i=0;i<a*b/1250;i++){
 const x=Math.random()*a,y=Math.random()*b,r=Math.random()**4*1.2+.25;c.globalAlpha=(.2+Math.random()*.72)*(x<a*.45?.46:1);c.fillStyle=i%6?'#c5edff':'#ffbd8a';c.beginPath();c.arc(x,y,r,0,tau);c.fill();if(r>1.39){c.fillRect(x-5,y-.3,10,.6);c.fillRect(x-.3,y-5,.6,10)}
 }palette()
}
function palette(){const style=getComputedStyle(document.body);accent=style.getPropertyValue('--accent');warm=style.getPropertyValue('--warm');draw()}
function draw(){
 g.clearRect(0,0,w,h);g.save();g.translate(w/2,h/2);const R=w*.423;
 g.globalCompositeOperation='lighter';
 for(let k=0;k<3;k++){
 g.save();g.rotate([-.41,.64,-1.13][k]);g.strokeStyle=k===0?warm:accent;
 for(let i=0;i<4;i++){g.globalAlpha=.25-i*.05;g.lineWidth=i===0?1:.55;g.beginPath();g.ellipse(0,0,R*(1-k*.095+i*.01),R*(.34+k*.09+i*.008),0,0,tau);g.stroke()}
 for(const [a,spread,r,j,opacity] of dust){if(j!==k)continue;const t=a+angle*(1+spread*4)*(j===1?-1:1),x=Math.cos(t)*R*(1-k*.095+spread),y=Math.sin(t)*R*(.34+k*.09+spread);if(y<0&&Math.hypot(x,y)<R*.57)continue;g.fillStyle=k===0?warm:accent;g.globalAlpha=.12+opacity*.73;g.fillRect(x,y,r,r)}
 const t=angle*2+k*2.1,x=Math.cos(t)*R*(1-k*.095),y=Math.sin(t)*R*(.34+k*.09);g.globalAlpha=.95;g.shadowColor=g.strokeStyle;g.shadowBlur=14;g.fillStyle='#fff';g.beginPath();g.arc(x,y,2.8,0,tau);g.fill();g.restore()
 }
 g.restore()
}
function run(t){raf=0;if(!active||document.hidden||!neuralExperience.currentMotion())return;if(t-last>30){angle+=Math.min(t-last,65)*(mod.classList.contains('overdrive')?.0012:.00022);last=t;draw()}raf=requestAnimationFrame(run)}
function wake(){if(!raf)raf=requestAnimationFrame(run)}
new ResizeObserver(resize).observe(hero);new IntersectionObserver(([entry])=>{active=entry.isIntersecting;wake()}).observe(hero);
new MutationObserver(()=>{palette();wake()}).observe(document.body,{attributes:true,attributeFilter:['data-mode','class']});document.addEventListener('visibilitychange',wake);resize();wake();
let role=0;const roles=['SOFTWARE DEVELOPMENT','MACHINE LEARNING','DATA ANALYSIS'],label=$('#roleText');
setInterval(()=>{if(!active||document.hidden||!neuralExperience.currentMotion())return;role=(role+1)%roles.length;label.textContent=roles[role];label.animate([{opacity:.55,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:550})},3600);
})();
