// Keep the generated exercise (including audio and shuffled choices) for both directions.
const Study=(()=>{
  let items=[],cursor=-1,pinned=null,finished=false
  const levelNames=['Lehká','Střední','Těžší']
  const range=[
    ['Šest bílých kláves od [c¹]','I černé klávesy','Tóny z jiné oktávy, přenes je do své polohy'],
    ['Čtyři noty od [c¹] po [f¹]','Noty od [c¹] po [c²]','Celá osnova od [c¹] po [f²]'],
    ['Malé [g], malé [a], malé [h] a [c¹]','Horní noty od [c²] po [c³]','Všechny noty od malého [g] po [c³]'],
    ['Celá, půlová a čtvrťová','Navíc osminová a šestnáctinová','Navíc noty a pomlky s tečkou'],
    ['Takty 2/4, 3/4 a 4/4','Navíc takt 6/8','Všechny takty a repetice'],
    ['Pomalu, tři nebo čtyři údery','Pomalu, čtyři nebo pět úderů','Rychleji, pět nebo šest úderů'],
    ['Půltón, nebo celý tón','Křížek, béčko, odrážka a názvy tónů','Všechno dohromady'],
    ['[C dur], [G dur] a [F dur]','Navíc [D dur] a [B dur]','Všech 15 durových stupnic'],
    ['Akordy jen od [c¹], se vzorem k porovnání','Akordy od různých tónů, se vzorem k porovnání','Akordy od různých tónů, vzor si otevřeš jen v nouzi'],
    ['Tóny si můžeš pustit i po jednom','Různé souzvuky, tóny si můžeš pustit i po jednom','Různé souzvuky, tóny zazní jen najednou'],
    ['Dva tóny, můžeš si je pustit i po jednom','Tři tóny, můžeš si je pustit i po jednom','Dva nebo tři tóny, zazní jen najednou'],
    ['Melodie daleko od sebe, můžeš si je pustit zvlášť','Melodie blíž u sebe, pomalu','Melodie blíž u sebe, rychleji'],
    ['Tři tóny','Čtyři tóny','Čtyři nebo pět tónů, některé delší'],
    ['Tři tóny, začínáš výš','Tři tóny, začínáš výš nebo níž','Čtyři tóny od různých kláves'],
    ['Šest značek od pp po ff','Zesilování, zeslabování a způsob hry','Všechno dohromady'],
    ['Tři hodně odlišná tempa','Sedm temp','Všech devět temp'],
    ['Pěvecké hlasy','Názvy seskupení','Hlasy i seskupení']
  ]
  const instructions=[
    'Zazní jeden tón. Zazpívej ho a chvíli drž. Zpívej ve své poloze, jiná oktáva nevadí.',
    'Najdi, na které lince nebo ve které mezeře nota leží, a vyber její název.',
    'Vyber název noty i se správnou oktávou. Pod osnovou počítej od [c¹] dolů, nad ní od [f²] nahoru.',
    'Podle tvaru poznej, co to je, a vyber, kolik dob to trvá.',
    'Podívej se na značku v osnově a vyber, co znamená.',
    '',
    'Podívej se na značku vlevo od noty a vyber správnou odpověď.',
    'Předznamenání jsou křížky nebo béčka hned za houslovým klíčem. Vyber správnou odpověď.',
    '',
    'Zazní několik tónů najednou. Vyber, jestli byly dva, nebo tři.',
    'Zazní souzvuk. Zazpívej tóny, které jsou v zadání, jeden po druhém. Každý chvíli drž. Jiná oktáva nevadí.',
    'Zazní dvě melodie najednou. Zazpívej jen tu ze zadání a každý tón chvíli drž. Jiná oktáva nevadí.',
    'Poslechni si celou melodii a zazpívej ji zpaměti. Každý tón chvíli drž. Jiná oktáva nevadí.',
    'Zazní melodie a po pauze jeden nový tón. Zazpívej stejnou melodii tak, aby začínala tím novým tónem.',
    'Vyber správný český význam.',
    'Přečti si italské slovo nad osnovou a vyber, co znamená.',
    'Vyber správné vysvětlení.'
  ]
  const groups={
    3:[[0,1,2],[0,1,2,3,4],[0,1,2,3,4,5,6]],
    4:[[0,1,2],[0,1,2,3],[0,1,2,3,4,5]],
    6:[null,null,null],
    7:[[0,1,8],[0,1,8,2,9],null],
    14:[[0,1,2,3,4,5],[6,7,8,9,10,11],null],
    15:[[1,3,6],[0,1,2,3,5,6,8],null],
    16:[[0,1,2,3,4,5],[6,7,8,9,10,11,12],null]
  }
  const pitchSets=[[[3,4,5,6],[3,4,5,6,7,8,9,10],[3,4,5,6,7,8,9,10,11,12,13]],[[0,1,2,3],[10,11,12,13,14,15,16,17],Guide.pitches.map((_,j)=>j)]]
  const except=(list,last)=>pick(list.filter(x=>x!==last))
  const sung=i=>i===0||i>=10&&i<=13
  // A task answered by singing. `sing` holds the wanted tones, `tonic` helps to name them.
  function singing(i,level,prev){
    const speed=[.82,.67,.55][level]
    const row=(ns,t=0,step=speed)=>ns.map((n,j)=>[n,+(t+j*step).toFixed(3)])
    const fresh=make=>{let x;for(let n=0;n<20;n++){x=make();if(x.audio.join()+x.sing!==prev?.audio.join()+prev?.sing)break}return x}
    // Neighbouring tones always differ, so that each one can be heard separately.
    const walk=count=>{
      const scale=[0,2,4,5,7,9,11,12],at=[pick([0,1,2,3,4])]
      while(at.length<count){
        const next=at.at(-1)+pick([-2,-1,1,2])
        if(scale[next]!=null)at.push(next)
      }
      return at.map(k=>scale[k])
    }
    const x=fresh(()=>{
      if(i===0){
        const p=pick([[0,2,4,5,7,9],[0,1,2,3,4,5,6,7,8,9,10,11,12],[-3,-2,-1,13,14,16,17,19,21]][level])
        return {t:'Zazpívej tón, který uslyšíš',audio:[[p,0]],sing:[p]}
      }
      if(i===10){
        const two=level===0||level===2&&Math.random()<.5
        const shape=pick(two?(level?[[0,3],[0,5],[0,8],[0,2]]:[[0,7],[0,4],[0,5],[0,9]]):level===1?[[0,4,7],[0,3,7]]:[[0,4,7],[0,3,7],[0,3,8],[0,5,9],[0,4,9],[0,5,8]])
        const root=pick([0,2,4,5].filter(r=>r+shape.at(-1)<=12)),c=shape.map(n=>n+root)
        const [name,order]=pick(two?[['jen spodní',[0]],['jen vrchní',[1]],['oba, nejdřív spodní',[0,1]],['oba, nejdřív vrchní',[1,0]]]:
          [['jen spodní',[0]],['jen prostřední',[1]],['jen vrchní',[2]],['všechny zdola nahoru',[0,1,2]],['všechny shora dolů',[2,1,0]]])
        return {t:'Zazní '+(two?'dva':'tři')+' tóny najednou. Zazpívej '+name+'.',audio:c.map(n=>[n,0]),sing:order.map(k=>c[k]),c,tonic:root,
          extra:level<2?btn('▶ Po jednotlivých tónech','sound(q.c.map((n,j)=>[n,j*.72]))'):''}
      }
      if(i===11){
        const lo=pick([[0,2,4],[4,2,0],[0,2,0],[2,4,2]]),hi=pick(level?[[9,7,9],[7,9,7],[9,7,5]]:[[11,9,7],[9,11,9],[7,9,11]]),up=Math.random()<.5
        return {t:'Zazní dvě melodie najednou. Zazpívej jen '+(up?'vrchní':'spodní')+'.',audio:[...row(lo),...row(hi)],sing:up?hi:lo,tonic:0,
          extra:level?'':btn('▶ Spodní','sound(q.audio.slice(0,3))')+btn('▶ Vrchní','sound(q.audio.slice(3,6))')}
      }
      if(i===12){
        const ns=walk(level===0?3:level===1?4:pick([4,5]))
        let t=0
        const audio=level<2?row(ns):ns.map((n,j)=>{const at=t;t+=j%2===(ns.length%2)?.38:.76;return [n,+at.toFixed(3)]})
        return {t:'Zazní krátká melodie. Zazpívej ji zpaměti'+(level===2?' i se správným rytmem.':'.'),audio,sing:ns,tonic:0}
      }
      const ns=walk(level===2?4:3),low=Math.min(...ns),high=Math.max(...ns)
      const shifts=[[5,7],[2,5,7,-3,-5],[1,2,3,4,5,-1,-2,-4]][level].filter(d=>low+d>=-3&&high+d<=16)
      const d=pick(shifts.length?shifts:[2]),target=ns.map(n=>n+d)
      return {t:'Zazní melodie a potom nový tón. Zazpívej stejnou melodii od něj.',audio:[...row(ns),[target[0],+(ns.length*speed+.75).toFixed(3)]],sing:target,tonic:(d+12)%12,shift:d}
    })
    return {i,level,ans:'zpěv',opts:['zpěv'],visual:'',extra:'',...x}
  }
  function generate(i,level,prev){
    const exam=idx===17
    if(!exam&&sung(i)) return singing(i,level,prev)
    const a=pick([0,2,4,5]),b=pick([3,4])
    let c=[a,a+b,a+7],term,t='',ans,opts=[],audio=[],visual='',extra='',rhythm,span
    const ch=ns=>ns.map(n=>[n,0]), speed=[.82,.67,.55][level]
    const seq=(ns,t=0)=>ns.map((n,j)=>[n,t+j*speed])
    const p=pairs(i)
    if(p.length){
      const ids=groups[i][level]||p.map((_,j)=>j)
      let j=except(ids,p.findIndex(r=>r[0]===prev?.term))
      if(!exam&&pinned===null&&!done(i)){
        const milestones={3:[null,null,[3,4],[3,4],[5,6]],4:[null,null,[3],[0,1,2],[4,5]],7:[[0],[1],[8],[2],[1,2,8]],14:[[1,4],[0,2,3,5],[6,7],[8,9,10,11],null],16:[[0,1,2],[3,4,5],null,null,null]}
        const focus=milestones[i]?.[round-1]
        if(focus&&focus.every(n=>ids.includes(n))) j=pick(focus.filter(n=>p[n][0]!==prev?.term).length?focus.filter(n=>p[n][0]!==prev?.term):focus)
      }
      term=p[j][0];ans=p[j][1];opts=ids.map(k=>p[k][1])
      if(i===7){
        t='Jaké předznamenání má '+Noty.name(term)+'?'
        if(!exam && level>0 && round%2===1){
          t='Která stupnice má toto předznamenání?'
          visual=Noty.option(7,ans);ans=term;opts=ids.map(k=>p[k][0])
        }
      }else if(i===16) t='Co znamená „'+term+'“?'
      else{
        const ex=Noty.quiz(i,j)
        t=ex.prompt;visual=ex.visual
        if(i===6) opts=(j<3?p.slice(0,3):p.slice(3)).map(x=>x[1])
      }
    }
    if(i===6&&(!level||level===2&&Math.random()<.4)){
      const all=[[0,1],[4,5],[5,6],[7,8],[11,12],[0,2],[2,4],[4,6],[5,7],[9,11]]
      const whole=Math.random()<.5
      span=pick(all.filter(s=>(s[1]-s[0]===2)===whole&&s.join()!==prev?.span?.join()))
      term=undefined;opts=['půltón','celý tón'];ans=opts[whole?1:0]
      t='Jak daleko je to z '+Noty.name(keyName(span[0]))+' na '+Noty.name(keyName(span[1]))+'?'
      visual=piano(false,[...span]);audio=[[span[0],0],[span[1],.9]]
    }
    if(i===1||i===2){
      const ids=pitchSets[i-1][level]
      const used=items.filter(x=>x.i===i && x.level===level).slice(-Math.min(3,ids.length-1)).map(x=>x.ans)
      const j=pick(ids.filter(k=>!used.includes(note[k])))
      t='Jak se jmenuje tahle nota?';ans=note[j];opts=ids.map(n=>note[n]);visual=Noty.pitch(j)
    }
    if(i===5){
      rhythm=Rhythm.create(level,prev?.rhythm,exam)
      t='Zopakuj rytmus, který uslyšíš';ans='rytmus'
      audio=Rhythm.notes(rhythm);visual='<div id="rhythm"></div>'
    }
    if(i===8){
      if(!level)c=[0,b,7]
      if(level===1&&a===0)c=[2,2+b,9]
      if(prev?.c.join()===c.join()) c[1]=c[0]+(b===3?4:3)
      t='Jaký akord slyšíš?';audio=ch(c);opts=['dur','moll']
      ans=c[1]-c[0]===4?'dur':'moll'
      if(!exam) visual=Chords.exercise(level*2)
    }
    if(i===9||i===10){
      if(level===0)c=[0,4,7]
      const two=i===9&&Math.random()<.5
      if(two)c.splice(1,1)
      audio=ch(c)
      if(i===9){
        t='Kolik tónů zní najednou?';opts=['dva','tři'];ans=opts[c.length-2]
      }else{
        t='Zazní tři tóny najednou a po pauze jeden z nich. Který to byl?'
        opts=['spodní','prostřední','vrchní']
        const pos=pick(c.map((_,j)=>j));ans=opts[pos];audio.push([c[pos],1.3])
      }
      if(i===9&&!exam&&level<2)extra=btn('▶ Po jednotlivých tónech','sound(q.c.map((n,j)=>[n,j*.72]))')
    }
    if(i===11){
      const lo=[0,2,pick([0,4])],hi=[9,7,pick([7,9,11])],up=pick([0,1])
      t='Zazní dvě melodie najednou a po pauze jedna z nich. Která to byla?'
      audio=[...seq(lo),...seq(hi),...seq(up?hi:lo,3*speed+.75)]
      opts=['spodní','vrchní'];ans=opts[up]
    }
    if(i===12||i===13){
      const m=[a,a+b,pick([a,a+5,a+7])],d=i===13?pick([-3,2,4]):0,r=seq(m.map(x=>x+d),3*speed+.75)
      opts=i===13?['ano','ne']:['stejná melodie','jiný tón','jiný rytmus']
      ans=pick(opts)
      if(ans==='jiný tón'||ans==='ne') r[1][0]+=i===12?2:1
      if(ans==='jiný rytmus')r[1][1]-=speed*.5
      t=i===12?'Zazní melodie a po pauze znovu. Byla stejná?':'Je druhá melodie stejná jako první, jen od jiného tónu?';audio=seq(m).concat(r)
    }
    if(i!==8)opts=mix([ans,...mix(opts.filter(x=>x!==ans)).slice(0,level===0?2:3)])
    return {i,term,ans,audio,c,t,visual,opts,extra,level,rhythm,span}
  }
  function begin(){
    items=[];cursor=-1;pinned=null;finished=false;round=0;q=null
  }
  const automatic=()=>Math.min(2,Math.floor(S.marks[idx].ok/2))
  function stop(){
    clearTimeout(timer);Guide.unlock();Chords.stop();Rhythm.stop();Sing.stop();silence()
  }
  function start(move=false){
    if(idx===17&&!items.length)items=exam.map(i=>generate(i,2))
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
    if(n===items.length)items.push(generate(idx,pinned??automatic(),items.at(-1)))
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
    const listen=audio.length&&i!==5&&(idx!==8||locked)?'<div class="replay">'+btn('▶ Přehrát','sound(q.audio)','go')+extra+'</div>':''
    let work=''
    if(locked){
      work='<div class="past">Už jsi odpověděla.'+(i===5||q.sing?'':' Tvoje volba · '+Noty.option(i,q.chosen))+'</div>'+(examMode?'':Help.coach(q))
    }else{
      const choices=i===5||q.sing?'':opts.map((x,j)=>btn(Noty.option(i,x),'answer('+j+')')).join('')
      work=(q.sing?'<div id="singTest"></div>'+(i===12&&q.level===2?'<p class="doThis">Mikrofon hodnotí jen výšku tónů. Rytmus si porovnej s přehrávkou.</p>':''):'')+'<div id=coach>'+(examMode?'':Help.coach(q,q.tried))+'</div>'+
        (q.sing?'<details class="tip"><summary>Zpívám bez mikrofonu</summary><p>Zazpívej odpověď nahlas. Potom si pusť řešení a porovnej ji.</p>'+btn('▶ Přehrát řešení','Study.solution()')+' '+btn('Zazpívala jsem to správně','Study.sung()')+'</details>':'')+
        '<div class=choices id=answers>'+choices+'</div><div id=feedback role=status></div>'
    }
    $('#test').innerHTML=(examMode?'':'<div id="levels">'+levels()+'</div>')+
      head+'<h2>'+t+'</h2>'+
      (examMode||locked||!instructions[i]?'':'<p class="doThis">'+Noty.text(q.span?'Na klaviatuře jsou vyznačené dvě klávesy. Vyber, jestli je mezi nimi půltón, nebo celý tón.':instructions[i])+'</p>')+
      (locked&&(i===5||idx===8)?'':visual)+listen+work+nav()
    if(i===5&&!locked) Rhythm.draw()
    if(q.sing&&!locked) Sing.mount('#singTest',q.sing,q.sing.map(p=>Noty.text(Help.label(p,q.tonic))),finishSinging)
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
    const detail=right?(q.sing&&q.first<q.sing.length&&q.sing.length>1?'✓ Správně! Napoprvé '+q.first+' z '+q.sing.length+' tónů.':''):q.i===5?q.rhythmError:examMode?'Správně je <b>'+Noty.option(q.i,q.ans)+'</b>.':'Zkus to ještě jednou s nápovědou.'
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
