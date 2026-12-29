// Keep the generated exercise (including audio and shuffled choices) for both directions.
const Study=(()=>{
  let items=[],again=[],cursor=-1,pinned=null,finished=false
  const levelNames=['Lehká','Střední','Těžší']
  const range=[
    ['Tóny uprostřed, od malého [a] po [c²]','Širší rozsah, od malého [g] po [g²]','Krajní tóny, přenes si je do své polohy'],
    ['Pět not od [c¹] po [g¹], vybíráš z možností','Noty od [c¹] po [c²], odpovídáš nahlas','Celá osnova od [c¹] po [g²], odpovídáš nahlas'],
    ['Od malého [g] po [d¹], vybíráš z možností','Horní noty od [c²] po [c³], odpovídáš nahlas','Všechny noty od malého [g] po [c³], odpovídáš nahlas'],
    ['Noty a pomlky bez tečky, vybíráš z možností','Noty a pomlky bez tečky, odpovídáš nahlas','I s tečkou, odpovídáš nahlas'],
    ['Takty 2/4, 3/4 a 4/4, vybíráš z možností','Navíc takt 6/8, odpovídáš nahlas','Všechny takty a repetice, odpovídáš nahlas'],
    ['Pomalu, tři nebo čtyři údery','Pomalu, čtyři nebo pět úderů','Rychleji, pět nebo šest úderů'],
    ['Posuvky a názvy tónů, vybíráš z možností','Nejčastější názvy, odpovídáš nahlas','I [eis], [his], [ces] a [fes], odpovídáš nahlas'],
    ['[C dur], [G dur] a [F dur], vybíráš z možností','Stupnice do tří křížků a tří béček, odpovídáš nahlas','Všech 15 durových stupnic, odpovídáš nahlas'],
    ['Akordy od bílých kláves, můžeš si je pustit i po tónech','Akordy i od černých kláves, můžeš si je pustit i po tónech','Akordy i od černých kláves, zazní jen najednou'],
    ['Dva tóny, nebo durový akord','Dva tóny, nebo durový či mollový akord','Všechny druhy souzvuků'],
    ['Dva tóny','Tři tóny','Dva nebo tři tóny, všechny druhy souzvuků'],
    ['Melodie daleko od sebe, pomalu','Melodie blíž u sebe','Melodie blíž u sebe, rychleji'],
    ['Tři tóny','Čtyři tóny','Čtyři nebo pět tónů i s rytmem, porovnáš se s nahrávkou'],
    ['Uslyšíš písničku i nový tón','Uslyšíš písničku i nový tón, větší posun','Uslyšíš jen nový tón'],
    ['Šest značek od pp po ff, vybíráš z možností','Zesilování, zeslabování a způsob hry, odpovídáš nahlas','Všechno dohromady, odpovídáš nahlas'],
    ['Pět odlišných temp, vybíráš z možností','Sedm temp, odpovídáš nahlas','Všech devět temp, odpovídáš nahlas'],
    ['Pěvecké hlasy, vybíráš z možností','Názvy seskupení, odpovídáš nahlas','Hlasy i seskupení, odpovídáš nahlas']
  ]
  // Other lessons describe each kind of question separately.
  const instructions={
    10:'Zazní souzvuk. Zazpívej tóny, které jsou v zadání, jeden po druhém. Každý chvíli drž. Jiná oktáva nevadí.',
    11:'Zazní dvě melodie najednou. Zazpívej jen tu ze zadání a každý tón chvíli drž. Jiná oktáva nevadí.',
    12:'Poslechni si celou melodii a zazpívej ji zpaměti. Každý tón chvíli drž. Jiná oktáva nevadí.'
  }
  function begin(){
    items=[];again=[];cursor=-1;pinned=null;finished=false;round=0;q=null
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
    if(n===items.length){
      // A question the learner did not know returns after a while.
      const due=again.findIndex(r=>r.at<=n)
      items.push(due<0?Tasks.next(idx,pinned??automatic()):again.splice(due,1)[0].task)
    }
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
      done(idx)?HDU.taskHead('✓ Lekce splněna','',0,'Procvičuješ navíc',()=>true,5):
      HDU.taskHead('Správně',m.ok,5,'Ještě '+(5-m.ok)+' a máš splněno',j=>j<m.ok,5)
    const replay=(audio.length&&i!==5?btn('▶ Přehrát',i===13?'Songs.ask(q.audio)':'sound(q.audio)','go'):'')+(examMode&&!q.sing?'':extra)+(q.tried&&!examMode?q.help:'')
    const listen=replay?'<div class="replay">'+replay+'</div>':''
    let work=''
    if(locked){
      work='<div class="past">Už jsi odpověděla.'+(i===5||q.sing?'':' '+(q.say?'':'Tvoje volba · ')+q.chosen)+'</div>'+(examMode?'':Help.coach(q))
    }else if(q.say){
      work=(q.open?revealed():'<div class="say"><p>'+(q.audio.length?'Zazpívej ji nahlas, potom se porovnej s nahrávkou.':'Odpověz nahlas, jako u zkoušky. Potom si ukaž odpověď.')+'</p>'+
        btn(q.audio.length?'▶ Porovnat s nahrávkou':'Ukázat odpověď','Study.reveal()','go')+'</div>')+
        '<div id=coach>'+(examMode||q.open?'':Help.coach(q))+'</div><div id=answers hidden></div><div id=feedback role=status></div>'
    }else{
      const choices=i===5||q.sing?'':opts.map((x,j)=>btn(x,'answer('+j+')')).join('')
      work=(q.sing?'<div id="singTest"></div>'+(q.help&&!q.tried&&!examMode?'<div id="afterMiss" class="replay" hidden>'+q.help+'</div>':''):'')+'<div id=coach>'+(examMode?'':Help.coach(q,q.tried))+'</div>'+
        (q.sing?'<details class="tip"><summary>Ohodnotit se bez mikrofonu</summary><p>Zazpívej odpověď nahlas. Potom si pusť řešení a porovnej ji.</p>'+btn('▶ Přehrát řešení','Study.solution()')+' '+btn('Zazpívala jsem to správně','Study.rate(true)')+' '+btn('Nepovedlo se','Study.rate(false)')+'</details>':'')+
        '<div class=choices id=answers>'+choices+'</div><div id=feedback role=status></div>'
    }
    $('#test').innerHTML=(examMode?'':'<div id="levels">'+levels()+'</div>')+
      head+'<h2>'+t.replace(/(<span class="pitch-name">[^<]*<\/span>)([?.,])/g,'<span class="together">$1$2</span>')+'</h2>'+
      (examMode||locked||!(q.how??instructions[i])?'':'<p class="doThis">'+Noty.text(q.how??instructions[i])+'</p>')+
      (locked&&i===5?'':visual)+listen+(i===8&&q.tried&&!examMode?Help.contrast(q):'')+work+nav()
    if(i===5&&!locked) Rhythm.draw()
    if(q.sing&&!locked) Sing.mount('#singTest',q.sing,q.names.map(Noty.text),{done:finishSinging,missed,quick:q.quick})
    if(move) $('#test').scrollIntoView({block:'start'})
  }
  // The microphone heard every wanted tone, or the learner compared her own singing.
  function finishSinging(first=q.sing.length){
    if(locked||!q?.sing) return
    q.first=first
    answer(0)
  }
  // A wrong tone makes the helping buttons available.
  function missed(){
    if(idx===17) return
    q.tried=true
    if($('#afterMiss')) $('#afterMiss').hidden=false
  }
  const melody=()=>q.melody??q.sing.map((n,j)=>[n,j*.72])
  function solution(){sound(melody())}
  function revealed(){
    return '<div class="say"><b>Správná odpověď</b><div class="answer">'+Noty.text(q.say)+'</div>'+(q.audio.length?'<div class="replay">'+btn('▶ Pustit znovu','Study.solution()')+'</div>':'<p>'+Noty.text(q.why)+'</p>')+
      '<p><b>'+(q.audio.length?'Zazpívala jsi ji stejně?':'Věděla jsi to?')+'</b></p><div class="choices">'+btn('Ano','Study.rate(true)','go')+btn('Ne','Study.rate(false)')+'</div></div>'
  }
  function reveal(){
    if(locked||!q?.say) return
    q.open=true
    draw(false)
    if(q.audio.length) solution()
  }
  // The learner judges her own answer.
  function rate(right){
    if(locked||!(q?.say||q?.sing)) return
    if(right){q.sing?finishSinging():answer(0);return}
    if(q.say||idx===17){answer(-1);return}
    q.tried=true
    Sing.stop();silence()
    draw(false)
  }
  function complete(){
    stop();locked=true
    const pending=items.findIndex(x=>!x.solved)
    $('#test').innerHTML='<h2>Lekce splněna</h2><p>'+Noty.text(Guide.reflect[idx])+'</p>'+
      '<div class="choices">'+btn('Vyzkoušet ústně','Guide.show(2)','go')+
      btn('Dál procvičovat','Study.go('+items.length+')')+'</div>'+
      (pending<0?'':btn('Vrátit se k přeskočené úloze','Study.go('+pending+')','plain'))+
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
    q.tried=true;q.right=right;q.solved=right||examMode||!!q.say
    q.chosen=q.say||q.sing?(right?'Zvládla jsi to.':'Tohle nevyšlo.'):q.opts[j]
    if(q.say&&!right&&!examMode) again.push({at:items.length+2,task:{...q,solved:false,tried:false,open:false}})
    if(q.i===5)q.rhythmError=Rhythm.message()
    if(right&&!examMode&&!m.done){
      m.ok++;if(completed)m.done=true
    }
    const detail=right?(q.sing&&q.first<q.sing.length&&q.sing.length>1?'✓ Správně! Napoprvé '+q.first+' z '+q.sing.length+' tónů.':''):q.i===5?q.rhythmError:q.say?(examMode?'Zapsáno.':'Nevadí. Za chvíli se k tomu vrátíš.'):q.sing?'Zapsáno. Řešení uvidíš na konci.':examMode?'Správně je <b>'+q.ans+'</b>.':'Zkus to ještě jednou s nápovědou.'
    $('#answers').hidden=true
    if($('#test .say')) $('#test .say').hidden=true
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
  return {begin,start,go,step,answer,setLevel,finish,solution,reveal,rate}
})()
