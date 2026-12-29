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
    <div id="demoNow" class="nowPlaying" role="status"></div>`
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
  function demo(type){
    return play('#demoNow',[{notes:tones(0,type),at:0,label:type==='dur'?'Dur':'Moll',highlight:'#'+type+'Demo'}])
  }
  return {lesson,stop,demo}
})()
