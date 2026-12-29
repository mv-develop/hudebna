// Keep the generated exercise (including audio and shuffled choices) for both directions.
const Study=(()=>{
  let items=[],cursor=-1,pinned=null,finished=false
  const levelNames=['Lehká','Střední','Těžší']
  const range=[
    ['Jeden tón od malého [g] po [g²]','Dva tóny po sobě, blízko u sebe','Dva tóny po sobě, daleko od sebe'],
    ['Pět not od [c¹] po [g¹]','Noty od [c¹] po [c²]','Celá osnova od [c¹] po [g²]'],
    ['Od malého [g] po [d¹]','Horní noty od [c²] po [c³]','Všechny noty od malého [g] po [c³]'],
    ['Celá, půlová a čtvrťová','Navíc osminová a šestnáctinová','Navíc noty a pomlky s tečkou'],
    ['Takty 2/4, 3/4 a 4/4','Navíc takt 6/8','Všechny takty a repetice'],
    ['Pomalu, tři nebo čtyři údery','Pomalu, čtyři nebo pět úderů','Rychleji, pět nebo šest úderů'],
    ['Půltóny a celé tóny na klaviatuře','Křížek, béčko, odrážka a názvy tónů','Všechno dohromady'],
    ['[C dur], [G dur] a [F dur]','Navíc [D dur] a [B dur]','Všech 15 durových stupnic'],
    ['Akordy od bílých kláves, můžeš si je pustit i po tónech','Akordy i od černých kláves, můžeš si je pustit i po tónech','Akordy i od černých kláves, zazní jen najednou'],
    ['Durové souzvuky, tóny si můžeš pustit i po jednom','Durové i mollové, tóny si můžeš pustit i po jednom','Všechny souzvuky, tóny zazní jen najednou'],
    ['Dva tóny, můžeš si je pustit i po jednom','Tři tóny, můžeš si je pustit i po jednom','Dva nebo tři tóny, zazní jen najednou'],
    ['Melodie daleko od sebe, můžeš si je pustit zvlášť','Melodie blíž u sebe, pomalu','Melodie blíž u sebe, rychleji'],
    ['Tři tóny','Čtyři tóny','Čtyři nebo pět tónů, některé delší'],
    ['Tři tóny, začínáš výš','Tři tóny, začínáš výš nebo níž','Čtyři tóny od různých kláves'],
    ['Šest značek od pp po ff','Zesilování, zeslabování a způsob hry','Všechno dohromady'],
    ['Pět odlišných temp','Sedm temp','Všech devět temp'],
    ['Pěvecké hlasy','Názvy seskupení','Hlasy i seskupení']
  ]
  // Other lessons describe each kind of question separately.
  const instructions={
    10:'Zazní souzvuk. Zazpívej tóny, které jsou v zadání, jeden po druhém. Každý chvíli drž. Jiná oktáva nevadí.',
    11:'Zazní dvě melodie najednou. Zazpívej jen tu ze zadání a každý tón chvíli drž. Jiná oktáva nevadí.',
    12:'Poslechni si celou melodii a zazpívej ji zpaměti. Každý tón chvíli drž. Jiná oktáva nevadí.',
    13:'Zazní melodie a po pauze jeden nový tón. Zazpívej stejnou melodii tak, aby začínala tím novým tónem.'
  }
  function begin(){
    items=[];cursor=-1;pinned=null;finished=false;round=0;q=null
  }
  const automatic=()=>Math.min(2,Math.floor(S.marks[idx].ok/2))
  function stop(){
    clearTimeout(timer);Guide.unlock();Chords.stop();Rhythm.stop();Sing.stop();silence()
  }
  function start(move=false){
    if(idx===17&&!items.length)items=exam.map(i=>Tasks.next(i,2,true))
    if(cursor===-1) go(0,move)
    else if(idx===5&&!locked) Rhythm.draw()
    else if(q?.sing&&!locked) draw(false)
  }
  function setLevel(n){
    pinned=n
    const level=n??automatic()
    if(q.level===level&&!q.solved){
      $('#levels').innerHTML=levels()
      return
    }
    go(items.length)
  }
  function levels(){
    const buttons=levelNames.map((name,j)=>'<button aria-pressed="'+(q.level===j)+'" onclick="Study.setLevel('+j+')">'+name+'</button>').join('')
    return '<div class="levelRow"><span>Obtížnost</span><div role="group" aria-label="Obtížnost">'+buttons+'</div></div>'+
      '<div class="levelWhy"><span>'+Noty.text(range[idx][q.level])+'</span>'+
      (pinned===null?'<small>Mění se sama podle toho, jak ti to jde</small>':btn('Přepínat automaticky','Study.setLevel(null)','plain'))+'</div>'
  }
  function go(n,move=true){
    if(finished||n<0||n>items.length)return
    if(idx===17&&n===items.length){summary();return}
    stop()
    round=n+1
    if(n===items.length)items.push(Tasks.next(idx,pinned??automatic()))
    cursor=n;q=items[n]
    draw(move)
  }
  function step(dir){
    if(cursor===0&&dir<0){stop();draw(false);return Guide.show(0)}
    go(cursor+dir)
  }
  function nav(){
    let next=idx===17&&round===10?'Přehled otázek':cursor+1<items.length?'Další':q.solved?'Další úloha':'Přeskočit'
    const prev=cursor?'Předchozí':idx===17?'Zpět k zadání':'Zpět k výkladu'
    const skipped=items.findIndex((x,n)=>n<cursor&&!x.solved)
    return '<nav class="stepNav" aria-label="Pohyb mezi úlohami">'+btn(prev,'Study.step(-1)')+btn(next,'Study.step(1)')+'</nav>'+
      (skipped<0?'':btn('Vrátit se k nevyřešené úloze '+(skipped+1),'Study.go('+skipped+')','plain'))
  }
  function draw(move){
    const {i,t,visual,audio,opts,extra}=q, examMode=idx===17
    locked=!!q.solved
    const m=S.marks[idx]
    const head=examMode?HDU.taskHead('Otázka',round,10,HDU.area(i),j=>items[j].solved,10,cursor):
      HDU.taskHead('Úloha',round,0,done(idx)?'✓ Lekce splněna':'Správně '+m.ok+' z 5',j=>done(idx)||j<m.ok,5)
    const listen=audio.length&&i!==5?'<div class="replay">'+btn('▶ Přehrát','sound(q.audio)','go')+extra+'</div>':''
    let work=''
    if(locked){
      work='<div class="past">Už jsi odpověděla.'+(i===5||q.sing?'':' Tvoje volba · '+q.chosen)+'</div>'+(examMode?'':Help.coach(q))
    }else{
      const choices=i===5||q.sing?'':opts.map((x,j)=>btn(x,'answer('+j+')')).join('')
      work=(q.sing?'<div id="singTest"></div>'+(i===12&&q.level===2?'<p class="doThis">Mikrofon hodnotí jen výšku tónů. Rytmus si porovnej s přehrávkou.</p>':''):'')+'<div id=coach>'+(examMode?'':Help.coach(q,q.tried))+'</div>'+
        (q.sing?'<details class="tip"><summary>Zpívám bez mikrofonu</summary><p>Zazpívej odpověď nahlas. Potom si pusť řešení a porovnej ji.</p>'+btn('▶ Přehrát řešení','Study.solution()')+' '+btn('Zazpívala jsem to správně','Study.sung()')+'</details>':'')+
        '<div class=choices id=answers>'+choices+'</div><div id=feedback role=status></div>'
    }
    $('#test').innerHTML=(examMode?'':'<div id="levels">'+levels()+'</div>')+
      head+'<h2>'+t.replace(/(<span class="pitch-name">[^<]*<\/span>)([?.,])/g,'<span class="together">$1$2</span>')+'</h2>'+
      (examMode||locked||!(q.how??instructions[i])?'':'<p class="doThis">'+Noty.text(q.how??instructions[i])+'</p>')+
      (locked&&i===5?'':visual)+listen+(i===8&&q.tried&&!examMode?Help.contrast(q):'')+work+nav()
    if(i===5&&!locked) Rhythm.draw()
    if(q.sing&&!locked) Sing.mount('#singTest',q.sing,q.names.map(Noty.text),finishSinging)
    if(move) $('#test').scrollIntoView({block:'start'})
  }
  // The microphone heard every wanted tone, or the learner compared her own singing.
  function finishSinging(first=q.sing.length){
    if(locked||!q?.sing) return
    q.first=first
    answer(0)
  }
  function solution(){sound(q.sing.map((n,j)=>[n,j*.72]))}
  function complete(){
    stop();locked=true
    const pending=items.findIndex(x=>!x.solved)
    $('#test').innerHTML='<h2>Lekce splněna</h2><p>'+Noty.text(Guide.reflect[idx])+'</p>'+
      '<div class="choices">'+btn('Vyzkoušet ústně','Guide.show(2)','go')+
      btn('Dál procvičovat','Study.go('+items.length+')')+'</div>'+
      (pending<0?'':btn('Vrátit se k přeskočené úloze '+(pending+1),'Study.go('+pending+')','plain'))+
      btn('Prohlédnout poslední úlohu','Study.go('+cursor+')','plain')
  }
  function summary(){
    stop();locked=true
    const left=items.filter(x=>!x.solved).length
    if(!left){finish();return}
    $('#test').innerHTML='<h2>Zbývá doplnit odpovědi</h2><p>Odpověděla jsi na '+(items.length-left)+' z 10 otázek. Vyber si otázku, ke které se chceš vrátit. Přeskočená otázka nezíská bod.</p>'+
      '<div class="examSteps">'+items.map((x,n)=>btn((n+1)+'. '+L[x.i][0]+'<small>'+(x.solved?'Odpovězeno':'Doplnit')+'</small>','Study.go('+n+')',x.solved?'':'todo')).join('')+'</div>'+
      '<nav class="stepNav">'+btn('Zpět','Study.go('+cursor+')')+btn('Dokončit i bez odpovědí','Study.finish()')+'</nav>'
    $('#test').scrollIntoView({block:'start'})
  }
  function finish(){
    if(finished||idx!==17)return
    stop();finished=true;locked=true
    miss=items.filter(x=>!x.right)
    score=items.length-miss.length
    const m=S.marks[17]
    m.done=score>=8||m.done;m.ok=m.done?5:Math.max(m.ok,Math.floor(score/2));save()
    $('#test').innerHTML=examResult()
    $('#test').scrollIntoView({block:'start'})
  }
  function answer(j){
    if(locked||finished||!q||q.solved)return
    locked=true;Guide.lock();Chords.stop();Rhythm.stop();Sing.stop()
    if(q.i!==5)silence()
    S.log[day()]??=remain()
    const right=q.opts[j]===q.ans,m=S.marks[idx],examMode=idx===17
    const completed=!examMode&&right&&!m.done&&m.ok===4
    q.tried=true;q.right=right;q.chosen=q.opts[j];q.solved=right||examMode
    if(q.i===5)q.rhythmError=Rhythm.message()
    if(right&&!examMode&&!m.done){
      m.ok++;if(completed)m.done=true
    }
    const detail=right?(q.sing&&q.first<q.sing.length&&q.sing.length>1?'✓ Správně! Napoprvé '+q.first+' z '+q.sing.length+' tónů.':''):q.i===5?q.rhythmError:examMode?'Správně je <b>'+q.ans+'</b>.':'Zkus to ještě jednou s nápovědou.'
    $('#answers').hidden=true
    $('#coach').hidden=true
    const feedback=$('#feedback')
    feedback.className=right?'ok':'warn'
    feedback.innerHTML=detail||(right?'✓ Správně!':'Rytmus nesedí.')
    feedback.scrollIntoView({block:'nearest'})
    save()
    timer=setTimeout(()=>{
      Guide.unlock()
      if(completed){complete();return}
      if(examMode&&items.every(x=>x.solved)){finish();return}
      if(!q.solved){draw(false);return}
      if(examMode&&round===10){summary();return}
      go(cursor+1)
    },detail?feedbackTime.detail:feedbackTime.simple)
  }
  return {begin,start,go,step,answer,setLevel,finish,solution,sung:()=>finishSinging()}
})()
