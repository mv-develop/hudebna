// Openings of traditional Czech folk songs, all written in C major. After github.com/vasekp/xylofon (Unlicense).
// Lower case is the octave from c¹, upper case the one above, a comma the one below.
// The digit is a length in quavers.
const Songs=(()=>{
  const list=`Kočka leze dírou|Kočka leze dírou, pes oknem|c d e f g2 g2 a2 a2 g2
Skákal pes|Skákal pes přes oves, přes zelenou louku|g g e2 g g e2 g g a g g2 f2
Ovčáci, čtveráci|Ovčáci, čtveráci|c2 e2 g2 c2 e2 g2
Prší, prší|Prší, prší, jen se leje|g g a g g g a g
Pec nám spadla|Pec nám spadla, pec nám spadla|g e e e g e e e
Holka modrooká|Holka modrooká, nesedávej u potoka|g2 a2 g g e g f f d f g g e f
Travička zelená|Travička zelená, to je moje potěšení|e e f2 g g e2 f f d d g g e e
Maličká su|Maličká su, husy pasu|e e d2 c2 e e d2 c2
Běžela ovečka|Běžela ovečka hore do kopečka|c d e2 f2 f f f e d2 e2 e e
Já do lesa nepojedu|Já do lesa nepojedu|c e g2 g2 C C g2 g2
Sedí liška pod dubem|Sedí liška pod dubem|c d e f g g g2
Na tom pražským mostě|Na tom pražským mostě rozmarýnka roste|g g g g C2 g2 e e e e g2 e2
Když jsem husy pásala|Když jsem husy pásala|c e c e g2 g g
Andulko šafářova|Andulko šafářova|e e e f e f g2
Šel tudy, měl dudy|Šel tudy, měl dudy, ani nezapískal|g2 e f g2 e f g f e d c2 c
Pásla ovečky|Pásla ovečky v zeleném háječku|g2 f e g C h a h C g g
Já mám koně|Já mám koně, vraný koně|C C h g C C h g
Čížečku, čížečku|Čížečku, čížečku|C g C D E2 C2
Okolo Hradce|Okolo Hradce v malé zahrádce|g C2 h D2 C2 E G2 G F2 E2
Červený šátečku|Červený šátečku, kolem se toč|g g g g a h C C e g2 C2
Rozvíjej se, poupátko|Rozvíjej se, poupátko|g2 E2 D2 C2 h C2 g2
Když jsem já sloužil|Když jsem já sloužil to první léto|C2 C C C2 E2 D C h C D2
Okolo Třeboně|Okolo Třeboně|e e e f2 h,2 c2
Tancuj, tancuj|Tancuj, tancuj, vykrúcaj, vykrúcaj|e e g g g f2 f2 g f2 f2`.split('\n').map(row=>{
    const [name,text,tune]=row.split('|')
    const steps=[],lengths=[]
    for(const token of tune.split(' ')){
      const [,letter,low,length]=token.match(/^([a-hA-H])(,?)(\d?)$/)
      steps.push('cdefgah'.indexOf(letter.toLowerCase())+(letter<'a'?7:low?-7:0))
      lengths.push(+length||1)
    }
    return {name,text,steps,lengths,notes:steps.map(s=>[0,2,4,5,7,9,11][(s+7)%7]+12*Math.floor(s/7))}
  })
  const unit=.3
  function events(song,shift=0,from=0){
    let t=from
    return song.notes.map((n,j)=>{const at=t;t+=song.lengths[j]*unit;return [n+shift,+at.toFixed(3)]})
  }
  const length=song=>song.lengths.reduce((a,n)=>a+n,0)*unit
  const play=n=>sound(events(list[n]))
  const catalogue=()=>'<div class="songs">'+list.map((s,n)=>btn('▶ '+s.name,'Songs.play('+n+')')).join('')+'</div>'
  return {list,events,length,play,catalogue}
})()
