window.MB_VER=8;
// Mel's AI brain. The Worker URL lives in config.js (see README, "Make Mel a real AI chatbot"), so updating this file never disconnects it.
// Left empty, Mel still works with the built-in answers in brain.js and the teach-me notebook.
const MEL_API=(window.MEL_API||'').trim();

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const fm=s=>s.replace(/([A-G])#/g,'$1♯').replace(/([A-G])b(?![a-z])/g,'$1♭');
const rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)],shuf=a=>[...a].sort(()=>Math.random()-.5);
const ls=(k,v)=>{try{return v==null?localStorage.getItem(k):localStorage.setItem(k,v)}catch(e){}};

/* ---------- Guides ---------- */
const T=['Assembly','Posture','Hand position','Breath and tone'];
const TIP={flute:'No sound? Nine times out of ten it is headjoint alignment, not you.',clarinet:'Keep a spare reed in your case. Reeds die at the worst possible moment.',sax:'Never leave a reed on the mouthpiece in a hot car. It warps.',trumpet:'Valve oil is cheap. A stuck valve mid-concert is not.',trombone:'Lock the slide before you carry it. Dented slides are the sad kind of dented.',horn:'Horn notes sit close together, so your ear matters more than your fingers. Sing it first.',tuba:'Breathe like you are filling a balloon in your stomach. The tuba does the rest.',perc:'Practice with a metronome. You are the pulse of the band. No pressure.',strings:'Loosen the bow when you are done. A tight bow warps over time.'};
const G={
flute:['Flute',['Hold the body by the plain tube, not the keys. Twist the headjoint in gently, then add the foot joint. Line the hole in the lip plate up with the middle of the first key.','Stand or sit tall, feet shoulder-width. The flute points out to your right, a little downward. Turn your head left, keep shoulders loose.','Left thumb on the B♭ lever, right thumb under the body for balance. Fingers curved like you are holding a small ball, pads (not tips) on keys.','Say "poo" so your lips relax. Aim the air across the hole like blowing over a bottle. Roll the headjoint slightly in or out until it sounds full.']],
clarinet:['Clarinet',['Wet the reed in your mouth. Reed tip lines up with the mouthpiece tip, ligature a hair below the reed edge. Cork grease, then barrel, upper joint, lower joint (bridge keys lined up), bell.','Sit on the front half of the chair. The clarinet comes out about 35 degrees from your body, not straight down.','Left thumb covers the thumb hole, right thumb under the rest. Curve fingers and cover holes with the pads. Keep fingers close to the keys.','Top teeth on the mouthpiece, lower lip over your teeth like saying "oo", corners firm. Squeaks usually mean too much reed in your mouth, biting, or a finger not fully covering a hole.']],
sax:['Saxophone',['Strap on first. Slide the neck onto the body and tighten the screw. Reed flat side down, ligature on, mouthpiece onto the cork about a third of the way. Check the reed tip lines up.','The sax hangs at your right side. Adjust the strap so the mouthpiece reaches you without craning your neck.','Left hand on top, right hand below. Thumbs on the hook and rest. Fingers curved over the pearl keys.','Top teeth on the mouthpiece, lower lip cushioned over your teeth like saying "too". Use warm, steady air, like fogging a window.']],
trumpet:['Trumpet',['Hold the horn by the valve casings. Push the mouthpiece in with a gentle twist, never a smack. Oil valves with a few drops, then drop each one back in with its number facing the mouthpiece.','Sit or stand tall, horn out level with the floor, elbows relaxed and away from your body.','Left hand wraps the valve casings, ring finger in the third slide ring. Right thumb under the leadpipe, three fingertips on valves.','Breathe low into your belly, say "tah", and buzz your lips like a bee with firm corners. Do not puff your cheeks. If you feel dizzy, stop and sit down. Short breaths in, slow air out.']],
trombone:['Trombone',['Fit the bell section onto the slide section, tighten the nut, and lock the slide before you pick it up. Mouthpiece in with a gentle twist. Spray the slide with water or slide cream.','Stand or sit tall, the horn rests on your left shoulder. Keep the bell up and level, not drooping.','Left hand holds the brace and mouthpiece area. Right hand uses light fingertips on the slide. Move the slide with your wrist and arm, not your whole body.','Buzz with a relaxed "doh". Your slide positions are targets, but your ears decide the tuning. Use fast, even air.']],
horn:['French horn',['Put the mouthpiece in with a light twist. Rest the bell on your right leg, and handle the horn by the valves, not the delicate tubing.','Sit tall. Bell rests on your right thigh, and the mouthpiece comes to you, so you do not lean into it.','Right hand rests in the bell like a soft handshake. Left fingers on the levers, thumb on the trigger.','Use warm air and a small, centered buzz on "toh". Aim carefully, because horn notes are close together.']],
tuba:['Baritone / tuba',['Oil valves and put the mouthpiece in. Set the tuba securely on your lap or stand. A baritone rests on your lap with the bell up.','Sit tall at the front of the chair. The instrument should come to you, so you can breathe without hunching.','Fingers curved on the valves, thumbs relaxed. A light touch is enough.','Big, relaxed air is the secret. Take a deep belly breath, say "tuh", and keep the sound steady and round.']],
perc:['Percussion',['Set the snare stand at waist height. Put the keyboard at hip height. Check the pad and the sticks before you play.','Stand or sit tall, feet flat, shoulders loose. Both hands start at the same height.','Matched grip: pinch the stick at the fulcrum between thumb and first finger. The other fingers wrap lightly so the stick can bounce.','Let the stick rebound and do not push into the head. Count out loud and keep a relaxed pulse.']],
strings:['Violin / cello',['Loosen the bow hair to about a pencil width from the stick, then rosin it. Violin: set the shoulder rest. Cello: set the endpin so the C string peg sits near your left ear.','Violin: tuck under your chin, left foot slightly forward. Cello: feet flat, instrument rests on your chest and knees.','Left hand: curved fingers, thumb across from the first finger. Right hand: bent, relaxed bow hold with a rounded thumb.','Keep the bow straight and parallel to the bridge. Use slow, even bow strokes, and remember to breathe.']]
};
let cur='flute';const seen=new Set();
const GLK={tuba:'tuba'};const GL=k=>`<svg class="gl" viewBox="0 0 64 64" aria-hidden="true"><use href="#g-${GLK[k]||k}"/></svg>`;
const CAT={flute:'Woodwind',clarinet:'Woodwind',sax:'Woodwind',trumpet:'Brass',trombone:'Brass',horn:'Brass',tuba:'Brass',perc:'Percussion',strings:'String'};
const AB={flute:'Fl',clarinet:'Cl',sax:'Sx',trumpet:'Tp',trombone:'Tb',horn:'Hn',tuba:'Tu',perc:'Pc',strings:'Vn'};
$('#stories').innerHTML=Object.entries(G).map(([k,v],i)=>`<button class="story" data-k="${k}" aria-label="${v[0]} guide"><span class="pno">${String(i+1).padStart(2,'0')}</span><span class="gw">${GL(k)}</span><b>${v[0]}</b><i>${CAT[k]}</i></button>`).join('');
const car=$('#car'),dots=i=>$('#dots').innerHTML=T.map((_,n)=>`<i class="${n==i?'on':''}"></i>`).join('');
function guide(){const c=cur,g=G[c];
  $$('.story').forEach(b=>{b.classList.toggle('on',b.dataset.k===c);b.classList.toggle('seen',seen.has(b.dataset.k)&&b.dataset.k!==c)});
  $('#gt').textContent=g[0]+' setup guide';
  car.innerHTML=g[1].map((t,i)=>`<div class="slide" role="group" aria-label="Step ${i+1} of 4"><span class="num">Step ${i+1} of 4</span><h3>${T[i]}</h3><p>${t}</p></div>`).join('');
  car.scrollLeft=0;dots(0);$('#cap').innerHTML=`<b>mel</b> ${TIP[c]}`}
car.onscroll=()=>dots(Math.round(car.scrollLeft/car.clientWidth));
$('#cprev').onclick=()=>car.scrollBy({left:-car.clientWidth,behavior:'smooth'});
$('#cnext').onclick=()=>car.scrollBy({left:car.clientWidth,behavior:'smooth'});
$('#stories').onclick=e=>{const b=e.target.closest('.story');if(!b)return;seen.add(cur);cur=b.dataset.k;guide();$('#guides').scrollIntoView({behavior:'smooth'})};

/* ---------- Music engine ---------- */
const L='CDEFGAB',N=[0,2,4,5,7,9,11],ST=[[0,2,4,5,7,9,11],[0,2,3,5,7,8,10]];
const MAJ='C Db D Eb E F F# G Ab A Bb B'.split(' '),MIN='C C# D Eb E F F# G G# A Bb B'.split(' ');
const I=[['Flute',0,72,'flute'],['Oboe',0,67,'oboe'],['Clarinet (B♭)',2,60,'clarinet'],['Trumpet (B♭)',2,62,'trumpet'],['Alto sax (E♭)',9,60,'alto_sax'],['Tenor sax (B♭)',2,52,'tenor_sax'],['Bari sax (E♭)',9,48,'baritone_sax'],['Trombone',0,48,'trombone'],['French horn (F)',7,55,'french_horn'],['Tuba',0,36,'tuba'],['Violin',0,72,'violin'],['Cello',0,48,'cello'],['Mallet percussion',0,60,'marimba']];
function scale(p,m){const t=(m?MIN:MAJ)[p],li=L.indexOf(t[0]);
  return ST[m].map((s,k)=>{const l=L[(li+k)%7],d=((p+s-N[L.indexOf(l)])%12+18)%12-6;return l+(d>0?'#'.repeat(d):'b'.repeat(-d))})}
const acc=s=>s.filter(n=>n.length>1);
const ct=s=>{const a=acc(s);return a.length?a.length+(a[0][1]=='#'?' sharp':' flat')+(a.length>1?'s':''):'No sharps or flats'};
const sig=s=>{const a=acc(s);return a.length?ct(s)+': '+a.map(fm).join(' '):ct(s)};
let mode=0;
function keys(){const v=$('#key').value||0;$('#key').innerHTML=(mode?MIN:MAJ).map((n,i)=>`<option value="${i}">${fm(n)} ${mode?'minor':'major'}</option>`).join('');$('#key').value=v}
function scales(){const r=+$('#key').value,sh=I[+$('#inst').value][1],w=(r+sh)%12,c=scale(r,mode),x=scale(w,mode),nm=mode?MIN:MAJ;
  $('#concert').innerHTML=c.map(n=>`<span>${fm(n)}</span>`).join('');
  $('#written').innerHTML=x.map(n=>`<span>${fm(n)}</span>`).join('');
  $('#sigc').textContent=`Concert ${fm(nm[r])} ${mode?'minor':'major'}. ${sig(c)}`;
  $('#sigw').textContent=sh?`You read ${fm(nm[w])} ${mode?'minor':'major'}. ${sig(x)}`:'Concert pitch instruments read the same notes the band hears.'}
$('#inst').innerHTML=I.map((x,i)=>`<option value="${i}">${x[0]}</option>`).join('');
$('#mode').onchange=()=>{mode=+$('#mode').value;keys();scales()};
$('#key').onchange=$('#inst').onchange=scales;keys();scales();

let ac;const cx=()=>{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();return ac};
const hz=m=>440*2**((m-69)/12);
function tone(f,t,d,v=.2,ty='triangle'){const c=cx(),o=c.createOscillator(),g=c.createGain();o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+d+.05)}
const mark=i=>$$('#concert span,#written span').forEach((e,j)=>e.classList.toggle('on',i>=0&&j%7==i));
function synth(f,t,d){const c=cx(),o=c.createOscillator(),l=c.createBiquadFilter(),g=c.createGain();o.type='sawtooth';o.frequency.value=f;l.type='lowpass';l.frequency.setValueAtTime(f*2,t);l.frequency.linearRampToValueAtTime(f*5,t+.08);l.frequency.linearRampToValueAtTime(f*3,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.18,t+.04);g.gain.setValueAtTime(.18,t+Math.max(.05,d-.08));g.gain.linearRampToValueAtTime(0,t+d);o.connect(l);l.connect(g);g.connect(c.destination);o.start(t);o.stop(t+d+.02)}
let libP;const SF={},SFL={};
/* MusyngKite is a richer sample set than FluidR3_GM. If it fails to load, fall back to FluidR3_GM. */
const BANKS=['MusyngKite','FluidR3_GM'];
function lib(){return libP||(libP=new Promise(res=>{
  const urls=['https://cdn.jsdelivr.net/npm/soundfont-player@0.12.0/dist/soundfont-player.min.js','https://unpkg.com/soundfont-player@0.12.0/dist/soundfont-player.min.js'];
  const next=()=>{const u=urls.shift();if(!u)return res(false);const e=document.createElement('script');e.src=u;e.onload=()=>res(!!window.Soundfont);e.onerror=next;document.head.append(e)};next()}))}
async function loadSF(n){if(SF[n])return SF[n];if(!(await lib()))return null;
  return SFL[n]||(SFL[n]=(async()=>{for(const b of BANKS){try{const p=await Soundfont.instrument(cx(),n,{soundfont:b});if(p)return SF[n]=p}catch(e){}}delete SFL[n];return null})())}
async function noteSeq(snd,seq,dur,gap){const c=cx(),p=await loadSF(snd),t0=c.currentTime+.1;
  document.dispatchEvent(new CustomEvent('mb:seq',{detail:seq.length*gap*1000+300}));
  seq.forEach(([i,m],k)=>{const t=t0+k*gap;
    if(p)p.play(m,t,{duration:dur,gain:1.6,adsr:[.03,.1,.85,.2]});else synth(hz(m),t,dur);
    setTimeout(()=>mark(i),Math.max(0,(t-c.currentTime)*1000))});
  await new Promise(r=>setTimeout(r,seq.length*gap*1000+300));mark(-1)}
$('#play').onclick=async()=>{const b=$('#play'),lab=b.textContent,x=I[+$('#inst').value],p=+$('#key').value,st=ST[mode],r=x[2]+(p>6?p-12:p),up=st.map((s,i)=>[i,r+s]),seq=[...up,[0,r+12],...[...up].reverse()];
  b.disabled=true;b.textContent='Loading '+x[0].replace(/ \(.*\)/,'').toLowerCase()+'…';
  await noteSeq(x[3],seq,.5,.42);b.disabled=false;b.textContent=lab};

const KEYS=['a','s','d','f'];/* keyboard keys for valves 1 to 4. Q and W jump register. B or Space blows air. Trombone uses 1 to 7. */
const VS={1:2,2:1,3:3,4:5},F3={0:[],1:[2],2:[1],3:[1,2],4:[2,3],5:[1,3],6:[1,2,3]},F4={...F3,5:[4],6:[2,4],7:[1,4],8:[3,4],9:[2,3,4],10:[1,3,4],11:[1,2,3,4]};
/* p = open-note partials in concert pitch for the first variant. s = how many half-steps a variant shifts them up.
   off = half-steps from the sounding note to the note you read (written = sounding + off). vals = valve counts you can choose. */
const FI={
trumpet:{n:'Trumpet',ab:'Tp',sf:'trumpet',clef:'t',v:3,p:[58,65,70,74,77,82],vars:[
 {l:'B♭ trumpet',s:0,off:2,t:'Written pitch. A B♭ trumpet sounds a major 2nd lower.'},
 {l:'C trumpet',s:2,off:0,t:'Written pitch. A C trumpet sounds exactly as written.'},
 {l:'D trumpet',s:4,off:-2,t:'Written pitch. A D trumpet sounds a major 2nd higher.'},
 {l:'E♭ trumpet',s:5,off:-3,t:'Written pitch. An E♭ trumpet sounds a minor 3rd higher.'}]},
euph:{n:'Euphonium / baritone',ab:'Eu',sf:'trombone',clef:'b',v:4,vals:[4,3],p:[46,53,58,62,65,70],vars:[
 {l:'B♭, bass clef (concert pitch)',s:0,off:0,clef:'b',t:'Concert pitch, as read in bass clef.'},
 {l:'B♭, treble clef',s:0,off:14,clef:'t',t:'Written pitch, as read in treble clef. It sounds a major 9th lower.'}]},
tuba:{n:'Tuba',ab:'Tu',sf:'tuba',clef:'b',v:4,vals:[4,3],p:[34,41,46,50,53,58,62],vars:[
 {l:'BB♭ tuba',s:0,off:0,t:'Concert pitch. The most common school band tuba.'},
 {l:'CC tuba',s:2,off:0,t:'Concert pitch. Pitched a whole step above BB♭.'},
 {l:'E♭ tuba',s:5,off:0,t:'Concert pitch. Smaller, pitched a perfect 4th above BB♭.'},
 {l:'F tuba',s:7,off:0,t:'Concert pitch. Pitched a perfect 5th above BB♭.'}]},
horn:{n:'French horn',ab:'Hn',sf:'french_horn',clef:'t',v:3,p:[41,48,53,57,60,65,69,72],vars:[
 {l:'Double horn, F side',s:0,off:7,t:'Written pitch, F side of a double horn. Horn sounds a perfect 5th lower.'},
 {l:'Double horn, B♭ side',s:5,off:7,t:'Written pitch, B♭ side of a double horn (thumb trigger down). Same written notes, different fingerings. Sounds a perfect 5th lower.'}]},
trombone:{n:'Trombone',ab:'Tb',sf:'trombone',clef:'b',v:0,p:[46,53,58,62,65,70,74],vars:[
 {l:'Tenor trombone (B♭)',s:0,off:0,t:'Concert pitch. Slide positions 1 to 7.'},
 {l:'Alto trombone (E♭)',s:5,off:0,t:'Concert pitch. Slide positions 1 to 7 on an E♭ alto.'}]}};
const SM=[['Major',ST[0]],['Natural minor',ST[1]],['Chromatic',[0,1,2,3,4,5,6,7,8,9,10,11]]];
let fk='trumpet',vi=0,nv=3,pi=0,pos=1,fview=false,pre=false,tkey='',auto=true,sty=0,ref=null,frc=null;
const dn=new Set(),hd=new Set();let tdn=false,br=false,tap=false,tapT=0;
/* dn = valves shown as pressed. hd = valves physically held right now. tdn = trombone position held. br = air button held. tap = chart tap.
   ref = the last note that sounded. Auto register picks the note closest to it, the way a player's ear does. frc = a note forced by Q/W or a chart tap. */
const cfg=()=>{const b=FI[fk],x=b.vars[vi]||b.vars[0];return {...b,...x,v:b.vals?nv:b.v,p:b.p.map(a=>a+x.s)}};
const isT=()=>cfg().v==0;
const dmax=f=>f.v==0||f.v==3?7:12;
const gapOf=(f,i)=>Math.min(i?f.p[i]-f.p[i-1]:dmax(f),dmax(f));
const depth=()=>isT()?pos-1:[...dn].reduce((a,v)=>a+VS[v],0);
const nm=m=>fm(MAJ[((m%12)+12)%12]+(Math.floor(m/12)-1));
const fmtC=(c,s='·')=>c.length?c.join(s):'open';
/* every valve combination that lowers the pitch by d half-steps, standard one first. Example: 5 half-steps is 4, or 1 and 3. */
function combos(d,f){const out=[],n=f.v,canon=(f.v==4?F4:F3)[d]||[];
  for(let s=0;s<(1<<n);s++){const c=[];let t=0;for(let k=0;k<n;k++)if(s>>k&1){c.push(k+1);t+=VS[k+1]}if(t==d)out.push(c)}
  const key=c=>String(c)==String(canon)?'0':'1'+c.length+c.join('');
  return out.sort((a,b)=>key(a)<key(b)?-1:1)}
function pickCombo(d,f){const l=combos(d,f);if(sty&&f.v==4){const w=l.find(c=>!c.includes(4));if(w)return w}return l[0]||[]}
/* which register and how far down the valves or slide go to reach midi note m */
function fingerFor(m,f){for(let i=0;i<f.p.length;i++){const d=f.p[i]-m;if(d>=0&&d<gapOf(f,i))return{i,d}}return null}
/* the note you get: in auto mode, of the notes this fingering can reach, the one closest to the last note you played */
function pitch(){const f=cfg(),d=depth();
  if(!auto)return{m:f.p[pi]-d,i:pi};
  /* while practicing, a fingering that can make the note on the page sounds that note (a player aims the pitch with the embouchure). Any other fingering sounds the closest note and counts as a mistake. */
  if(P.practice&&P.notes[P.idx]){const t=P.notes[P.idx].snd,k=f.p.findIndex((q,x)=>q-d==t&&d<gapOf(f,x));if(k>=0)return{m:t,i:k}}
  if(frc&&frc.d==d)return{m:frc.m,i:frc.i};
  let best=null;
  f.p.forEach((q,i)=>{if(d>=gapOf(f,i))return;const m=q-d,dist=Math.abs(m-(ref==null?f.p[pi]:ref));
    if(!best||dist<best.dist||(dist==best.dist&&m<best.m))best={m,i,dist}});
  return best?{m:best.m,i:best.i}:{m:f.p[pi]-d,i:pi}}

/* ----- held notes ----- */
function synthHold(f){const c=cx(),t=c.currentTime,o=c.createOscillator(),l=c.createBiquadFilter(),g=c.createGain();
  o.type='sawtooth';o.frequency.value=f;l.type='lowpass';l.frequency.value=f*3;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.18,t+.05);
  o.connect(l);l.connect(g);g.connect(c.destination);o.start(t);
  return{stop(){const u=c.currentTime;g.gain.cancelScheduledValues(u);g.gain.setValueAtTime(g.gain.value,u);g.gain.linearRampToValueAtTime(0,u+.1);o.stop(u+.12)}}}
/* Recorded notes are finite, so a held note re-triggers a fresh copy every 1.9 seconds and crossfades it in under the old one.
   Struck sounds (piano) just get struck again every 2.2 seconds. */
function holdStart(p,m,o={}){const c=cx(),h={on:true,nodes:[],tm:0,syn:null};
  const fire=first=>{if(!h.on)return;
    h.nodes.push(p.play(m,c.currentTime,o.perc?{duration:2.6,gain:1.5,adsr:[.005,.3,.6,.7]}:{duration:2,gain:1.6,adsr:first?[.04,.1,.9,.5]:[.6,.1,.9,.5]}));
    if(h.nodes.length>3)h.nodes.shift();
    h.tm=setTimeout(()=>fire(false),o.perc?2200:1900)};
  if(p)fire(true);else h.syn=synthHold(hz(m));
  h.stop=()=>{h.on=false;clearTimeout(h.tm);const t=c.currentTime;h.nodes.forEach(n=>{try{n.stop(t+(o.perc?.4:.12))}catch(e){}});if(h.syn)h.syn.stop()};
  return h}
let voice=null,vk=null,vtok=0,stimer=0;
const active=()=>isT()?(tdn||br||tap):(hd.size>0||br||tap);
function stopVoice(){if(voice){voice.stop();voice=null}vk=null;vtok++}
/* Valve and key changes within 35 ms count as one fingering, so rolling a chord like 1+3 does not play a wrong note first. */
function sound(){const w=active()?pitch():null;
  if(!w){clearTimeout(stimer);stimer=0;if(vk!==null||voice)stopVoice();return}
  if(cfg().sf+':'+w.m===vk&&!stimer)return;
  clearTimeout(stimer);stimer=setTimeout(()=>{stimer=0;commit()},35)}
function commit(){const w=active()?pitch():null;if(!w){stopVoice();return}
  const f=cfg(),key=f.sf+':'+w.m;if(key===vk)return;
  if(voice){voice.stop();voice=null}
  vk=key;ref=w.m;const tok=++vtok;pAttack(w.m);
  if(SF[f.sf]){voice=holdStart(SF[f.sf],w.m);return}
  stat('Loading '+f.n.split(' ')[0].toLowerCase()+' sound…');
  loadSF(f.sf).then(p=>{if(tok!==vtok)return;stat();voice=holdStart(p,w.m)})}
function stat(t){$('#fstat').textContent=t||(SF[cfg().sf]?'Sound ready':'')}
function preload(){if(!pre)return;const f=cfg();if(SF[f.sf]){stat();return}
  stat('Loading '+f.n.split(' ')[0].toLowerCase()+' sound…');
  loadSF(f.sf).then(p=>{if(f.sf==cfg().sf)stat(p?'':'Could not load the recorded sound, using a simple tone.')})}
function allUp(){hd.clear();dn.clear();tdn=false;br=false;tap=false;tkey='';clearTimeout(tapT);fUpd()}

/* ----- drawing the chart ----- */
function fRender(){const f=cfg(),b=FI[fk];$('#ddav').innerHTML=GL(fk);$('#ddn').textContent=f.n;
  $('#fnote').textContent=f.t+(b.vals?' '+f.v+' valves.':'');
  $('#fvar').innerHTML=b.vars.map((x,i)=>`<option value="${i}"${i==vi?' selected':''}>${x.l}</option>`).join('');
  $('#fnvl').style.display=b.vals?'':'none';
  if(b.vals)$('#fnv').innerHTML=b.vals.map(n=>`<option value="${n}"${n==nv?' selected':''}>${n} valves</option>`).join('');
  $('#fstl').style.display=f.v==4?'':'none';$('#fstyle').value=sty;
  $('#fctl').innerHTML=isT()?[1,2,3,4,5,6,7].map(n=>`<button class="vb pos" data-pos="${n}" aria-pressed="false" aria-label="Position ${n}">${n}</button>`).join(''):'<button class="vb op" data-open="1" aria-pressed="false" aria-label="Open note, no valves down"><b>Open</b><small>B</small></button>'+Array.from({length:f.v},(_,i)=>`<button class="vb" data-v="${i+1}" aria-pressed="false" aria-label="Valve ${i+1}"><b>${i+1}</b><small>${KEYS[i].toUpperCase()}</small></button>`).join('');
  $('#fhint').textContent=isT()?'Hold a position (tap and hold, or hold keys 1 to 7) and the note keeps sounding. To play a scale, change positions: Auto register picks the closest note, like a real player. Q and W jump up or down a register. Hold B or Space to blow on the current position.':`Hold the valves (tap and hold, or hold ${KEYS.slice(0,f.v).join(' ').toUpperCase()}) and the note keeps sounding. To play a scale, change fingerings: Auto register picks the closest note, like a real player, and you can press valves together like 1+3. Q and W jump up or down a register. For the open note (no valves), hold the Open key, or hold B or Space.`;
  ref=f.p[pi];frc=null;
  pSync();fUpd();preload();if(window.fqSync)fqSync()}
function fUpd(){const f=cfg(),d=depth(),t=pitch(),m=t.m;if(auto)pi=t.i;
  const gap=gapOf(f,pi),cur=[...dn].sort(),alts=(!isT()&&d>0)?combos(d,f).filter(c=>String(c)!=String(cur)).map(c=>fmtC(c,'+')):[];
  $$('.vb').forEach(b=>{const on=isT()?+b.dataset.pos==pos:b.dataset.open?br:dn.has(+b.dataset.v);b.classList.toggle('down',on);b.setAttribute('aria-pressed',on)});
  $('#rn').textContent=nm(m+f.off);
  $('#rs').textContent=(f.off?'Sounds '+nm(m)+' · ':'')+'Fingering: '+(isT()?'position '+pos:cur.length?cur.join(' + '):'open')+(alts.length?' · also '+alts.join(', '):'');
  $('#fchart').innerHTML=Array.from({length:gap},(_,k)=>`<button class="fc${k==d?' on':''}" data-d="${k}"><b>${nm(f.p[pi]-k+f.off)}</b><small>${isT()?'pos '+(k+1):combos(k,f).map(c=>fmtC(c)).join(' / ')}</small></button>`).join('');
  $('#rg').textContent=`Register ${pi+1} of ${f.p.length}`;
  $('#pn').textContent=$('#rn').textContent;$('#ps').textContent=$('#rs').textContent;
  sound()}
function reg(x){const f=cfg(),d=depth();
  if(auto){const cur=pitch().m,l=f.p.map((q,i)=>({m:q-d,i})).sort((a,b)=>a.m-b.m),n=x>0?l.find(o=>o.m>cur):[...l].reverse().find(o=>o.m<cur);
    if(n){frc={m:n.m,i:n.i,d};ref=n.m}}
  else pi=Math.max(0,Math.min(f.p.length-1,pi+x));
  fUpd()}

/* ---------- Staff notation (drawn as SVG so it looks the same on every device) ---------- */
/* Every note has a "dia" number: octave*7 + letter (C=0 ... B=6). Treble clef bottom line is E4 (30), bass clef bottom line is G2 (18). */
const SHP=[38,35,39,36,33,37,34],FLT=[34,37,33,36,32,35,31];/* key signature positions in treble clef. Bass clef sits 14 steps lower. */
const CLEF_T='M-3 28C-4 35 7 36 7 28L3.5 -36C3.2 -44 8 -47 10.5 -42C13 -36 6 -28 -1 -20C-9 -11 -11 0 -7 6C-3 12 7 11 9 3C11 -5 5 -11 -1 -8C-6 -5 -4 3 2 3';
const CLEF_B='M-2 0C4 -9 17 -6 17 6C17 18 5 27 -13 33';
function keyInfo(r,m){const names=scale(r,m),a=acc(names);
  return{r,m,names,n:a.length,sharp:!!a.length&&a[0][1]=='#',sp:names.map(s=>({l:L.indexOf(s[0]),a:s.length>1?(s[1]=='#'?1:-1):0}))}}
/* degree n of the key (0 = tonic, 7 = the tonic an octave up) written in octave o: its midi number, staff position and name */
function spell(ki,o,n){const k=((n%7)+7)%7,s=ki.sp[k],step=ki.sp[0].l+n,oct=o+Math.floor(step/7);
  return{midi:12*(oct+1)+N[s.l]+s.a,dia:oct*7+s.l,l:s.l,a:s.a,name:fm(ki.names[k])}}
const sharpSym='<g class="ks"><path d="M-2.2 -8V9M2.4 -9V8" stroke-width="1.3"/><path d="M-5 -2.5L5 -4.5M-5 3.5L5 1.5" stroke-width="2.6"/></g>';
const flatSym='<g class="ks"><path d="M-3 -14V6" stroke-width="1.5"/><path d="M-3 6C9 -1 8 -9 -3 -4" stroke-width="1.7"/></g>';
function staffSVG(o){
  const bass=o.clef=='b',bd=bass?18:30,ki=o.ki,kn=ki?ki.n:0,x0=44+(kn?kn*9+8:0),ts=o.time?26:0,mw=o.mw||150,mpl=o.mpl||2,len=o.len||1,
    lines=Math.ceil(len/mpl),SY=o.labels?154:118,T=40,xs=x0+ts,W=xs+Math.min(mpl,len)*mw+8,
    yOf=(y0,d)=>y0+40-(d-bd)*5;
  /* Tight layout (phones): each line is only as tall as its clef and notes need, instead of a fixed 118 (or 154 with labels). */
  const LY=[];let H=lines*SY;
  for(let ln=0;ln<lines;ln++)LY[ln]=ln*SY+T;
  if(o.tight){const lo=Array(lines).fill(-16),hi=Array(lines).fill(66);
    (o.notes||[]).forEach(n=>{const ln=Math.floor(Math.floor(n.beat/4+1e-6)/mpl),r=40-(n.dia-bd)*5,up=n.dia<bd+4,stem=n.dur!='w';
      lo[ln]=Math.min(lo[ln],r-(up&&stem?40:10));hi[ln]=Math.max(hi[ln],r+(!up&&stem?40:10));
      if(o.labels)hi[ln]=Math.max(hi[ln],118)});
    let y=0;for(let ln=0;ln<lines;ln++){LY[ln]=y-lo[ln];y=LY[ln]+hi[ln]+4}
    H=y}
  let s='';
  for(let ln=0;ln<lines;ln++){const y0=LY[ln],nm_=Math.min(mpl,len-ln*mpl),xe=xs+nm_*mw,last=ln==lines-1;
    for(let i=0;i<5;i++)s+=`<line class="ln" x1="6" x2="${xe}" y1="${y0+i*10}" y2="${y0+i*10}"/>`;
    s+=`<line class="bar" x1="6" x2="6" y1="${y0}" y2="${y0+40}"/>`;
    for(let j=1;j<=nm_;j++){const x=xs+j*mw;
      if(j==nm_&&last&&ln*mpl+j>=len)s+=`<line class="bar" x1="${x-5}" x2="${x-5}" y1="${y0}" y2="${y0+40}"/><line class="bar" x1="${x-1}" x2="${x-1}" y1="${y0}" y2="${y0+40}" style="stroke-width:3.5"/>`;
      else s+=`<line class="bar" x1="${x}" x2="${x}" y1="${y0}" y2="${y0+40}"/>`}
    s+=bass?`<g transform="translate(16 ${y0+10})"><path class="clef" d="${CLEF_B}"/><circle class="cf" cx="-2" cy="0" r="3.4"/><circle class="cf" cx="23" cy="-5" r="1.9"/><circle class="cf" cx="23" cy="5" r="1.9"/></g>`
      :`<g transform="translate(16 ${y0+30})"><path class="clef" d="${CLEF_T}"/><circle class="cf" cx="-3" cy="28" r="2.6"/></g>`;
    for(let i=0;i<kn;i++){const d=(ki.sharp?SHP:FLT)[i]-(bass?14:0);s+=`<g transform="translate(${44+i*9} ${yOf(y0,d)})">${ki.sharp?sharpSym:flatSym}</g>`}
    if(o.time&&ln==0)s+=`<text class="ts" x="${x0+11}" y="${y0+19}">4</text><text class="ts" x="${x0+11}" y="${y0+39}">4</text>`}
  const ns=(o.notes||[]).map((n,i)=>{const m=Math.floor(n.beat/4+1e-6),ln=Math.floor(m/mpl),j=m%mpl,bm=n.beat-m*4;
    return{...n,i,ln,x:xs+j*mw+18+bm*(mw-30)/4,y:yOf(LY[ln],n.dia)}});
  ns.forEach((n,i)=>{const q=ns[i+1];if(n.dur=='e'&&!n.sk&&q&&q.dur=='e'&&q.ln==n.ln&&Math.abs(q.beat-n.beat-.5)<.01){n.pr=q;q.sk=1}});
  ns.forEach(n=>{const y0=LY[n.ln],k0=n.dia-bd;let g='';
    if(k0<0)for(let k=-2;k>=k0;k-=2)g+=`<line class="ld" x1="${n.x-10}" x2="${n.x+10}" y1="${y0+40-k*5}" y2="${y0+40-k*5}"/>`;
    if(k0>8)for(let k=10;k<=k0;k+=2)g+=`<line class="ld" x1="${n.x-10}" x2="${n.x+10}" y1="${y0+40-k*5}" y2="${y0+40-k*5}"/>`;
    g+=`<ellipse class="hd${n.dur=='h'||n.dur=='w'?' o':''}" cx="${n.x}" cy="${n.y}" rx="6" ry="4.4" transform="rotate(-20 ${n.x} ${n.y})"/>`;
    if(n.pr){const q=n.pr,up=(n.dia+q.dia)/2<bd+4,dx=up?5.6:-5.6,by=up?Math.min(n.y,q.y)-34:Math.max(n.y,q.y)+34;
      g+=`<line class="st" x1="${n.x+dx}" x2="${n.x+dx}" y1="${n.y}" y2="${by}"/><line class="st" x1="${q.x+dx}" x2="${q.x+dx}" y1="${q.y}" y2="${by}"/><line class="bm" x1="${n.x+dx-.8}" x2="${q.x+dx+.8}" y1="${by}" y2="${by}"/>`}
    else if(!n.sk&&n.dur!='w'){const up=n.dia<bd+4,dx=up?5.6:-5.6,ey=up?n.y-34:n.y+34;
      g+=`<line class="st" x1="${n.x+dx}" x2="${n.x+dx}" y1="${n.y}" y2="${ey}"/>`;
      if(n.dur=='e')g+=`<path class="st" fill="none" d="M${n.x+dx} ${ey}q8 ${up?6:-6} 6 ${up?15:-15}"/>`}
    if(o.labels&&n.lb)g+=`<text x="${n.x}" y="${y0+98+(n.sk?14:0)}">${n.lb}</text>`;
    s+=`<g class="nt ${n.state||''}" data-i="${n.i}">${g}</g>`});
  return `<svg class="stf" viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.alt||'Music staff'}">${s}</svg>`}

/* ---------- Play page: scales and random songs ---------- */
const P={mode:'scale',stage:'find',deck:[],di:0,song:null,notes:[],ki:null,clef:'t',len:4,idx:0,mis:0,practice:false,listening:false,cur:-1,flash:false,done:false};
let lTok=0,jt=0;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const fingTxt=(m,f,short)=>{const x=fingerFor(m,f);if(!x)return short?'–':'out of range';
  return isT()?(short?''+(x.d+1):'position '+(x.d+1)):combos(x.d,f).slice(0,short?1:9).map(c=>fmtC(c,'+')).join(' or ')};
/* a note is usable if the instrument can play it and it sits within three ledger lines of the staff, so it stays readable */
const pOk=(ki,o,n,f)=>{const sp=spell(ki,o,n),bd=(f.clef||'t')=='b'?18:30;return sp.dia>=bd-6&&sp.dia<=bd+14&&!!fingerFor(sp.midi-f.off,f)};
/* choose an octave where every note of the piece fits the instrument, and report how far down and up the key can go from the tonic */
function pPlan(r,m,song){const f=cfg(),ki=keyInfo(r,m),tgt=(f.p[0]+f.p[Math.min(1,f.p.length-1)])/2+2;let best=null;
  for(let o=0;o<=7;o++){if(!pOk(ki,o,0,f))continue;let lo=0,hi=0;
    while(lo>-3&&pOk(ki,o,lo-1,f))lo--;while(hi<9&&pOk(ki,o,hi+1,f))hi++;
    const sc=Math.abs(spell(ki,o,0).midi-f.off-tgt)+((song?hi-lo>=6:hi>=7)?0:100);
    if(!best||sc<best.sc)best={o,lo,hi:song?Math.min(hi,lo+10):hi,sc,ki}}
  return best||{o:3,lo:0,hi:7,sc:999,ki}}
function melody(n,lo,hi,S0){const S=S0||[1,1,1,1,-1,-1,-1,-1,2,2,-2,-2,3,-3,0],a=[0];let c=0;
  for(let i=1;i<n-1;i++){let x=c+pick(S);if(x<lo||x>hi)x=c-(x-c);if(x<lo||x>hi)x=c;if(i>=2&&a[i-1]==a[i-2]&&x==c)x=c+(c<hi?1:-1);a.push(x);c=x}
  const T=(c>=4&&hi>=7)?7:0;
  if(n>2){let pn=T+(rnd(2)?1:-1);if(pn<lo||pn>hi)pn=T+(pn>T?-1:1);a[n-2]=pn}
  a.push(T);return a.slice(0,n)}
const ADJ=['Sunny','Midnight','Golden','Quiet','Bouncy','Stormy','Lazy','Brave','Crimson','Marching','Dusty','Silver','Sleepy','Wild','Gentle','Rusty','Cosmic','Cheerful','Windy','Secret'];
const NOUN=['River','Parade','Echo','Lantern','Hallway','Sunrise','Rocket','Meadow','Harbor','Carousel','Canyon','Whistle','Lighthouse','Caravan','Trail','Fiddle','Puddle','Comet','Bridge','Orchard'];
/* each style changes how often notes are long or split into eighths, how far the melody jumps, and the speed */
const STY=[{n:'Steady',h:.3,e:.15,st:[1,1,1,1,-1,-1,-1,-1,2,-2,0],b:[70,92]},{n:'Bouncy',h:.1,e:.6,st:[1,1,-1,-1,2,2,-2,-2,3,-3],b:[92,120]},
  {n:'Flowing',h:.15,e:.45,st:[1,1,1,1,1,-1,-1,-1,-1,-1,2,-2],b:[80,104]},{n:'Leapy',h:.2,e:.3,st:[2,2,-2,-2,3,3,-3,-3,1,-1,4,-4],b:[76,100]},
  {n:'Lullaby',h:.45,e:.1,st:[1,1,1,-1,-1,-1,2,-2,0],b:[56,72]},{n:'March',h:.25,e:.1,st:[1,-1,2,-2,0,0,1,-1],b:[100,116]}];
function mkPiece(r,m,song,o={}){const f=cfg(),pl=pPlan(r,m,song),ki=pl.ki;let degs=[],durs=[];
  if(!song){const top=Math.min(7,pl.hi),up=[],dn=[];for(let i=0;i<=top;i++)up.push(i);for(let i=top-1;i>=1;i--)dn.push(i);
    degs=[...up,...dn,0];durs=[...up.map(()=>'q'),...dn.map(()=>'q'),'h']}
  else{const len=+$('#plen').value,H=o.h??.2,E=o.e??.45;
    for(let mm=0;mm<len;mm++){if(mm==len-1){durs.push('w');break}let b=0;
      while(b<4){if(b%2==0&&b<=2&&Math.random()<H){durs.push('h');b+=2}else if(Math.random()<E){durs.push('e','e');b+=1}else{durs.push('q');b+=1}}}
    degs=melody(durs.length,pl.lo,pl.hi,o.st)}
  let beat=0;
  const notes=degs.map((n,i)=>{const sp=spell(ki,pl.o,n),d=durs[i],x={n,dur:d,beat,dia:sp.dia,wr:sp.midi,snd:sp.midi-f.off,name:sp.name,miss:0};beat+=d=='w'?4:d=='h'?2:d=='q'?1:.5;return x});
  return{ki,clef:f.clef||'t',notes,len:Math.ceil(beat/4-1e-6),pl}}
const pSet=pc=>{P.ki=pc.ki;P.clef=pc.clef;P.notes=pc.notes;P.len=pc.len};
const pBuild=()=>pSet(mkPiece(+$('#pkey').value,+$('#pmode').value,false));
/* a batch of 12 different songs: random key, style, tempo and name, all playable on the chosen instrument */
function genDeck(){const out=[],names=new Set();
  for(const strict of [true,false]){let guard=0;
    while(out.length<12&&guard++<400){const m=rnd(4)==0?1:0,r=rnd(12);if(strict&&keyInfo(r,m).n>4)continue;const pl=pPlan(r,m,true);if(pl.sc>=100)continue;
      const st=pick(STY),pc=mkPiece(r,m,true,st);let nm_,t=0;do{nm_=pick(ADJ)+' '+pick(NOUN)}while(names.has(nm_)&&t++<50);names.add(nm_);
      out.push({name:nm_,pc,bpm:st.b[0]+rnd(st.b[1]-st.b[0]+1),style:st.n,key:fm(pc.ki.names[0])+(m?' minor':' major')})}
    if(out.length>=6)break}
  return out}
const show=(el,on)=>{el.style.display=on?'':'none'};
const phone=()=>matchMedia('(max-width:700px)').matches;
/* on a phone, bring the staff and the valves into view together when you start playing, so you can see the notes while you finger them */
function dock(){if(!phone())return;const b=$('#pbox').getBoundingClientRect(),c=$('#pctl').getBoundingClientRect(),dStaff=b.top-8,dPad=c.bottom-(innerHeight-10);
  const d=dStaff<0?dStaff:dPad>0?Math.min(dPad,dStaff):0;if(Math.abs(d)>1)scrollBy({top:d,behavior:'smooth'})}
['#pgo','#plisten','#dpick'].forEach(id=>{const e=$(id);if(e)e.addEventListener('click',()=>setTimeout(dock,150))});
matchMedia('(max-width:700px)').addEventListener('change',()=>{try{pDraw()}catch(e){}});
function pUI(){const sc=P.mode=='scale',st=P.stage;
  show($('#pkl'),sc);show($('#pml'),sc);show($('#plenl'),!sc);
  show($('#pfind'),!sc&&st=='find');show($('#pdeck'),!sc&&st=='browse');
  show($('#pbox'),sc||st!='find');show($('#pacts'),sc||st=='play');show($('#pnew'),!sc&&st=='play');
  show($('#plegend'),(sc||st=='play')&&P.notes.length>0)}
function pDraw(){const f=cfg(),hint=$('#phint').checked,N_=P.notes;
  /* green = played right the first time, red = missed at least once. Once a note is passed it keeps its color. */
  const st=i=>P.listening?(i==P.cur?'on':''):P.practice?(i<P.idx?(N_[i].miss?'bad':'ok'):i==P.idx?((P.flash||N_[i].miss)?'bad':'on'):''):(P.done?(N_[i].miss?'bad':'ok'):'');
  $('#pstaff').innerHTML=staffSVG({clef:P.clef,ki:P.ki,len:P.len||4,mpl:2,time:true,labels:hint,tight:phone(),alt:'Music to play, '+N_.length+' notes',
    notes:N_.map((n,i)=>({...n,state:st(i),lb:hint?fingTxt(n.snd,f,true):''}))})}
function pMsg(t){$('#pmsg').innerHTML=t}
function pStatus(){const f=cfg(),n=P.notes[P.idx],hint=$('#phint').checked;
  if(P.listening)return pMsg('Listening… watch the valves below move.');
  if(P.practice&&n)return pMsg(`Note <b>${P.idx+1}</b> of ${P.notes.length}: play <b>${n.name}</b>${hint?' · '+fingTxt(n.snd,f):''} · Misses: ${P.mis}`);
  if(P.done){const N_=P.notes.length,g=P.notes.filter(x=>!x.miss).length;return pMsg(`<b>Done.</b> ${g} of ${N_} notes right on the first try (${Math.round(100*g/N_)}%). ${g==N_?'Clean run!':'The red notes are the ones to work on. Press Practice to go again.'}`)}
  if(P.mode=='song'){
    if(P.stage=='find')return pMsg('Tap <b>Find me a song</b> and I will line up 12 random songs for you to hear.');
    if(P.stage=='browse')return pMsg('Skip the ones you do not like. When one grabs you, tap <b>Play this one</b>.');
    return pMsg(`<b>${P.song.name}</b> · ${P.song.key}. Press <b>Practice</b> to play it, or <b>Listen</b> to hear it again.`)}
  const ki=P.ki;pMsg(`${fm(ki.names[0])} ${ki.m?'minor':'major'}: ${sig(ki.names)}. Press <b>Listen</b> to hear it, or <b>Practice</b> and play it yourself.`)}
function pBtns(){const g=$('#pgo'),l=$('#plisten');g.textContent=P.practice?'Stop practice':'Practice';g.setAttribute('aria-pressed',P.practice);l.textContent=P.listening?'Stop':'Listen';l.setAttribute('aria-pressed',P.listening);$('#dback').disabled=P.di<=0}
function pStopListen(){if(!P.listening)return;lTok++;P.listening=false;P.cur=-1;dn.clear();frc=null;fUpd()}
function pStopAll(){pStopListen();P.practice=false;clearTimeout(jt)}
function pRebuild(){pStopAll();P.done=false;P.idx=0;P.mis=0;
  if(P.mode=='scale')pBuild();else{P.deck=[];P.di=0;P.stage='find';P.song=null;P.notes=[]}
  pUI();pDraw();pStatus();pBtns()}
function pStart(){if(!P.notes.length)return;pStopAll();P.practice=true;P.done=false;P.idx=0;P.mis=0;P.flash=false;P.notes.forEach(n=>n.miss=0);allUp();ref=P.notes[0].snd;frc=null;cx();loadSF(cfg().sf);pUI();pDraw();pStatus();pBtns()}
function pFinish(){P.practice=false;P.done=true;pDraw();pStatus();pBtns()}
/* called by the sound engine each time a new note starts. The note has to stay put for a moment so a roll from valve 1 to 1+3 does not count as a wrong note. */
function pAttack(m){if(!P.practice)return;const key=vk;clearTimeout(jt);jt=setTimeout(()=>{if(vk===key&&P.practice)judge(m)},170)}
function judge(m){const n=P.notes[P.idx],f=cfg();
  if(m===n.snd){P.idx++;ref=m;P.flash=false;if(P.idx>=P.notes.length)return pFinish();pDraw();pStatus()}
  else{P.mis++;n.miss=(n.miss||0)+1;P.flash=true;pDraw();pMsg(`That was <b>${nm(m+f.off)}</b>. Looking for <b>${n.name}</b>${$('#phint').checked?' · '+fingTxt(n.snd,f):''}. Misses: ${P.mis}`);
    setTimeout(()=>{if(P.practice&&P.flash){P.flash=false;pDraw()}},500)}}
async function pListen(){if(P.listening){pStopListen();pDraw();pStatus();pBtns();return}
  if(!P.notes.length)return;
  pStopAll();const tok=++lTok;P.listening=true;P.cur=-1;allUp();pBtns();pStatus();stat('Loading sound…');
  const f=cfg(),p=await loadSF(f.sf);stat();if(tok!==lTok)return;
  const c=cx(),bt=60000/+$('#ptempo').value,t0=performance.now();
  for(const [i,n] of P.notes.entries()){const w=t0+n.beat*bt-performance.now();if(w>0)await sleep(w);if(tok!==lTok)return;
    const x=fingerFor(n.snd,f);P.cur=i;
    if(x){dn.clear();hd.clear();if(isT())pos=x.d+1;else pickCombo(x.d,f).forEach(v=>dn.add(v));ref=n.snd;frc={m:n.snd,i:x.i,d:x.d};pi=x.i;fUpd()}
    const d=(n.dur=='w'?4:n.dur=='h'?2:n.dur=='q'?1:.5)*bt/1000*.92;
    if(p)p.play(n.snd,c.currentTime,{duration:d,gain:1.6,adsr:[.03,.1,.85,.2]});else synth(hz(n.snd),c.currentTime,d);
    pDraw()}
  await sleep(bt*(P.notes.at(-1).dur=='w'?4:1)*.9);if(tok!==lTok)return;
  P.listening=false;P.cur=-1;dn.clear();frc=null;fUpd();pDraw();pStatus();pBtns()}
/* ----- the song picker: browse a batch of songs, skip, then play the one you like ----- */
function showSong(i,auto){pStopAll();P.di=i;const s=P.deck[i];P.song=s;pSet(s.pc);
  $('#ptempo').value=s.bpm;$('#ptv').textContent=s.bpm;
  $('#dcount').textContent=`Song ${i+1} of ${P.deck.length}`;$('#dname').textContent=s.name;$('#dmeta').textContent=`${s.key} · ${s.style} · ${s.bpm} BPM`;
  P.idx=0;P.mis=0;P.done=false;pUI();pDraw();pStatus();pBtns();if(auto)pListen()}
function newBatch(){P.deck=genDeck();if(!P.deck.length){pMsg('This instrument cannot play random songs right now. Try another type or key.');return false}P.stage='browse';return true}
function pKeys(){const v=$('#pkey').value||0,mn=+$('#pmode').value;$('#pkey').innerHTML=(mn?MIN:MAJ).map((n,i)=>`<option value="${i}">${fm(n)} ${mn?'minor':'major'}</option>`).join('');$('#pkey').value=v}
function pSync(){const b=FI[fk],f=cfg();
  $('#pinst').innerHTML=Object.entries(FI).map(([k,x])=>`<option value="${k}"${k==fk?' selected':''}>${x.n}</option>`).join('');
  $('#pvar').innerHTML=$('#fvar').innerHTML;
  $('#pnvl').style.display=b.vals?'':'none';$('#pnv').innerHTML=$('#fnv').innerHTML;
  $('#pstl').style.display=f.v==4?'':'none';$('#pstyle').value=sty;
  $('#pctl').innerHTML=$('#fctl').innerHTML;
  $('#phelp').textContent=isT()?'Hold a slide position (tap and hold, or keys 1 to 7) to play. Space or B blows on the current position.':`Hold the valves to play (tap and hold, or keys ${KEYS.slice(0,f.v).join(' ').toUpperCase()}). Press valves together for combinations like 1+3. Hold the Open key (or Space or B) for the open note.`;
  pRebuild()}
pKeys();
$('#ptempo').oninput=()=>$('#ptv').textContent=$('#ptempo').value;
const pMode=m=>{P.mode=m;$('#pm-scale').setAttribute('aria-pressed',m=='scale');$('#pm-song').setAttribute('aria-pressed',m=='song');pRebuild()};
$('#pm-scale').onclick=e=>{pMode('scale');e.currentTarget.blur()};$('#pm-song').onclick=e=>{pMode('song');e.currentTarget.blur()};
$('#pmode').onchange=e=>{pKeys();pRebuild();e.target.blur()};
$('#pkey').onchange=$('#plen').onchange=e=>{pRebuild();e.target.blur()};
$('#dfind').onclick=e=>{cx();if(newBatch())showSong(0,true);e.currentTarget.blur()};
$('#dskip').onclick=e=>{cx();if(P.di+1>=P.deck.length){if(newBatch())showSong(0,true)}else showSong(P.di+1,true);e.currentTarget.blur()};
$('#dback').onclick=e=>{cx();if(P.di>0)showSong(P.di-1,true);e.currentTarget.blur()};
$('#dreplay').onclick=e=>{cx();pStopListen();pListen();e.currentTarget.blur()};
$('#dpick').onclick=e=>{cx();pStopAll();P.stage='play';pStart();e.currentTarget.blur()};
$('#pnew').onclick=e=>{cx();pStopAll();P.done=false;P.stage='browse';showSong(P.di,true);e.currentTarget.blur()};
$('#pgo').onclick=e=>{if(P.practice){pStopAll();P.done=false;pDraw();pStatus();pBtns()}else pStart();e.currentTarget.blur()};
$('#plisten').onclick=e=>{cx();pListen();e.currentTarget.blur()};
$('#phint').onchange=e=>{pDraw();pStatus();e.target.blur()};

/* ----- controls ----- */
$('#ddl').innerHTML=Object.entries(FI).map(([k,f])=>`<li><button data-k="${k}"><span class="av sm">${GL(k)}</span>${f.n}</button></li>`).join('');
const dd=o=>{$('#ddl').hidden=!o;$('#ddb').setAttribute('aria-expanded',o)};
$('#ddb').onclick=()=>dd($('#ddl').hidden);
function setInst(k){allUp();fk=k;vi=0;nv=FI[fk].vals?FI[fk].vals[0]:FI[fk].v;pi=0;pos=1;fRender()}
$('#ddl').onclick=e=>{const b=e.target.closest('button');if(!b)return;setInst(b.dataset.k);dd(false);$('#ddb').focus()};
$('#pinst').onchange=e=>{setInst(e.target.value);e.target.blur()};
['#fvar','#pvar'].forEach(s=>$(s).onchange=e=>{allUp();vi=+e.target.value;fRender();e.target.blur()});
['#fnv','#pnv'].forEach(s=>$(s).onchange=e=>{allUp();nv=+e.target.value;fRender();e.target.blur()});
['#fstyle','#pstyle'].forEach(s=>$(s).onchange=e=>{sty=+e.target.value;$('#fstyle').value=$('#pstyle').value=sty;pDraw();pStatus();e.target.blur()});
['#fauto','#pauto'].forEach(s=>$(s).onchange=e=>{auto=e.target.checked;$('#fauto').checked=$('#pauto').checked=auto;frc=null;fUpd();e.target.blur()});
document.addEventListener('click',e=>{if(!e.target.closest('.dd'))dd(false)});
/* the valves (and slide positions) exist twice, in the Fingering chart and on the Play page, and both work the same way */
[$('#fctl'),$('#pctl')].forEach(fc=>{
fc.onpointerdown=e=>{const b=e.target.closest('.vb');if(!b)return;cx();e.preventDefault();if(b.setPointerCapture)b.setPointerCapture(e.pointerId);
  if(b.dataset.open){hd.clear();dn.clear();br=true}else if(b.dataset.pos){pos=+b.dataset.pos;tdn=true}else{if(!hd.size)dn.clear();hd.add(+b.dataset.v);dn.add(+b.dataset.v)}fUpd()};
fc.onpointerup=fc.onpointercancel=e=>{const b=e.target.closest('.vb');if(!b)return;
  if(b.dataset.open)br=false;else if(b.dataset.v){hd.delete(+b.dataset.v);dn.delete(+b.dataset.v)}else tdn=false;fUpd()};
fc.onclick=e=>{if(e.detail)return;const b=e.target.closest('.vb');if(!b)return;cx();/* keyboard activation (Enter or Space on a focused button) */
  if(b.dataset.open){hd.clear();dn.clear();br=true;fUpd();setTimeout(()=>{br=false;fUpd()},900)}
  else if(b.dataset.pos){pos=+b.dataset.pos;tdn=true;fUpd();setTimeout(()=>{tdn=false;fUpd()},900)}
  else{const v=+b.dataset.v;if(hd.has(v)){hd.delete(v);dn.delete(v)}else{hd.add(v);dn.add(v)}fUpd()}}});
$('#fchart').onclick=e=>{const b=e.target.closest('.fc');if(!b)return;cx();const k=+b.dataset.d,f=cfg(),m=f.p[pi]-k;
  dn.clear();hd.clear();if(isT())pos=k+1;else pickCombo(k,f).forEach(v=>dn.add(v));
  ref=m;frc={m,i:pi,d:k};
  tap=true;clearTimeout(tapT);tapT=setTimeout(()=>{tap=false;fUpd()},1200);fUpd()};
$('#rdn').onclick=()=>reg(-1);$('#rup').onclick=()=>reg(1);
const vis=new Set();
const io=new IntersectionObserver(es=>{es.forEach(x=>{x.isIntersecting?vis.add(x.target.id):vis.delete(x.target.id)});
  fview=vis.size>0;if(fview&&!pre){pre=true;preload()}if(!fview)allUp()},{threshold:.15});
io.observe($('#fingerings'));io.observe($('#playpage'));
window.addEventListener('blur',allUp);
document.addEventListener('visibilitychange',()=>{if(document.hidden)allUp()});
const typing=e=>{const t=e.target;return t.isContentEditable||/TEXTAREA|SELECT/.test(t.tagName)||(t.tagName=='INPUT'&&/text|search|email|number/.test(t.type||'text'))};
document.addEventListener('keydown',e=>{if(e.key=='Escape')dd(false);if(!fview||e.repeat||typing(e)||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase(),i=KEYS.indexOf(k),f=cfg();
  if(i>=0||k=='b'||k==' '||k=='q'||k=='w'||/^[1-7]$/.test(k))cx();
  if(i>=0&&!isT()&&i<f.v){if(!hd.size)dn.clear();hd.add(i+1);dn.add(i+1);fUpd()}
  else if(isT()&&/^[1-7]$/.test(k)){pos=+k;tdn=true;tkey=k;fUpd()}
  else if(k=='q')reg(-1);else if(k=='w')reg(1);
  else if(k=='b'||(k==' '&&e.target.tagName!='BUTTON')){e.preventDefault();br=true;fUpd()}});
document.addEventListener('keyup',e=>{const k=e.key.toLowerCase(),i=KEYS.indexOf(k);
  if(i>=0&&!isT()&&hd.has(i+1)){hd.delete(i+1);dn.delete(i+1);fUpd()}
  else if(isT()&&k==tkey){tdn=false;tkey='';fUpd()}
  if((k=='b'||k==' ')&&br){br=false;fUpd()}});
fRender();

/* ---------- Flip cards ---------- */
function wheel(){const M='C G D A E B F♯ D♭ A♭ E♭ B♭ F'.split(' '),m='Am Em Bm F♯m C♯m G♯m E♭m B♭m Fm Cm Gm Dm'.split(' '),a=['0','1♯','2♯','3♯','4♯','5♯','6','5♭','4♭','3♭','2♭','1♭'];
  return '<svg viewBox="-108 -108 216 216" width="200" role="img" aria-label="Circle of fifths" class="mx">'+M.map((k,i)=>{const t=i*Math.PI/6-Math.PI/2,c=Math.cos(t),d=Math.sin(t),p=(r,y)=>`x="${(c*r).toFixed(1)}" y="${(d*r+y).toFixed(1)}" text-anchor="middle"`;
    return `<text ${p(76,4)} font-size="13" font-weight="700" fill="currentColor">${k}</text><text ${p(50,3)} font-size="9" style="fill:var(--mut)">${m[i]}</text><text ${p(97,3)} font-size="8" font-weight="700" style="fill:var(--ct)">${a[i]}</text>`}).join('')+'</svg>'}
const kb='<svg viewBox="0 0 175 70" width="200" class="mx" role="img" aria-label="Piano keys C to B">'+[0,1,2,3,4,5,6].map(i=>`<rect x="${i*25}" y="0" width="25" height="70" fill="#fff" stroke="#3b3226"/><text x="${i*25+12}" y="64" text-anchor="middle" font-size="9" fill="#3b3226">${'CDEFGAB'[i]}</text>`).join('')+[1,2,4,5,6].map(i=>`<rect x="${i*25-7}" y="0" width="14" height="40" fill="#2b2218"/>`).join('')+'</svg>';
const CARDS=[
['Circle of Fifths','Key signatures','#2b5fd9',wheel()+'<p>Clockwise adds a sharp, counter-clockwise adds a flat. The small letters inside are relative minors, and they share the same key signature.</p>'],
['Interval math','By the numbers','#7aa5ff','<p>Count half-steps. m2=1, M2=2, m3=3, M3=4, P4=5, tritone=6, P5=7, m6=8, M6=9, m7=10, M7=11, octave=12.</p><p>Major scale pattern: <b>W W H W W W H</b>. Minor third + major third stacks to a perfect fifth (3+4=7).</p>'],
['Color & mood','By feel','#1d4ed8','<p><b>C</b> plain and honest, <b>G</b> sunny, <b>D</b> bright and triumphant, <b>F</b> pastoral and calm, <b>B♭</b> warm and round, <b>E♭</b> heroic, <b>A minor</b> lonely, <b>D minor</b> serious and stormy.</p><p>Try it: play a scale, then write down the color you hear.</p>'],
['Keyboard map','By sight','#9A9A9A',kb+'<p>Black keys come in groups of 2 and 3. C is the white key just left of the two-black-key group. Every neighboring key is one half-step.</p>']];
$('#cards').innerHTML=CARDS.map(c=>`<button class="flip" aria-pressed="false" style="--c:${c[2]}"><div class="in"><div class="face front"><h4 class="hand">${c[0]}</h4><p>${c[1]}</p><p class="mut" style="margin-top:40px">Tap to flip</p></div><div class="face back">${c[3]}</div></div></button>`).join('');
$('#cards').onclick=e=>{const c=e.target.closest('.flip');if(c)c.setAttribute('aria-pressed',c.getAttribute('aria-pressed')!='true')};

/* ---------- Quiz (fresh questions every round) ---------- */
const rk=['C','G','D','A','E','F','Bb','Eb','Ab','Db'];
const SIGS=['No sharps or flats','1 sharp','2 sharps','3 sharps','4 sharps','1 flat','2 flats','3 flats','4 flats','5 flats'];
const IV=[['minor 2nd',1],['major 2nd',2],['minor 3rd',3],['major 3rd',4],['perfect 4th',5],['tritone',6],['perfect 5th',7],['minor 6th',8],['major 6th',9],['minor 7th',10],['major 7th',11],['octave',12]];
const S=[['What is the major scale pattern?','W W H W W W H',['W W H W W H W','W H W W H W W','H W W H W W W'],'Whole, whole, half, whole, whole, whole, half.'],
['What is the order of sharps?','F C G D A E B',['B E A D G C F','C G D A E B F','F B E A D G C'],'Father Charles Goes Down And Ends Battle.'],
['What is the order of flats?','B E A D G C F',['F C G D A E B','E B F C G D A','B F E A D C G'],'It is the order of sharps backwards.'],
['Going clockwise on the circle of fifths, each key adds a...','sharp',['flat','half-step','beat'],'Counter-clockwise adds flats.'],
['A flute in a cold room plays...','flat (low)',['sharp (high)','louder','exactly in tune'],'Cold air lowers the pitch. Warm up before you tune.'],
['In 4/4 time, how many beats are in a measure?','4',['3','2','6'],'The top number counts beats per measure.'],
['How many beats does a whole note get in 4/4?','4',['1','2','8'],'A whole note fills the whole measure.'],
['What does forte (f) mean?','Loud',['Soft','Fast','Slow'],'Piano (p) means soft.'],
['What does allegro mean?','Fast and lively',['Slow and sad','Gradually louder','Smooth and connected'],'Allegro is a fast tempo marking.'],
['What does a sharp (♯) do to a note?','Raises it a half-step',['Lowers it a half-step','Raises it a whole step','Makes it longer'],'A flat does the opposite.'],
['Which marking means gradually get louder?','Crescendo',['Diminuendo','Fermata','Staccato'],'Diminuendo gets softer.']];
const mkq=(q,a,pool,w)=>({q,a,w,o:shuf([a,...shuf(pool.filter(x=>x!=a)).slice(0,3)])});
const GEN=[
()=>{const k=pick(rk),s=scale(MAJ.indexOf(k),0);return mkq(`How many sharps or flats are in ${k} major?`,ct(s),SIGS,`${k} major: ${sig(s)}.`)},
()=>{const [n,s]=pick([['B♭ trumpet or clarinet',2],['E♭ alto sax',9],['French horn in F',7]]),c=pick(MAJ.filter(x=>x!='F#')),a=MAJ[(MAJ.indexOf(c)+s)%12];
  return mkq(`Concert ${c}. You play ${n}. What note do you read?`,a,MAJ,`${n} reads ${s==9?'a major 6th (9 half-steps)':s==2?'a major 2nd (2 half-steps)':'a perfect 5th (7 half-steps)'} higher than concert pitch.`)},
()=>{const k=pick(rk),a=MIN[(MAJ.indexOf(k)+9)%12]+' minor';return mkq(`What is the relative minor of ${k} major?`,a,MIN.map(x=>x+' minor'),`Go down 3 half-steps from the major tonic: ${a}.`)},
()=>{const [n,s]=pick(IV);return rnd(2)?mkq(`Which interval spans ${s} half-steps?`,n,IV.map(x=>x[0]),`${n} = ${s} half-steps.`):mkq(`How many half-steps are in a ${n}?`,''+s,IV.map(x=>''+x[1]),`${n} = ${s} half-steps.`)},
()=>{const [q,a,w,y]=pick(S);return {q,a,w:y,o:shuf([a,...w])}},
()=>{const [q,a,w,y]=pick(S);return {q,a,w:y,o:shuf([a,...w])}}];
let qf=false,qs,qn,sc,best=+ls('mb-best')||0;
function mk(n){const out=[],seen=new Set;while(out.length<n){const q=pick(GEN)();if(!seen.has(q.q)){seen.add(q.q);out.push(q)}}return out}
function qstart(){qs=mk(10);qn=0;sc=0;qshow()}
function qshow(){const q=qs[qn],z=$('#quiz');
  if(!q){if(sc>best){best=sc;ls('mb-best',sc)}
    z.innerHTML=`<h3 class="hand big" id="qq" tabindex="-1">You scored ${sc} / ${qs.length}</h3><p>${sc==10?'Perfect score.':sc>6?'Nice work. Another round will lock it in.':'Keep going. Review the explanations and try another round.'} Best score: ${best}.</p><button class="btn" id="again" style="margin-top:12px">Play again</button>`;if(qf)$('#qq').focus();return}
  z.innerHTML=`<div class="bar"><i style="width:${qn/qs.length*100}%"></i></div><p class="mut">Question ${qn+1} of ${qs.length} · Score ${sc}</p><h3 class="hand big" id="qq" tabindex="-1">${fm(q.q)}</h3><div class="opts">${q.o.map((o,i)=>`<button class="opt" data-i="${i}">${fm(o)}</button>`).join('')}</div><p id="fb" role="status"></p>`;if(qf)$('#qq').focus()}
$('#quiz').onclick=e=>{const b=e.target.closest('button');if(!b)return;
  if(b.id=='again')return qstart();if(b.id=='next'){qn++;return qshow()}
  if(!b.dataset.i||$('#fb').dataset.done)return;
  const q=qs[qn],ok=q.o[+b.dataset.i]==q.a;if(ok)sc++;
  $$('.opt').forEach(x=>{x.disabled=true;if(q.o[+x.dataset.i]==q.a)x.classList.add('good');else if(x===b)x.classList.add('bad')});
  $('#fb').dataset.done=1;$('#fb').innerHTML=`<b>${ok?'Correct.':'Not quite.'}</b> ${fm(q.w)} <button class="btn" id="next">${qn+1<qs.length?'Next':'See score'}</button>`;$('#next').focus()};
qstart();qf=true;

/* ---------- Sight-reading quiz ---------- */
const SQM=['C','G','D','A','E','F','Bb','Eb','Ab','Db'].map(x=>MAJ.indexOf(x)),SQN=[9,4,11,6,2,7,0,5,10];/* major keys, and minor keys, to ask about */
const LN='CDEFGAB',sqName=(l,a)=>LN[l]+(a>0?'♯':a<0?'♭':'');
const MNEM={t:'Treble clef lines are E G B D F (Every Good Boy Does Fine) and the spaces spell FACE.',b:'Bass clef lines are G B D F A (Good Boys Do Fine Always) and the spaces are A C E G (All Cows Eat Grass).'};
const sqSvg=(clef,ki,dia,alt)=>`<div class="stfq">${staffSVG({clef,ki,len:1,mpl:1,mw:110,time:false,alt,notes:dia==null?[]:[{dur:'w',beat:0,dia,state:'on'}]})}</div>`;
function sqKey(){const mn=rnd(10)<3,r=mn?pick(SQN):pick(SQM),ki=keyInfo(r,+mn);return{ki,mn,r}}
function sqNote(){const cl=$('#sqclef').value,clef=cl=='m'?(cfg().clef||'t'):cl=='x'?pick(['t','b']):cl,bd=clef=='b'?18:30,{ki,mn}=sqKey(),
    dia=bd-3+rnd(15),l=((dia%7)+7)%7,ka=ki.sp.find(s=>s.l==l).a,a0=sqName(l,ka);
  const pool=new Set([sqName((l+1)%7,ki.sp.find(s=>s.l==(l+1)%7).a),sqName((l+6)%7,ki.sp.find(s=>s.l==(l+6)%7).a),sqName((l+2)%7,ki.sp.find(s=>s.l==(l+2)%7).a),ka?sqName(l,0):sqName(l,rnd(2)?1:-1)]);
  pool.delete(a0);const o=shuf([...pool]).slice(0,3);while(o.length<3){const x=sqName(rnd(7),0);if(x!=a0&&!o.includes(x))o.push(x)}
  return{svg:sqSvg(clef,ki,dia,'Note to name'),q:ki.n?'What note is this? Read the key signature.':'What note is this?',a:a0,o:shuf([a0,...o]),
    w:`${MNEM[clef]} ${ka?`In ${fm(ki.names[0])} ${mn?'minor':'major'} the key signature (${sig(ki.names)}) makes it ${a0}.`:`This note is ${a0}.`}`}}
function sqKeyQ(){const {ki,mn}=sqKey(),clef=pick(['t','b']),right=fm(ki.names[0])+(mn?' minor':' major'),o=new Set();
  while(o.size<3){const k=mn?pick(SQN):pick(SQM),t=fm((mn?MIN:MAJ)[k])+(mn?' minor':' major');if(t!=right)o.add(t)}
  return{svg:sqSvg(clef,ki,null,'Key signature'),q:`Which ${mn?'minor':'major'} key has this key signature?`,a:right,o:shuf([right,...o]),
    w:`${right}: ${sig(ki.names)}.${mn?' A minor key shares its signature with the major key a minor 3rd above it.':''}`}}
function sqFing(){const f=cfg(),{ki}=sqKey(),r=pick(SQM),pl=pPlan(r,0,true),k2=keyInfo(r,0),n=pl.lo+rnd(pl.hi-pl.lo+1),sp=spell(k2,pl.o,n),snd=sp.midi-f.off,x=fingerFor(snd,f);
  if(!x)return sqNote();
  const gap=gapOf(f,x.i),txt=d=>isT()?'position '+(d+1):fmtC(combos(d,f)[0],'+'),a=txt(x.d),o=new Set();
  for(const d of shuf(Array.from({length:gap},(_,i)=>i)))if(d!=x.d&&o.size<3)o.add(txt(d));
  if(o.size<3)return sqNote();
  return{svg:sqSvg(f.clef||'t',k2,sp.dia,'Note to finger'),q:`Which ${isT()?'slide position':'fingering'} plays this note on your ${f.l.toLowerCase()}?`,a,o:shuf([a,...o]),
    w:`${sp.name} on your ${f.l.toLowerCase()} is ${fingTxt(snd,f)}.${f.off?' The staff shows the written note, not the concert pitch.':''}`}}
const sqOne=()=>pick([sqNote,sqNote,sqNote,sqKeyQ,sqKeyQ,sqFing])();
let sqs,sqn,sqsc,sqbest=+ls('mb-sbest')||0,sqf=false;
function sqstart(){sqs=Array.from({length:10},sqOne);sqn=0;sqsc=0;$('#sqnote').textContent='Fingering questions use your instrument: '+cfg().l+'. Change it in the Fingering chart or on the Play page.';sqshow()}
function sqshow(){const q=sqs[sqn],z=$('#sq');
  if(!q){if(sqsc>sqbest){sqbest=sqsc;ls('mb-sbest',sqsc)}
    z.innerHTML=`<h3 class="hand big" id="sqq" tabindex="-1">You scored ${sqsc} / ${sqs.length}</h3><p>${sqsc==10?'Perfect score.':sqsc>6?'Nice reading. Another round will lock it in.':'Keep going. Read the hints and try another round.'} Best score: ${sqbest}.</p><button class="btn" id="sagain" style="margin-top:12px">Play again</button>`;if(sqf)$('#sqq').focus();return}
  z.innerHTML=`<div class="bar"><i style="width:${sqn/sqs.length*100}%"></i></div><p class="mut">Question ${sqn+1} of ${sqs.length} · Score ${sqsc}</p>${q.svg}<h3 class="hand big" id="sqq" tabindex="-1">${q.q}</h3><div class="opts">${q.o.map((o,i)=>`<button class="opt" data-i="${i}">${o}</button>`).join('')}</div><p id="sfb" role="status"></p>`;if(sqf)$('#sqq').focus()}
$('#sq').onclick=e=>{const b=e.target.closest('button');if(!b)return;
  if(b.id=='sagain')return sqstart();if(b.id=='snext'){sqn++;return sqshow()}
  if(!b.dataset.i||$('#sfb').dataset.done)return;
  const q=sqs[sqn],ok=q.o[+b.dataset.i]==q.a;if(ok)sqsc++;
  $$('#sq .opt').forEach(x=>{x.disabled=true;if(q.o[+x.dataset.i]==q.a)x.classList.add('good');else if(x===b)x.classList.add('bad')});
  $('#sfb').dataset.done=1;$('#sfb').innerHTML=`<b>${ok?'Correct.':'Not quite.'}</b> ${q.w} <button class="btn" id="snext">${sqn+1<sqs.length?'Next':'See score'}</button>`;$('#snext').focus()};
$('#sqclef').onchange=e=>{sqstart();e.target.blur()};
sqstart();sqf=true;


/* ---------- Metronome & tuning tones ---------- */
/* Louder metronome click. A short square-wave beep at 2 to 3 kHz, where earbuds and ears are most sensitive and band music
   has the least going on. It holds full strength for about 35 ms (the old click faded in about 10 ms), peaks at 0.8 of full
   scale (the old one was 0.35) and is softened a little above 6 kHz, so it is much easier to hear but cannot spike or clip.
   Beat 1 is higher than the rest. */
let mClk=null;
function loudClick(c,t,accent){
  if(!mClk||mClk.c!==c){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=6000;f.connect(c.destination);mClk={c,f}}
  const o=c.createOscillator(),g=c.createGain();o.type='square';o.frequency.value=accent?2400:1800;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.8,t+.002);g.gain.setValueAtTime(.8,t+.035);g.gain.exponentialRampToValueAtTime(.001,t+.09);
  o.connect(g);g.connect(mClk.f);o.start(t);o.stop(t+.1)}
let mt=0;
$('#bpm').oninput=()=>$('#bpmv').textContent=$('#bpm').value;
$('#met').onclick=e=>{const b=e.currentTarget;
  if(mt){clearInterval(mt);mt=0;b.textContent='Start';b.setAttribute('aria-pressed','false');$('#beat').textContent='–';return}
  const c=cx();let nx=c.currentTime+.05,n=0;b.textContent='Stop';b.setAttribute('aria-pressed','true');
  mt=setInterval(()=>{while(nx<c.currentTime+(document.hidden?2.5:.15)){const k=n%+$('#bpb').value;loudClick(c,nx,!k);setTimeout(()=>{if(mt)$('#beat').textContent=k+1},Math.max(0,(nx-c.currentTime)*1000));nx+=60/+$('#bpm').value;n++}},25)};
/* Tuning tones: pick a sound, then hold a concert pitch. Each sound has an octave shift so a tuba is not squeaking up at B♭4. */
const DS=[['Piano','acoustic_grand_piano',0,1],['Trumpet','trumpet',0,0],['Trombone','trombone',-12,0],['Tuba','tuba',-24,0],['French horn','french_horn',-12,0],['Clarinet','clarinet',0,0],['Flute','flute',0,0],['Alto sax','alto_sax',0,0],['Violin','violin',0,0],['Plain tone (sine)','',0,0]];
$('#tsnd').innerHTML=DS.map((d,i)=>`<option value="${i}">${d[0]}</option>`).join('');
let dr=null,dtok=0;
function dStop(){dtok++;if(dr){dr.stop();dr=null}}
async function dStart(){cx();const b=$('#drone button[aria-pressed=true]');if(!b)return;
  const d=DS[+$('#tsnd').value],m=+b.dataset.m+d[2],tok=++dtok;
  if(!d[1]){const c=cx(),o=c.createOscillator(),g=c.createGain();o.frequency.value=hz(m);g.gain.value=.15;o.connect(g);g.connect(c.destination);o.start();dr={stop(){o.stop()}};return}
  if(!SF[d[1]]){$('#tstat').textContent='Loading '+d[0].toLowerCase()+' sound…';await loadSF(d[1]);if(tok!==dtok)return;$('#tstat').textContent=''}
  dr=holdStart(SF[d[1]]||null,m,{perc:!!d[3]})}
$('#drone').onclick=e=>{const b=e.target.closest('button');if(!b)return;const was=b.getAttribute('aria-pressed')=='true';
  dStop();$$('#drone button').forEach(x=>x.setAttribute('aria-pressed','false'));if(was)return;
  b.setAttribute('aria-pressed','true');dStart()};
$('#tsnd').onchange=e=>{const had=$('#drone button[aria-pressed=true]');dStop();if(had)dStart();else{const d=DS[+$('#tsnd').value];if(d[1]){cx();loadSF(d[1])}}e.target.blur()};

/* ---------- Maestro Mel ---------- */
/* ---------- Mel's calculator: works answers out instead of looking them up ---------- */
const FO='FCGDAEB',FL='BEADGCF',LT='CDEFGAB',PCL={C:0,D:2,E:4,F:5,G:7,A:9,B:11},acS=n=>n>0?'♯'.repeat(n):n<0?'♭'.repeat(-n):'',nn=(l,a)=>LT[l]+acS(a);
function parseNotes(t){const out=[],re=/\b([A-Ga-g])(#|♯|b(?![a-z])|♭|\s?sharp\b|\s?flat\b)?/g;let m;
  while((m=re.exec(t))){const end=m.index+m[0].length,ac=(m[2]||'').trim();
    if(/[a-z]/i.test(t[end]||''))continue;
    if(!ac&&m[1]=='a'&&!/^\s+(major|minor)/i.test(t.slice(end)))continue;
    out.push({l:LT.indexOf(m[1].toUpperCase()),a:ac?(/^(#|♯|sharp)$/i.test(ac)?1:-1):0,at:m.index,end})}
  return out}
const ksN=(l,a,mn)=>FO.indexOf(LT[l])-1+7*a-(mn?3:0);
const ksAcc=(L,n)=>n>0?(FO.indexOf(LT[L])<n?1:0):n<0?(FL.indexOf(LT[L])<-n?-1:0):0;
const ksList=n=>n>0?FO.slice(0,n).split('').map(x=>x+'♯').join(' '):FL.slice(0,-n).split('').map(x=>x+'♭').join(' ');
const INSTW=/^\s*(clarinet|trumpet|cornet|sax|saxophone|horn|flugel|instrument|tuba|euph|trombone)/i;
function calc(t){const l=t.toLowerCase(),nt0=parseNotes(t);if(!nt0.length)return null;
  const ci=l.indexOf('concert'),nt=nt0.filter(n=>!INSTW.test(t.slice(n.end))),pool=nt.length?nt:nt0,N0=(ci>=0&&pool.find(n=>n.at>ci))||pool[0],mn=/\bminor\b|\bmin\b/.test(l),mj=mn?'minor':'major';
  /* intervals between two notes */
  if(/interval|apart|distance/.test(l)&&nt.length>=2){const a=nt[0],b=nt[1],st=(b.l-a.l+7)%7;let sm=((PCL[LT[b.l]]+b.a)-(PCL[LT[a.l]]+a.a)+12)%12;
    const base=[0,2,4,5,7,9,11][st];let d=sm-base;if(d>6)d-=12;if(d<-6)d+=12;const per=[0,3,4].includes(st);
    const q=per?(d==0?'perfect':d>0?'augmented':'diminished'):(d==0?'major':d==-1?'minor':d>0?'augmented':'diminished');
    const nm_=['unison','2nd','3rd','4th','5th','6th','7th'][st];
    return `From <b>${nn(a.l,a.a)}</b> up to <b>${nn(b.l,b.a)}</b> is a <b>${q} ${nm_}</b> (${sm||(st?12:0)} half steps).`}
  /* transposition for a band instrument */
  if(/transpos|concert|written|what note.*(play|read)|\bfor concert\b|play.*when/.test(l)&&/(clarinet|trumpet|cornet|sax|horn|flugel|flute|oboe|trombone|tuba|euphonium|baritone|bassoon|violin|cello)/.test(l)){
    const E=/alto sax|bari(tone)? sax|alto clarinet|e.?flat/.test(l),F=/french horn|\bhorn\b|\bf horn\b/.test(l)&&!/baritone horn/.test(l),B=/clarinet|trumpet|cornet|soprano sax|tenor sax|flugel|b.?flat/.test(l);
    const inst=E?['E♭ instrument',5,9]:F?['F horn',4,7]:B?['B♭ instrument',1,2]:null;
    if(!inst)return `Flute, oboe, trombone, tuba, euphonium, bassoon and strings are <b>concert pitch</b> instruments, so what you read is what the band hears.`;
    const fromW=/\b(written|reads?|sees?|on the page)\b/.test(l)&&!/concert/.test(l),sgn=fromW?-1:1,L2=(N0.l+sgn*inst[1]+70)%7,pt=((PCL[LT[N0.l]]+N0.a+sgn*inst[2])%12+12)%12,a2=((pt-PCL[LT[L2]]+18)%12)-6;
    const o=nn(N0.l,N0.a),r=nn(L2,a2),how=E?'up a major 6th':F?'up a perfect 5th':'up a major 2nd';
    return fromW?`If a ${inst[0]} <b>reads ${o}</b>, the band hears concert <b>${r}</b> (written is ${how} from concert).`:`When the band plays concert <b>${o}</b>, a ${inst[0]} reads <b>${r}</b> (${how} from concert).`}
  /* fingerings on the valve instruments and trombone */
  if(/fingering|valves?|position|how do (i|you) play|how to play/.test(l)&&/(trumpet|trombone|tuba|euphonium|baritone|horn)/.test(l)){
    const k=/trombone/.test(l)?'trombone':/tuba/.test(l)?'tuba':/euph|baritone/.test(l)?'euph':/horn/.test(l)?'horn':'trumpet',b=FI[k],x=b.vars[0],f={v:b.vals?b.vals[0]:b.v},pc=((PCL[LT[N0.l]]+N0.a)%12+12)%12,out=[];
    b.p.forEach((q,i)=>{const g=Math.min(i?q-b.p[i-1]:(f.v==0||f.v==3?7:12),f.v==0||f.v==3?7:12);for(let d=0;d<g;d++){const w=q-d+x.off;if(((w%12)+12)%12==pc)out.push([w,f.v==0?'position '+(d+1):(combos(d,f)[0].length?combos(d,f)[0].join('+'):'open')])}});
    if(out.length)return `On a ${x.l} (${x.off?'written pitch':'concert pitch'}), <b>${nn(N0.l,N0.a)}</b>: ${out.slice(0,5).map(o=>`${nm(o[0])} = <b>${o[1]}</b>`).join(', ')}. The Fingering chart lets you try them.`}
  /* chords */
  if(/chord|triad/.test(l)){const R=l.slice(N0.end),T=x=>x.test(R),
      Q=T(/^\s*(dim|°)/)||/diminished/.test(l)?['diminished',[0,3,6]]:T(/^\s*(aug|\+)/)||/augmented/.test(l)?['augmented',[0,4,8]]:T(/^\s*(maj\s?7|major\s?(7|seventh))/)||/major seventh/.test(l)?['major 7th',[0,4,7,11]]:T(/^\s*(m7|min\s?7|minor\s?(7|seventh))/)||/minor seventh/.test(l)?['minor 7th',[0,3,7,10]]:T(/^\s*(7|dom)/)||/dominant|seventh/.test(l)?['dominant 7th',[0,4,7,10]]:T(/^\s*(m(?!aj)|min)/)||mn?['minor',[0,3,7]]:['major',[0,4,7]];
    const ns=Q[1].map((s,i)=>{const L2=(N0.l+i*2)%7,pt=(PCL[LT[N0.l]]+N0.a+s)%12,a2=((pt-PCL[LT[L2]]+18)%12)-6;return nn(L2,a2)});
    return `A <b>${nn(N0.l,N0.a)} ${Q[0]}</b> chord is <b>${ns.join(' – ')}</b>.`}
  /* relative keys */
  if(/relative/.test(l)){const want=(l.match(/relative (major|minor)/)||[])[1],gm=want?want=='major':/^\s*(minor|min)/.test(l.slice(N0.end)),n=ksN(N0.l,N0.a,gm),L2=(N0.l+(gm?2:5))%7,a2=ksAcc(L2,n);
    return gm?`The relative major of ${nn(N0.l,N0.a)} minor is <b>${nn(L2,a2)} major</b>. They share the same key signature.`:`The relative minor of ${nn(N0.l,N0.a)} major is <b>${nn(L2,a2)} minor</b>. They share the same key signature.`}
  /* key signatures and scales */
  const ks=/key signature|key of|sharps|flats|how many/.test(l),sc=/scale|notes in|spell|keys? in/.test(l)||/\bmajor\b|\bminor\b/.test(l);
  if(ks||sc){const n=ksN(N0.l,N0.a,mn);
    if(Math.abs(n)>7)return `${nn(N0.l,N0.a)} ${mj} would need double sharps or flats, so musicians use its enharmonic twin instead.`;
    const sig_=n==0?'no sharps or flats':`${Math.abs(n)} ${n>0?'sharp':'flat'}${Math.abs(n)>1?'s':''} (${ksList(n)})`;
    const nts=Array.from({length:8},(_,i)=>{const L2=(N0.l+i)%7;return nn(L2,ksAcc(L2,n))});
    if(sc&&!ks||(sc&&/scale|notes/.test(l)))return `The <b>${nn(N0.l,N0.a)} ${mj}</b> scale: <b>${nts.join(' ')}</b>. Key signature: ${sig_}.`;
    return `<b>${nn(N0.l,N0.a)} ${mj}</b> has <b>${sig_}</b>.`}
  return null}

const A=[[/cold|temperature|winter/,'Cold air makes an instrument go flat. Warm it with your breath and play a few easy notes before you tune, or you will end up sharp once it warms up.'],
[/order.*flats|flats.*order/,'Flats: <b>B E A D G C F</b>. “Battle Ends And Down Goes Charles’ Father.”'],
[/order.*sharps|sharps.*order/,'Sharps: <b>F C G D A E B</b>. It is just the flats backwards, so you only memorize once.'],
[/out of tune|tun(e|ing)\b|\bflat\b|\bsharp\b|pitch/,'Match a concert B♭ or A. <b>Sharp</b>? Pull the tuning slide or mouthpiece out a little. <b>Flat</b>? Push in. Still off? Check your air and posture too. The tuning tones are in Practice tools.'],
[/squeak|reed|chirp/,'Squeaks usually mean too much reed in your mouth, too much bite, or a finger not fully covering a hole. Less mouthpiece, firm corners, check your pads.'],
[/dizz|light.?head|pass out|breath/,'If you feel dizzy, stop and sit down. Take slower, lower belly breaths and do not blow harder than the music needs.'],
[/circle|fifths?/,'Clockwise on the circle of fifths adds a sharp, counter-clockwise adds a flat. The first flashcard has the whole wheel.'],
[/transpos|concert|written/,'B♭ instruments read a major 2nd above concert, E♭ instruments a major 6th above, and F horn a perfect 5th above. Try it in the transposition explorer.'],
[/metronome|tempo|rhythm|rush|drag|count/,'Set the metronome slower than you think you need, play the passage cleanly three times, then raise it 4 BPM. Count out loud.'],
[/practi|warm.?up|routine/,'Short and focused beats long and tired. Try 5 minutes of long tones, 5 of scales, then your hardest 4 bars, slowly.'],
[/sight.?read|reading music|read notes/,'Before you play a note: key signature, time signature, then scan for the scariest bar. Keep the beat going even when you slip.'],
[/nervous|audition|perform|stage|solo/,'Nerves are normal. Practice the hard spots slowly, take one low breath before you start, and play it for a friend first.'],
[/clean|oil|grease|swab|maint|valve/,'Valve oil, cork grease, swab after playing. Cheap, quick, and much better than a repair bill. Ask your director for your instrument’s routine.'],
[/^(hi|hello|hey|yo)\b/,'Hi, I am Mel. Ask me about reeds, scales, tuning or practice.']];
const log=$('#log');
function say(t,c){log.insertAdjacentHTML('beforeend',`<div class="m ${c}">${t}</div>`);log.scrollTop=log.scrollHeight}
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmtAI=t=>esc(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>');
let hist=[],busy=false,pend=null;
let KB=[];fetch('knowledge.json').then(r=>r.ok?r.json():[]).then(j=>{if(Array.isArray(j))KB=j}).catch(()=>{});
const taught=()=>{try{const j=JSON.parse(ls('mb-taught')||'[]');return Array.isArray(j)?j.filter(x=>Array.isArray(x)&&typeof x[0]=='string'&&typeof x[1]=='string').slice(-50):[]}catch(e){return[]}};
const words=t=>t.toLowerCase().match(/[a-z0-9♯♭#]+/g)||[];
/* Match on the real keywords only (kw and dice are defined just below), so filler words like "what is a" can never make two different questions look alike. */
function recall(l,list){const u=kw(l);let best=null,bs=0;
  for(const [q,a] of list){const s=dice(kw(q),u);if(s>bs){bs=s;best=a}}
  return bs>=.75?best:null}
const kbList=()=>KB.filter(x=>x&&typeof x.q=='string'&&typeof x.a=='string').map(x=>[x.q,x.a]);
const BR=typeof BRAIN!=='undefined'?BRAIN:[];
/* ----- the known questions (questions.js): Mel finds the closest one to what you type ----- */
const QAL=typeof QA!=='undefined'?QA:[];
const STOP=new Set('what is the a an of does do mean means meaning define how to in on for and or me tell about explain can you i it are why when which who my your with at be by this that there their music musical s whats'.split(' '));
const SYN={'16th':'sixteenth','8th':'eighth','32nd':'thirtysecond','tempo':'tempo','minor':'minor','maj':'major','min':'minor'};
const stem=w=>w.length>4?w.replace(/ies$/,'y').replace(/(ing|ed|es|s)$/,''):w;
const kw=t=>[...new Set((t.toLowerCase().replace(/[-]/g,' ').match(/[a-z0-9♯♭#\/\.]+/g)||[]).map(x=>x.replace(/\.$/,'')).map(x=>SYN[x]||x).filter(x=>x&&!STOP.has(x)).map(stem))];
QAL.forEach(x=>x.k=kw(x.q));
{const mq=document.getElementById('mqn');if(mq&&QAL.length)mq.textContent=QAL.length}
const dice=(a,b)=>{if(!a.length||!b.length)return 0;const s=new Set(b);return 2*a.filter(x=>s.has(x)).length/(a.length+b.length)};
const nearest=(t,n)=>{const u=kw(t);return QAL.map(x=>({x,s:dice(x.k,u)})).sort((p,q)=>q.s-p.s).slice(0,n)};

/* ----- autocorrect: Mel fixes misspelled words before he looks up an answer ----- */
const COMMON=new Set('what whats how hows why when where which who whom whose does doing done did have has had having this that these those there their they them then than with without from into onto over under about above after again against all also always among and any are aren around because been before being below between both but can cant could couldnt dont down during each either else enough even ever every few for get gets getting give gives going gone good great had hasnt her here hers him his its just keep know let like likely little long look made make makes many may maybe mean might more most much must need never next none not now off often once only other our out own please really right same say see seem should since some something sometimes soon still such sure take tell than thank thanks that the them then there these they thing things think those though through time too try until upon use used using very want was way well were what when while will with within would yes yet you your yours hello help helps ask asking answer answers question questions mel play playing played player players plays song songs sing singing sang learn learning learned teach teaching taught read reading write writing written word words name names word number numbers first second third fourth fifth sixth seventh eighth ninth tenth last next best better worst easy easier easiest hard harder hardest fast faster slow slower loud louder soft softer high higher low lower big bigger small smaller long short old new young kind kinds type types part parts piece pieces bit lot lots bad guitar banjo ukulele drum drums bass singer choir school class teacher student students band bands orchestra concert practice practise rehearsal lesson lessons sound sounds noise note notes music musician feel feels felt hear heard listen listening'.split(' '));
/* the most common English words: Mel never "corrects" these, so ordinary words stay as typed */
const ENG="that this with from your have more will home about page search free other information time they site what which their news there only when contact here business also help view online first been would were services some these click like service than find price date back people list name just over state year into email health world next used work last most products music data make them should product system post city policy number such please available copyright support message after best software then good video well where info rights public books high school through each links review years order very privacy book items company read group need many user said does under general research university january mail full reviews program life know games days management part could great united hotel real item international center ebay must store travel comments made development report member details line terms before hotels send right type because local those using results office education national design take posted internet address community within states area want phone shipping reserved subject between forum family long based code show even black check special prices website index being women much sign file link open today technology south case project same pages version section found sports house related security both county american photo game members power while care network down computer systems three total place following download without access think north resources current posts media control water history pictures size personal since including guide shop directory board location change white text small rating rate government children during return students shopping account times sites level digital profile previous form events love john main call hours image department title description insurance another shall property class still money quality every listing content country private little visit save tools reply customer december compare movies include college value article york card jobs provide food source author different press learn sale around print course canada process teen room stock training credit point join science categories advanced west sales look english left team estate conditions select windows photos thread week category note live large gallery table register however june october november market library really action start series model features industry plan human provided required second accessories cost movie forums march september better questions july yahoo going medical test friend come server study application cart staff articles feedback again play looking issues april never users complete street topic comment financial things working against standard person below mobile less blog party payment equipment login student programs offers legal above recent park stores side problem give memory performance social august quote language story sell options experience rates create body young america important field east paper single activities club example girls additional password latest something road gift question changes night hard texas four poker status browse issue range building seller court february always result audio light write offer blue groups easy given files event release analysis request china making picture needs possible might professional month major star areas future space committee hand cards problems london washington meeting become interest child keep enter california porn share similar garden schools million added reference companies listed baby learning energy delivery popular term film stories computers journal reports welcome central images president notice original head radio until cell color self council away includes track australia discussion archive once others entertainment agreement format least society months safety friends sure trade edition cars messages marketing tell further updated association able having provides david already green studies close common drive specific several gold living collection called short arts display limited powered solutions means director daily beach past natural whether electronics five upon period planning database says official weather land average done technical window france region island record direct microsoft conference environment records district calendar costs style front statement update parts ever downloads early miles sound resource present applications either document word works material bill written talk federal hosting rules final adult tickets thing centre requirements cheap nude kids finance true minutes else mark third rock gifts europe reading topics individual tips plus auto cover usually edit together videos percent fast function fact unit getting global tech meet economic player projects lyrics often subscribe submit germany amount watch included feel though bank risk thanks everything deals various words linux production commercial james weight town heart advertising received choose treatment newsletter archives points knowledge magazine error camera girl currently construction toys registered clear golf receive domain methods chapter makes protection policies loan wide beauty manager india position taken sort listings models michael known half cases step engineering florida simple quick none wireless license paul friday lake whole annual published later basic sony shows corporate google church method purchase customers active response practice hardware figure materials fire holiday chat enough designed along among death writing speed html countries loss face brand discount higher effects created remember standards yellow political increase advertise kingdom base near environmental thought stuff french storage japan doing loans shoes entry stay nature orders availability africa summary turn mean growth notes agency king monday european activity copy although drug pics western income force cash employment overall river commission package contents seen players engine port album regional stop supplies started administration institute views plans double build screen exchange types soon sponsored lines electronic continue across benefits needed season apply someone held anything printer condition effective believe organization effect asked mind sunday selection casino lost tour menu volume cross anyone mortgage hope silver corporation wish inside solution mature role rather weeks addition came supply nothing certain executive running lower necessary union jewelry according clothing particular fine names robert homepage hour skills bush islands advice career military rental decision leave british teens huge woman facilities kind sellers middle move cable opportunities taking values division coming tuesday object lesbian appropriate machine logo length actually nice score statistics client returns capital follow sample investment sent shown saturday christmas england culture band flash lead george choice went starting registration thursday courses consumer airport foreign artist outside furniture levels channel letter mode phones ideas wednesday structure fund summer allow degree contract button releases homes super male matter custom virginia almost took located multiple asian distribution editor industrial cause potential song cnet focus late fall featured idea rooms female responsible communications associated thomas primary cancer numbers reason tool browser spring foundation answer voice friendly schedule documents communication purpose feature comes police everyone independent approach cameras brown physical operating hill maps medicine deal hold ratings chicago forms glass happy smith wanted developed thank safe unique survey prior telephone sport ready feed animal sources mexico population regular secure navigation operations therefore simply evidence station christian round paypal favorite understand option master valley recently probably rentals built publications blood worldwide improve connection publisher hall larger anti networks earth parents nokia impact transfer introduction kitchen strong carolina wedding properties hospital ground overview ship accommodation owners disease excellent paid italy perfect hair opportunity classic basis command cities william express anal award distance tree peter assessment ensure thus wall involved extra especially interface pussy partners budget rated guides success maximum operation existing quite selected amazon patients restaurants beautiful warning wine locations horse vote forward flowers stars significant lists technologies owner retail animals useful directly manufacturer ways providing rule housing takes bring catalog searches trying mother authority considered told traffic programme joined input strategy feet agent valid modern senior ireland sexy teaching door grand testing trial charge units instead canadian cool normal wrote enterprise ships entire educational leading metal positive fitness chinese opinion asia football abstract uses output funds greater likely develop employees artists alternative processing responsibility resolution java guest seems publication pass relations trust contains session multi photography republic fees components vacation century academic assistance completed skin graphics indian prev mary expected ring grade dating pacific mountain organizations filter mailing vehicle longer consider northern behind panel floor german buying match proposed default require iraq boys outdoor deep morning otherwise allows rest protein plant reported transportation pool mini politics partner disclaimer authors boards faculty parties fish membership mission string sense modified pack released stage internal goods recommended born unless richard detailed japanese race approved background target except character maintenance ability maybe functions moving brands places pretty trademarks phentermine spain southern yourself winter rape battery youth pressure submitted boston incest debt keywords medium television interested core break purposes throughout sets dance wood itself defined papers playing awards studio reader virtual device established answers rent remote dark programming external apple regarding instructions offered theory enjoy remove surface minimum visual host variety teachers isbn martin manual block subjects agents increased repair fair civil steel understanding songs fixed wrong beginning hands associates finally updates desktop classes paris ohio gets sector capacity requires jersey fully father electric instruments quotes officer driver businesses dead respect unknown specified restaurant mike trip worth procedures poor teacher eyes relationship workers farm fucking georgia peace traditional campus showing creative coast benefit progress funding devices lord grant agree fiction hear sometimes watches careers beyond goes families museum themselves transport interesting blogs wife evaluation accepted former implementation hits zone complex galleries references presented jack flat flow agencies literature respective parent spanish michigan columbia setting scale stand economy highest helpful monthly critical frame musical definition secretary angeles networking path australian employee chief gives bottom magazines packages detail francisco laws changed heard begin individuals colorado royal clean switch russian largest african titles relevant guidelines justice connect bible basket applied weekly installation described demand suite vegas square chris attention advance skip diet army auction gear difference allowed correct charles nation selling lots piece sheet firm seven older illinois regulations elements species jump cells module resort facility random pricing dvds certificate minister motion looks fashion directions visitors documentation monitor trading forest calls whose coverage couple giving chance vision ball ending clients actions listen discuss accept automotive naked goal successful sold wind communities clinical situation sciences markets lowest highly publishing appear emergency developing lives currency leather determine milf temperature palm announcements patient actual historical stone commerce ringtones perhaps persons difficult scientific satellite tests village accounts amateur pain xbox particularly factors coffee settings buyer cultural steve easily oral ford poster edge functional root closed holidays pink zealand balance monitoring graduate replies shot architecture initial label thinking scott recommend canon hardcore league waste minute provider optional dictionary cold accounting manufacturing sections chair fishing effort phase fields fantasy letters motor professor context install shirt apparel generally continued foot mass crime count breast techniques johnson quickly dollars websites religion claim driving permission surgery patch heat wild measures generation kansas miss chemical doctor task reduce brought himself component enable exercise santa guarantee leader diamond israel processes soft servers alone meetings seconds jones arizona keyword interests flight congress fuel username walk fuck produced italian paperback classifieds wait supported pocket saint rose freedom argument competition creating drugs joint premium providers fresh characters attorney upgrade factor growing thousands stream apartments pick hearing eastern auctions therapy entries dates generated signed upper administrative serious prime samsung limit began louis steps errors shops bondage efforts informed thoughts creek worked quantity urban practices sorted reporting essential myself tours platform load affiliate labor immediately admin nursing defense machines designated tags heavy covered recovery guys integrated configuration cock merchant comprehensive expert universal protect drop solid presentation languages became orange compliance vehicles prevent theme rich campaign marine improvement guitar finding pennsylvania examples ipod saying spirit claims porno challenge motorola acceptance strategies seem affairs touch intended towards goals hire election suggest branch charges serve affiliates reasons magic mount smart talking gave ones latin multimedia tits avoid certified manage corner rank computing oregon element birth virus abuse interactive requests separate quarter procedure leadership tables define racing religious facts breakfast kong column plants faith chain developer identify avenue missing died approximately domestic sitemap recommendations moved houston reach comparison mental viewed moment extended sequence inch attack sorry centers opening damage reserve recipes gamma plastic produce snow placed truth counter failure follows weekend dollar camp ontario automatically minnesota films bridge native fill williams movement printing baseball owned approval draft chart played contacts jesus readers clubs jackson equal adventure matching offering shirts profit leaders posters institutions assistant variable advertisement expect parking headlines yesterday compared determined wholesale workshop russia gone codes kinds extension seattle statements golden completely teams fort lighting senate forces funny brother gene turned portable tried electrical applicable disc returned pattern hentai boat named theatre laser earlier manufacturers sponsor classical icon warranty dedicated indiana direction harry basketball objects ends delete evening assembly nuclear taxes mouse signal criminal issued brain sexual wisconsin powerful dream obtained false cast flower felt personnel passed supplied identified falls soul aids opinions promote stated stats hawaii professionals appears carry flag decided covers advantage hello designs maintain tourism priority newsletters adults clips savings graphic atom payments estimated binding brief ended winning eight anonymous iron straight script served wants miscellaneous prepared void dining alert integration atlanta dakota interview framework disk installed queen credits clearly handle sweet desk criteria pubmed dave massachusetts diego hong vice associate truck behavior enlarge frequently revenue measure changing votes duty looked discussions bear gain festival laboratory ocean flights experts signs lack depth iowa whatever logged laptop vintage train exactly explore maryland concept nearly eligible checkout reality forgot handling origin knew gaming feeds billion destination scotland faster intelligence dallas bought nations route followed specifications broken tripadvisor frank alaska zoom blow battle residential anime speak decisions industries protocol query clip partnership editorial expression equity provisions speech wire principles suggestions rural shared sounds replacement tape strategic judge spam economics acid bytes cent forced compatible fight apartment height null zero speaker filed netherlands obtain consulting recreation offices designer remain managed failed marriage roll korea banks participants secret bath kelly leads negative austin favorites toronto theater springs missouri andrew perform healthy translation estimates font assets injury joseph ministry drivers lawyer figures married protected proposal sharing philadelphia portal waiting birthday beta fail gratis banking officials brian toward slightly assist conduct contained lingerie shemale legislation calling parameters jazz serving bags profiles miami comics matters houses postal relationships tennessee wear controls breaking combined ultimate wales representative frequency introduced minor finish departments residents noted displayed reduced physics rare spent performed extreme samples davis daniel bars reviewed forecast removed helps singles administrator cycle amounts contain accuracy dual rise sleep bird pharmacy brazil creation static scene hunter addresses lady crystal famous writer chairman violence fans oklahoma speakers drink academy dynamic gender permanent agriculture dell cleaning constitutes portfolio practical delivered collectibles infrastructure exclusive seat concerns colour vendor originally intel utilities philosophy regulation officers reduction bids referred supports nutrition recording regions junior toll cape rings meaning secondary wonderful mine ladies henry ticket announced guess agreed prevention whom soccer math import posting presence instant mentioned automatic healthcare viewing maintained increasing majority connected christ dogs directors aspects austria ahead moon participation scheme utility preview manner matrix containing combination devel amendment despite strength guaranteed turkey libraries proper distributed degrees singapore enterprises delta fear seeking inches phoenix convention shares principal daughter standing voyeur comfort colors wars cisco ordering kept alpha appeal cruise bonus certification previously bookmark buildings specials beat disney household batteries adobe smoking becomes drives arms alabama improved trees achieve positions dress subscription dealer contemporary utah nearby carried happen exposure panasonic hide permalink signature gambling refer miller provision outdoors clothes caused luxury babes frames viagra certainly indeed newspaper circuit layer printed slow removal easier liability trademark printers faqs nine adding kentucky mostly eric spot taylor trackback prints spend factory interior revised grow americans optical promotion relative amazing clock identity suites conversion feeling hidden reasonable victoria serial relief revision broadband influence ratio importance rain onto planet webmaster copies recipe permit seeing proof diff tennis bass prescription bedroom empty instance hole pets ride licensed orlando specifically bureau maine represent conservation pair ideal specs recorded pieces finished parks dinner lawyers sydney stress cream runs trends yeah discover sexo patterns boxes louisiana hills javascript fourth advisor marketplace evil aware wilson shape evolution irish certificates objectives stations suggested remains greatest firms concerned euro operator structures generic encyclopedia usage charts continuing mixed census interracial peak competitive exist wheel transit dick suppliers salt compact poetry lights tracking angel bell keeping preparation attempt receiving matches accordance width noise engines forget array discussed accurate stephen elizabeth climate reservations playstation alcohol greek instruction managing annotation sister differences walking explain smaller newest establish happened expressed jeff extent sharp lesbians lane paragraph kill mathematics compensation export managers aircraft modules sweden conflict conducted versions employer occur percentage knows mississippi describe concern backup requested citizens connecticut heritage personals immediate holding trouble spread coach kevin agricultural expand supporting audience assigned jordan collections ages participate plug specialist cook affect virgin experienced investigation raised institution directed dealers searching sporting helping perl affected bike totally plate expenses indicate blonde proceedings favourite transmission anderson characteristics lose organic seek experiences albums cheats extremely verzeichnis contracts guests hosted diseases concerning developers equivalent chemistry tony neighborhood nevada kits thailand variables agenda anyway continues tracks advisory curriculum logic template prince circle soil grants anywhere psychology responses atlantic circumstances edward investor identification leaving wildlife appliances matt elementary cooking speaking sponsors unlimited respond sizes plain exit entered iran keys launch wave checking costa belgium printable holy acts guidance mesh trail enforcement symbol crafts highway buddy hardcover observed dean setup poll booking glossary fiscal celebrity styles denver unix filled bond channels ericsson appendix notify blues chocolate portion scope hampshire supplier cables cotton bluetooth controlled requirement authorities biology dental killed border ancient debate representatives starts pregnancy causes arkansas biography leisure attractions learned transactions notebook explorer historic attached opened husband disabled authorized crazy upcoming britain concert retirement scores financing efficiency comedy adopted efficient weblog linear commitment specialty bears jean carrier edited constant visa mouth jewish meter linked portland interviews concepts reflect pure deliver wonder hell lessons fruit begins qualified reform lens alerts treated discovery draw mysql classified relating assume confidence alliance confirm warm neither lewis howard offline leaves engineer lifestyle consistent replace clearance connections inventory converter suck organisation babe checks reached becoming blowjob safari objective indicated sugar crew legs stick securities allen relation enabled genre slide montana volunteer tested rear democratic enhance switzerland exact bound parameter adapter processor node formal dimensions contribute lock hockey storm micro colleges laptops mile showed challenges editors mens threads bowl supreme brothers recognition presents tank submission dolls estimate encourage navy regulatory inspection consumers cancel limits territory transaction manchester weapons paint delay pilot outlet contributions continuous czech resulting cambridge initiative novel execution disability increases ultra winner idaho contractor episode examination potter dish plays bulletin indicates modify oxford adam truly epinions painting committed extensive affordable universe candidate databases patent slot outstanding eating perspective planned watching lodge messenger mirror tournament consideration".split(" ");ENG.forEach(w=>COMMON.add(w));
const MISSPELL={zylophone:"xylophone",zylaphone:"xylophone",xylaphone:"xylophone",symbal:"cymbal",symbals:"cymbals",cimbal:"cymbal",kwarter:"quarter",quater:"quarter",sousafone:"sousaphone",saxofone:"saxophone",sacksophone:"saxophone",sakophone:"saxophone",fluet:"flute",flut:"flute",oboi:"oboe",clarinette:"clarinet"};
const SPELL_EXTRA=('flute piccolo oboe bassoon clarinet saxophone trumpet cornet trombone euphonium baritone tuba sousaphone horn mellophone flugelhorn timpani xylophone marimba vibraphone glockenspiel snare cymbal cymbals triangle tambourine percussion woodwind woodwinds brass violin viola cello contrabass harp piano organ accordion harmonica recorder embouchure mouthpiece ligature reed reeds valve valves slide swab grease tonguing staccato legato marcato tenuto accent crescendo decrescendo diminuendo sforzando fortissimo pianissimo forte piano mezzo allegro allegretto andante adagio largo lento presto vivace moderato grave ritardando rallentando accelerando rubato fermata cadenza coda segno fine capo dolce cantabile espressivo maestoso grazioso pesante agitato animato morendo tranquillo leggiero sostenuto simile sempre subito poco molto meno tacet tutti soli solo divisi pizzicato arco tremolo vibrato glissando portamento trill mordent turn ornament arpeggio chromatic diatonic pentatonic harmonic melodic minor major mode modes dorian phrygian lydian mixolydian aeolian locrian ionian tonic dominant subdominant mediant supertonic submediant leading tone interval unison octave fifth fourth third second sixth seventh triad chord chords inversion cadence authentic plagal deceptive suspended augmented diminished progression modulation transposing transpose concert pitch intonation tuning tuner metronome tempo rhythm syncopation triplet duplet hemiola polyrhythm measure measures meter bar beat beats downbeat upbeat offbeat pickup anacrusis tie slur beam flag stem staff stave clef treble bass alto tenor ledger accidental sharp flat natural enharmonic signature signatures circle conductor conducting baton score rehearsal sectional ensemble quartet quintet orchestra symphony concerto sonata overture suite fugue canon rondo ostinato motif theme variation march waltz minuet etude chorale fanfare composer composers bach mozart beethoven haydn handel vivaldi chopin brahms schubert schumann liszt wagner verdi puccini rossini debussy ravel stravinsky tchaikovsky dvorak holst grainger sousa copland bernstein gershwin ellington armstrong gillespie parker coltrane williams jazz blues swing bebop ragtime improvisation improvise comping rudiment rudiments paradiddle flam roll rimshot hihat baroque classical romantic renaissance medieval impressionism whole half quarter eighth sixteenth thirtysecond breve dotted rest rests fingering fingerings position positions register chalumeau clarion altissimo overblowing harmonics partials overtone resonance dynamics articulation phrasing breathing posture warmup warmups longtones scales arpeggios sightreading memorize memorise audition auditions chair seating section sections director ').trim().split(/\s+/);
const CHAT={wat:'what',wut:'what',whut:'what',hw:'how',wich:'which',wen:'when',wy:'why',abt:'about',u:'you',ur:'your',r:'are'};
let VOC=null;
function buildVocab(){const m=new Map(),add=s=>{(String(s).replace(/<[^>]*>/g,' ').toLowerCase().match(/[a-z]{3,}/g)||[]).forEach(w=>m.set(w,(m.get(w)||0)+1))};
  QAL.forEach(x=>{add(x.q);add(x.a)});BR.forEach(b=>add(b[1]));A.forEach(a=>add(a[1]));kbList().forEach(p=>{add(p[0]);add(p[1])});taught().forEach(p=>add(p[0]));
  SPELL_EXTRA.forEach(w=>m.set(w,(m.get(w)||0)+60));COMMON.forEach(w=>m.set(w,(m.get(w)||0)+30));return m}
/* edit distance where swapping two neighbouring letters counts as one mistake (so "clarient" and "clairnet" both fix to "clarinet") */
function edist(a,b,max){const n=a.length,m=b.length;if(Math.abs(n-m)>max)return max+1;
  let p2=null,p1=Array.from({length:m+1},(_,j)=>j);
  for(let i=1;i<=n;i++){const c=[i];let lo=i;
    for(let j=1;j<=m;j++){let v=Math.min(p1[j]+1,c[j-1]+1,p1[j-1]+(a[i-1]==b[j-1]?0:1));
      if(i>1&&j>1&&a[i-1]==b[j-2]&&a[i-2]==b[j-1])v=Math.min(v,p2[j-2]+1);
      c[j]=v;if(v<lo)lo=v}
    if(lo>max)return max+1;p2=p1;p1=c}
  return p1[m]}
function fixWord(w){
  if(CHAT[w])return CHAT[w];
  if(MISSPELL[w])return MISSPELL[w];
  if(w.length<4||VOC.has(w)||COMMON.has(w))return w;
  /* a note name run into its accidental or scale ("bflat", "ebmajor") is for the key calculator, so leave it alone */
  if(/^[a-g][b#]?(flat|sharp|major|minor|maj|min)$/.test(w))return w;
  /* two words stuck together, like "whatis" or "howdo" */
  if(w.length>=6)for(let i=2;i<=w.length-2;i++){const x=w.slice(0,i),y=w.slice(i);if((VOC.has(x)||COMMON.has(x))&&(VOC.has(y)||COMMON.has(y))&&x.length>=2&&y.length>=3)return x+' '+y}
  const max=w.length<=5?1:2;let best=null,bs=1e9;
  for(const [v,f] of VOC){if(Math.abs(v.length-w.length)>max||v.length<4)continue;
    const swapStart=v[0]==w[1]&&v[1]==w[0];if(v[0]!=w[0]&&!swapStart)continue;
    const d=edist(w,v,max);if(d>max)continue;
    const sc=d*1000-Math.min(f,500);if(sc<bs){bs=sc;best=v}}
  return best||w}
function fixTypos(t){if(!VOC)VOC=buildVocab();
  return t.replace(/[A-Za-z]+/g,m=>{const l=m.toLowerCase(),f=fixWord(l);return f===l?m:f})}
/* ----- end autocorrect ----- */
/* did the student name a key, like "B flat major" or "in D"? Then the key calculator answers instead of the general question. */
const hasKey=t=>/\b[A-G]\s*(flat|sharp|[♭♯#])/.test(t)||/\b[A-G][b#♭♯]\s*(major|minor|scale|key|chord)/.test(t)||/\b(in|of|for)\s+[A-G]\b/.test(t)||/\b[A-G]\s+(major|minor)\b/.test(t);
const norm=t=>t.toLowerCase().replace(/[^a-z0-9♯♭#]+/g,' ').trim();
function known(t){const n=norm(t),ex=QAL.find(x=>x.c!='Every key'&&norm(x.q)==n);if(ex)return ex;
  if(hasKey(t))return null;let best=null,bs=0;for(const x of QAL){if(x.c=='Every key')continue;const s=dice(x.k,kw(t));if(s>bs){bs=s;best=x}}return bs>=.75?best:null}
const chip=q=>`<button class="chip sug" type="button">${esc(q)}</button>`;
function suggest(t){const near=nearest(t,3).filter(o=>o.s>=.2);
  if(near.length)return `I do not have that one exactly. Did you mean:<div class="sugs">${near.map(o=>chip(o.x.q)).join('')}</div>`;
  return `I do not know that one yet. Here are some questions I can answer:<div class="sugs">${shuf(QAL.filter(x=>x.c!='Every key')).slice(0,3).map(o=>chip(o.q)).join('')}</div>Or tap <b>All questions</b> to see everything I know.`}
/* last resort before giving up: if one known question is a decent match, answer it and say which one Mel thinks was meant */
function guess(t){const n=nearest(t,1)[0];
  if(n&&n.s>=.5&&n.x.c!='Every key')return `I think you are asking <b>${esc(n.x.q)}</b><br>${n.x.a}`;
  return null}
/* Mel's own knowledge, in order: what you taught him, then the known questions, then the older knowledge.json notes. */
function preloaded(t){const l=t.toLowerCase(),r=recall(l,taught());
  if(r)return esc(r)+' <span class="mut">(you taught me this)</span>';
  const k=known(t);if(k)return k.a;
  const b=recall(l,kbList());if(b)return esc(b);
  return null}
function local(t){const p=preloaded(t);if(p)return p;
  let c=null;try{c=calc(t)}catch(e){}if(c)return c;
  const l=t.toLowerCase(),b=BR.find(x=>x[0].test(l));if(b)return b[1];
  const a=A.find(a=>a[0].test(l));if(a)return a[1];
  return guess(t)||suggest(t)}
const melStat=s=>{const e=$('#mst');if(e)e.textContent=s};
const melIdle=()=>melStat('');
melIdle();
async function ask(t){
  if(busy){say('One sec, still working on your last question.','bot');return}
  if(pend&&/\?\s*$/.test(t))pend=null;
  say(esc(t),'me');
  if(pend){const q=pend;pend=null;
    if(/^(no|nah|skip|nevermind|never mind)\b/i.test(t.trim())){say('No worries. Ask me anything else.','bot');return}
    const k=taught();k.push([q,t.slice(0,600)]);ls('mb-taught',JSON.stringify(k.slice(-50)));
    say('Got it, saved on this device. Ask me again and I will remember.','bot');return}
  /* Mel first tries exactly what was typed. If that finds nothing, he fixes spelling and tries again, and says what he understood. */
  let fx=t;try{fx=fixTypos(t)}catch(e){}
  const fixed=fx!==t,seen=fixed?`<span class="mut">I read that as “${esc(fx)}”.</span><br>`:'';
  let pre=preloaded(t),viaFix=false;if(!pre&&fixed){pre=preloaded(fx);viaFix=!!pre}
  const offline=()=>{if(pre)return viaFix?seen+pre:pre;if(fixed){const r=local(fx);return seen+r}return local(t)};
  if(pre||!MEL_API){setTimeout(()=>say(offline(),'bot'),450);return}
  busy=true;hist.push({role:'user',content:t.slice(0,500)});hist=hist.slice(-12);
  while(hist.length&&hist[0].role!='user')hist.shift();
  const tp=document.createElement('div');tp.className='m';tp.textContent='Mel is thinking…';log.append(tp);log.scrollTop=log.scrollHeight;
  try{const r=await fetch(MEL_API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:hist,notes:taught().slice(-10)})});
    if(!r.ok)throw 0;const d=await r.json();if(!d.reply)throw 0;
    hist.push({role:'assistant',content:d.reply});tp.innerHTML=fmtAI(d.reply);melIdle()}
  catch(e){hist.pop();tp.innerHTML=offline();melStat('The AI did not respond, so I am using my built-in answers.')}
  busy=false;log.scrollTop=log.scrollHeight}
const starters=()=>shuf(QAL.filter(x=>x.c!='Every key')).slice(0,3).map(x=>x.q);
$('#chips').innerHTML=(QAL.length?starters():['Why is my flute flat when it is cold?','Order of flats?','Clarinet squeaks']).map(chip).join('')+'<button class="chip all" id="qall" type="button" aria-expanded="false">All questions ▸</button>';
/* browse every question: grouped by topic, searchable */
const cats=[...new Set(QAL.map(x=>x.c))];
$('#qitems').innerHTML=cats.map(c=>`<h4 class="qcat">${c}</h4>`+QAL.filter(x=>x.c==c).map(x=>`<button class="qi" type="button">${esc(x.q)}</button>`).join('')).join('');
function qpanel(on){$('#qlist').hidden=!on;$('#log').hidden=on;$('#chips').hidden=on;$('#qall').setAttribute('aria-expanded',on);
  if(on){$('#qsearch').value='';qfilter('');$('#qsearch').focus()}else $('#q').focus()}
function qfilter(v){const s=v.trim().toLowerCase();let cat=null,any=false;
  $$('#qitems > *').forEach(e=>{if(e.tagName=='H4'){cat=e;e.hidden=true;return}const ok=!s||e.textContent.toLowerCase().includes(s);e.hidden=!ok;if(ok){cat.hidden=false;any=true}});
  $('#qnone').hidden=any}
$('#qsearch').oninput=e=>qfilter(e.target.value);
$('#qitems').onclick=e=>{const b=e.target.closest('.qi');if(!b)return;qpanel(false);ask(b.textContent)};
$('#qclose').onclick=()=>qpanel(false);
$('#log').onclick=e=>{const c=e.target.closest('.sug');if(c)ask(c.textContent)};
$('#chips').onclick=e=>{const c=e.target.closest('.chip');if(!c)return;if(c.id=='qall')qpanel(true);else ask(c.textContent)};
function drawer(open){const d=$('#drawer');d.hidden=!open;$('#mel').setAttribute('aria-expanded',open);
  if(open){if(!log.children.length)say('Hi, I’m Mel. Ask me about instruments, scales, tuning or practice.','bot');$('#q').focus()}else{qpanel(false);$('#mel').focus()}}
window.mbClearChat=()=>{hist=[];log.innerHTML='';say('Chat cleared. What would you like to ask?','bot')};
$('#mel').onclick=()=>drawer($('#drawer').hidden);$('#x').onclick=()=>drawer(false);
$('#drawer').onkeydown=e=>{if(e.key=='Escape')drawer(false)};
$('#f').onsubmit=e=>{e.preventDefault();const v=$('#q').value.trim();if(v){ask(v);$('#q').value=''}};
$('#poke').onclick=()=>drawer(true);
guide();

/* ---------- "On the stand": the quick tools on the main view ---------- */
(function(){
const R=n=>Math.floor(Math.random()*n),P=a=>a[R(a.length)],SH=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const NOTE_PC={c:0,d:2,e:4,f:5,g:7,a:9,b:11},LET='CDEFGAB',NAT=[0,2,4,5,7,9,11];

/* ===== Maestro Mel: a card with a voice ===== */
const TIPS=[
['Tuning','Tune after you warm up. Cold air makes brass flat, and as the horn warms the pitch creeps sharp.'],
['Tuning','Band tunes to concert B♭. If your director says "tune", trumpets and clarinets play a C, because they read a step above concert pitch.'],
['Tuning','Listen to the person next to you and match them. Tuning is about blending, not about being louder.'],
['Warm-up','Long tones first: hold each note 8 counts, keep the pitch steady, then swell it louder and softer.'],
['Warm-up','Play your scale over a held drone. Your ear locks onto the home note and out-of-tune notes stick out.'],
['Practice','Slow practice beats fast practice. If you can not play it slowly, you can not play it fast.'],
['Practice','Put a pencil dot on your tricky spot, then loop just that measure five times. Do not restart the whole song.'],
['Practice','Practice with the metronome on beats 2 and 4 only. It builds much steadier time than clicking every beat.'],
['Practice','Stop at 20 minutes and rest your face for a minute. Tired chops sound worse, not better.'],
['Reading','Check the key signature before the first note, every single time. It is the most missed thing in band.'],
['Reading','Sharps arrive in the order F C G D A E B. Flats go the other way: B E A D G C F.'],
['Reading','In a flat key, the second-to-last flat names the key. Four flats: B♭ E♭ A♭ D♭, so the key is A♭.'],
['Reading','A relative minor sits three half steps below its major and shares its key signature. A minor goes with C major.'],
['Rhythm','Count sixteenth notes out loud: "1 e and a, 2 e and a". Saying it beats guessing it.'],
['Rhythm','Rests are music too. Count them as carefully as the notes.'],
['Rhythm','Breathe in tempo. The breath before a phrase takes a beat, it is not a pause.'],
['Care','Oil brass valves about once a week, and drop each valve straight back in so the numbers line up.'],
['Care','Swab your clarinet or sax after every session. Moisture wrecks pads and reeds.'],
['Care','Cork grease before you assemble a clarinet or sax, and twist gently. Never force a joint.'],
['Care','Trombones: lock the slide before you carry it. A loose slide gets bent in one bad second.'],
['Band life','Mark your music in pencil, never pen. Directors change their minds.'],
['Band life','A fermata means hold it longer than written. Your director decides how long, so watch them.'],
['Low brass','Low notes need big, relaxed air. Do not squeeze, aim the air and let the horn speak.'],
['Trombone','1st position has the slide all the way in. 7th is all the way out. Move the slide fast and your note changes cleanly.']];
const PROMPTS=['What are the notes in B♭ major?','How do I tune?','What does allegro mean?','What is a tie?','Notes in E♭ major','What is a key signature?','What does fermata mean?','How do I take care of my reed?','What is the circle of fifths?','What is a tritone?','What is syncopation?','Relative minor of G major'];
let ti=-1,typer=0;
function hello(){const h=new Date().getHours();return h<5?'Late night practice?':h<12?'Good morning.':h<18?'Good afternoon.':'Evening practice, nice.'}
function melPrompts(){$('#mprompts').innerHTML=SH(PROMPTS).slice(0,3).map(q=>`<button class="chip" type="button" data-q="${esc(q)}">${esc(q)}</button>`).join('')}
function melTip(){let n;do{n=R(TIPS.length)}while(n===ti);ti=n;const c=TIPS[n][0],t=TIPS[n][1],el=$('#mtip');
  $('#mcat').textContent=c;clearInterval(typer);
  const av=$('#melav');av.classList.remove('pop');void av.offsetWidth;av.classList.add('pop');
  if(reduce){el.textContent=t;return}
  el.textContent='';let i=0;typer=setInterval(()=>{el.textContent=t.slice(0,++i);if(i>=t.length)clearInterval(typer)},13)}
function melAsk(q){const d=$('#drawer');if(d.hidden)$('#mel').click();const inp=$('#q');inp.value=q;const f=$('#f');
  if(f.requestSubmit)f.requestSubmit();else f.dispatchEvent(new Event('submit',{cancelable:true,bubbles:true}))}
$('#mhi').textContent=hello();melTip();melPrompts();
$('#mnext').onclick=()=>{melTip();melPrompts()};
$('#mask').onclick=()=>{const d=$('#drawer');if(d.hidden)$('#mel').click();else $('#q').focus()};
$('#mprompts').onclick=e=>{const b=e.target.closest('.chip');if(b)melAsk(b.dataset.q)};

/* ===== Quick pitch ===== */
const PN=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'],QS=[[0,'Piano'],[1,'Trumpet'],[3,'Tuba'],[4,'Horn'],[9,'Pure']];
let qsd=0,qoc=4,qon=-1,qh=null,qtk=0;
$('#qsnd').innerHTML=QS.map((s,i)=>`<button class="pill" type="button" aria-pressed="${i==qsd}" data-i="${i}">${s[1]}</button>`).join('');
$('#qpg').innerHTML=PN.map((n,i)=>`<button class="pn${n.length>1?' blk':''}" type="button" aria-pressed="false" data-pc="${i}">${n}</button>`).join('');
function qUI(){$$('#qpg .pn').forEach((b,i)=>b.setAttribute('aria-pressed',i==qon));$$('#qsnd .pill').forEach((b,i)=>b.setAttribute('aria-pressed',i==qsd));
  $('#qpl').hidden=qon<0;$('#qeq').classList.toggle('on',qon>=0);$('#qoct').textContent='Octave '+qoc}
function qStop(){qtk++;if(qh){try{qh.stop()}catch(e){}qh=null}qon=-1}
async function qStart(pc){dStop();$$('#drone button').forEach(x=>x.setAttribute('aria-pressed','false'));
  const d=DS[QS[qsd][0]],m=12*(qoc+1)+pc+d[2],tok=++qtk;qon=pc;qUI();
  if(!d[1]){const c=cx(),o=c.createOscillator(),g=c.createGain();o.frequency.value=hz(m);g.gain.value=.15;o.connect(g);g.connect(c.destination);o.start();qh={stop(){o.stop()}};$('#qps').textContent='Holding concert '+PN[pc]+'.';return}
  cx();if(!SF[d[1]]){$('#qps').textContent='Loading '+d[0].toLowerCase()+' sound…';await loadSF(d[1]);if(tok!==qtk)return}
  qh=holdStart(SF[d[1]]||null,m,{perc:!!d[3]});$('#qps').textContent='Holding concert '+PN[pc]+'.'}
$('#qpg').onclick=async e=>{const b=e.target.closest('.pn');if(!b)return;const pc=+b.dataset.pc,was=qon==pc;qStop();if(was){qUI();$('#qps').textContent='';return}await qStart(pc)};
$('#qsnd').onclick=async e=>{const b=e.target.closest('.pill');if(!b)return;qsd=+b.dataset.i;const pc=qon;qStop();qUI();if(pc>=0)await qStart(pc);else{const d=DS[QS[qsd][0]];if(d[1]){cx();loadSF(d[1])}}};
const qOct=k=>{qoc=Math.max(2,Math.min(6,qoc+k));const pc=qon;qStop();qUI();if(pc>=0)qStart(pc)};
$('#qod').onclick=()=>qOct(-1);$('#qou').onclick=()=>qOct(1);
$('#drone').addEventListener('click',()=>{if(qon>=0){qStop();qUI();$('#qps').textContent=''}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&qon>=0){qStop();qUI()}});
qUI();

/* ===== Woodwind fingerings (finder only) =====
   Written pitch as MIDI numbers (middle C = 60). In each pattern the part before the | is the left hand and the part after it is the right hand.
   T = left thumb (the hole on clarinet, the B lever on flute), O = octave key, 1 2 3 = fingers. Pinky, side and palm keys are in the extra text.
   Source: the Woodwind Fingering Guide (wfg.woodwind.org, Timothy Reichard), basic fingerings.
   Flute: B3 to A6. Clarinet: E3 to G6. Sax: B♭3 to F6, written, so alto, tenor and bari are the same. */
const WW=(()=>{
 const P=s=>{const [a,b]=s.split('|');return {l:[/[TO]/.test(a),a.includes('1'),a.includes('2'),a.includes('3')],r:[b.includes('1'),b.includes('2'),b.includes('3')]}};
 const mk=rows=>{const f={};rows.forEach(([m,p,x])=>{f[m]={...P(p),x:x||''}});return f};
 const EB='E♭ key, right pinky',BB='or B♭ thumb lever with left 1';
 const fl=mk([
  [59,'T123|123','B key, right pinky (B-foot flutes only)'],[60,'T123|123','C key, right pinky'],[61,'T123|123','C♯ key, right pinky'],[62,'T123|123'],[63,'T123|123',EB],
  [64,'T123|12'],[65,'T123|1'],[66,'T123|3'],[67,'T123|'],[68,'T123|','G♯ key, left pinky'],[69,'T12|'],[70,'T1|1',BB],[71,'T1|'],[72,'1|','no thumb'],[73,'|','only the E♭ key (right pinky)'],
  [74,'T23|123'],[75,'T23|123',EB],[76,'T123|12'],[77,'T123|1'],[78,'T123|3'],[79,'T123|'],[80,'T123|','G♯ key, left pinky'],[81,'T12|'],[82,'T1|1',BB],[83,'T1|'],[84,'1|','no thumb'],[85,'|','only the E♭ key (right pinky)'],
  [86,'T23|','advanced, high register'],[87,'T123|123','G♯ key (left pinky) and E♭ key (right pinky); advanced'],[88,'T12|12','advanced'],[89,'T13|1','advanced'],[90,'T13|3','advanced'],[91,'123|','no thumb; advanced'],[92,'23|','G♯ key, left pinky; no thumb; advanced'],[93,'T2|1','advanced']]);
 const R='register key';
 const cl=mk([
  [52,'T123|123','E key, a little finger (either hand)'],[53,'T123|123','F key, a little finger (either hand)'],[54,'T123|123','F♯ key, a little finger (either hand)'],[55,'T123|123'],[56,'T123|123','G♯ key, right little finger'],
  [57,'T123|12'],[58,'T123|1'],[59,'T123|2'],[60,'T123|'],[61,'T123|','C♯ key, left little finger'],[62,'T12|'],[63,'T12|','lowest right side key (E♭/B♭)'],[64,'T1|'],[65,'T|'],
  [66,'1|','thumb hole open'],[67,'|','no fingers'],[68,'|','side G♯ key (bottom of left index finger)'],[69,'|','A key (roll left index finger up)'],[70,'|',R+' and A key'],
  [71,'T123|123',R+' and E key (a little finger)'],[72,'T123|123',R+' and F key (a little finger)'],[73,'T123|123',R+' and F♯ key (a little finger)'],[74,'T123|123',R],[75,'T123|123',R+' and G♯ key (right little finger)'],
  [76,'T123|12',R],[77,'T123|1',R],[78,'T123|2',R],[79,'T123|',R],[80,'T123|',R+' and C♯ key (left little finger)'],[81,'T12|',R],[82,'T12|',R+' and lowest right side key (E♭/B♭)'],[83,'T1|',R],[84,'T|',R],
  [85,'T23|12',R],[86,'T23|1',R+' and G♯ key (right little finger)'],[87,'T23|1',R+', B/F♯ sliver key and G♯ key (right little finger)'],[88,'T23|',R+' and G♯ key (right little finger)'],[89,'T23|',R+', C♯ key (left little finger) and G♯ key (right little finger)'],[90,'T2|',R+' and G♯ key (right little finger)'],[91,'T2|12',R+' and G♯ key (right little finger)']]);
 const sx={},SX=[[58,'123|123','low B♭ key (left pinky) and low C key (right pinky)'],[59,'123|123','low B key (left pinky) and low C key (right pinky)'],[60,'123|123','low C key, right pinky'],[61,'123|123','low C♯ key (left pinky) and low C key (right pinky)'],[62,'123|123'],[63,'123|123','E♭ key, right pinky'],[64,'123|12'],[65,'123|1'],[66,'123|2'],[67,'123|'],[68,'123|','G♯ key, left pinky'],[69,'12|'],[70,'12|','right side B♭ key. Or left 1 with the bis key, or left 1 with right 1'],[71,'1|'],[72,'2|'],[73,'|','no fingers']];
 SX.forEach(([m,p,x])=>{sx[m]={...P(p),x:x||''};if(m>=62)sx[m+12]={...P('O'+p),x:x||''}});
 [[86,'palm D key'],[87,'palm D and E♭ keys'],[88,'palm D and E♭ keys, and the right side E key'],[89,'palm D, E♭ and F keys, and the right side E key']].forEach(([m,x])=>{sx[m]={...P('O|'),x}});
 return {
  flute:{n:'Flute',sf:'flute',off:0,k:'thumb',f:fl,cover:'B3 to A6',h:'From E♭ up, keep your right pinky on the E♭ key (not needed for D4 and D5).'},
  clarinet:{n:'Clarinet',sf:'clarinet',off:2,k:'thumb',f:cl,cover:'E3 to G6',h:'The left thumb covers the back hole and presses the register key.'},
  sax:{n:'Saxophone',sf:'alto_sax',off:9,k:'octave key',f:sx,cover:'B♭3 to F6',h:'Same on alto, tenor and bari.'}}})();
let ww=null,wwFk=null;
window.mbWW={WW,hold:async(sf,m)=>{cx();let p=SF[sf];if(!p)try{p=await loadSF(sf)}catch(e){}return holdStart(p||null,m)},play:(sf,s)=>noteSeq(sf,[[-1,s]],1.3,0).catch(()=>synth(hz(s),cx().currentTime+.05,1))};
function wwSVG(p){const c=(x,on)=>`<circle cx="${x}" cy="10" r="${on?5:4.4}" ${on?'fill="currentColor"':'fill="none" stroke="currentColor" stroke-opacity=".5" stroke-width="1.3"'}/>`;
  return `<svg viewBox="0 0 96 20" width="96" height="20" aria-hidden="true" focusable="false" style="display:block;margin:6px 0 2px;color:#2F6BFF">${p.l.map((v,i)=>c(6+i*12,v)).join('')}<path d="M54 3v14" stroke="currentColor" stroke-opacity=".35" stroke-width="1.2" stroke-linecap="round"/>${p.r.map((v,i)=>c(64+i*12,v)).join('')}</svg>`}
function wwSay(w,p,nm,o){const L=[p.l[0]?w.k:'',...[1,2,3].filter(i=>p.l[i]).map(String)].filter(Boolean),R=[1,2,3].filter(i=>p.r[i-1]);
  return `${nm}${o}: left hand ${L.join(', ')||'nothing'}; right hand ${R.join(', ')||'nothing'}${p.x?'; '+p.x:''}`}
function fqRunWW(){const w=WW[ww],raw=$('#fqn').value,h=$('#fqh'),out=$('#fqr');
  h.textContent=`Written pitch, like your music. Dots: left hand (${w.k}, 1 2 3), then right hand (1 2 3). Filled means press. ${w.h} Tap a card to hear it.`;
  const t=raw.toLowerCase().replace(/♭/g,'b').replace(/♯/g,'#').replace(/flat/g,'b').replace(/sharp/g,'#').replace(/\s+/g,''),m=t.match(/^([a-g])(#|b)?(\d)?$/);
  if(!t){out.innerHTML='';return}
  if(!m){out.innerHTML='<p class="mut">Type a note name like C, B♭3 or f sharp.</p>';return}
  const acc=m[2]=='#'?1:m[2]=='b'?-1:0,pc=NOTE_PC[m[1]]+acc,nm=m[1].toUpperCase()+(acc>0?'♯':acc<0?'♭':''),rows=[];
  for(const o of (m[3]!=null?[+m[3]]:[0,1,2,3,4,5,6,7])){const wr=12*(o+1)+pc,p=w.f[wr];
    if(p)rows.push(`<button class="fr" type="button" data-s="${wr-w.off}" data-sf="${w.sf}" aria-label="${esc(wwSay(w,p,nm,o))}"><b>${nm}<sub>${o}</sub></b>${wwSVG(p)}${p.x?`<span>${esc(p.x)}</span>`:''}</button>`)}
  out.innerHTML=rows.length?rows.join(''):`<p class="mut">${nm}${m[3]!=null?m[3]:''} is not in the ${w.n.toLowerCase()} chart yet. This chart covers ${w.cover}.</p>`}

/* ===== Fingering finder ===== */
$('#fqi').innerHTML='<optgroup label="Brass">'+Object.entries(FI).map(([k,f])=>`<option value="${k}">${f.n}</option>`).join('')+'</optgroup><optgroup label="Woodwinds">'+Object.entries(WW).map(([k,w])=>`<option value="w:${k}">${w.n}</option>`).join('')+'</optgroup>';
const FQ_TRY=['B♭','F♯','E♭3','C','A4','D'];
const FQ_TRY_W=['B♭4','F♯4','G4','A4','E4','B4'];
function fqChips(){const L=ww?FQ_TRY_W:FQ_TRY;$('#fqs').innerHTML='<span class="mut">Try</span>'+L.map(t=>`<button class="chip" type="button" data-t="${esc(t)}">${esc(t)}</button>`).join('')}
fqChips();
function fqRun(){if(ww){fqChipsOnce();fqRunWW();return}fqChipsOnce();const f=cfg(),raw=$('#fqn').value,h=$('#fqh'),out=$('#fqr');
  h.textContent=`Notes are written the way your ${FI[fk].n.toLowerCase()} reads them${f.off?' (not concert pitch)':''}. Click a result to hear it.`;
  const t=raw.toLowerCase().replace(/♭/g,'b').replace(/♯/g,'#').replace(/flat/g,'b').replace(/sharp/g,'#').replace(/\s+/g,''),m=t.match(/^([a-g])(#|b)?(\d)?$/);
  if(!t){out.innerHTML='';return}
  if(!m){out.innerHTML='<p class="mut">Type a note name like C, B♭3 or f sharp.</p>';return}
  const acc=m[2]=='#'?1:m[2]=='b'?-1:0,pc=NOTE_PC[m[1]]+acc,nm=m[1].toUpperCase()+(acc>0?'♯':acc<0?'♭':''),rows=[];
  for(const o of (m[3]!=null?[+m[3]]:[0,1,2,3,4,5,6,7])){const w=12*(o+1)+pc,snd=w-f.off;
    if(fingerFor(snd,f))rows.push(`<button class="fr" type="button" data-s="${snd}"><b>${nm}<sub>${o}</sub></b><span>${fingTxt(snd,f)}</span></button>`)}
  out.innerHTML=rows.length?rows.join(''):`<p class="mut">${nm}${m[3]!=null?m[3]:''} is outside the range of the ${FI[fk].n.toLowerCase()}. Try another octave.</p>`}
let chipsFor=null;function fqChipsOnce(){if(chipsFor!==!!ww){chipsFor=!!ww;fqChips()}}
function fqSync(){const s=$('#fqi');if(ww&&fk===wwFk){s.value='w:'+ww;fqRun();return}ww=null;if(s.value!=fk)s.value=fk;fqRun()}
window.fqSync=fqSync;
$('#fqn').oninput=fqRun;
$('#fqi').onchange=e=>{const v=e.target.value;if(v.slice(0,2)=='w:'){ww=v.slice(2);wwFk=fk;fqRun()}else{ww=null;setInst(v)}e.target.blur()};
$('#fqs').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;$('#fqn').value=b.dataset.t;fqRun();$('#fqn').focus()};
$('#fqr').onclick=async e=>{const b=e.target.closest('.fr');if(!b)return;const f=cfg(),snd=+b.dataset.s,sf=b.dataset.sf||f.sf||FI[fk].sf;cx();$$('#fqr .fr').forEach(x=>x.classList.toggle('on',x===b));
  try{await noteSeq(sf,[[-1,snd]],1.3,0)}catch(err){synth(hz(snd),cx().currentTime+.05,1)}};
$('#fqn').value='B♭';fqSync();

/* ===== Chord builder ===== */
const CQ=[['Major',[0,4,7],'1 3 5'],['Minor',[0,3,7],'1 ♭3 5'],['Dim',[0,3,6],'1 ♭3 ♭5'],['Aug',[0,4,8],'1 3 ♯5'],['Sus4',[0,5,7],'1 4 5'],['Maj7',[0,4,7,11],'1 3 5 7'],['Dom7',[0,4,7,10],'1 3 5 ♭7'],['Min7',[0,3,7,10],'1 ♭3 5 ♭7']];
const GEN={0:0,3:2,4:2,5:3,6:4,7:4,8:4,10:6,11:6},ROOTS=['C','D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
let cr=0,cq=0;
const rootPC=n=>NAT[LET.indexOf(n[0])]+(n[1]=='♯'?1:n[1]=='♭'?-1:0);
function spellChord(name,semis){const li=LET.indexOf(name[0]),rp=(rootPC(name)+120)%12;
  return semis.map(s=>{const L=(li+GEN[s])%7,d=(((rp+s-NAT[L])%12)+18)%12-6;return LET[L]+(d>0?'♯'.repeat(d):d<0?'♭'.repeat(-d):'')})}
$('#cbr').innerHTML=ROOTS.map((n,i)=>`<button class="pill sm" type="button" aria-pressed="${i==cr}" data-i="${i}">${n}</button>`).join('');
$('#cbq').innerHTML=CQ.map((q,i)=>`<button class="pill" type="button" aria-pressed="${i==cq}" data-i="${i}">${q[0]}</button>`).join('');
function keysSVG(mids){const lo=60,W=14,wh=[0,2,4,5,7,9,11];let w='',b='',x=0;
  for(let m=lo;m<lo+24;m++){const pc=m%12,on=mids.includes(m);
    if(wh.includes(pc)){w+=`<rect x="${x*20}" y="0" width="19" height="64" rx="3" class="${on?'k on':'k'}"/>`;x++}}
  x=0;for(let m=lo;m<lo+24;m++){const pc=m%12,on=mids.includes(m);
    if(wh.includes(pc)){x++;continue}
    b+=`<rect x="${x*20-6}" y="0" width="12" height="38" rx="2" class="${on?'bk on':'bk'}"/>`}
  return `<svg viewBox="0 0 ${W*20} 64" role="img" aria-label="Keyboard with the chord notes lit" preserveAspectRatio="xMidYMid meet">${w}${b}</svg>`}
function cbRender(){const name=ROOTS[cr],q=CQ[cq],ns=spellChord(name,q[1]),base=60+(rootPC(name)+120)%12,mids=q[1].map(s=>base+s);
  $('#cbn').innerHTML=`<span class="cbt">${name} ${q[0].toLowerCase()}</span>`+ns.map(n=>`<span class="cn">${n}</span>`).join('');
  $('#cbf').textContent='Built from: '+q[2];$('#cbk').innerHTML=keysSVG(mids);
  $$('#cbr .pill').forEach((b,i)=>b.setAttribute('aria-pressed',i==cr));$$('#cbq .pill').forEach((b,i)=>b.setAttribute('aria-pressed',i==cq));return mids}
$('#cbr').onclick=e=>{const b=e.target.closest('.pill');if(b){cr=+b.dataset.i;cbRender()}};
$('#cbq').onclick=e=>{const b=e.target.closest('.pill');if(b){cq=+b.dataset.i;cbRender()}};
$('#cbp').onclick=async()=>{const mids=cbRender(),c=cx();$('#cbs').textContent='';
  let p=SF.acoustic_grand_piano;if(!p){$('#cbs').textContent='Loading piano…';p=await loadSF('acoustic_grand_piano');$('#cbs').textContent=''}
  const t0=c.currentTime+.08,step=.26;
  mids.forEach((m,i)=>{const t=t0+i*step;if(p)p.play(m,t,{duration:.9,gain:1.5});else synth(hz(m),t,.9)});
  const tc=t0+mids.length*step+.12;mids.forEach(m=>{if(p)p.play(m,tc,{duration:2.2,gain:1.2});else synth(hz(m),tc,1.6)})};
cbRender();

/* ===== Quick flashcards ===== */
const SIGKEYS=['C','G','D','A','E','F','Bb','Eb','Ab','Db'],REL={C:'A',G:'E',D:'B',A:'F♯',E:'C♯',F:'D',Bb:'G',Eb:'C',Ab:'F',Db:'B♭'};
const STAT=[['What does allegro mean?','Fast and lively'],['Adagio?','Slow and stately'],['Andante?','A comfortable walking pace'],['Moderato?','A moderate speed'],['Forte (f)?','Loud'],['Piano (p)?','Soft'],['Mezzo forte (mf)?','Medium loud'],['Crescendo?','Gradually get louder'],['Diminuendo?','Gradually get softer'],['Ritardando (rit.)?','Gradually slow down'],['Staccato?','Short and detached'],['Legato?','Smooth and connected'],['Fermata?','Hold longer than written'],['D.C. al Fine?','Go back to the start, then stop at Fine'],['Accent mark (>)?','Play that note with a stronger attack'],['Sforzando (sfz)?','A sudden, strong accent'],['What are enharmonic notes?','Same pitch, two names, like C♯ and D♭'],['What is the tonic?','The home note, 1st note of the scale'],['What is the dominant?','The 5th note of the scale'],['How many half steps in a perfect 5th?','7'],['Major scale pattern?','W W H W W W H'],['What is a tritone?','Three whole steps, 6 half steps']];
function genCard(){const k=P(SIGKEYS),ki=keyInfo(MAJ.indexOf(k),0),n=fm(k);
  return R(2)?['Key signature of '+n+' major?',(ki.n?ki.n+(ki.sharp?' sharp':' flat')+(ki.n>1?'s':''):'No sharps or flats')]:['Relative minor of '+n+' major?',REL[k]+' minor']}
let deck=[],di=0,dscore=0,flipped=false;
function fcDeal(){deck=SH(STAT).slice(0,8).concat([genCard(),genCard()]);deck=SH(deck);di=0;dscore=0;fcShow()}
function fcShow(){const fc=$('#fcd');flipped=false;fc.classList.remove('turned');$('#fcm1').disabled=$('#fcg').disabled=true;
  if(di>=deck.length){$('#fcq').textContent=`You got ${dscore} of ${deck.length}`;$('#fca').textContent='';fc.querySelector('em').textContent='tap for a new round';fc.classList.add('done');$('#fcc').textContent='Done';return}
  fc.classList.remove('done');fc.querySelector('em').textContent='tap to flip';$('#fcq').textContent=deck[di][0];$('#fca').textContent=deck[di][1];$('#fcc').textContent=(di+1)+' / '+deck.length}
$('#fcd').onclick=()=>{if(di>=deck.length)return fcDeal();flipped=!flipped;$('#fcd').classList.toggle('turned',flipped);$('#fcm1').disabled=$('#fcg').disabled=!flipped};
$('#fcg').onclick=()=>{dscore++;di++;fcShow()};$('#fcm1').onclick=()=>{di++;fcShow()};
fcDeal();

/* ===== Today's warm-up ===== */
const dt=new Date(),dk=d=>d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(),today=dk(dt),doy=Math.floor((dt-new Date(dt.getFullYear(),0,0))/864e5),SOTD=['C','F','B♭','E♭','A♭','G','D'][doy%7];
const WI=['Tune to concert B♭ (Quick pitch is right there)','Long tones: four notes, eight counts each',SOTD+' major scale, slow first, then up to tempo','Articulation: slur a short phrase, then tongue it','Play something you love'];
const lj=(k,d)=>{try{return JSON.parse(ls(k)||d)}catch(e){return JSON.parse(d)}};
let wdone=lj('mb-warm-'+today,'[]');
function streak(){const days=lj('mb-warm-days','[]');let n=0,d=new Date();if(!days.includes(dk(d)))d.setDate(d.getDate()-1);while(days.includes(dk(d))){n++;d.setDate(d.getDate()-1)}return n}
function wRender(){const n=wdone.filter(Boolean).length;
  $('#wl').innerHTML=WI.map((t,i)=>`<li><label class="wi"><input type="checkbox" data-i="${i}"${wdone[i]?' checked':''}><span class="bx2"></span><span>${t}</span></label></li>`).join('');
  $('#wb').style.width=(n/WI.length*100)+'%';
  const s=streak(),st=$('#wst');st.hidden=s<1;st.textContent=s+(s==1?' day':' days')+' in a row';
  $('#wn').textContent=n==WI.length?'That is a real warm-up. Go play something.':n?`${n} of ${WI.length} done, keep going`:'Five small things. Takes about ten minutes.'}
$('#wl').onchange=e=>{const c=e.target.closest('input');if(!c)return;wdone[+c.dataset.i]=c.checked;ls('mb-warm-'+today,JSON.stringify(wdone));
  const all=WI.every((_,i)=>wdone[i]),days=lj('mb-warm-days','[]'),has=days.includes(today);
  if(all&&!has){days.push(today);ls('mb-warm-days',JSON.stringify(days.slice(-60)))}
  else if(!all&&has){ls('mb-warm-days',JSON.stringify(days.filter(d=>d!=today)))}
  wRender()};
wRender();

/* ===== little touches ===== */
const qn=document.getElementById('mqn');if(qn&&typeof QAL!=='undefined')qn.textContent=QAL.length;
document.addEventListener('pointermove',e=>{const b=e.target.closest&&e.target.closest('.bx,.post');if(!b)return;const r=b.getBoundingClientRect();b.style.setProperty('--mx',(e.clientX-r.left)+'px');b.style.setProperty('--my',(e.clientY-r.top)+'px')},{passive:true});
/* the side bar lights up for the section you are in */
const links=$$('.tabs a[href^="#"]:not(.brand)'),map={};links.forEach(a=>map[a.getAttribute('href').slice(1)]=a);
if('IntersectionObserver' in window){const so=new IntersectionObserver(es=>{es.forEach(x=>{if(x.isIntersecting){links.forEach(a=>a.classList.remove('on'));const a=map[x.target.id];if(a)a.classList.add('on')}})},{rootMargin:'-25% 0px -60% 0px'});
  Object.keys(map).forEach(id=>{const el=document.getElementById(id);if(el)so.observe(el)})}
})();

window.MB_OK=true;
