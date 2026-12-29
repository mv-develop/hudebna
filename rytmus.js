const Rhythm=(()=>{
  let frame=0,revision=0,listening=false,timeout,error='',taps=[]
  let mic=null,method='clap'
  const step=()=>q.rhythm.slow?.5:.34
  const notes=r=>r.grid.map(k=>[0,k*(r.slow?.5:.34)])
  // Every rhythm of eight quavers that starts on the first beat. Off-beat claps
  // without the preceding beat are harder, so each level limits their number.
  const patterns=[[3,4,1,6],[4,5,1,7],[5,6,2,7]].map(([least,most,offbeats,end])=>
    Array.from({length:128},(_,bits)=>[0,...[1,2,3,4,5,6,7].filter(k=>bits>>(k-1)&1)]).filter(grid=>
      grid.length>=least&&grid.length<=most&&grid.at(-1)<=end&&grid.filter(k=>k%2&&!grid.includes(k-1)).length<=offbeats))
  const create=(level,exam)=>({grid:pick(patterns[level]),slow:!exam&&level!==2})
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
  function controls(){
    const r=q.rhythm
    const methods=['clap','tap']
    const choose='<div class="ways" role="group" aria-label="Jak chci odpovědět">'+methods.map((m,k)=>
      '<button aria-pressed="'+(method===m)+'" onclick="Rhythm.way('+k+')">'+['Tleskání','Ťukání'][k]+'</button>').join('')+'</div>'
    const settings=idx===17?'':'<div class="rhythmControls">'+
      '<div role="group" aria-label="Tempo"><button aria-pressed="'+r.slow+'" onclick="Rhythm.speed(true)">Pomalu</button><button aria-pressed="'+!r.slow+'" onclick="Rhythm.speed(false)">Běžně</button></div></div>'
    const tip={
      clap:'Pusť si vzor a zapamatuj si ho. Pak zapni mikrofon, počkej na výzvu a vytleskej stejný rytmus. Aplikace zkontroluje, jestli sedí.',
      tap:'Pusť si vzor. Pak stejný rytmus vyťukej na velké tlačítko nebo na mezerník. Začni, kdy chceš, čas se měří od prvního ťuknutí.'
    }
    const count='<span id="tapCount">0 / '+q.audio.length+'</span>'
    const area=method==='clap'?'<button class="go" id="clapButton" onclick="Rhythm.clap()">Zapnout mikrofon pro tleskání</button><small>Zvuk se zpracuje jen v zařízení. Nic se neukládá ani neodesílá. Bez mikrofonu zvol Ťukání.</small>':
      '<button id="tapPad" class="go" onpointerdown="if(event.button===0)Rhythm.hit()" onclick="if(event.detail===0)Rhythm.hit()">Ťukej sem '+count+'</button>'
    return choose+'<p class="doThis">'+tip[method]+'</p>'+settings+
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
  }
  function way(k){
    if(locked)return
    method=['clap','tap'][k]
    silence();draw()
  }
  function speed(value){
    if(locked||idx===17)return
    q.rhythm.slow=value
    q.audio=notes(q.rhythm)
    silence();draw()
  }
  function animate(clock,until,end){
    const token=revision
    function update(){
      if(token!==revision)return
      const t=clock()
      if(t<until)frame=requestAnimationFrame(update)
      else end()
    }
    update()
  }
  function hint(s){$('#actionHint').textContent=s}
  async function play(){
    if(locked)return
    stop();taps=[]
    const token=revision
    listening=true
    if(method==='tap'){
      $('#tapPad').disabled=true
      $('#tapCount').textContent='0 / '+q.audio.length
    }
    if(method==='clap')$('#clapButton').disabled=true
    hint('Poslouchej vzor…')
    const clock=await sound(q.audio,{rhythm:true})
    if(token!==revision)return
    function ready(){
      listening=false
      if(method==='tap'){$('#tapPad').disabled=false;$('#tapPad').focus({preventScroll:true})}
      if(method==='clap')$('#clapButton').disabled=false
      hint(!clock?'Pusť si vzor znovu.':method==='tap'?'Teď ty. Začni, až budeš chtít.':'Teď zapni mikrofon a vytleskej ho.')
    }
    if(!clock)return ready()
    animate(clock,q.audio.at(-1)[1]+.28,ready)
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
    if(method==='tap'){
      sound([[0,0]],{manual:true,rhythm:true})
      $('#tapCount').textContent=taps.length+' / '+q.audio.length
    }else hint('Tlesknutí '+taps.length+' z '+q.audio.length)
    if(taps.length===1&&method==='tap')hint('Pokračuj ve stejném rytmu.')
    if(taps.length!==q.audio.length)return
    stop()
    error=judge(taps.map(t=>t-taps[0]),q.audio,idx!==17)
    hint('')
    if(method==='tap')$('#tapPad').disabled=true
    else{
      $('#clapButton').disabled=true
      $('#clapButton').textContent='Mikrofon vypnut'
    }
    $('#listen').disabled=true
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
      hint('Mikrofon tu není dostupný. Zvol Ťukání.');return
    }
    stop();silence();taps=[]
    const token=revision
    try{
      const context=new AudioContext({latencyHint:'interactive'})
      const session=mic={context}
      $('#listen').disabled=true
      $('#clapButton').textContent='Vypnout mikrofon'
      hint('Čekám na mikrofon…')
      const resumed=context.resume().catch(()=>{})
      timeout=setTimeout(()=>cancelMic('Čas vypršel. Zkus to znovu nebo zvol Ťukání.'),25000)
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
        timeout=setTimeout(()=>cancelMic('Chybí část rytmu. Zkus to blíž k mikrofonu nebo zvol Ťukání.'),12000)
      },350)
    }catch(e){
      if(token!==revision)return
      const msg='Mikrofon se nepodařilo spustit. Zvol Ťukání.'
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
  return {stop,slowDemo,draw,speed,play,hit,create,notes,way,clap,judge,patterns,message:()=>error}
})()
