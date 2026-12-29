// Openings of traditional Czech, Moravian and Slovak folk songs, all written in C major.
// Rhythm checked against printed scores (pesnicky.orava.sk, dspace.jcu.cz), melodies also
// against github.com/vasekp/xylofon. The tempo is slower than printed, to be learnt by ear.
// Lower case is the octave from c¹, upper case the one above, a comma the one below.
// The digit is a length in counts, the one after a dash is a rest. The number before
// the tune is one count in seconds.
const Songs=(()=>{
  const list=`Kočka leze dírou|Kočka leze dírou, pes oknem|.42|c d e f g2 g2 a2 a2 g4
Skákal pes|Skákal pes přes oves, přes zelenou louku|.42|g g e2 g g e2 g g a g g2 f2
Ovčáci, čtveráci|Ovčáci, čtveráci|.55|c e g-1 c e g-1
Prší, prší|Prší, prší, jen se leje|.42|g g a g g g a g
Pec nám spadla|Pec nám spadla, pec nám spadla|.45|g e e e g e e e
Holka modrooká|Holka modrooká, nesedávej u potoka|.42|g2 a2 g g e g f f d f g g e f
Travička zelená|Travička zelená, to je moje potěšení|.42|e e f2 g g e2 f f d d g g e e
Maličká su|Maličká su, husy pasu|.42|e e d2 c2-2 e e d2 c2-2
Běžela ovečka|Běžela ovečka hore do kopečka|.42|c d e2 f2 f f f e d2 e2 e e
Já do lesa nepojedu|Já do lesa nepojedu|.42|c e g2 g2 C C g2 g2
Sedí liška pod dubem|Sedí liška pod dubem|.42|c d e f g g g2
Na tom pražským mostě|Na tom pražským mostě rozmarýna roste|.42|g g g g C2 g2 e e e e g2 e2
Když jsem husy pásala|Když jsem husy pásala|.42|c e c e g2 g g
Andulko šafářova|Andulko šafářova|.5|e e e f e f g2
Šel tudy, měl dudy|Šel tudy, měl dudy, ani nezapískal|.42|g2 e f g2 e f g f e d c2 c2
Pásla ovečky|Pásla ovečky v zeleném háječku|.5|g2 f e g C h a h C g g
Já mám koně|Já mám koně, vraný koně|.42|C C h g C C h g
Okolo Hradce|Okolo Hradce v malé zahrádce|.4|g C2 h D2 C2 E G2 G F2 E2
Červený šátečku|Červený šátečku, kolem se toč|.25|g3 g g2 g2 a2 h2 C2 C2 e2 g4 C2
Když jsem já sloužil|Když jsem já sloužil to první léto|.4|g2 C C C2 E2 D C h C D2
Okolo Třeboně|Okolo Třeboně|.5|e e e f2 h, c2
Tancuj, tancuj|Tancuj, tancuj, vykrúcaj, vykrúcaj|.4|e2 e2 g2 g2 g f2 f g f2 f`.split('\n').map(row=>{
    const [name,text,count,tune]=row.split('|')
    const steps=[],lengths=[],rests=[]
    for(const token of tune.split(' ')){
      const [,letter,low,length,rest]=token.match(/^([a-hA-H])(,?)(\d?)(?:-(\d))?$/)
      steps.push('cdefgah'.indexOf(letter.toLowerCase())+(letter<'a'?7:low?-7:0))
      lengths.push(+length||1)
      rests.push(+rest||0)
    }
    return {name,text,count:+count,steps,lengths,rests,notes:steps.map(s=>[0,2,4,5,7,9,11][(s+7)%7]+12*Math.floor(s/7))}
  })
  // Each event carries its duration, so that long tones are held.
  function events(song,shift=0){
    let t=0
    return song.notes.map((n,j)=>{
      const at=t,held=song.lengths[j]*song.count
      t+=held+song.rests[j]*song.count
      return [n+shift,+at.toFixed(3),+held.toFixed(3)]
    })
  }
  const pause=2.5
  // The song, a clear pause and then the tone to start from.
  function question(song,start){
    const tune=events(song),[,at,held]=tune.at(-1)
    return [...tune,[start,+(at+held+pause).toFixed(3),2]]
  }
  // Say what is sounding, so that the new tone is not taken for a part of the song.
  async function ask(all){
    const cue=text=>document.querySelectorAll('.songCue').forEach(el=>{if(el.textContent!==text) el.textContent=text})
    const clock=await sound(all,{follow:true})
    if(!clock||all.length<2) return
    const start=all.at(-1)[1]
    const watch=setInterval(()=>{
      const t=clock()
      cue(t===Infinity?'':t<start-pause?'Hraje písnička…':t<start?'Pauza. Teď přijde nový tón.':'Nový tón. Od něj začni zpívat.')
      if(t>=start) clearInterval(watch)
    },100)
  }
  const play=n=>sound(events(list[n]))
  const catalogue=()=>'<div class="songs">'+list.map((s,n)=>btn('▶ '+s.name,'Songs.play('+n+')')).join('')+'</div>'
  return {list,events,question,ask,play,catalogue}
})()
