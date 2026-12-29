// Sung answers. Pitch numbers match the piano: 0 is c¹, 9 is a¹ (440 Hz).
// YIN: find the shortest period after which the signal repeats itself.
function detectPitch(samples,rate){
  const size=2048,longest=Math.min(samples.length-size,Math.ceil(rate/62)),shortest=Math.floor(rate/1200)
  const from=samples.length-size-longest
  let power=0
  for(let i=from;i<from+size;i++) power+=samples[i]*samples[i]
  if(Math.sqrt(power/size)<.004) return null
  const diff=new Float32Array(longest+1)
  let sum=0,found=0
  for(let lag=1;lag<=longest;lag++){
    let d=0
    for(let i=from;i<from+size;i++){const x=samples[i]-samples[i+lag];d+=x*x}
    sum+=d
    diff[lag]=sum?d*lag/sum:1
  }
  for(let lag=shortest;lag<longest;lag++){
    if(diff[lag]<.15&&diff[lag]<=diff[lag+1]){found=lag;break}
  }
  if(!found) return null
  const a=diff[found-1],b=diff[found],c=diff[found+1],bend=a-2*b+c
  const period=found+(bend>0?(a-c)/(2*bend):0)
  return 12*Math.log2(rate/period/440)+9
}

// Follow the wanted tones one by one. Only a held tone counts, slides do not.
// `quick` follows a song at a natural pace: shorter tones count, a few may be
// swallowed, and a longer pause means starting over.
// Meant for a slightly trained voice: `near` is how far off a tone may be and `calm`
// how much a held tone may waver, both in semitones.
class SungTones {
  constructor(targets,quick=false){
    this.quick=quick
    this.hold=quick?170:300
    this.near=.6
    this.calm=1.2
    this.skipped=0
    this.targets=targets
    this.at=0
    this.missed=new Set()
    this.frames=[]
    this.last=-Infinity
    this.fresh=true
  }
  // Distance in semitones to the nearest octave of the target.
  static offset(pitch,target){
    return ((pitch-target+6)%12+12)%12-6
  }
  push(time,pitch){
    if(pitch==null){
      if(time-this.last>140){this.frames=[];this.fresh=true}
      if(this.quick&&this.at&&time-this.last>2000){
        const stopped=this.at
        this.at=this.skipped=0
        return {state:'restart',stopped}
      }
      return {state:'quiet'}
    }
    this.last=time
    this.frames.push([time,pitch])
    this.frames=this.frames.filter(f=>time-f[0]<=870)
    const target=this.targets[this.at],previous=this.targets[this.at-1]
    const middle=span=>{
      const part=this.frames.filter(f=>time-f[0]<=span).map(f=>SungTones.offset(f[1],pitch)).sort((a,b)=>a-b)
      // One stray reading at either end does not spoil a held tone.
      const cut=part.length>5?1:0
      return {value:pitch+part[part.length>>1],spread:part.at(-1-cut)-part[cut],full:time-this.frames[0][0]>=span*.85}
    }
    const short=middle(this.hold),long=middle(850)
    const offset=SungTones.offset(middle(130).value,target)
    // The finished tone may still sound before the voice moves on. A held tone is compared
    // with what was really sung, which may lie between two neighbouring tones.
    const neighbours=previous!=null&&Math.abs(SungTones.offset(previous,target))<=1
    if(previous!=null&&!this.fresh&&Math.abs(SungTones.offset(short.value,this.quick?previous:this.sung))<=(neighbours?.5:.6)) return {state:'next'}
    const steady=short.full&&short.spread<=this.calm,close=to=>Math.abs(SungTones.offset(short.value,to))<=this.near
    const later=this.quick&&this.at&&this.skipped<Math.floor(this.targets.length/4)&&this.at+1<this.targets.length
    const skip=steady&&!close(target)&&later&&close(this.targets[this.at+1])
    if(steady&&(close(target)||skip)){
      if(skip){this.skipped++;this.missed.add(this.at++)}
      this.at++
      this.sung=short.value
      this.frames=[]
      this.fresh=false
      return {state:this.at===this.targets.length?'done':'hit',offset}
    }
    if(long.full&&long.spread<=1.5&&Math.abs(SungTones.offset(long.value,target))>this.near){
      this.missed.add(this.at)
      return {state:'miss',offset:SungTones.offset(long.value,target)}
    }
    return {state:'moving',offset}
  }
  get first(){return this.targets.length-this.missed.size}
}

const Sing=(()=>{
  let root=null,task=null,mic=null,revision=0,timeout,loop
  const part=name=>root?.querySelector('.'+name)
  // Draw the panel. `done` receives the number of tones sung right at first try,
  // `missed` is called when a wrong tone was held.
  function mount(selector,targets,labels,{done,missed,quick=false}={}){
    stop()
    root=$(selector)
    task={targets,labels,done,missed,quick}
    root.className='sing'
    root.innerHTML='<div class="singTones">'+targets.map((_,j)=>'<span>'+(j+1)+'</span>').join('')+'</div>'+
      '<div class="gauge" aria-hidden="true" hidden><i></i><b></b><span>níž</span><span>správně</span><span>výš</span></div>'+
      '<div class="singHint" role="status">Poslechni si zadání a potom zpívej.</div>'+
      '<button class="singButton" onclick="Sing.toggle()">Zapnout mikrofon a zpívat</button>'+
      '<small>Zvuk se zpracuje jen v zařízení. Nic se neukládá ani neodesílá.</small>'
  }
  function hint(text,kind=''){
    const box=part('singHint')
    if(!box) return
    if(box.innerHTML!==text) box.innerHTML=text
    box.dataset.kind=kind
  }
  function needle(offset){
    const mark=part('gauge')?.querySelector('b')
    if(!mark) return
    mark.hidden=offset==null
    if(offset!=null) mark.style.left=50+Math.max(-4,Math.min(4,offset))*11+'%'
  }
  function stop(message){
    revision++
    clearTimeout(timeout)
    clearInterval(loop)
    if(!mic) return
    const old=mic
    mic=null
    old.stream?.getTracks().forEach(t=>t.stop())
    old.input?.disconnect()
    old.context.close().catch(()=>{})
    const button=part('singButton')
    if(button) button.textContent='Zapnout mikrofon a zpívat'
    if(part('gauge')) part('gauge').hidden=true
    if(message) hint(message)
  }
  function toggle(){mic?stop('Mikrofon je vypnutý.'):listen()}
  const unavailable='Mikrofon se nepodařilo zapnout. Zazpívej odpověď nahlas a porovnej ji s řešením.'
  async function listen(){
    if(!navigator.mediaDevices?.getUserMedia||!window.AudioContext){hint(unavailable);return}
    silence();stop()
    const token=revision
    root.querySelectorAll('.singTones>span').forEach((el,j)=>{el.className='';el.textContent=j+1})
    try{
      const context=new AudioContext({latencyHint:'interactive'})
      const session=mic={context}
      part('singButton').textContent='Vypnout mikrofon'
      hint('Čekám na mikrofon…')
      const resumed=context.resume().catch(()=>{})
      timeout=setTimeout(()=>stop('Mikrofon se neozval. Zkus to znovu.'),25000)
      const stream=await navigator.mediaDevices.getUserMedia({audio:{autoGainControl:false,noiseSuppression:false,echoCancellation:false}})
      if(token!==revision){stream.getTracks().forEach(t=>t.stop());return}
      session.stream=stream
      await resumed
      if(token!==revision) return
      session.input=context.createMediaStreamSource(stream)
      const analyser=context.createAnalyser()
      analyser.fftSize=4096
      // A silent output keeps the graph running. The voice is never played back.
      const mute=context.createGain()
      mute.gain.value=0
      session.input.connect(analyser).connect(mute).connect(context.destination)
      follow(analyser,context.sampleRate,token)
    }catch(e){
      if(token!==revision) return
      if(mic) stop(unavailable)
      else hint(unavailable)
    }
  }
  function follow(analyser,rate,token){
    const samples=new Float32Array(analyser.fftSize)
    const singer=new SungTones(task.targets,task.quick)
    const count=task.targets.length
    const ask=()=>task.quick?'Zpívej plynule, vlastním tempem.':count===1?'Teď zpívej a tón chvíli drž.':'Zpívej '+(singer.at+1)+'. tón a chvíli ho drž.'
    const quiet=()=>{
      clearTimeout(timeout)
      timeout=setTimeout(()=>stop('Neslyším tě. Zkus to blíž k mikrofonu.'),15000)
    }
    const started=performance.now()
    part('gauge').hidden=false
    needle(null)
    hint(ask())
    quiet()
    loop=setInterval(()=>{
      if(token!==revision) return
      const now=performance.now()
      if(now-started<350) return
      analyser.getFloatTimeDomainData(samples)
      const pitch=detectPitch(samples,rate)
      if(pitch!=null) quiet()
      const at=singer.at
      const {state,offset,stopped}=singer.push(now,pitch)
      needle(state==='quiet'||state==='next'||state==='restart'?null:offset)
      const chips=[...root.querySelectorAll('.singTones>span')]
      if(state==='restart'){
        chips.forEach((el,j)=>{el.className='';el.textContent=j+1})
        hint('Zastavilo se to u '+(stopped+1)+'. tónu. Zazpívej to znovu od začátku.','low')
        task.missed?.()
      }
      if(state==='miss'){
        task.missed?.()
        hint(Math.abs(offset)>4.5?'To je hodně jiný tón. Poslechni si zadání znovu.':offset>0?'Zpíváš výš. Zkus to níž.':'Zpíváš níž. Zkus to výš.',offset>0?'high':'low')
      }
      if(state==='hit'||state==='done'){
        const until=state==='done'?count:singer.at
        for(let j=at;j<until;j++){
          chips[j].className='sung'
          chips[j].innerHTML='✓ '+task.labels[j]
        }
        hint(ask(),'ok')
      }
      if(state==='done'){
        stop()
        if(task.done){hint('');task.done(singer.first)}
        else hint('✓ Správně!'+(singer.first<count&&count>1?' Napoprvé '+singer.first+' z '+count+' tónů.':''),'ok')
      }
    },40)
  }
  window.addEventListener('pagehide',()=>stop())
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop('Mikrofon je vypnutý.')})
  return {mount,toggle,stop}
})()
