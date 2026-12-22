'use strict';
const main = document.querySelector('main'), key = document.body.dataset.site;
const home = key==='home', cs = key==='cs', base=home?'./':'../';
const git='https://github.com/pzg8794/Puzzle-Plan-Portfolio-Evidence/blob/main/';
const branches=['Human development, identity and inclusion','Language, literacy and cultural responsiveness','Inclusive instructional design and assessment','Computer science, STEM and ethical digital pedagogy','Clinical practice, collaboration and community','Professional identity, reflection and advocacy'];
const short=['Identity','Literacy','Design','Computing','Practice','Advocacy'];
const questions=['Whose thinking is easiest to miss?','How can learners make their ideas understood?','What would count as evidence of understanding?','What do our tools reveal and what can they hide?','Who gets to decide what the team tries next?','How does listening change a teacher’s decision?'];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uniq=a=>Array.from(new Set(a));
const byNumber=(d,id)=>d.records.find(r=>r.id===id)||d.retired?.find(r=>r.id===id);
const byId=(d,id)=>d.sections.find(x=>x.id===id);
const pgs=f=>f==='i'?'p. i':(String(f).includes('–')?'pp. ':'p. ')+f;
const label=(d)=>d.portfolio==='CS'?'CS & Inclusion':'Digitally-Rich Teaching';
const goto=(d,id)=>(home?d.portfolio.toLowerCase()+'/':'')+'#'+id;
const tag=(id)=>/^2\./.test(id)?'§'+id:id;
const pill=(d,id)=>'<a class="pill" href="'+goto(d,id)+'">'+esc(tag(id))+'</a>';
const title=s=>'<span class="kicker">'+esc(s)+'</span>';
const arrow='<span class="arr" aria-hidden="true">→</span>';
const link=(url,txt,clazz='action')=>'<a class="'+clazz+'" href="'+esc(url)+'">'+esc(txt)+arrow+'</a>';
const chapter=(n)=>'<span class="piece" aria-hidden="true">'+esc(tag(n))+'</span>';
let docs=[],doc;
function locator(url){
 const hash=url.split('#')[1]||'';
 if(url.includes('/activities/ede477-water/'))return '';
 if(hash==='3629')return '';
 if(hash.startsWith('page='))return 'p. '+hash.slice(5);
 if(/^L\d/.test(hash))return hash.replaceAll('-L','–').replace('L','l. ');
 if(/^t-\d{6}/.test(hash))return hash.slice(2,8).match(/../g).join(':');
 return hash?hash.replace(/^\d+-/,'').replaceAll('-',' ').slice(0,64):'';
}
// Match the full URL, including any page, line or time locator.
const uses=new Map();
function indexUses(d){
 for(const section of d.sections)for(const i of section.links){
  const url=d.sources[i].url;
  if(!uses.has(url))uses.set(url,[]);
  uses.get(url).push({d,section,i});
 }
}
function reuse(d,i){
 const current=location.hash.slice(1).split('/')[0];
 const links=(uses.get(d.sources[i].url)||[]).filter(x=>x.d!==d||x.section.id!==current).map(x=>{
  const target=(home||x.d!==doc?base+x.d.portfolio.toLowerCase()+'/':'')+'#'+x.section.id+'/source-'+x.i;
  const name=x.d.portfolio+' '+tag(x.section.id);
  return '<a href="'+esc(target)+'" title="'+esc(x.section.title)+'">'+esc(name)+'</a>';
 });
 return links.length?'<details class="reuse"><summary>Also used in '+links.length+(links.length===1?' section':' sections')+'</summary><div>'+links.join('')+'</div></details>':'';
}
const preview=f=>base+'assets/previews/'+f.preview+'?v=match6';
const context=f=>f.role==='context'||/\/transcripts?\/|classroom-transcripts/i.test(f.url);
const kind=f=>f.format==='TEX'?'LaTeX':f.format;
function thumbnail(f){
 if(f.preview)return '<img class="mini" loading="lazy" decoding="async" src="'+preview(f)+'" alt="">';
 const mark=context(f)?'recording':f.format==='Web'?'web':'text';
 const graphic=mark==='recording'?'<path d="M3 19v6m4-11v16m4-23v30m4-25v20m4-15v10m4-15v20m4-28v36m4-29v22m4-18v14m4-12v10"/>':mark==='web'?'<circle cx="21" cy="22" r="15"/><ellipse cx="21" cy="22" rx="7" ry="15"/><path d="M6 22h30M10 12h22M10 32h22"/>':'<path d="M9 4h17l7 7v29H9zM25 4v9h8M14 19h14M14 25h14M14 31h9"/>';
 return '<span class="mini symbol '+mark+'" aria-hidden="true"><svg width="36" height="40" viewBox="0 0 42 44" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round">'+graphic+'</svg></span>';
}
function file(d,i){
 const f=d.sources[i];
 if(!Number.isInteger(f.paired))return singleFile(d,i);
 return '<div class="source-pair">'+singleFile(d,i)+'<div class="pair-note">'+esc(f.pairNote)+'</div>'+singleFile(d,f.paired)+'</div>';
}
function singleFile(d,i){
 const f=d.sources[i],loc=locator(f.url);
 const txt=f.title.replace(/ · (?:p\. |lines? )\d+[–\d]*$/,'');
 const show=loc&&!txt.endsWith(' · L'+loc.slice(3))&&!txt.endsWith(' · slide '+loc.slice(3));
 const detail=f.detail|| (context(f)?'Transcript excerpt':'');
 return '<a data-source="'+i+'" class="file" href="'+esc(f.url)+'" target="_blank" rel="noopener noreferrer">'+thumbnail(f)+'<span class="filecopy"><span class="file-meta"><span class="format">'+esc(kind(f))+'</span>'+(show?'<b>'+esc(loc)+'</b>':'')+'</span>'+esc(txt)+(detail?'<small>'+esc(detail)+'</small>':'')+'</span><span class="out" aria-label="opens in new tab">↗</span></a>';
}
function files(d,arr){
 const rows=uniq(arr),extra=rows.filter(i=>context(d.sources[i]));
 const card=i=>'<div class="source-entry">'+file(d,i)+reuse(d,i)+'</div>';
 const work=rows.filter(i=>!extra.includes(i));
 const additional=key==='ot3'&&work.length>4?work.splice(3):[];
 return '<div class="files">'+work.map(card).join('')+(additional.length?'<details class="exchanges"><summary>More originals ('+additional.length+')</summary>'+additional.map(card).join('')+'</details>':'')+(extra.length?'<details class="exchanges"><summary>Classroom context · transcript excerpts ('+extra.length+')</summary>'+extra.map(card).join('')+'</details>':'')+'</div>';
}
// The player uses the original source links. A slide is a page or photograph, never simulated footage.
let stopShow=null;
function player(d,entry,heading){
 const ids=entry.display||[];
 if(!ids.length)return '';
 const frames=ids.map((i,j)=>{
  const f=d.sources[i],loc=locator(f.url),clip=f.format==='MP4';
  if(key==='ot3'&&f.activity&&window.OT3)return window.OT3.render(f,j,esc);
  const media=clip?'<video muted controls preload="none" playsinline poster="'+preview(f)+'" src="'+esc(f.url)+'" aria-label="'+esc(f.title)+'"></video>':'<a class="frame-link'+(f.visualKind==='photograph'?' photo':'')+'" href="'+esc(f.url)+'" target="_blank" rel="noopener noreferrer"><img alt="'+esc(f.title)+'" '+(j?'loading="lazy" ':'')+'src="'+preview(f)+'"></a>';
  return '<div class="frame"'+(j?' hidden':'')+'>'+media+'<a class="caption" href="'+esc(f.url)+'" target="_blank" rel="noopener noreferrer"><span>'+esc(f.title.replace(/ · p\. \d+$/,''))+(f.detail?'<small>'+esc(f.detail)+'</small>':'')+'</span><strong>'+esc(clip?'Silent clip':kind(f))+(loc?' · '+esc(loc):'')+' ↗</strong></a></div>';
 });
 const controls='<div class="playbar"><button type="button" data-play aria-pressed="false" aria-label="Play slides"><span aria-hidden="true">▶</span> Play</button><button type="button" data-advance="-1" aria-label="Previous material">←</button><span class="counter" aria-live="polite">1 / '+ids.length+'</span><button type="button" data-advance="1" aria-label="Next material">→</button></div>';
 return '<figure class="viewer" role="group" aria-roledescription="carousel" aria-label="'+esc(heading)+' · interactive materials">'+frames.join('')+controls+'</figure>';
}
// Keep the source link one click away even when a small-screen reader zooms a diagram.
function enlargeFrame(frame){
 const img=frame.querySelector('.frame-link img');
 if(!img)return;
 const dialog=document.createElement('dialog');
 dialog.className='enlargement';
 dialog.setAttribute('aria-label',img.alt);
 const toolbar=document.createElement('div'),pan=document.createElement('div');
 const zoom=document.createElement('button'),close=document.createElement('button');
 const source=frame.querySelector('.caption').cloneNode(true);
 close.textContent='Close';
 close.onclick=()=>dialog.close();
 zoom.textContent='Actual size';
 zoom.setAttribute('aria-pressed','false');
 zoom.onclick=()=>{
  const full=pan.classList.toggle('actual');
  zoom.textContent=full?'Fit image':'Actual size';
  zoom.setAttribute('aria-pressed',String(full));
  pan.scrollTo(0,0);
 };
 const picture=img.cloneNode();
 picture.loading='eager';
 toolbar.append(close,zoom);
 pan.append(picture);
 pan.tabIndex=0;
 pan.setAttribute('aria-label','Image. Use the arrow keys to scroll at actual size.');
 dialog.append(toolbar,pan,source);
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
 document.body.append(dialog);
 dialog.showModal();
}
function setupPlayers(){
 if(key==='ot3')window.OT3?.bind(main,doc);
 for(const root of main.querySelectorAll('.viewer')){
  const frames=[...root.querySelectorAll('.frame')],play=root.querySelector('[data-play]'),counter=root.querySelector('.counter');
  let index=0,timer=0,playing=false;
  const enlarge=document.createElement('button');
  enlarge.className='enlarge';
  enlarge.type='button';
  enlarge.textContent='Enlarge';
  enlarge.setAttribute('aria-haspopup','dialog');
  enlarge.hidden=!frames[0].querySelector('.frame-link img');
  const picks=[];
  if(key==='ot3'){
   const strip=document.createElement('div');
   strip.className='filmstrip';
   frames.forEach((frame,j)=>{
    const pick=document.createElement('button'),graphic=frame.querySelector('.drawing svg');
    pick.type='button';
    const tag=graphic?'Try it':frame.querySelector('video')?'▶ Film':frame.querySelector('.photo')?'Photo':'Visual';
    const name=frame.querySelector('.lab h4,.caption span').textContent;
    pick.setAttribute('aria-label',tag+' · '+name);
    pick.title=name;
    pick.setAttribute('aria-pressed',j===0?'true':'false');
    if(graphic){
     const icon=document.createElement('span');
     icon.className='poster';
     icon.setAttribute('aria-hidden','true');
     icon.append(graphic.cloneNode(true));
     pick.append(icon);
    }else{
     const img=new Image();
     img.loading='lazy';img.alt='';
     img.src=frame.querySelector('video')?.poster||frame.querySelector('.frame-link img').src;
     pick.append(img);
    }
    pick.append(tag);pick.onclick=()=>{pause();show(j)};
    picks.push(pick);strip.append(pick);
   });
   root.querySelector('.playbar').before(strip);
   for(const event of ['pointerdown','focusin','click']){
    root.addEventListener(event,e=>{if(e.target.closest('.lab')&&playing)pause()});
   }
  }
  enlarge.onclick=()=>{pause();enlargeFrame(frames[index])};
  play.after(enlarge);
  const pause=()=>{
   clearTimeout(timer);playing=false;
   root.querySelectorAll('video').forEach(v=>v.pause());
   play.setAttribute('aria-pressed','false');play.setAttribute('aria-label','Play slides');
   play.innerHTML='<span aria-hidden="true">▶</span> Play';
   if(stopShow===pause)stopShow=null;
  };
  const show=n=>{
   frames[index].querySelector('video')?.pause();
   frames[index].hidden=true;index=(n+frames.length)%frames.length;
   enlarge.hidden=!frames[index].querySelector('.frame-link img');
   picks.forEach((b,j)=>b.setAttribute('aria-pressed',j===index?'true':'false'));
   frames[index].hidden=false;counter.textContent=(index+1)+' / '+frames.length;
  };
  const advance=()=>{
   if(!playing)return;
   const next=()=>{if(!playing)return;if(index===frames.length-1){pause();return}show(index+1);advance()};
   const video=frames[index].querySelector('video');
   if(video){video.onended=next;video.play().catch(pause)}
   else timer=setTimeout(next,5200);
  };
  play.onclick=()=>{
   if(playing){pause();return}
   stopShow?.();stopShow=pause;playing=true;
   if(index===frames.length-1)show(0);
   play.setAttribute('aria-pressed','true');play.setAttribute('aria-label','Pause slides');
   play.innerHTML='<span aria-hidden="true">Ⅱ</span> Pause';advance();
  };
  for(const b of root.querySelectorAll('[data-advance]'))b.onclick=()=>{pause();show(index+Number(b.dataset.advance))};
  root.onkeydown=e=>{
   if(e.target.localName==='video'||e.target.closest('.lab'))return;
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();pause();show(index+(e.key==='ArrowRight'?1:-1))}
   if(e.key==='Escape')pause();
  };
  for(const v of root.querySelectorAll('video')){
   v.onplay=()=>{if(stopShow!==pause)stopShow?.();stopShow=pause};
   v.onpause=()=>{if(playing&&!v.ended&&v===frames[index].querySelector('video'))pause()};
  }
 }
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopShow?.()});
function related(entry){
 if(!entry.related)return '';
 const pills=Object.entries(entry.related).map(([name,route])=>'<a class="pill" href="#'+esc(route)+'">'+esc(name)+'</a>');
 return '<div class="pills"><span class="meta">Read with</span>'+pills.join('')+'</div>';
}
function intro(k,h,p){
 return '<div class="intro"><div>'+title(k)+'<h2>'+esc(h)+'</h2></div><p>'+esc(p)+'</p></div>';
}
function crumbs(d,extra=''){
 return '<div class="crumb"><a href="'+base+'">Portfolios</a>'+(d?' <span>/</span> <a href="#start">'+esc(label(d))+'</a>':'')+(extra?' <span>/</span> '+esc(extra):'')+'</div>';
}
function quiz(inSection=false){
 return '<div class="bits">'+title(cs?'Binary Literacy · explore the design':'Binary Literacy · check the legend')+'<div class="sum"><span>Five bits</span><strong id="sum">13</strong></div><div class="weights">'+[16,8,4,2,1].map((n,i)=>'<button data-weight="'+n+'" aria-label="Place value '+n+'" aria-pressed="'+(!!(n&13))+'"><small>'+n+'</small><span>'+(n&13?1:0)+'</span></button>').join('')+'</div><p aria-live="polite" id="expr">01101 = 8 + 4 + 1 = 13</p><p class="hint">'+(cs?'Switch on all five bits to get 31. Which two would you switch off to get back to 13? Why does the same pattern return?':'Does the rightmost switch tell you whether a number is odd? Try changing every other switch.')+'</p><div class="controls"><button id="reset">Reset to 13</button>'+(inSection&&!cs?'<a href="../cs/#P4/binary">CS P4 · Binary Literacy →</a>':'<a href="'+(cs?'../ot3/':'')+'#2.3/binary">OT3 §2.3 · Binary Literacy →</a>')+'</div></div>';
}
function bindQuiz(){
 const btn=[...main.querySelectorAll('[data-weight]')];
 const update=v=>{
  btn.forEach(b=>{const on=!!(v&+b.dataset.weight);b.setAttribute('aria-pressed',on);b.lastElementChild.textContent=+on});
  document.querySelector('#sum').textContent=v;
  const vals=btn.map(b=>+b.dataset.weight).filter(x=>v&x);
  document.querySelector('#expr').textContent=v.toString(2).padStart(5,'0')+' = '+(vals.length>1?vals.join(' + ')+' = ':'')+v;
 };
 btn.forEach(b=>b.onclick=()=>update(Number(document.querySelector('#sum').textContent)^Number(b.dataset.weight)));
 if(btn.length)document.querySelector('#reset').onclick=()=>update(13);
}
const photos=key==='ot3'?[
 ['bee-route-command-blocks.jpg','2.1','The bee grid laid out beside direction cards','Block Coding with Bees','Which child chose the next turn?'],
 ['squishy-circuits-airplane.jpg','2.4','March 26 · dough airplane and power pack','Squishy Circuits','Which connections can you trace on the airplane?'],
 ['lego-sail-car-assembly.jpg','Synthesis/part-1','Fitting the paper sail','LEGO sail cars','What did we lose when we ran out of time?'],
 ['july-scope-controls.jpg','Synthesis/part-3','The microscope controls and laptop display','Invisible Invaders','Who needed more time to look?']
]:[
 ['lego-sail-car-assembly.jpg','P8','Fitting the sail','LEGO sail cars','How can a teacher help without taking over?'],
 ['bee-route-direction-cards.jpg','P7','Predicting a turn','Block Coding with Bees','Which way will the bee face after this command?'],
 ['03-microscope-view.jpg','P3','Investigating a sample','Invisible Invaders','How can a team share the work of observing?'],
 ['nov02-channel.jpg','P6','Diagram on the marketing classroom board','Marketing','Which steps connect a product to its customer?'],
 ['squishy-circuits-airplane.jpg','P8','Testing a connection','Squishy Circuits','What will the builders test next?']
];
const mediaFile=(d,n)=>d.sources.find(s=>s.url.endsWith('/'+n));
function heroPhoto(d){
 return '<figure class="feature"><div id="scene"></div><div class="turn"><button aria-label="Previous classroom photograph" id="prev">←</button><span id="position"></span><button aria-label="Next classroom photograph" id="next">→</button></div></figure>';
}
function bindPhoto(){
 if(!document.querySelector('#scene'))return;
 let j=0;
 const set=n=>{
  j=(n+photos.length)%photos.length;
  let [name,section,alt,topic,prompt]=photos[j],f=mediaFile(doc,name);
  document.querySelector('#scene').innerHTML='<a href="#'+section+'"><img src="'+esc(f.url)+'" alt="'+esc(alt)+'"><figcaption aria-live="polite">'+title((cs?section:section.split('/')[0]==='Synthesis'?'3.'+section.slice(-1):section)+' · '+topic)+'<strong>'+esc(prompt)+'</strong></figcaption></a>';
  document.querySelector('#position').textContent=(j+1)+' / '+photos.length;
 };
 document.querySelector('#prev').onclick=()=>set(j-1);
 document.querySelector('#next').onclick=()=>set(j+1);
 set(0);
}
function chapterCard(p){
 const id=p.id;
 const lead=doc.sources[p.display?.[0]];
 const poster=key==='ot3'&&lead?.activity&&window.OT3?window.OT3.poster(lead.activity):'';
 return '<a class="card b'+p.branches[0]+'" href="#'+id+'"><div class="row">'+chapter(id)+'<span class="sr">'+tag(id)+'</span><span class="meta">'+pgs(p.folio)+'</span>'+arrow+'</div>'+(poster|| (p.display?'<img class="card-image" src="'+preview(doc.sources[p.display[0]])+'" alt="" loading="lazy">':''))+'<h3>'+esc(p.title)+'</h3><p>'+esc(p.lesson)+'</p><div class="tags">'+p.branches.map(i=>'<span>B'+i+' · '+short[i-1]+'</span>').join('')+'</div></a>';
}
function front(d){
 return '<section class="supplement">'+intro('Read alongside the manuscript','From vision to exhibits','Open the introduction, supporting work, scholarship and course guide in their printed order.')+'<div class="list">'+d.sections.filter(s=>!d.primary.includes(s.id)).map(s=>'<a href="#'+s.id+'"><span class="meta">'+pgs(s.folio)+'</span><strong>'+esc(s.title)+'</strong>'+arrow+'</a>').join('')+'</div></section>';
}
function finder(b=0){
 const sel=doc.primary.map(id=>byId(doc,id)).filter(p=>!b||p.branches.includes(b));
 return '<div class="tabs" role="group" aria-label="Filter by educational branch">'+['All',...short].map((s,i)=>'<button aria-pressed="'+(i===b)+'" data-branch="'+i+'">'+(i?'B'+i+' · ':'')+s+'</button>').join('')+'</div><div class="branch-intro" aria-live="polite">'+(b?'<strong>'+esc(branches[b-1])+'</strong> '+esc(questions[b-1]):'')+'</div><div class="cards">'+sel.map(chapterCard).join('')+'</div>';
}
function dashboard(){
 const d=doc;
 main.innerHTML='<section class="hero"><div>'+title(cs?'Portfolio I  /  Teacher preparation':'Portfolio II  /  OT3')+'<h1>'+(cs?'Computer Science <br><em>&amp; Inclusion</em>':'Digitally-Rich <br><em>Teaching</em>')+'</h1><p>'+(cs?'A request for more seconds leads to a question about speed. What I do next depends on whether I check that interpretation. In the Puzzle Plan, I bring the learner’s account, the task and the setting together before deciding what to change.':'My students saw a challenge to stereotypes in a Nike film. A child explained what made a robot respond to light. The sail-car teams asked about the second part of our lesson. When did I pause long enough to let their thinking change my plans?')+'</p><div class="actions">'+link(cs?'#'+d.primary[0]:'#Overview',cs?'Begin with P1':'Begin with the beads')+link('#library','Explore evidence','quiet')+'</div></div>'+heroPhoto(d)+'</section>'+
 '<nav class="stats" aria-label="Browse this portfolio">'+[[d.primary.length,cs?'Proficiencies':'Questions in §2','#chapters'],[d.records.length,'Evidence entries','#library'],[d.refs.length,'References','#References'],[d.courses.length,'Courses','#Courses']].map(([n,s,u])=>'<a href="'+u+'"><strong>'+n+'</strong>'+s+arrow+'</a>').join('')+'</nav>'+
 ('<section class="lead">'+title(cs?'The Puzzle Plan · Five connections':'The Puzzle Plan · Three teaching decisions')+related(byId(d,'Overview'))+'</section>')+
 '<section id="chapters">'+intro('Reading path',cs?'Ten teaching proficiencies':'Section 2 · Five connected questions','Read in sequence or choose a branch of the Puzzle Plan to follow one idea across lessons.')+'<div id="finder">'+finder()+'</div></section>'+front(d);
 const f=document.querySelector('#finder');
 f.onclick=e=>{const btn=e.target.closest('[data-branch]');if(!btn)return;f.innerHTML=finder(+btn.dataset.branch);f.querySelector('[data-branch="'+btn.dataset.branch+'"]').focus({preventScroll:true})};
 bindPhoto();bindQuiz();
}
function gallery(d,p){
 const rows=p.links.map(i=>d.sources[i]).filter(s=>s.url.includes('/Classroom-Media/Invisible-Invaders/')&&['JPG','MP4'].includes(s.format));
 if(!rows.length)return '';
 return '<section class="media">'+intro('Classroom archive',p.id==='P3'?'Five days at Invisible Invaders':'A closer look',p.id==='P3'?'July 24–30 · Five photographs and four silent clips. The final showcase is documented by a photograph and transcript.':'Photographs show the materials and arrangements learners used. A still image cannot establish how a team reached its decision.')+'<div class="media-grid">'+rows.map(s=>{
  const alt=esc(s.title),url=esc(s.url),day=p.id==='P3'?'Day '+Number(s.url.split('/').pop().slice(0,2))+' · ':'';
  return '<figure>'+(s.format==='MP4'?'<video controls muted playsinline preload="metadata" aria-label="'+alt+' · no audio" src="'+url+'"></video>':'<a href="'+url+'" target="_blank" rel="noopener"><img loading="lazy" alt="'+alt+'" src="'+url+'"></a>')+'<figcaption>'+title(day+s.format)+'<a href="'+url+'" target="_blank" rel="noopener">'+alt+' ↗</a></figcaption></figure>';
 }).join('')+'</div></section>';
}
function record(d,r,summary=false){
 return '<article class="record"><div class="n"><a title="Link to this entry" href="'+goto(d,'item-'+r.id)+'">#'+r.id+'</a></div><div><div class="meta">'+esc(label(d))+(r.pages.length?' · '+(r.pages.length>1?'pp. ':'p. ')+esc(r.pages.join(', ')):'')+'</div><h3>'+esc(r.title)+'</h3>'+(r.guide_pages?'<small>Classroom evidence guide · p. '+esc(r.guide_pages.join(', '))+'</small>':'')+(r.status||r.edition?'<span class="flag">'+esc(r.status||r.edition)+'</span>':'')+'<p>'+esc(r.note)+'</p>'+(r.scope?'<small class="source-scope">'+esc(r.scope)+'</small>':'')+'<div class="pills">'+r.sections.map(id=>pill(d,id)).join('')+'</div></div>'+(summary?'':files(d,r.links))+'</article>';
}
function bySection(d,s){
 const seen=new Set();
 let markup='';
 const items=s.id==='Courses'?d.courses:s.id==='References'?d.refs:[];
 for(const r of items){
  markup+='<article class="ref" id="ref-'+r.id+'"><div>'+title(pgs(r.folio))+'<p>'+esc(r.title)+'</p>'+(r.match?'<small>'+esc(r.match)+'</small>':'')+'</div>'+(r.links.length?files(d,r.links):'<span class="flag">Private · no public copy</span>')+'</article>';
  r.links.forEach(i=>seen.add(i));
 }
 const parts=s.parts.filter(p=>p.prompt||p.numbers.length||p.links.length);
 const displayed=new Set([s,...parts].flatMap(e=>e.display||[]));
 if(parts.length)markup+='<div class="parts">'+parts.map((p,j)=>{
  const heading='<h3><a href="#'+s.id+'/part-'+(j+1)+'">'+esc(p.h)+'</a></h3>';
  const numbers=p.numbers.length?'<div class="pills">'+p.numbers.map(n=>'<a class="pill" href="#item-'+n+'">#'+n+'</a>').join('')+'</div>':'';
  const display=player(d,p,p.h);
  const scope=p.numbers.map(n=>byNumber(d,n)).filter(r=>r?.status).map(r=>'<p class="restricted">'+esc(r.title)+' · '+esc(r.status)+'</p>').join('');
  // Keep repeated printed references in their numbered records, with the work in view once.
  const visible=p.links.filter(i=>p.display?.includes(i)||(!displayed.has(i)&&!seen.has(i)));
  visible.forEach(i=>seen.add(i));
  return '<article id="part-'+(j+1)+'"><div>'+(p.aliases||[]).map(n=>'<span id="ref-'+n+'"></span>').join('')+heading+numbers+display+(p.prompt?'<p>'+esc(p.prompt)+'</p>':'')+related(p)+'</div>'+(visible.length?files(d,visible):scope?'<div>'+scope+'<small>Private review only. No public preview.</small></div>':'')+'</article>';
 }).join('')+'</div>';
 const more=s.links.filter(i=>!seen.has(i));
 if(parts.length&&more.length)return markup+'<details class="archive"><summary>Additional originals and related readings ('+more.length+')</summary><div class="more">'+files(d,more)+'</div></details>';
 return markup+(more.length?'<h3 class="extra">'+(more.every(i=>context(d.sources[i]))?'Classroom context':seen.size?'Additional materials':'Files and passages')+'</h3><div class="more">'+files(d,more)+'</div>':'');
}
// The folio belongs to the manuscript. Its neighbours follow the reading order.
function proficiencyNav(d,s,meta,prev,next){
 if(!cs||!d.primary.includes(s.id))return title(meta);
 const jump=(dest,back)=>{
  const txt=dest.id;
  const name=(back?'Previous':'Next')+' · '+txt+' · '+dest.title;
  return '<a href="#'+dest.id+'" title="'+esc(name)+'" aria-label="'+esc(name)+'">'+(back?'← ':'')+txt+(back?'':' →')+'</a>';
 };
 return '<nav class="folio-nav" aria-label="Portfolio reading order">'+jump(prev,true)+title(meta)+jump(next,false)+'</nav>';
}
function timelineView(d,s){
 const {moments,seconds,title:heading}=s.timeline,src=base+'assets/sequences/'+s.id;
 const watch=(i)=>Math.floor(i*seconds/60)+':'+String(i*seconds%60).padStart(2,'0');
 const open=(f,text)=>'<a href="'+esc(f.url)+'" target="_blank" rel="noopener noreferrer">'+esc(text)+' ↗</a>';
 const cards=moments.map(m=>{
  const f=d.sources[m.visual],r=d.sources[m.source],film=f.format==='MP4';
  const text=m.recorded?'Transcript · '+m.mark:m.mark.startsWith('Plan')?m.mark:r.format==='MD'&&context(r)?'Session · '+m.mark:m.mark;
  const media=film?'<video controls playsinline muted preload="none" aria-label="'+esc(f.title)+' · original silent clip" poster="'+preview(f)+'" src="'+esc(f.url)+'"></video>':
   '<a class="still" href="'+esc(f.url)+'" target="_blank" rel="noopener noreferrer"><img loading="lazy" src="'+preview(f)+'" alt="'+esc(f.title)+'"></a>';
  return '<li>'+media+'<div class="moment"><span class="kicker">'+esc(m.date)+' · '+esc(m.caption)+'</span><h3>'+esc(m.heading)+'</h3><p>'+esc(m.body)+'</p><div>'+open(f,kind(f)+' · '+f.title+(locator(f.url)&&!f.title.includes(' · p. ')?' · '+locator(f.url):''))+open(r,text+' · '+r.format)+(Number.isInteger(m.companion)?open(d.sources[m.companion],'Related '+kind(d.sources[m.companion])+' · '+d.sources[m.companion].title):'')+'</div></div></li>';
 }).join('');
 const tabs=moments.map((m,i)=>'<li><button type="button" data-cue="'+i+'" aria-controls="sequence" aria-pressed="'+(i===0)+'"><img alt="" src="'+preview(d.sources[m.visual])+'"><span><small>'+esc(m.date)+'</small>'+esc(m.heading)+'</span><time>'+watch(i)+'</time></button></li>').join('');
 return '<section id="timeline" class="timeline" aria-labelledby="sequence-title">'+title('Classroom sequence · 2026')+'<h2 id="sequence-title">'+esc(heading)+'</h2><p class="key">Choose a moment or play the silent sequence. Each date marks a teaching decision. Captions identify the activity on screen, including examples from other days. The links below open the materials and the original exchanges.</p>'+
 '<div class="screening"><video id="sequence" controls playsinline muted preload="none" poster="'+src+'.jpg?v=match6" src="'+src+'.mp4?v=match6" aria-label="'+esc(heading)+' · silent sequence of classroom images, teaching slides and field footage" aria-describedby="scene-note"></video><ol class="cue-list">'+tabs+'</ol></div>'+
 '<div class="current-scene"><p id="scene-note">'+esc(moments[0].body+' · '+moments[0].caption)+'</p><div class="scene-links"></div></div><ol class="moment-grid">'+cards+'</ol></section>';
}
function bindTimeline(d,s){
 const v=main.querySelector('#sequence');
 if(!v)return;
 const {seconds,moments}=s.timeline;
 const buttons=[...main.querySelectorAll('[data-cue]')],note=main.querySelector('#scene-note');
 const links=main.querySelector('.scene-links'),cards=main.querySelectorAll('.moment-grid li');
 let shown=-1,pending=null;
 function select(n){
  if(n===shown)return;
  buttons[shown]?.setAttribute('aria-pressed','false');
  buttons[n].setAttribute('aria-pressed','true');
  shown=n;note.textContent=moments[n].body+' · '+moments[n].caption;
  const [work,record]=[...cards[n].querySelectorAll('.moment>div a')].map(a=>a.cloneNode(true));
  work.title=work.textContent;
  work.textContent='Open '+d.sources[moments[n].visual].format+' ↗';
  links.replaceChildren(work,record);
 }
 select(0);
 function seek(){
  if(pending===null)return;
  v.currentTime=pending*seconds+0.01;pending=null;
 }
 v.onloadedmetadata=seek;
 v.ontimeupdate=()=>{if(pending===null)select(Math.min(buttons.length-1,Math.floor(v.currentTime/seconds)))};
 buttons.forEach((btn,i)=>btn.onclick=()=>{
  select(i);pending=i;
  if(v.readyState)seek();else if(v.networkState!==v.NETWORK_LOADING)v.load();
  v.play().catch(()=>{ /* Native play and direct sources remain available. */ });
 });
 for(const player of main.querySelectorAll('.timeline video')){
  const pause=()=>{player.pause();if(stopShow===pause)stopShow=null};
  player.onplay=()=>{if(stopShow!==pause)stopShow?.();stopShow=pause};
  player.onkeydown=e=>{if(e.key==='Escape')pause()};
 }
}
function chapterView(s){
 const d=doc,idx=d.sections.indexOf(s),next=d.sections[idx+1],prev=d.sections[idx-1],primary=d.primary.includes(s.id);
 const meta=[primary?tag(s.id):'',pgs(s.folio)].filter(Boolean).join('   /   ');
 const records=uniq(s.numbers).map(n=>byNumber(d,n));
 const nav='<nav class="pager" aria-label="Section pagination"><a href="#'+(prev?prev.id:'start')+'">← '+esc(prev?prev.title:'Portfolio')+'</a>'+link(next?'#'+next.id:'#start',next?next.title:'Back to portfolio','quiet')+'</nav>';
 main.innerHTML=crumbs(d,tag(s.id))+'<section class="lead showcase"><div>'+proficiencyNav(d,s,meta,prev,next)+'<h1>'+esc(s.title)+'</h1><div class="pills">'+s.branches.map(n=>'<a href="'+base+'#B'+n+'" class="pill">B'+n+' · '+esc(short[n-1])+'</a>').join('')+'</div>'+related(s)+(s.lesson||s.orientation?'<div class="focus">'+title(s.lesson||s.orientation)+'<h2>'+esc(s.question||s.openingQuestion)+'</h2></div>':'')+(s.timeline?link('#'+s.id+'/timeline','Watch the sequence','quiet go-time'):'')+link('#'+s.id+'/materials','Explore the materials','quiet')+'</div>'+player(d,s,s.title)+'</section>'+
 (s.lesson||s.guide?'<section class="reading-note">'+(s.paragraphs||[]).map(t=>'<p>'+esc(t)+'</p>').join('')+(s.guide?'<small>'+esc(s.guide)+'</small>':'')+'</section>':'')+
 (s.timeline?timelineView(d,s):['P3','P7','P8'].includes(s.id)?gallery(d,s):'')+
 '<section id="materials">'+intro('The evidence',s.id==='Courses'?'Course guide':s.id==='References'?(cs?'Academic works and classroom evidence':'Works and reader editions'):'Explore the work',key==='ot3'?'Select a thumbnail to switch between classroom materials and reader activities. The linked caption opens the original file. Numbers follow the manuscript footers.':'Select an image to open the source. Use Enlarge for details or the arrows to compare materials. Each excerpt includes a related artifact. Numbers follow the manuscript footers.')+bySection(d,s)+'</section>'+
 (records.length?'<details class="numbered"><summary>Numbered evidence and related readings ('+records.length+')</summary>'+records.map(r=>record(d,r)).join('')+'</details>':'')+
 (s.id==='P4'?'<div id="binary" class="activity"><div>'+title('Binary Literacy · unit design')+'<h2>One pattern, several ways to find it</h2><p>Make thirteen by switching on eight, four and one. Now work backwards from thirty-one. Which two positions will you turn off? The sequence of choices can change while the final pattern stays the same.</p></div>'+quiz(true)+'</div>':'')+
 (s.id==='2.3'?'<div id="binary" class="activity"><div>'+title('A.6 · Untaught unit design')+'<h2>One pattern, several ways to find it</h2><p>Make thirteen by switching on eight, four and one. Now work backwards from thirty-one. Which two positions will you turn off? The sequence of choices can change while the final pattern stays the same.</p></div>'+quiz(true)+'</div>':'')+
 (s.connection?'<aside class="connect">'+title('Connecting the pieces')+'<p>'+esc(s.connection)+'</p></aside>':'')+
 (['P7','P5','2.1'].includes(s.id)?'<div class="actions">'+link('../#first-turn','Compare bee routes and Minecraft predictions','quiet')+'</div>':'')+
 '<div class="actions">'+link(git+d.portfolio+'/'+s.id+'.md','Source notes on GitHub','quiet')+link('#library','Search all evidence','quiet')+'</div>'+nav;
 bindQuiz();setupPlayers();bindTimeline(d,s);
}

function library(){
 const formats=uniq(docs.flatMap(d=>d.sources.map(s=>s.format))).sort();
 const opt=(v,t)=>'<option value="'+esc(v)+'">'+esc(t)+'</option>';
 const filters=new URLSearchParams(location.hash.split('?')[1]||'');
 main.innerHTML=crumbs(doc,'Evidence library')+'<section class="lead">'+title(home?'Both portfolios':label(doc))+'<h1>Evidence library</h1><p>Look up a footer number or printed page, or search across individual files and passages. Each portfolio has its own numbering.</p></section>'+
 '<form id="search"><label>Search evidence<input type="search" name="q" placeholder="e.g. Minecraft, #37, transcript"></label><label>Portfolio or section<select name="section"><option value="">All sections</option>'+docs.map(d=>'<optgroup label="'+esc(label(d))+'">'+(home?opt(d.portfolio,label(d)):'')+d.sections.map(p=>opt(d.portfolio+'/'+p.id,(d.primary.includes(p.id)?tag(p.id)+' · ':'')+p.title)).join('')+'</optgroup>').join('')+'</select></label><label>Printed page<input name="page" placeholder="e.g. 8"></label><label>File type<select name="type"><option value="">All types</option>'+formats.map(v=>opt(v,v)).join('')+'</select></label><button type="reset">Clear</button></form>'+
 '<div class="tabs" id="modes" role="group" aria-label="Evidence view"><button data-mode="numbers">Numbered entries</button><button data-mode="all">All files & passages</button><button data-mode="media">Photos & videos</button><button data-mode="scope">Access notes</button></div><p class="meta" role="status" id="count"></p><div id="results"></div>';
 const form=document.querySelector('#search');
 for(const f of form.elements)if(f.name&&filters.has(f.name))f.value=filters.get(f.name);
 let mode=filters.get('view')||'numbers';
 if(!['numbers','all','media','scope'].includes(mode))mode='numbers';
 function run(){
  const data=new FormData(form),q=data.get('q').trim().toLowerCase(),sec=data.get('section')||'',pg=data.get('page').trim().toLowerCase(),format=data.get('type');
  const params=new URLSearchParams();for(const [k,v] of data)if(v)params.set(k,v);
  if(mode!=='numbers')params.set('view',mode);
  history.replaceState(null,'','#library'+(params.size?'?'+params:''));
  for(const b of main.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',mode===b.dataset.mode);
  const distinct=new Set();let rows=[],num=/^#?\d+$/.test(q)?Number(q.replace('#','')):null;
  const match=s=>!q||q.split(/\s+/).every(w=>s.toLowerCase().includes(w));
  for(const d of docs){
   if(sec&&sec.split('/')[0]!==d.portfolio)continue;
   const s=sec.split('/')[1];
   const entryText=r=>[r.title,r.note,r.status,r.edition,r.sections.join(' ')].join(' ');
   if(mode==='numbers'||mode==='scope'){
    for(const r of d.records){
     if((s&&!r.sections.includes(s))||(pg&&![...r.pages,...(r.guide_pages||[])].includes(pg))||(format&&!r.links.some(i=>d.sources[i].format===format))||(mode==='scope'&&!r.status&&!(d.portfolio==='OT3'&&[19,28,39].includes(r.id))))continue;
     if(num!==null?num!==r.id:!match(entryText(r)+' '+r.links.map(i=>d.sources[i].title+' '+d.sources[i].format).join(' ')))continue;
     rows.push(record(d,r));
    }
   }else{
    for(const [i,f] of d.sources.entries()){
     if((mode==='media'&&!['MP4','JPG','PNG'].includes(f.format))||(format&&f.format!==format))continue;
     const sections=d.sections.filter(a=>a.links.includes(i));
     const records=d.records.filter(r=>r.links.includes(i));
     if(s&&!sections.some(a=>a.id===s))continue;
     if(pg&&!records.some(r=>[...r.pages,...(r.guide_pages||[])].includes(pg))&&!sections.some(a=>{const [l,h]=a.folio.split('–');return pg===l||(+pg>=+l&&+pg<=+h)}))continue;
     const text=[f.title,f.format,locator(f.url),...sections.map(a=>a.id),...records.map(entryText)].join(' ');
     if(num!==null?!records.some(r=>r.id===num):!match(text))continue;
     distinct.add(f.url);rows.push('<article class="hit">'+file(d,i)+'<div>'+title(label(d))+'<div class="pills">'+records.map(r=>pill(d,'item-'+r.id).replace('>item-','>#')).join('')+sections.map(a=>pill(d,a.id)).join('')+'</div></div></article>');
    }
   }
  }
  document.querySelector('#count').textContent=rows.length+' '+(mode==='all'||mode==='media'?'portfolio links · '+distinct.size+' distinct destinations · page filter includes the full section':'evidence entries · page filter follows printed footers');
  document.querySelector('#results').innerHTML=(mode==='scope'?'<p class="alert"><strong>Using the public evidence</strong><br>The classroom excerpts cover selected exchanges. The two teaching evaluations and the preparation worksheet are available to authorized reviewers through the shared CS manuscript. For Flynn (2024), consult the <a href="https://openalex.org/W4225158364">OpenAlex record and abstract</a>. The Trinity repository, the publisher and some article downloads may restrict access. The <a href="https://scholarworks.boisestate.edu/cifs_facpubs/191/">Boise State record</a> provides another route to Wenner and Campbell. See '+docs.map(d=>'<a href="'+goto(d,'References')+'">'+esc(label(d))+' references</a>').join(' and ')+'.</p>':'')+(rows.join('')||'<div class="empty"><h3>No matches in this view</h3><p>Try a different search or open All files &amp; passages for supplementary work.</p></div>');
 }
 form.oninput=e=>{if(e.target.name==='type'&&e.target.value&&mode==='numbers')mode='all';run()};form.onsubmit=e=>e.preventDefault();
 form.onreset=()=>{mode='numbers';setTimeout(run,0)};
 document.querySelector('#modes').onclick=e=>{if(e.target.dataset.mode){mode=e.target.dataset.mode;run()}};
 run();
}
function hub(b=1){
 const [a,z]=docs;
 const example=mediaFile(a,'bee-route-direction-cards.jpg');
 const sail=mediaFile(a,'lego-sail-car-assembly.jpg');
 const camp=mediaFile(a,'05-protect-the-sea.jpg');
 const cell=(d,t,ex,section)=>'<a class="portal" href="'+goto(d,'start')+'">'+title(d===a?'Portfolio I · Ten proficiencies':'Portfolio II · Three sections')+'<h2>'+esc(t)+'</h2><p>'+esc(ex)+'</p><strong>'+section+arrow+'</strong></a>';
 main.innerHTML='<section class="hero hub"><div>'+title('Piter García  /  Teaching portfolios')+'<h1>Education, literacy <br><em>&amp; inclusion</em></h1><p>What might a learner already understand that a finished assignment leaves out? The Puzzle Plan brings computer science, classroom observation and learners’ own explanations together to answer that question.</p><div class="actions">'+link('cs/','CS & Inclusion')+link('ot3/','Digitally-Rich Teaching','quiet')+'</div></div><div class="collage">'+
 [[sail,'P8','LEGO sail cars'],[camp,'P3','Invisible Invaders'],[example,'P7','Block Coding with Bees']].map(([f,id,t])=>'<a href="cs/#'+id+'"><img src="'+esc(f.url)+'" alt="'+esc(f.title)+'"><span>'+esc(t)+' ↗</span></a>').join('')+'</div></section>'+
 '<section class="portals">'+cell(a,'Computer Science and Inclusion','Follow a learner’s explanation across a robot maze, a camp investigation and a team design challenge. Examine how Piter adjusts instruction while protecting the learner’s choices.','Explore Portfolio I')+cell(z,'Digitally-Rich Teaching','A group challenged a stereotype in a Nike film. A child spotted a pattern. What did a LEGO race and a request for more time at camp teach Piter about when to step back?','Explore Portfolio II')+'</section>'+
 '<section id="branches">'+intro('The Puzzle Plan','Six educational branches','Each branch connects a question about teaching to examples in both portfolios. Select a branch to compare the lessons.')+
 '<div class="branch-map"><div>'+branches.map((n,i)=>'<a href="#B'+(i+1)+'" class="branch b'+(i+1)+'" '+(b===i+1?'aria-current="true"':'')+'>'+chapter('B'+(i+1))+esc(n)+arrow+'</a>').join('')+'</div><div class="branch-work">'+title('B'+b+'  /  '+short[b-1])+'<h2>'+esc(questions[b-1])+'</h2>'+docs.map(d=>'<h3>'+esc(label(d))+'</h3>'+d.sections.filter(s=>s.branches.includes(b)).map(s=>link(goto(d,s.id),tag(s.id)+' · '+s.lesson,'path')).join('')).join('')+'</div></div></section>'+
 '<section class="reading b4">'+title('EDE477  /  Computer science, STEM and ethical digital pedagogy')+'<h2>Which water samples belong together?</h2><p>Follow the EDE477 paper through 24 water samples collected in October 2026. Compare two outlets, trace a salt reading and check why a percentage of schools differs from a percentage of outlets. Six CRISP-DM phases guide the investigation.</p>'+link('activities/ede477-water/','Explore the water investigation')+'</section>'+
 '<section class="reading" id="first-turn" tabindex="-1">'+title('A path across both portfolios')+'<h2>Who gets to explain the first turn?</h2><p>Start with the <a href="cs/#P7">bee route in P7</a>. A partner’s prediction makes direction visible before either learner runs a command. In <a href="ot3/#2.1">OT3 §2.1</a>, the class revisits the paper arrows after trying the screen puzzle. The <a href="cs/#P5">assessment tools in P5</a> take the comparison one step further. What question could a teacher ask to learn why a partner chose that particular move?</p>'+link('#library','Search both collections')+'</section>';
}
function render(initial=false){
 document.querySelector('dialog.enlargement')?.close();
 stopShow?.();
 const path=location.hash.slice(1).split('?')[0], [id,sub]=path.split('/');
 if(id==='main'){main.focus();return}
 let focus=null;
 if(id==='library')library();
 else if(home){
  const isB=/^B[1-6]$/.test(id);
  hub(isB?+id[1]:1);
  if(isB)focus='branches';
  if(id==='first-turn')focus='first-turn';
 }else if(/^item-\d+$/.test(id)&&byNumber(doc,+id.slice(5))){
  const r=byNumber(doc,+id.slice(5));
  main.innerHTML=crumbs(doc,'#'+r.id)+'<div class="lead">'+title('Evidence · '+tag(doc.portfolio))+'<h1>Entry '+r.id+'</h1></div>'+record(doc,r)+'<div class="actions">'+link('#library','Browse all evidence')+link('#start','Portfolio overview','quiet')+'</div>';
 }else if(byId(doc,id)){
  if(doc.portfolio==='OT3'&&id==='2.5'){
   const former={'source-58':'source-58','source-104':'source-58','source-59':'source-103','source-103':'source-103','source-105':'source-106','source-106':'source-106'};
   if(Object.hasOwn(former,sub)&&!byId(doc,id).links.includes(Number(sub.slice(7)))){location.replace('#Scope/'+former[sub]);return}
  }
  chapterView(byId(doc,id));focus=sub;
  if(/^source-\d+$/.test(sub||'')){
   const target=main.querySelector('#materials [data-source="'+sub.slice(7)+'"]');
   if(target){target.id=sub;for(let node=target.parentElement;node;node=node.parentElement)if(node.tagName==='DETAILS')node.open=true}
  }
 }else{
  dashboard();if(id==='chapters')focus='chapters';
 }
 document.title=(main.querySelector('h1')?.innerText.replaceAll('\n',' ')||'Teaching portfolios')+' · The Puzzle Plan · Piter García';
 if(!initial)main.focus({preventScroll:true});
 if(focus&&document.getElementById(focus)){
  const el=document.getElementById(focus);el.tabIndex=-1;el.focus({preventScroll:true});el.scrollIntoView();
 }else scrollTo(0,0);
}
Promise.all((home?['cs/','ot3/']:['']).map(p=>fetch(p+'evidence.json?v=field7').then(r=>{if(!r.ok)throw Error('Evidence unavailable');return r.json()}))).then(all=>{
 docs=all;doc=home?null:docs[0];
 docs.forEach(indexUses);
 render(true);
 // Keep search local and preserve open disclosures if the companion arrives later.
 if(!home)fetch('../'+(cs?'ot3':'cs')+'/evidence.json?v=field7').then(r=>r.json()).then(other=>{
  indexUses(other);
  for(const el of main.querySelectorAll('.source-entry')){
   const old=el.querySelector('.reuse'),open=old?.open;
   old?.remove();
   el.insertAdjacentHTML('beforeend',reuse(doc,+el.querySelector('.file').dataset.source));
   if(open&&el.querySelector('.reuse'))el.querySelector('.reuse').open=true;
  }
 }).catch(()=>console.warn('Cross-portfolio links unavailable.'));
 window.addEventListener('hashchange',()=>render());
}).catch(e=>{console.error(e);main.innerHTML='<section class="lead"><h1>Open the evidence archive</h1><p>The interactive collection could not load. The original files are still available through the GitHub edition.</p>'+link(git+'README.md','Open GitHub')+'</section>'});
