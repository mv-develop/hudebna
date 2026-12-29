const Chords=(()=>{
  let revision=0, frame=0, active=null
  function stop(){
    revision++
    cancelAnimationFrame(frame)
    if(active) {
      active.textContent=''
      active=null
    }
    document.querySelectorAll('.chordPlaying').forEach(el=>el.classList.remove('chordPlaying'))
  }
  function lesson(){
    return `<div class="moods">
      <button id="durDemo" onclick="Chords.demo('dur')">
        <b>▶ Dur</b><strong>Zní vesele a jasně</strong>
        <span>Jako když po roce potkáš kamarádku.</span>
      </button>
      <button id="mollDemo" onclick="Chords.demo('moll')">
        <b>▶ Moll</b><strong>Zní smutně a vážně</strong>
        <span>Jako když kamarádka na rok odjíždí.</span>
      </button>
    </div>
    <p>Teď si je pusť za sebou. Zazní dur, moll a znovu dur. Nálada je jen pomůcka a každý ji může slyšet trochu jinak. Důležité je, že poznáš, který akord je který.</p>
    <div class="chordRow"><button onclick="Chords.demo('both')">▶ Dur, moll, dur</button>
    <span id="demoNow" class="nowPlaying" role="status"></span></div>
    <details class="chordDetail"><summary>Čím se dur a moll liší?</summary>
      <p>${Noty.text('Liší se jen prostředním tónem. V dur je to [e], v moll o půltón nižší [es]. Tóny [c] a [g] jsou v obou stejné. V ukázce zazní nejdřív po jednom a pak všechny tři najednou.')}</p>
      <div class="chordSplit">
      ${['dur','moll'].map((type,i)=>`<div>${Noty.chordExample(i)}
        <button onclick="Chords.demo('${type}',true)">▶ ${i?'Moll':'Dur'} po tónech</button>
      </div>`).join('')}
      </div>
      <div id="partsNow" class="nowPlaying" role="status"></div>
    </details>`
  }
  function exercise(ok){
    const advice=ok<2?'Pusť si neznámý akord. Potom ho porovnej s oběma vzory. Ten, který zní stejně, je správná odpověď.':
        ok===2?'Akord teď může začínat na jiném tónu než minule. Oba vzory začínají na stejném tónu jako on, takže je můžeš přímo porovnat.':
        'Zkus odpovědět hned po poslechu. Když si nejsi jistá, otevři si porovnání se vzorem.'
    return `<div class="chordTask">
      <p>${advice}</p>
      <button class="go" onclick="Chords.compare()">▶ Neznámý akord</button>
      <details ${ok<3?'open':''}><summary>Porovnat se vzorem</summary>
        <p>Nejdřív zazní vzor, potom neznámý akord. Poslouchej, jestli jsou stejné.</p>
        <div class="chordRow"><button onclick="Chords.compare('dur')">▶ Vzor dur a neznámý akord</button>
          <button onclick="Chords.compare('moll')">▶ Vzor moll a neznámý akord</button></div>
      </details>
      <div class="nowPlaying" id="compareNow" role="status"></div>
      <b>Moje odpověď</b>
    </div>`
  }
  const tones=(root,type)=>[root,root+(type==='dur'?4:3),root+7]
  async function play(id,parts){
    stop()
    const token=revision
    active=$(id)
    const events=parts.flatMap(({at,notes})=>notes.map(p=>[p,at]))
    const clock=await sound(events,{follow:true,chords:true})
    if(token!==revision || !clock) return
    let previous=-1
    function update(){
      if(token!==revision) return
      const t=clock()
      if(t>parts.at(-1).at+1.15){stop();return}
      const i=parts.findLastIndex(part=>part.at<=t)
      if(i>=0 && i!==previous){
        document.querySelectorAll('.chordPlaying').forEach(el=>el.classList.remove('chordPlaying'))
        active.innerHTML=Noty.text(parts[i].label)
        if(parts[i].highlight) $(parts[i].highlight).classList.add('chordPlaying')
        previous=i
      }
      frame=requestAnimationFrame(update)
    }
    update()
  }
  function demo(type,split=false){
    if(split){
      const notes=tones(0,type)
      const labels=['c',type==='dur'?'e':'es','g']
      return play('#partsNow',[
        ...notes.map((n,j)=>({notes:[n],at:j*.68,label:(j+1)+'. tón · ['+labels[j]+']'})),
        {notes,at:2.25,label:type==='dur'?'Celý akord · dur':'Celý akord · moll'}
      ])
    }
    const list=type==='both'?['dur','moll','dur']:[type]
    return play('#demoNow',list.map((name,i)=>({
      notes:tones(0,name),at:i*1.55,label:name==='dur'?'Dur':'Moll',highlight:'#'+name+'Demo'
    })))
  }
  function compare(type){
    if(locked || idx!==8) return
    const parts=type?[{notes:tones(q.c[0],type),at:0,label:'Vzor · '+type}]:[]
    parts.push({notes:q.c,at:type?1.55:0,label:'Neznámý akord'})
    return play('#compareNow',parts)
  }
  return {lesson,exercise,stop,demo,compare}
})()
