// A lesson has three steps: a page to read, scored practice and oral tasks.
const Guide=(()=>{
  const goals=[
    'Najdi tón, který slyšíš',
    'Pojmenuj noty na osnově',
    'Pojmenuj noty pod osnovou a nad ní',
    'Řekni, kolik dob trvá nota a pomlka',
    'Přečti takt a najdi, co se opakuje',
    'Vytleskej rytmus, který slyšíš',
    'Zvyš nebo sniž tón o půltón',
    'Vyjmenuj tóny a předznamenání',
    'Poznej durový a mollový akord',
    'Poznej, jestli zní dva tóny, nebo tři',
    'Najdi jednotlivé tóny souzvuku',
    'Sleduj vrchní, nebo spodní melodii',
    'Zapamatuj si krátkou melodii',
    'Poznej melodii, která začíná jinde',
    'Nauč se značky a italské názvy',
    'Nauč se devět italských temp',
    'Nauč se hlasy a názvy seskupení',
    '10 otázek a rozbor chyb'
  ]
  const reflect=[
    'Zahraj na klaviatuře libovolný tón. Pak najdi jeden vyšší a jeden nižší.',
    'Vyjmenuj zpaměti noty na pěti linkách odspodu. Pak noty ve čtyřech mezerách.',
    'Vyjmenuj zpaměti noty od malého [g] nahoru po [c³] a potom zpátky dolů.',
    'Řekni zpaměti, kolik dob trvá celá, půlová, čtvrťová, osminová a šestnáctinová nota.',
    'Vysvětli nahlas, jaký je rozdíl mezi taktem 3/4 a taktem 6/8.',
    'Vytleskej poslední rytmus ještě jednou, tentokrát bez přehrání.',
    'Řekni, které dvě dvojice sousedních bílých kláves jsou od sebe jen půltón.',
    'Vyjmenuj zpaměti tóny stupnice [G dur] a řekni, jaké má předznamenání.',
    'Vysvětli vlastními slovy, podle čeho poznáš dur a moll.',
    'V části „U zkoušky“ si pusť ještě jeden souzvuk a řekni, kolik má tónů.',
    'Najdi na klaviatuře tóny [c¹], [e¹] a [g¹]. Zahraj je zdola nahoru a potom shora dolů.',
    'V části „U zkoušky“ si pusť dvojhlas a sleduj v něm jen spodní melodii.',
    'Zahraj na klaviatuře vlastní melodii ze tří tónů. Pak ji zpaměti zopakuj.',
    'Zahraj tři tóny od [c¹] a potom stejnou melodii od [d¹].',
    'Řekni zpaměti dynamické značky od nejslabší po nejsilnější.',
    'Řekni zpaměti všech devět temp od nejpomalejšího po nejrychlejší.',
    'Vyjmenuj zpaměti ženské a potom mužské hlasy, vždy od nejvyššího.'
  ]
  const pitches=[-5,-3,-1,0,2,4,5,7,9,11,12,14,16,17,19,21,23,24]
  function location(n){
    if(n===4) return 'Těsně pod první linkou'
    if(n===14) return 'Těsně nad pátou linkou'
    if(n===0||n===16) return n===0?'Pod druhou pomocnou linkou':'Nad první pomocnou linkou'
    if(n===2) return 'Mezi dvěma pomocnými linkami dole'
    if(n===3||n===1) return ((5-n)/2)+'. pomocná linka dole'
    if(n>14) return ((n-13)/2)+'. pomocná linka nahoře'
    return n%2 ? ((n-3)/2)+'. linka odspodu' : ((n-4)/2)+'. mezera odspodu'
  }
  // Where the meaning is a sound or a pulse, a row of the overview can be played.
  // Events are [pitch, time, duration, level].
  function sample(i,j){
    const line=(keys,span,hold,level)=>keys.map((k,n)=>[k,n*span,hold,[level].flat()[n]??level])
    if(i===3){
      const value=[4,2,1,.5,.25,3,1.5][j],beat=.68
      const knocks=Array.from({length:Math.max(2,Math.ceil(value))},(_,n)=>[-5,n*beat,.15,.4])
      return value<1?knocks.concat(line(Array(2/value).fill(7),beat*value,beat*value*.83,.92)):
        knocks.slice(0,Math.ceil(value)).concat([[7,0,beat*value-.04,.92]])
    }
    if(i===4&&j<4){
      const count=[2,3,4,6][j],group=j===3?3:count
      return line(Array(2*count).fill(7),j===3?.34:.59,.22,Array.from({length:2*count},(_,n)=>n%group?.45:1.12))
    }
    if(i===14&&j!==10) return line(j===8?[9,11,12]:[9,9,9],.66,j===9?.14:j===8?.72:j===11?.65:.52,
      j===6?[.23,.56,1.1]:j===7?[1.1,.56,.23]:[.18,.32,.49,.69,.89,1.15][j]??.84)
    if(i===15){
      const span=60/[44,50,59,76,94,110,132,162,190][j]
      return line(Array(6).fill(9),span,span*.83,.92)
    }
  }
  function listen(j){
    const events=sample(idx,j)
    return events?btn('▶ Poslechnout','sound('+JSON.stringify(events)+')'):''
  }
  let stage,waiting=false
  function lock(){waiting=true}
  function unlock(){waiting=false}
  function start(){
    stage=-1
    waiting=false
    show(0,false)
  }
  function tabs(){
    const names=idx===17?['Začátek','Kvíz','Ústní nácvik']:['Výklad','Procvičování','U zkoušky']
    const order=idx===17?[0,2,1]:[0,1,2]
    return '<nav class="stepTabs" aria-label="Části lekce">'+order.map((k,j)=>
      '<button '+(stage===k?'aria-current="step"':'')+' onclick="Guide.show('+k+')"><span>'+(j+1)+'</span>'+names[k]+'</button>').join('')+'</nav>'
  }
  function film(){
    const video=L[idx][3]
    return '<p class="film"><a target="_blank" rel="noopener" href="https://www.youtube.com/watch?v='+video[0]+'">▷ Video: '+video[1]+' ↗</a><small>'+video[2]+' · '+video[3]+'</small>'+video[4]+'</p>'
  }
  function explanation(){
    if(idx===17) return '<h2>Ústní nácvik</h2><p>Projdeš si zadání ze všech pěti okruhů. Na teorii odpovídej nahlas, rytmus vytleskej a tóny najdi na klaviatuře. Pak si otevři řešení a porovnej ho se svou odpovědí. Nic se tu neznámkuje.</p>'+
      btn('Začít ústní nácvik','Guide.show(2)','go')+
      '<h2>Kvíz</h2><p>'+L[17][2]+' Otázku můžeš přeskočit a vrátit se k ní před koncem. Hotovou odpověď už změnit nejde.</p>'+
      btn('Začít kvíz','Guide.practice()')+film()
    if(idx===7) return '<section id="major"></section>'+film()
    return '<h2>Co potřebuješ vědět</h2>'+L[idx][2].split('\n').map(p=>'<p>'+p+'</p>').join('')+
      Noty.intro(idx)+Noty.exampleRows(idx,listen)+film()+
      '<div class="advance">'+btn('Začít procvičovat →','Guide.practice()','go')+'</div>'
  }
  function show(k,move=true){
    if(waiting||stage===k) return
    Chords.stop();Major.stop();Rhythm.stop();silence()
    stage=k
    const box=$('#guide')
    box.hidden=k!==0
    $('#test').hidden=k!==1
    $('#oral').hidden=k!==2
    $('#stages').innerHTML=tabs()
    if(k===2) HDU.show()
    else if(k===1) Study.start()
    else if(!box.innerHTML){
      box.innerHTML=HDU.context(idx)+explanation()
      if(idx===7) Major.show(0,0,false)
    }else if(idx===7) Major.resume()
    if(move) $('#stages').scrollIntoView({block:'start'})
  }
  return {start,show,practice:()=>show(1),lock,unlock,goals,reflect,location,pitches}
})()
