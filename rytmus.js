const Rhythm=(()=>{
  let frame=0,revision=0,listening=false,timeout,error='',taps=[]
  let mic=null,method='clap'
  const step=()=>q.rhythm.slow?.5:.34
  const notes=r=>r.grid.map(k=>[0,k*(r.slow?.5:.34)])
  function create(level,previous,exam){
    const patterns=[
      [[0,2,4,6],[0,2,6],[0,4,6]],
      [[0,2,3,4,6],[0,1,2,4,6],[0,2,4,5,6],[0,1,4,6],[0,2,5,6]],
      [[0,1,3,4,6],[0,1,2,3,5,6],[0,2,3,5,6],[0,1,2,4,5,6],[0,1,3,5,6],[0,1,2,3,4,6]]
    ]
    const available=patterns[level].filter(ns=>ns.join()!==previous?.grid.join())
    const grid=!previous&&!level?patterns[0][0]:pick(available)
    const distractors=patterns.flat().filter(ns=>ns.length===grid.length && ns.join()!==grid.join())
    const other=pick(distractors)
    return {grid,alternate:other,correct:pick([0,1]),slow:!exam&&level!==2,guided:!exam&&level<2,heard:[]}
  }
  function stop(){
    revision++
    listening=false
    cancelAnimationFrame(frame)
    clearTimeout(timeout)
    if(mic){
      const old=mic
      mic=null
      old.stream?.getTracks().forEach(t=>t.stop())
      if(old.node){
        if(old.node.port)old.node.port.onmessage=null
        else old.node.onaudioprocess=null
        old.node.disconnect()
      }
      old.input?.disconnect()
      old.context.close().catch(()=>{})
    }
  }
  const pct=seconds=>Math.min(100,seconds/(7*step())*100)+'%'
  const seconds=t=>t.toFixed(2).replace('.',',')+' s'
  function guide(){
    const markers=q.audio.map(([,time])=>'<i class="target" style="left:'+pct(time)+'"></i>').join('')
    const beats=[0,2,4,6].map((unit,j)=>'<i class="gridBeat" style="left:'+pct(unit*step())+'"><span>'+(j+1)+'</span></i>').join('')
    return '<div class="timeline" aria-label="Časová osa rytmu">'+
      '<div class="clock"><span>Doby</span><strong id="elapsed">0,00 s</strong></div>'+
      '<div class="tracks"><div class="trackNames"><span>Vzor</span><span>'+(method==='ear'?'Ukázka':'Ty')+'</span></div>'+
      '<div class="lanes">'+beats+'<div class="lane targetLane">'+markers+'</div>'+
      '<div class="lane tapLane" id="myTaps"></div><i id="cursor" hidden></i></div></div></div>'
  }
  function controls(){
    const r=q.rhythm
    const methods=['clap','ear','tap']
    const choose='<div class="ways" role="group" aria-label="Jak chci odpovědět">'+methods.map((m,k)=>
      '<button aria-pressed="'+(method===m)+'" onclick="Rhythm.way('+k+')">'+['Tleskání','Poslech','Ťukání'][k]+'</button>').join('')+'</div>'
    const settings=idx===17?'':'<div class="rhythmControls">'+
      '<div role="group" aria-label="Nápověda"><button aria-pressed="'+r.guided+'" onclick="Rhythm.mode(true)">S časovou osou</button><button aria-pressed="'+!r.guided+'" onclick="Rhythm.mode(false)">Jen sluchem</button></div>'+
      '<div role="group" aria-label="Tempo"><button aria-pressed="'+r.slow+'" onclick="Rhythm.speed(true)">Pomalu</button><button aria-pressed="'+!r.slow+'" onclick="Rhythm.speed(false)">Běžně</button></div></div>'
    const tip={
      clap:'Pusť si vzor a zapamatuj si ho. Pak zapni mikrofon, počkej na výzvu a vytleskej stejný rytmus. Aplikace zkontroluje, jestli sedí.',
      ear:'Mikrofon nepotřebuješ. Pusť si vzor a potom ukázky A a B. Jedna z nich má stejný rytmus jako vzor. Vyber která.',
      tap:'Pusť si vzor. Pak stejný rytmus vyťukej na velké tlačítko nebo na mezerník. Začni, kdy chceš, čas se měří od prvního ťuknutí.'
    }
    const count='<span id="tapCount">0 / '+q.audio.length+'</span>'
    const area=method==='clap'?'<button class="go" id="clapButton" onclick="Rhythm.clap()">Zapnout mikrofon pro tleskání</button><small>Zvuk se zpracuje jen v zařízení. Nic se neukládá ani neodesílá. Bez mikrofonu zvol Poslech.</small>':
      method==='tap'?'<button id="tapPad" class="go" onpointerdown="if(event.button===0)Rhythm.hit()" onclick="if(event.detail===0)Rhythm.hit()">Ťukej sem '+count+'</button>':
      '<div class="earChoices">'+['A','B'].map((s,k)=>'<div>'+btn('▶ Ukázka '+s,'Rhythm.play('+k+')')+'<button class="go" id="pick'+k+'" onclick="Rhythm.choose('+k+')">Volím '+s+'</button></div>').join('')+'</div>'
    return choose+'<p class="doThis">'+tip[method]+'</p>'+settings+(r.guided?guide():'')+
      '<div class="rhythmActions"><button id="listen" onclick="Rhythm.play()">▶ Přehrát vzor</button><span id="actionHint" role="status">Poslechni si '+q.audio.length+' tlesknutí.'+'</span></div>'+area
  }
  function slowDemo(grid){
    if(mic)cancelMic('Mikrofon vypnut.')
    if(q?.i===5&&!locked){stop();draw()}
    sound(grid.map(k=>[0,k*.55]),{rhythm:true})
  }
  function draw(){
    stop();taps=[];error=''
    $('#rhythm').innerHTML=controls()
    choices()
  }
  function way(k){
    if(locked)return
    method=['clap','ear','tap'][k]
    silence();draw()
  }
  function mode(value){
    if(locked||idx===17)return
    q.rhythm.guided=value
    silence();draw()
  }
  function speed(value){
    if(locked||idx===17)return
    q.rhythm.slow=value
    q.audio=notes(q.rhythm)
    silence();draw()
  }
  function paint(time){
    const t=Math.max(0,time)
    $('#elapsed').textContent=seconds(t)
    $('#cursor').hidden=false
    $('#cursor').style.left=pct(t)
    document.querySelectorAll('.target').forEach((el,i)=>{
      const age=t-q.audio[i][1]
      el.classList.toggle('pulse',age>=0&&age<.16)
    })
  }
  function animate(clock,until,end){
    const token=revision
    function update(){
      if(token!==revision)return
      const t=clock()
      if(q.rhythm.guided)paint(Math.min(t,until))
      if(t<until)frame=requestAnimationFrame(update)
      else end()
    }
    update()
  }
  function hint(s){$('#actionHint').textContent=s}
  function choices(){
    if(method!=='ear')return
    const disabled=listening||![-1,0,1].every(k=>q.rhythm.heard.includes(k))
    $('#pick0').disabled=$('#pick1').disabled=disabled
  }
  function dot(t){
    const el=document.createElement('i')
    el.className='myHit';el.style.left=pct(t)
    $('#myTaps').append(el)
  }
  async function play(k=-1){
    if(locked)return
    stop();taps=[]
    const token=revision,r=q.rhythm
    const audio=k===-1||k===r.correct?q.audio:notes({...r,grid:r.alternate})
    listening=true
    if(method==='tap'){
      $('#tapPad').disabled=true
      $('#tapCount').textContent='0 / '+q.audio.length
    }
    if(method==='clap')$('#clapButton').disabled=true
    choices()
    hint(k<0?'Poslouchej vzor…':'Hraje '+(k?'B':'A')+'…')
    if(r.guided){
      $('#myTaps').replaceChildren()
      paint(0)
    }
    const clock=await sound(audio,{rhythm:true})
    if(token!==revision)return
    function ready(){
      listening=false
      if(method==='tap'){$('#tapPad').disabled=false;$('#tapPad').focus({preventScroll:true})}
      if(method==='clap')$('#clapButton').disabled=false
      if(clock&&!r.heard.includes(k))r.heard.push(k)
      choices()
      const left=[-1,0,1].filter(n=>!r.heard.includes(n)).map(n=>['vzor','A','B'][n+1])
      hint(!clock?'Pusť si vzor znovu.':method==='ear'?(left.length?'Ještě si pusť '+left.join(' a ')+'.':'Která ukázka zní stejně jako vzor?'):method==='tap'?'Teď ty. Začni, až budeš chtít.':'Teď si rytmus vytleskej.')
      if(r.guided){
        $('#cursor').hidden=true
        $('#elapsed').textContent=seconds(0)
        if(k>=0)audio.forEach(([,time])=>dot(time))
      }
    }
    if(!clock)return ready()
    animate(clock,audio.at(-1)[1]+.28,ready)
  }
  function choose(k){
    if(locked||listening||method!=='ear'||$('#pick'+k).disabled)return
    const right=k===q.rhythm.correct
    error=right?'':idx===17?'Se vzorem se shoduje '+(q.rhythm.correct?'B':'A')+'.':'Tahle ukázka má jiný rytmus než vzor. Porovnej, jak dlouhé jsou mezery mezi údery.'
    q.responseMode='ear'
    Study.answer(right?0:-1)
  }
  // Compare spacing after compensating for a moderate change of tempo.
  function judge(times,events,training){
    const expected=events.map(e=>e[1]*1000)
    const ratios=times.slice(1).map((time,i)=>time/expected[i+1]).sort((a,b)=>a-b)
    const mid=Math.floor(ratios.length/2)
    const ratio=ratios.length%2?ratios[mid]:(ratios[mid-1]+ratios[mid])/2
    const scale=training?Math.max(.72,Math.min(1.3,ratio)):Math.max(.9,Math.min(1.1,ratio))
    const tolerance=training?Math.max(.16,step()*.47)*1000:160
    for(let i=1;i<times.length;i++){
      const delta=times[i]-expected[i]*scale
      if(Math.abs(delta)>tolerance)return 'Rytmus nesedí. '+(i+1)+'. úder má přijít o chvilku '+(delta<0?'později.':'dřív.')
    }
    return ''
  }
  function record(now){
    taps.push(now)
    const elapsed=(now-taps[0])/1000
    if(method==='tap'){
      sound([[0,0]],{manual:true,rhythm:true})
      $('#tapCount').textContent=taps.length+' / '+q.audio.length
    }else hint('Tlesknutí '+taps.length+' z '+q.audio.length)
    if(taps.length===1){
      if(method==='tap')hint('Pokračuj ve stejném rytmu.')
      const t0=performance.now()
      if(q.rhythm.guided)animate(()=> (performance.now()-t0)/1000,7*step(),()=>{})
    }
    if(q.rhythm.guided)dot(elapsed)
    if(taps.length!==q.audio.length)return
    stop()
    if(q.rhythm.guided)paint(Math.min(elapsed,7*step()))
    error=judge(taps.map(t=>t-taps[0]),q.audio,idx!==17)
    hint('')
    if(method==='tap')$('#tapPad').disabled=true
    else{
      $('#clapButton').disabled=true
      $('#clapButton').textContent='Mikrofon vypnut'
    }
    $('#listen').disabled=true
    q.responseMode=method
    Study.answer(error?-1:0)
  }
  function hit(){
    if(!locked&&!listening&&method==='tap'&&q?.i===5)record(performance.now())
  }
  function cancelMic(msg){
    if(!mic)return
    stop()
    const control=$('#clapButton')
    if(!control)return
    control.textContent='Zapnout mikrofon pro tleskání'
    $('#listen').disabled=false
    hint(msg)
  }
  async function clap(){
    if(mic){cancelMic('Mikrofon vypnut.');return}
    if(locked||listening||method!=='clap')return
    if(!navigator.mediaDevices?.getUserMedia||!window.AudioContext){
      hint('Mikrofon tu není dostupný. Zvol Poslech nebo Ťukání.');return
    }
    stop();silence();taps=[]
    const token=revision
    if(q.rhythm.guided){$('#myTaps').replaceChildren();$('#cursor').hidden=true}
    try{
      const context=new AudioContext({latencyHint:'interactive'})
      const session=mic={context}
      $('#listen').disabled=true
      $('#clapButton').textContent='Vypnout mikrofon'
      hint('Čekám na mikrofon…')
      const resumed=context.resume().catch(()=>{})
      timeout=setTimeout(()=>cancelMic('Čas vypršel. Zkus to znovu nebo zvol Poslech.'),25000)
      const stream=await navigator.mediaDevices.getUserMedia({audio:{autoGainControl:false,noiseSuppression:false,echoCancellation:false}})
      if(token!==revision){stream.getTracks().forEach(t=>t.stop());return}
      session.stream=stream
      await resumed
      if(token!==revision)return
      session.input=context.createMediaStreamSource(stream)
      const onClap=t=>{if(token===revision&&!locked&&session.ready)record(t*1000)}
      if(context.audioWorklet){
        try{
          await context.audioWorklet.addModule('tleskani.js')
          if(token!==revision)return
          session.node=new AudioWorkletNode(context,'claps')
          session.node.port.onmessage=e=>onClap(e.data)
        }catch(e){if(token!==revision)return}
      }
      if(!session.node){
        const detector=new ClapDetector(context.sampleRate,onClap)
        session.node=context.createScriptProcessor(1024,1,1)
        session.node.onaudioprocess=e=>detector.push(e.inputBuffer.getChannelData(0))
      }
      // Only a silent output keeps the processing graph alive. No mic monitoring.
      const mute=context.createGain()
      mute.gain.value=0
      session.input.connect(session.node).connect(mute).connect(context.destination)
      clearTimeout(timeout)
      hint('Chvilku ticha…')
      timeout=setTimeout(()=>{
        if(token!==revision)return
        session.ready=true
        hint('Teď tleskej. Začni, až budeš chtít.')
        timeout=setTimeout(()=>cancelMic('Chybí část rytmu. Zkus to blíž k mikrofonu nebo zvol Poslech.'),12000)
      },350)
    }catch(e){
      if(token!==revision)return
      const msg='Mikrofon se nepodařilo spustit. Zvol Poslech nebo Ťukání.'
      if(mic)cancelMic(msg)
      else hint(msg)
    }
  }
  window.addEventListener('pagehide',stop)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelMic('Mikrofon vypnut.')})
  document.addEventListener('keydown',e=>{
    if(e.code!=='Space'||e.repeat||method!=='tap'||locked||q?.i!==5||!$('#tapPad')||$('#test').hidden)return
    if(e.target.closest?.('input,select,textarea,summary,button:not(#tapPad)'))return
    e.preventDefault();hit()
  })
  return {stop,slowDemo,draw,mode,speed,play,hit,create,notes,way,choose,clap,judge,message:()=>error}
})()
