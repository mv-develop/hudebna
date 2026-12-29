const Major = (() => {
  // Czech note names in the order of the seven natural pitches.
  const letters=['c','d','e','f','g','a','h']
  const raised=['cis','dis','eis','fis','gis','ais','his']
  const lowered=['ces','des','es','fes','ges','as','b']
  const whites=[0,2,4,5,7,9,11,12,14,16,17,19,21,23,24]
  const octave=['¹','²','³']
  const roots=[0,4,1,5,2,6,3,0,3,6,2,5,1,4,7]
  const pages=['C dur','Kroky','G dur','F dur','D dur','Všechny']
  const instructions=[
    ['Stupnice [C dur]',
     'Stupnice je řada osmi tónů, které jdou po sobě. Jmenuje se podle prvního tónu a stejně se jmenuje i poslední. [C dur] vede od [c¹] po [c²] a hraje se jen na bílých klávesách.',
     'První a poslední tón se oba jmenují [c], ale druhý zní výš. Téhle vzdálenosti se říká oktáva. Zahraj všech osm kláves zleva doprava a říkej nahlas jejich názvy.'],
    ['Z čeho se skládá durová stupnice',
     'Půltón je vzdálenost k nejbližší klávese, bílé nebo černé. Dva půltóny jsou celý tón. Mezi [e] a [f] je půltón, mezi [c] a [d] celý tón.',
     'Všechny durové stupnice mají stejné vzdálenosti mezi tóny. Půltón je mezi 3. a 4. tónem a mezi 7. a 8. tónem. Všude jinde je celý tón. Aby to vyšlo, potřebují některé stupnice černé klávesy.'],
    ['Proč má [G dur] křížek',
     'Začni na [g] a jdi po bílých klávesách. Mezi 7. a 8. tónem, tedy mezi [f] a [g], vyjde celý tón. V durové stupnici tam ale má být půltón. Pusť si obě varianty konce a porovnej je.',
     'Řešení je zvýšit [f] na [fis]. Týká se to každého [f], proto se křížek napíše jednou na začátek, hned za houslový klíč.'],
    ['Proč má [F dur] béčko',
     'Začni na [f] a jdi po bílých klávesách. Mezi 3. a 4. tónem, tedy mezi [a] a [h], vyjde celý tón. V durové stupnici tam ale má být půltón. Pusť si obě varianty začátku a porovnej je.',
     'Řešení je snížit [h] o půltón. Snížené [h] se česky jmenuje [b]. Béčko se napíše za houslový klíč a platí pro každé [h].'],
    ['Předznamenání a [D dur]',
     'Křížkům nebo béčkům hned za houslovým klíčem se říká předznamenání. Platí pro celou skladbu. Každá durová stupnice má svůj počet křížků nebo béček. [C dur] nemá žádné.',
     '[D dur] má dva křížky. První je [fis], stejně jako v [G dur]. Druhý je [cis]. Pusť si, jak každý z nich změní původní tón.'],
    ['Všech 15 durových stupnic',
     'Vyber si stupnici, nahlas vyjmenuj její tóny a potom si ji pusť. Začni u [C dur], [G dur], [F dur] a [D dur]. Ostatní přidávej postupně.',
     '']
  ]
  let page=0, index=0, data, frame=0, token=0, position=-1, hintTimer
  function model(k){
    const first=roots[k],up=k<=7
    const changes=new Set(up?sharp.slice(0,k):flat.slice(0,k-7))
    const notes=Array.from({length:8},(_,j)=>{
      const n=first+j,letter=n%7
      const altered=(up?raised:lowered)[letter]
      const delta=changes.has(altered)?(up?1:-1):0
      const name=delta?altered:letters[letter]
      return {pitch:whites[n]+delta, label:name+octave[Math.floor(n/7)], name, delta}
    })
    return {first:first+3,notes,changes:[...changes]}
  }
  function stop(){
    token++
    cancelAnimationFrame(frame)
    clearTimeout(hintTimer)
  }
  function keyboard(){
    const keys=data.notes
    // Include a white neighbour on either side of a black tonic.
    const bottom=whites.filter(p=>p<=keys[0].pitch).at(-1)
    const top=whites.find(p=>p>=keys.at(-1).pitch)
    const visible=whites.filter(p=>p>=bottom&&p<=top)
    const unit=100/visible.length
    const accidentals=index>7?['','des','','es','','','ges','','as','','b','']:['','cis','','dis','','','fis','','gis','','ais','']
    const buttons=[]
    for(let n=bottom;n<=top;n++){
      const black=!whites.includes(n)
      const ordinal=visible.filter(x=>x<n).length
      const item=keys.find(x=>x.pitch===n)
      const natural=black?accidentals[n%12]:letters[whites.indexOf(n)%7]
      const name=item?.name||natural
      const style=black?'left:'+(unit*ordinal)+'%;width:'+(unit*.72)+'%':'width:'+unit+'%'
      const label=item?.label||name+octave[Math.floor(n/12)]
      buttons.push(`<button data-tone="${n}" class="${black?'dark':'light'}${item?' belongs':''}" style="${style}" aria-label="Zahrát ${label}">${name}</button>`)
    }
    return '<div class="scalePiano" role="group" aria-label="Klaviatura pro '+scales[index]+' dur">'+buttons.join('')+'</div>'
  }
  function switcher(){
    const options=(from,to)=>scales.slice(from,to).map((s,k)=>`<option value="${k+from}" ${index===k+from?'selected':''}>${s} dur</option>`).join('')
    return `<label class="chooseScale">Stupnice <select onchange="Major.choose(+this.value)">${options(0,1)}<optgroup label="S křížky">${options(1,8)}</optgroup><optgroup label="S béčky">${options(8,15)}</optgroup></select></label>`
  }
  function signatureHint(){
    if(!index) return 'V [C dur] hraješ jen na bílé klávesy. Za klíčem není žádný křížek ani béčko.'
    const count=data.changes.length
    const symbols=(index<=7?['křížek','křížky','křížků']:['béčko','béčka','béček'])[count===1?0:count<5?1:2]
    const altered=data.changes.map(v=>'['+v+']').join(' ')
    const same={eis:'f',his:'c',ces:'h',fes:'e'}
    const equivalents=data.changes.filter(x=>same[x]).map(x=>'['+x+'] hraješ na stejné bílé klávese jako ['+same[x]+'].')
    return `[${scales[index]} dur] má ${count} ${symbols}. V pořadí za klíčem čteš ${altered}. ${equivalents.join(' ')}`
  }
  function compare(){
    const examples=[
      [],
      [['Půltón · [e] a [f]',[4,5]],['Celý tón · [c] a [d]',[0,2]],['Přes černou',[0,1,2]]],
      [['S bílou klávesou',[16,17,19]],['S černou klávesou',[16,18,19]]],
      [['S bílou klávesou',[5,7,9,11]],['S černou klávesou',[5,7,9,10]]],
      [['První křížek',[5,6]],['Druhý křížek',[12,13]]],
      []
    ][page]
    if(!examples.length) return ''
    return '<div class="compare">'+examples.map(([label,notes])=>btn('▶ '+Noty.text(label),'Major.listen(['+notes+'])')).join('')+'</div>'
  }
  function show(next=0,selected,scroll=true){
    stop()
    silence()
    page=next
    index=selected??[0,0,1,8,2,0][page]
    position=-1
    data=model(index)
    const [title,intro,explanation]=instructions[page]
    const notes=data.notes
    const labels=notes.map(n=>n.label)
    const steps=page===1?'<div class="scaleGaps">'+[2,2,1,2,2,2,1].map(n=>'<span class="'+(n===1?'smallGap':'')+'">'+n+'</span>').join('')+'</div><small>Čísla mezi tóny udávají počet půltónů.</small>':''
    const link=page===5?'Procvičovat':pages[page+1]
    $('#major').innerHTML=`
      <div class="scaleSteps" aria-label="Kroky lekce">${pages.map((p,j)=>`<button onclick="Major.show(${j})" ${page===j?'aria-current="step"':''}>${j+1}. ${p}</button>`).join('')}</div>
      <h2>${Noty.text(title)}</h2>
      <p>${Noty.text(intro)}</p>
      ${page===5?switcher()+'<details class="tip"><summary>Jak si zapamatovat předznamenání?</summary><p>'+Noty.text('Křížky přibývají vždy v pořadí [fis], [cis], [gis], [dis], [ais], [eis], [his]. Béčka přibývají v pořadí [b], [es], [as], [des], [ges], [ces], [fes]. Stačí tedy vědět, kolik jich stupnice má, a odpočítat je od začátku.')+'</p></details>':''}
      ${compare()}
      <div class="scaleBoard">
        <div class="scaleTools">${btn('▶ Přehrát '+scales[index]+' dur','Major.listen()','go')} ${btn('Zahrát si s nápovědou','Major.tryIt()')}</div>
        <div id="scaleHint" role="status">Klepni na klávesu, název tónu nebo notu v osnově.</div>
        ${keyboard()}
        <div class="noteStrip">${notes.map((n,j)=>`<button class="pitch-name" data-tone="${n.pitch}" aria-label="Zahrát ${n.label}">${n.label}</button>`).join('')}</div>
        ${steps}
      </div>
      <p>${Noty.text(page===5?signatureHint():explanation)}</p>
      <div class="notationBox">${Noty.scaleStaff(index,data.first,labels)}</div>
      <div class="scaleMove">${page?btn('Zpět','Major.show('+(page-1)+')'):''}
      ${btn(page===5?link:'Dál · '+link,page===5?'Major.test()':'Major.show('+(page+1)+')','go')}</div>
      ${page===5?'':btn('Otevřít všechny stupnice','Major.show(5)','quiet')+btn('Přejít k procvičování','Major.test()','quiet')}
    `
    const board=$('#major .scaleBoard')
    board.onpointerdown=event=>{
      const key=event.target.closest('button[data-tone]')
      if(key && event.button===0) hit(Number(key.dataset.tone))
    }
    board.onclick=event=>{
      const key=event.target.closest('button[data-tone]')
      if(key && event.detail===0) hit(Number(key.dataset.tone))
    }
    $('#major .notationBox').onclick=event=>{
      const group=event.target.closest('[data-degree]')
      if(group) hit(data.notes[Number(group.dataset.degree)].pitch)
    }
    if(scroll) $('#major').scrollIntoView({block:'start'})
  }
  function choose(k){show(5,k,false)}
  function test(){
    stop()
    silence()
    position=-1
    clearMarks()
    hint('Na každý tón můžeš znovu klepnout.')
    Guide.practice()
  }
  function clearMarks(){
    document.querySelectorAll('#major .ring,#major .lit').forEach(el=>el.classList.remove('lit','ring'))
  }
  function mark(pitch,style='lit'){
    const degree=data.notes.findIndex(n=>n.pitch===pitch)
    document.querySelectorAll(`#major [data-tone="${pitch}"],#major [data-degree="${degree}"]`).forEach(el=>el.classList.add(style))
  }
  function hint(value){$('#scaleHint').innerHTML=Noty.text(value)}
  function prompt(){
    const next=data.notes[position]
    mark(next.pitch,'ring')
    hint('Zahraj ['+next.label+'] · '+(position+1)+' z 8')
  }
  function tryIt(){
    stop()
    silence()
    clearMarks()
    position=0
    prompt()
  }
  function hit(pitch){
    stop()
    clearMarks()
    sound([[pitch,0]],{manual:true})
    mark(pitch)
    if(position>=0){
      const target=data.notes[position]
      if(pitch!==target.pitch){
        hint('Zkus ['+target.label+'] o kousek '+(pitch<target.pitch?'vpravo.':'vlevo.'))
        mark(target.pitch,'ring')
      }else if(++position===8){
        position=-1
        hint('✓ Zahrála jsi celou stupnici!')
      }else prompt()
    }else{
      const tone=data.notes.find(n=>n.pitch===pitch)
      hint(tone?'Tohle je ['+tone.label+'].':'Tahle klávesa do ['+scales[index]+' dur] nepatří.')
    }
    hintTimer=setTimeout(()=>{
      document.querySelectorAll('#major .lit').forEach(el=>el.classList.remove('lit'))
      if(position>=0) prompt()
      else hint('Zkus další tón nebo si stupnici přehraj znovu.')
    },feedbackTime.detail)
  }
  async function listen(pitches=data.notes.map(n=>n.pitch)){
    stop()
    clearMarks()
    position=-1
    const request=token
    hint('Sleduj zvýrazněné klávesy.')
    const clock=await sound(pitches.map((p,i)=>[p,i*.65]),{follow:true})
    if(request!==token) return
    if(!clock) return hint('Zkus přehrávání znovu.')
    let previous=-1
    function update(){
      if(request!==token) return
      const j=Math.floor(clock()/.65)
      if(j!==previous){
        clearMarks()
        if(j>=pitches.length){
          hint('Teď to zkus sama. Můžeš si zapnout nápovědu.')
          return
        }
        if(j>=0){
          mark(pitches[j])
          const label=$('#major .scalePiano [data-tone="'+pitches[j]+'"]').getAttribute('aria-label').slice(7)
          hint('Zní ['+label+']')
        }
        previous=j
      }
      frame=requestAnimationFrame(update)
    }
    update()
  }
  return {resume:()=>show(page,index,false),model,show,choose,hit,listen,tryIt,stop,test}
})()
