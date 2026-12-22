/* Reader activities paired with the actual source files in evidence.json.
   These are small deterministic demonstrations, never student records. */
window.OT3 = (() => {
  const lab = {};
  const seq = (n, draw) => Array.from({length:n}, (_,i)=>draw(i)).join('');
  const svg = (description, body) => '<svg viewBox="0 0 360 150" role="img" aria-label="'+description+'">'+body+'</svg>';
  const line = (points, stroke='#d9fcdf', width=4) =>
    '<polyline points="'+points+'" fill="none" stroke="'+stroke+'" stroke-width="'+width+'" stroke-linejoin="round" stroke-linecap="round"/>';
  const circle = (x,y,r,color) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'"/>';
  const text = (x,y,str,size=16,fill='#e9f7ed') =>
    '<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="'+size+'" font-weight="650" fill="'+fill+'">'+str+'</text>';
  const palette=['#fa8469','#f59ac5','#ffda68','#7ce1ba'];
  const marks=['◆','✚','●','▲'];
  function gem(x,y,n,r){
    return circle(x+1,y+4,r,'#0d2932')+circle(x,y,r,palette[n])+circle(x-5,y-7,r/4,'#ffffff68')+text(x,y+5,marks[n],r*.76,'#142f40');
  }
  function beads(pair,step){
    const unit=pair?[0,2,2]:[0,1,2,3];
    const size=unit.length, gap=296/(size*2-1);
    return svg('Two rows of colored beads. Symbols identify the colors.',[0,1].map(row=>{
      const y=36+row*78;
      return line('5,'+y+' 355,'+y,'#c7b07c',3)+seq(size*2,i=>{
        const x=32+i*gap;
        return row && i>=step ? circle(x,y,17,'#315567')+text(x,y+6,i===step?'?':'·',19)
          :gem(x,y,unit[i%size],18);
      });
    }).join(''));
  }
  lab.repeat=['The child who saw the repeat','April 17 · Beads', ['Next bead','Complete a group','Reset'],59,
    n=>[beads(false,n),n===8?'Two groups in each row. Which bead starts the next group?':n===4?'The four colors repeat. Where did you first recognize the pattern?':'Red, pink, yellow, green. Can you continue the lower strand?'],
    (n,i)=>i===2?0:i===1?Math.min(8,n<4?4:8):(n+1)%9];
  lab.pairs=['Where does the group end?','A revised prompt',['One more','Reveal the unit','Reset'],137,
    n=>[beads(true,n),n===3?'One diamond, two circles. What would you put fourth?':'Try a new pattern. How many beads belong to one repeating group?'],
    (n,i)=>i===2?0:i===1?3:(n+1)%7];
  const alphabet=['B','E','A','G','S','O'],morse=['−···','·','·−','−−·','···','−−−'];
  lab.morse=['What makes a letter?','April 16 · Morse code',alphabet,139,n=>{
    const signal=morse[n];
    return [svg(alphabet[n]+' in Morse code',text(180,63,alphabet[n],65)+seq(signal.length,i=>{
      const x=180+(i-(signal.length-1)/2)*66;
      return signal[i]==='·'?circle(x,111,9,'#ffd47a'):line((x-20)+',111 '+(x+20)+',111','#8cead0',18);
    })),alphabet[n]+'   '+signal+'   ·   A dash lasts three dots. Try spelling B E E.'];
  }];
  const times=['002143','002208','002426'];
  const views=['Images','Sound','Audience'];
  const notes=['The group noticed how different sports appeared side by side. What connected the athletes?','One group heard a message about change. What did the soundtrack add to the images?','The discussion turned to stereotypes about who can participate in sports. Whom did the film invite in?'];
  function film(n){
    const symbols=[
      '<g transform="translate(37,11)"><rect width="286" height="128" rx="9" fill="#0d2836"/>'+
        seq(15,i=>'<rect x="'+(8+i*18.6)+'" y="6" width="9" height="6" rx="2" fill="#a0bcca"/><rect x="'+(8+i*18.6)+'" y="116" width="9" height="6" rx="2" fill="#a0bcca"/>')+
        '<path d="M9 18H141V110H9Z" fill="#c86b49"/><path d="M145 18H277V110H145Z" fill="#2c837f"/>'+
        seq(4,i=>line('10,'+(49+i*17)+' 65,'+(49+i*17)+' '+(92+i*14)+',19','#ffead4',2))+
        seq(4,i=>'<path d="M146 '+(47+i*18)+'q11 10 22 0t22 0t22 0t22 0t22 0t20 0" stroke="#aaf4ef" stroke-width="2" fill="none"/>')+'</g>',
      seq(42,i=>{const h=5+Math.abs(Math.sin(i*.32)*Math.cos(i*1.83))*55;return line((16+i*8)+','+(75-h)+' '+(16+i*8)+','+(75+h),i>15&&i<28?'#ffce73':'#7bdfc9',4)}),
      seq(7,i=>{const x=i*47+39,y=77-Math.sin(i*1.5)*24,c=palette[i%4];return circle(x,y-18,15,c)+'<path d="M'+(x-21)+' '+(y+33)+'v-14a21 21 0 0 1 42 0v14z" fill="'+c+'"/>'})
    ];
    return [svg(views[n]+' · discussion illustration',symbols[n]),notes[n]];
  }
  lab.film=['One film, three readings','October 21 · Nike discussion',views,72,film];
  lab.lenses=['What counted as a clue?','October 21 · Group discussion',views,72,n=>[
    film(n)[0],['What did putting two sports side by side let the class compare?','One student heard unity. Which words supported that reading?','What assumptions about athletes did the class hear the campaign challenge?'][n]],null,2];
  function bee(x,y){
    return '<g transform="translate('+x+' '+y+')">'+circle(-6,-6,5,'#c6f3fb')+circle(1,-7,5,'#c6f3fb')+
      '<ellipse rx="11" ry="7" fill="#ffce47" stroke="#163342" stroke-width="1.5"/>'+line('-5,-5 -5,5','#142838',3)+line('0,-6 0,6','#142838',3)+circle(6,-1,1.7,'#122b36')+'</g>';
  }
  const lattice=(x,y,cols,rows,size)=>seq(cols+1,i=>line((x+i*size)+','+y+' '+(x+i*size)+','+(y+size*rows),'#4c6e7a',1))+seq(rows+1,i=>line(x+','+(y+i*size)+' '+(x+size*cols)+','+(y+i*size),'#4c6e7a',1));
  lab.route=['One turn changes the route','Bee coding · Paper and screen',['Turn after two','Turn after one'],119,n=>[
    svg('Comparison of two turns',lattice(52,10,6,3,43)+line('74,118 74,32 117,32',n?'#4b747e':'#ffd777',6)+line('74,118 74,75 160,75',n?'#ffd777':'#4b747e',6)+circle(74,118,7,'#f6e8ce')+bee(n?160:117,n?75:32)+text(237,87,n?'↑  ↱  →  →':'↑  ↑  ↱  →',23)),
    n?'Forward, turn right, forward twice. Where did the path change?':'Forward twice, turn right, forward. Predict the other endpoint.']];
  const flowers=[34,12,30];
  lab.bee=['Visit three flowers, then the hive','Block Coding with Bees',['←','↑','↓','→','Reset'],119,state=>{
    let {x,y,path,found,notice}=state||{x:0,y:0,path:[0],found:[],notice:''};
    const point=k=>[k%8*24+15,135-Math.floor(k/8)*24];
    const dots=flowers.map(k=>{let [a,b]=point(k);return seq(5,i=>circle(a+Math.sin(i*1.257)*6,b+Math.cos(i*1.257)*6,4,found.includes(k)?'#79bdb4':'#ff93ab'))+circle(a,b,4,'#ffd878')}).join('');
    return [svg('Eight by six grid. Bee in column '+(x+1)+', row '+(y+1)+' from bottom.',lattice(3,3,8,6,24)+line(path.map(k=>point(k).join(',')).join(' '),'#a8efd4',3)+dots+text(87,94,'×',26,'#ff975b')+text(183,24,'⌂',24,'#ffdf90')+bee(...point(x+8*y))+text(278,63,found.length+' / 3',30)+text(278,88,'flowers',15)),
    notice||'Use the arrows to move one square. Avoid the ×.'];
  },(state,i)=>{
    if(i===4)return 0;
    let {x,y,path,found}=state||{x:0,y:0,path:[0],found:[]};
    const a=x+[-1,0,0,1][i],b=y+[0,1,-1,0][i],k=a+8*b;
    if(a<0||a>7||b<0||b>5||k===19)return {x,y,path,found,notice:k===19?'Pesticide square. Find another route.':'Edge of the grid. Try a different direction.'};
    if(flowers.includes(k)&&!found.includes(k))found=[...found,k];
    return {x:a,y:b,path:[...path.slice(-99),k],found,notice:k===47?(found.length===3?'All three flowers, then the hive. Can you find a shorter route?':'Return to the hive after visiting all three flowers.'):'Move '+path.length+' · Column '+(a+1)+', row '+(b+1)+' from the bottom.'};
  }];
  const matrix=rows=>seq(8,j=>seq(8,i=>circle(239+i*15,22+j*15,5.6,rows[j][i]==='1'?'#ffd67c':'#31586b')));
  lab.sensor=['When does the display change?','March 6 · Sphero light sensor',['100 lux','300 lux','450 lux'],101,n=>{
    const value=[100,300,450][n];
    return [svg(value+' lux. '+(n===2?'Volcano':'Bulb'),circle(82,72,56,'#113243')+circle(82,72,42,'#1c4b58')+seq(22,i=>{const a=i*.235-2.45;return circle(82+Math.sin(a)*51,72-Math.cos(a)*51,3,i<value/22?'#ffd576':'#49717d')})+text(82,75,value,31)+text(82,94,'lux',12)+text(185,80,'→',29,'#7ce1ba')+matrix(n===2?['00010010','00101000','00010100','00011000','00101100','01101110','11111111','11111111']:['00111100','01000010','01000010','01000010','00100100','00111100','00000000','00111100'])),
    n===2?'450 exceeds 300. The example switches to a volcano.':n===1?'Exactly 300 does not exceed 300. Try the brighter setting.':'The bulb is on the display. Try a reading above 300 lux.'];
  },null,1];
  const robot=(x)=>'<g transform="translate('+x+' 77)">'+circle(0,0,27,'#e0f6eb')+circle(0,1,20,'#508b9c')+circle(0,1,13,'#123648')+circle(4,-3,4,'#88ebdc')+line('-13,-20 0,-23 12,-20','#65c0b8',3)+'</g>';
  lab.collision=['A reaction needs a first move','March 13 · Sphero model',['Event only','Add movement','Reach the wall'],146,n=>[
    svg('Robot and wall',line('20,106 324,106','#70909a',3)+line('317,20 317,105','#f4c875',9)+seq(6,i=>circle(81+36*i,78,3,'#96c7c4'))+robot([48,161,285][n])+(n===2?line('297,42 291,24 304,34 305,11','#ffad69',4):'')+text(180,138,['Waiting','Driving','Collision event'][n])),
    ['I had programmed a response. What would move the robot?','A drive command moves the robot toward the wall.','This is a prediction. We ran out of time to test it in class.'][n]]];
  lab.start=['Why did the Agent move twice?','March 18 · Minecraft model',['Start','Run chat','Chat only'],54,n=>[
    svg('A block moves along a path',lattice(20,44,5,1,64)+seq(n===1?2:1,i=>text(52+i*64,87,'→',25,'#8ed9c0'))+'<rect x="'+(n===1?161:97)+'" y="57" width="37" height="37" rx="5" fill="#f4c368"/>'+text(180,137,['Startup','Startup + chat','Chat only'][n])),
    ['One move ran as the project started.','The chat command repeated the move.','Remove the startup move. The Agent waits for the command.'][n]]];
  lab.code=['One function, two messages','May 8 · JavaScript revisited',['say("Go")','say("Turn")'],53,n=>{
    const msg=n?'Turn':'Go';
    return [svg('JavaScript call with '+msg+' as the argument','<rect x="4" y="5" rx="10" width="198" height="138" fill="#0c2633"/>'+text(103,36,'function say(message) {',15,'#96ead7')+text(103,62,'speak(message)',16)+text(29,86,'}')+text(103,121,'say("'+msg+'")',20,'#ffce73')+line('214,73 244,73 236,66 244,73 236,80','#75cfc0',3)+circle(299,73,46,'#317777')+text(299,81,msg,26)),
    'The parameter stays the same. The argument supplies the word “'+msg+'.”'];
  }];
  lab.bulb=['Is the bulb working?','March 5 · Circuit check',['Join dough','Separate','Bridge with clip'],140,n=>[
    svg('A circuit with a switch made from dough',line('48,38 22,38 22,99 95,99','#f5a488',6)+line('94,38 291,38 291,99 250,99','#9ec8fa',6)+
    '<rect x="36" y="20" width="67" height="36" rx="5" fill="#ccdadb"/>'+text(70,44,'+    −',20,'#143249')+
    line('87,99 '+(n?134:180)+',99','#f0926a',32)+line((n?220:180)+',99 266,99','#72b5df',32)+
    (n===2?'<rect x="124" y="93" width="104" height="12" rx="5" stroke="white" stroke-width="3" fill="none"/>':'')+
    circle(195,38,29,n===1?'#224657':'#ffdd7a')+text(195,44,n===1?'Off':'On',16,n===1?'white':'#123443')+text(179,142,['Closed path','Gap','Paper clip'][n])),
    ['First check that current can travel around the circuit.','Opening the path gives us a comparison.','Does the bulb light when the paper clip closes the path?'][n]]];
  function bits(n,reverse){
    const weights=reverse?[1,2,4,8,16]:[16,8,4,2,1];
    const total=weights.reduce((a,w,i)=>a+(n&(16>>i)?w:0),0);
    const tiles=seq(5,i=>{const x=24+64*i,active=!!(n&(16>>i));return text(x+27,24,weights[i],18)+
      '<rect x="'+x+'" y="36" width="54" height="64" rx="9" fill="'+(active?'#8fe2c5':'#35576a')+'"/>'+text(x+27,79,+active,32,active?'#113341':'white')});
    return [svg('Bits '+n.toString(2).padStart(5,'0')+' represent '+total,tiles+text(180,135,'Value   '+total,20,'#ffdb95')),reverse?'The original legend puts 1 on the left. Which end determines parity?':'Only the rightmost place has an odd weight. Try switching it.'];
  }
  lab.bits=['Can you make thirteen?','Unit design · Five bit cards',['16','8','4','2','1','Reset'],160,n=>bits(n,false),(n,i)=>i===5?13:n^(16>>i),13];
  lab.legend=['Which end is the ones place?','Untaught unit · Read the legend',['Original order','Corrected order'],160,n=>bits(13,!n)];
  lab.sum=['Same count, different numbers','Unit design · Place value',['Make 12','Make 10'],160,n=>{
    const view=bits(n?10:12,false);
    return [view[0],n?'8 + 2 makes ten. Which card did you change?':'8 + 4 makes twelve. Keep two cards on and make ten.'];
  }];
  lab.misses=['Two missed cases out of how many?','Illustrative groups',['10 cases','40 cases'],null,n=>[
    svg('Two highlighted cases',seq(n?40:10,i=>circle(40+(i%10)*31,(n?24:72)+Math.floor(i/10)*32,11,i<2?'#ffb569':'#8acdc3')+(i<2?text(40+i*31,n?29:77,'×',15,'#163746'):''))),
    n?'2 out of 40 is 5%. The count stayed the same.':'2 out of 10 is 20%. Keep the two misses and change the group size.']];
  lab.recall=['Who enters the calculation?','Readmission report · Recall',['Early return','No return'],44,n=>{
    const [v,tot]=n?[2056,2413]:[204,535];
    return [svg(v+' correct out of '+tot,text(180,43,v+' / '+tot,29)+'<rect x="14" y="64" width="332" height="21" rx="5" fill="#41657a"/><rect x="14" y="64" width="'+(332*v/tot)+'" height="21" rx="5" fill="#88e3be"/>'+text(180,127,(100*v/tot).toFixed(1)+'%',25,'#ffda86')),
      n?'Among cases labeled no readmission, the model identified 2,056.':'Of the 535 early readmissions, the model identified 204.'];
  }];
  lab.choice=['Can I do cheer?','April 8 · MagicSchool',['The request','My reply','The deadline'],42,n=>{
    const sample=['“Can I do cheer?”','“You put it there.”','Three minutes left'];
    const clock=circle(180,60,49,'#143541')+seq(12,i=>circle(180+Math.sin(i*Math.PI/6)*41,60-Math.cos(i*Math.PI/6)*41,2.5,'#8fe3c9'))+
      '<path d="M180 60L180 23A37 37 0 0 1 215.2 48.6Z" fill="#ffd275"/>'+line('180,25 180,60 213,49','#ffb977',4);
    return [svg('Classroom discussion and remaining time',n===2?clock+text(180,139,sample[n],21):'<rect x="30" y="14" width="300" height="94" rx="30" fill="'+(n?'#ffdc85':'#98e5d0')+'"/><path d="'+(n?'M274 100l18 25 -55 -23':'M86 100l-18 25 55 -23')+'" fill="'+(n?'#ffdc85':'#98e5d0')+'"/>'+text(180,70,sample[n],23,'#153344')),
    ['A learner asked about cheerleading as I moved the group to the next prompt.','I agreed to the topic. What else did the learner still need to decide?','We had three minutes left. What could I leave open for next time?'][n]];
  }];
  lab.exit=['How much would you share?','MagicSchool · Exit ticket',['My idea','The suggestion','My decision'],42,n=>[
    svg('Exit ticket prompts',seq(3,i=>'<rect x="'+(i*116+10)+'" y="21" width="108" height="105" rx="12" fill="'+(i===n?'#93e6d0':'#325566')+'"/>'+text(64+i*116,71,['✦','?','✓'][i],39,i===n?'#153344':'#add7d6')+text(64+i*116,104,['Idea','Advice','Choice'][i],15,i===n?'#153344':'#edf7ed'))),
    ['What were you trying to make? Leave out names and personal details.','Which suggestion did you consider? Describe just that part.','Which part did you keep or change, and why?'][n]]];
  lab.square=['Where will the robot turn?','Square path · Repeat a command',['Next side','All four','Reset'],144,n=>{
    const corners=[[92,18],[206,18],[206,132],[92,132],[92,18]];
    return [svg(n+' of four sides',line(corners.join(' '),'#486d7c',3)+line(corners.slice(0,n+1).join(' '),'#ffda76',6)+circle(...corners[n],12,'#74dfc0')+text(279,73,n+' / 4',23)+text(279,96,'sides',14)),
      n===4?'Four equal moves and four quarter turns bring the robot home.':'Move forward, turn right a quarter turn, then repeat.'];
  },(n,i)=>i===2?0:i===1?4:(n+1)%5,1];
  lab.story=['What do we know about Maya?','EQUITAS · Lesson design',['What I see','One possibility','What I can ask'],50,n=>[
    svg('One person seated at a separate table',seq(2,i=>'<rect x="'+(24+i*188)+'" y="46" width="124" height="58" rx="15" fill="#4f7380"/>')+
      circle(56,28,13,'#7ee1c3')+circle(119,28,13,'#fc996c')+circle(77,122,13,'#ecabd9')+circle(278,28,13,'#ffdd8a')+text(274,82,['Maya','?','…'][n],22)),
    ['Maya sits by herself at lunch. What can her seat tell us?','She might be tired. What other explanations could fit the same scene?','How could I find out what she wants without deciding for her?'][n]]];
  lab.roles=['Who gets the next turn?','Invisible Invaders · Science roles',['Look','Record','Share'],null,n=>[
    svg('Three ways to contribute',seq(3,i=>circle(67+i*113,73,48,i===n?'#9de6c9':'#365a68'))+
      circle(62,65,19,'#153442')+circle(62,65,14,'#eff7e6')+line('77,80 94,97','#153442',7)+
      '<rect x="159" y="45" width="42" height="54" rx="4" fill="#f9efce"/>'+seq(4,i=>line('166,'+(56+10*i)+' 194,'+(56+10*i),'#244451',2))+
      '<path d="M265 53h56v36h-16l-16 14v-14h-24z" fill="#fac680"/>'+seq(3,i=>circle(282+i*11,71,3,'#143243'))),
    ['Choose a detail you want a partner to see.','How could you save that detail for the group?','What question would you pass on to the next observer?'][n]]];
  lab.labels=['What does the axis measure?','Reading the research figure',['Sequence type','GC content','Length','Overall'],23,n=>{
    const v=[0.12,0.25,0.16,0.18][n];
    return [svg('Disparate impact ratio before '+v+' and after 1, as labeled in the presentation',text(53,51,'Before',16)+text(53,105,'After',16)+
      '<rect x="98" y="30" width="'+v*210+'" height="30" rx="4" fill="#ff9f83"/><rect x="98" y="84" width="210" height="30" rx="4" fill="#8cdbbe"/>'+
      text(129+v*210,51,v,17)+text(322,105,1,17)+text(203,142,'Disparate impact ratio',14)),
      'The slide labels these values as ratios. What comparison would you need to interpret them?'];
  }];
  function render(f,j,escape){
    const [title,label,buttons]=lab[f.activity];
    return '<div class="frame"'+(j?' hidden':'')+'><div class="lab" data-lab="'+f.activity+'"><div class="mode">Reader activity · '+label+'</div><h4>'+title+'</h4><div class="drawing"></div><div class="settings">'+buttons.map(t=>'<button type="button">'+t+'</button>').join('')+'</div><div class="answer" aria-live="polite"></div><div class="context-link"></div></div>'+
      '<a class="caption" href="'+escape(f.url)+'" target="_blank" rel="noopener noreferrer"><span>'+escape(f.title)+'</span><strong>'+escape(f.format)+' ↗</strong></a></div>';
  }
  function bind(root,d){
    for(const el of root.querySelectorAll('.lab')){
      const id=el.dataset.lab;
      const [,,labels,source,draw,step,init=0]=lab[id];
      let value=init;
      const buttons=[...el.querySelectorAll('button')];
      function update(){
        const [image,note]=draw(value);
        el.querySelector('.drawing').innerHTML=image;
        el.querySelector('.answer').textContent=note;
        buttons.forEach((b,i)=>{
          if(!step)b.setAttribute('aria-pressed',String(i===value));
          if(id==='bits'&&i<5)b.setAttribute('aria-pressed',String(!!(value&(16>>i))));
          if(id==='bee'&&i<4)b.setAttribute('aria-label','Move '+['left','up','down','right'][i]);
        });
        if(source){
          const f=d.sources[source],a=document.createElement('a');
          a.target='_blank';a.rel='noopener noreferrer';a.href=f.url;
          a.textContent=(f.format==='MD'?'Classroom exchange':f.title)+' · '+f.format+' ↗';
          if(source===72){
            const stamp=times[value];
            a.hash='t-'+stamp;
            a.textContent='Class discussion · '+stamp.slice(2,4)+':'+stamp.slice(4)+' · MD ↗';
          }
          if(source===42&&id==='choice'){
            a.hash='L121-L131';a.textContent='Class discussion · 31:31–32:19 · MD ↗';
          }
          el.querySelector('.context-link').replaceChildren(a);
        }
      }
      buttons.forEach((b,i)=>b.onclick=()=>{value=step?step(value,i):i;update()});
      update();
    }
  }
  function poster(name){
    const spec=lab[name];
    return '<div class="card-image activity-poster" aria-hidden="true">'+spec[4](spec[6]||0)[0]+'</div>';
  }
  return {render,bind,poster};
})();
