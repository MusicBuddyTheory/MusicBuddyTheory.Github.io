/* Music Buddy Theory: metronome upgrade (v2)
   1. - and + buttons beside the BPM number (tap = 1 BPM, hold = fast repeat)
   2. "Beats per bar" now shows time signatures (2/4, 3/4, 4/4, 5/4, 6/4, 6/8)
   3. A dial icon beside the "Metronome" title, and the big BPM number, open a keypad popup
      with digits, CL, backspace, TAP tempo and OK
   v2: waits for the page to finish loading, so it works wherever the script tag is placed. */
(function(){
  function start(){
  var $=function(s){return document.querySelector(s)};
  var bpm=$('#bpm');
  if(!bpm||document.getElementById('mplNum'))return;
  var MIN=20,MAX=300;
  bpm.min=MIN;bpm.max=MAX;

  function clamp(v){return Math.max(MIN,Math.min(MAX,Math.round(v)))}
  function setBpm(v){
    bpm.value=clamp(v);
    bpm.dispatchEvent(new Event('input',{bubbles:true}));
  }
  function term(v){
    return v<40?'Grave':v<60?'Largo':v<76?'Adagio':v<108?'Andante':v<120?'Moderato':v<156?'Allegro':v<176?'Vivace':'Presto';
  }

  /* ---------- 1. - [number] + row ---------- */
  var oldLab=document.querySelector('label[for="bpm"]');
  if(oldLab)oldLab.style.display='none';

  var row=document.createElement('div');
  row.className='mpl-row';
  row.innerHTML=
    '<button type="button" class="mpl-step" id="mplMinus" aria-label="Slower, minus 1 BPM">\u2212</button>'+
    '<div class="mpl-mid">'+
      '<span class="mpl-term" id="mplTerm"></span>'+
      '<button type="button" class="mpl-num" id="mplNum" aria-label="Type an exact tempo"></button>'+
      '<span class="mpl-unit">BPM</span>'+
    '</div>'+
    '<button type="button" class="mpl-step" id="mplPlus" aria-label="Faster, plus 1 BPM">+</button>';
  bpm.parentNode.insertBefore(row,bpm);

  var num=$('#mplNum'),trm=$('#mplTerm');
  function sync(){
    var v=+bpm.value;
    num.textContent=v;
    trm.textContent=term(v);
    var old=$('#bpmv');if(old)old.textContent=v;
  }
  bpm.addEventListener('input',sync);
  sync();

  function holdable(btn,delta){
    var t1=0,t2=0;
    function stop(){clearTimeout(t1);clearInterval(t2);t1=t2=0}
    btn.addEventListener('pointerdown',function(e){
      e.preventDefault();
      setBpm(+bpm.value+delta);
      t1=setTimeout(function(){t2=setInterval(function(){setBpm(+bpm.value+delta)},70)},420);
    });
    ['pointerup','pointerleave','pointercancel'].forEach(function(n){btn.addEventListener(n,stop)});
    btn.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();setBpm(+bpm.value+delta)}});
    btn.addEventListener('contextmenu',function(e){e.preventDefault()});
  }
  holdable($('#mplMinus'),-1);
  holdable($('#mplPlus'),1);

  /* ---------- 2. time signatures ---------- */
  var bpb=$('#bpb');
  if(bpb){
    var cur=+bpb.value||4;
    var SIGS=[['2/4',2],['3/4',3],['4/4',4],['5/4',5],['6/4',6],['6/8',6]];
    bpb.innerHTML=SIGS.map(function(s){return '<option value="'+s[1]+'">'+s[0]+'</option>'}).join('');
    var idx=SIGS.findIndex(function(s){return s[1]===cur&&s[0]!=='6/8'});
    bpb.selectedIndex=idx<0?2:idx;
    var lab=document.querySelector('label[for="bpb"]');
    if(lab&&lab.firstChild&&lab.firstChild.nodeType===3)lab.firstChild.nodeValue='Time signature';
  }

  /* ---------- 3. dial icon beside the "Metronome" title ---------- */
  var ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+
    '<rect x="5" y="2.5" width="14" height="19" rx="3"/>'+
    '<circle cx="9" cy="8" r=".9" fill="currentColor"/><circle cx="12" cy="8" r=".9" fill="currentColor"/><circle cx="15" cy="8" r=".9" fill="currentColor"/>'+
    '<circle cx="9" cy="12" r=".9" fill="currentColor"/><circle cx="12" cy="12" r=".9" fill="currentColor"/><circle cx="15" cy="12" r=".9" fill="currentColor"/>'+
    '<circle cx="9" cy="16" r=".9" fill="currentColor"/><circle cx="12" cy="16" r=".9" fill="currentColor"/><circle cx="15" cy="16" r=".9" fill="currentColor"/></svg>';
  var dial=document.createElement('button');
  dial.type='button';dial.className='mpl-dial';dial.id='mplDial';
  dial.setAttribute('aria-label','Open the tempo keypad');
  dial.innerHTML=ICON;
  var head=Array.prototype.slice.call(document.querySelectorAll('b,h2,h3,h4')).filter(function(e){
    return e.children.length===0&&e.textContent.trim()==='Metronome';
  })[0];
  if(head)head.insertAdjacentElement('afterend',dial);
  else row.appendChild(dial);

  /* ---------- 4. keypad popup ---------- */
  var ov=document.createElement('div');
  ov.className='mpl-ov';
  var keys='';
  [1,2,3,4,5,6,7,8,9].forEach(function(n){keys+='<button type="button" data-k="'+n+'">'+n+'</button>'});
  keys+='<button type="button" class="fn" data-k="back" aria-label="Backspace">\u232B</button>'+
        '<button type="button" data-k="0">0</button>'+
        '<button type="button" class="fn" data-k="cl">CL</button>';
  ov.innerHTML=
    '<div class="mpl-pad" role="dialog" aria-modal="true" aria-label="Set the tempo">'+
      '<button type="button" class="mpl-x" data-k="close" aria-label="Close">\u00D7</button>'+
      '<div class="mpl-disp" id="mplDisp">0</div>'+
      '<div class="mpl-hint">'+MIN+' TO '+MAX+' BPM</div>'+
      '<div class="mpl-keys">'+keys+'</div>'+
      '<button type="button" class="mpl-wide" data-k="tap">TAP</button>'+
      '<button type="button" class="mpl-wide ok" data-k="ok">OK</button>'+
    '</div>';
  document.body.appendChild(ov);

  var disp=$('#mplDisp'),buf='',fresh=true,taps=[];
  function show(){disp.textContent=buf||'0'}
  function open(){buf=String(bpm.value);fresh=true;taps=[];show();ov.classList.add('on');
    var ok=ov.querySelector('[data-k="ok"]');if(ok)ok.focus()}
  function close(){ov.classList.remove('on');if(dial.focus)dial.focus()}
  function digit(d){if(fresh){buf='';fresh=false}if(buf.length<3)buf+=d;show()}
  function tap(){
    var now=performance.now();
    if(taps.length&&now-taps[taps.length-1]>2000)taps=[];
    taps.push(now);taps=taps.slice(-6);
    if(taps.length>=2){
      var avg=(taps[taps.length-1]-taps[0])/(taps.length-1);
      buf=String(clamp(60000/avg));fresh=true;show();
    }
  }
  function apply(){
    var v=parseInt(buf,10);
    if(!isNaN(v))setBpm(v);
    close();
  }
  ov.addEventListener('click',function(e){
    if(e.target===ov)return close();
    var b=e.target.closest('[data-k]');if(!b)return;
    var k=b.getAttribute('data-k');
    if(k==='close')close();
    else if(k==='ok')apply();
    else if(k==='cl'){buf='';fresh=false;show()}
    else if(k==='back'){if(fresh){buf='';fresh=false}buf=buf.slice(0,-1);show()}
    else if(k==='tap')tap();
    else digit(k);
  });
  document.addEventListener('keydown',function(e){
    if(!ov.classList.contains('on'))return;
    if(e.key==='Escape')close();
    else if(/^[0-9]$/.test(e.key))digit(e.key);
    else if(e.key==='Backspace'){buf=buf.slice(0,-1);fresh=false;show()}
    else if(e.key==='Enter'){e.preventDefault();apply()}
  });
  dial.addEventListener('click',open);
  num.addEventListener('click',open);
  }
  /* wait until the whole page and app.js are ready */
  if(document.readyState==='complete')start();
  else window.addEventListener('load',start);
})();
