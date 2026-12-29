// Hints cue a strategy. Worked examples and exam review use the actual question.
const Help=(()=>{
  const hints=[
    'Pusť si dvojici znovu a soustřeď se jen na druhý tón. Zní výš než první, níž, nebo úplně stejně?',
    'Spodní linka je [e¹], mezera nad ní [f¹], druhá linka [g¹]. Takhle počítej po jedné až k hledané notě.',
    'Pod osnovou počítej od [c¹] dolů. Jsou tam malé [h], [a] a [g]. Nad osnovou počítej od horní linky [f²] nahoru. Jsou tam [g²], [a²], [h²] a [c³].',
    'Prázdná nota bez nožky je celá, prázdná s nožkou půlová a plná s nožkou čtvrťová. Jeden praporek znamená osminovou, dva šestnáctinovou. Celá pomlka visí pod linkou, půlová na lince leží. Tečka přidá polovinu délky.',
    'U čísel je nahoře počet not a dole jejich druh. Takt 3/4 má tři čtvrťové noty. U repetice se podívej, na které straně čáry jsou tečky. Tam leží opakovaný úsek.',
    'Počítej nahlas „raz a dva a tři a čtyři a“ a všímej si, na kterých slabikách zazní tlesknutí. Začni v pomalém tempu.',
    'Křížek zvyšuje, na klaviatuře jdeš o klávesu doprava. Béčko snižuje, jdeš o klávesu doleva. Odrážka křížek nebo béčko zruší.',
    '[C dur] nemá nic, [G dur] má jeden křížek [fis] a [F dur] jedno béčko [b]. Křížky přibývají v pořadí stupnic [G], [D], [A], [E], [H], [Fis], [Cis]. Béčka v pořadí [F], [B], [Es], [As], [Des], [Ges], [Ces].',
    'Pusť si neznámý akord se vzorem dur a potom se vzorem moll. Jednou uslyšíš dvakrát totéž a to je odpověď.',
    'Najdi v souzvuku nejnižší a nejvyšší tón. Pokud mezi nimi slyšíš ještě jeden, jsou tři.',
    'Porovnej tón po pauze s nejnižším tónem souzvuku. Není to on? Zkus nejvyšší. Když nesedí ani ten, je to prostřední.',
    'Poslouchej hlavně první tón po pauze. Je to ten nižší, nebo ten vyšší z první dvojice?',
    'Nejdřív si obě melodie vytleskej. Když mají stejný rytmus, porovnej prostřední tón. Právě ten se může změnit.',
    'První tón je jiný vždycky, to nevadí. Porovnej, jak velký je krok z prvního tónu na druhý. Když je v obou melodiích stejný, odpověz ano.',
    'Piano znamená slabě, forte silně a mezzo středně. Dvě stejná písmena znamenají „velmi“. Rozevírající se značka zesiluje, zavírající se zeslabuje.',
    'Od nejpomalejšího po nejrychlejší jdou takhle: grave, largo, lento, adagio, andante, allegretto, allegro, vivace, presto.',
    'Ženské hlasy jsou od nejvyššího soprán, mezzosoprán a alt. Mužské tenor, baryton a bas. U ostatních slov jde o počet lidí.'
  ]
  const shortName=p=>['c','cis','d','es','e','f','fis','g','as','a','b','h'][(p+12)%12]+(p<0?'':p<12?'¹':p<24?'²':'³')
  const label=p=>'['+shortName(p)+']'
  const display=ns=>ns.map(label).join(' ')
  const line=notes=>notes.map((n,j)=>[n,j*.72])
  const hear=(name,audio)=>btn('▶ '+name,'sound('+JSON.stringify(audio)+')')
  function reason(x){
    const {i,c,term,ans,audio}=x
    const j=pairs(i).findIndex(row=>row[0]===term)
    if(x.span) return distance(x.span)
    const a=audio.map(e=>e[0])
    // E major is the only generated chord whose black key is a sharp named gis.
    const spell=s=>c?.[0]===4&&c[1]===8?s.replaceAll('[as¹]','[gis¹]'):s
    switch(i){
      case 0:return 'První tón je '+label(a[0])+', druhý '+label(a[1])+'. '+(a[0]===a[1]?'Je to dvakrát stejný tón.':'Druhý je '+(a[1]>a[0]?'vyšší, na klaviatuře leží víc vpravo.':'nižší, na klaviatuře leží víc vlevo.'))
      case 1:case 2:{
        const n=note.indexOf(ans)
        const anchor=n<10?5:13
        const path=Array.from({length:Math.abs(n-anchor)+1},(_,k)=>'['+note[anchor+k*Math.sign(n-anchor)]+']')
        return Guide.location(n)+'. '+(n===anchor?'Tuhle notu se vyplatí znát zpaměti.':'Od '+(anchor===5?'spodní':'horní')+' linky počítej '+path.join(' → '))
      }
      case 3:{
        const rest=x.t.includes('pomlka')
        const shape=(rest?['Visí pod čtvrtou linkou','Leží na třetí lince','Vypadá jako zalomená čárka','Má jeden háček','Má dva háčky','Leží na třetí lince a má tečku','Vypadá jako zalomená čárka a má tečku']:['Prázdná hlavička bez nožky','Prázdná hlavička s nožkou','Plná hlavička s nožkou','Plná hlavička s jedním praporkem','Plná hlavička se dvěma praporky','Prázdná hlavička s nožkou a tečkou','Plná hlavička s nožkou a tečkou'])[j]
        return shape+'. Je to '+term.replace(/^\S+/,w=>w+(rest?' pomlka':' nota'))+'. '+['Trvá čtyři doby, tedy celý takt 4/4.','Trvá dvě doby.','Trvá jednu dobu.','Trvá půl doby.','Trvá čtvrt doby.','Dvě doby a jedna za tečku jsou tři.','Jedna doba a půl doby za tečku je jeden a půl.'][j]
      }
      case 4:return ['Horní dvojka a spodní čtyřka znamenají dvě čtvrťové noty. Počítej RAZ dva.','Horní trojka a spodní čtyřka znamenají tři čtvrťové noty. Počítej RAZ dva tři.','Horní čtyřka a spodní čtyřka znamenají čtyři čtvrťové noty. Počítej RAZ dva tři čtyři.','Horní šestka a spodní osmička znamenají šest osminových not. Počítej RAZ dva tři ČTYŘI pět šest.','Tečky jsou vpravo od čáry, takže opakovaný úsek tady začíná.','Tečky jsou vlevo od čáry, takže opakovaný úsek tady končí. Vrať se na jeho začátek a zahraj ho znovu.'][j]
      case 5:return 'Tleskni na tučné slabiky, na ostatních jen počítej.'
      case 6:return ['Křížek zvýší tón o půltón, tedy o klávesu doprava.','Béčko sníží tón o půltón, tedy o klávesu doleva.','Odrážka zruší předchozí křížek nebo béčko.','Zvýšené [f] se jmenuje [fis]. Je to černá klávesa hned vpravo od [f].','Snížené [h] se česky jmenuje [b]. Je to černá klávesa hned vlevo od [h].','Snížené [e] se jmenuje [es]. Je to černá klávesa hned vlevo od [e].','Zvýšené [c] se jmenuje [cis]. Je to černá klávesa hned vpravo od [c].'][j]
      case 7:{
        if(j===0) return '[C dur] se hraje jen na bílých klávesách, proto nemá žádný křížek ani béčko.'
        const altered=key(j).split(', ').map(n=>'['+n+']').join(' ')
        return '['+term+'] má v předznamenání '+altered+'. '+(j===8?'Místo každého [h] se hraje [b].':j<8?'Pomůcka. Poslední křížek je vždy půltón pod tónem, podle kterého se stupnice jmenuje.':'Pomůcka. Stupnice se jmenuje podle předposledního béčka.')
      }
      case 8:return 'Mezi spodním a prostředním tónem jsou '+(ans==='dur'?'čtyři':'tři')+' půltóny, proto je to '+ans+'.'
      case 9:return 'Zazněly tóny '+spell(display(c))+'. '+(c.length===3?'Mezi krajními tóny je ještě '+spell(label(c[1]))+', takže jsou tři.':'Žádný další mezi nimi není, takže jsou dva.')
      case 10:return 'Souzvuk má zdola tóny '+spell(display(c))+'. Po pauze zaznělo '+spell(label(a.at(-1)))+', tedy '+ans+' tón.'
      case 11:return 'Spodní melodie začíná na '+label(a[0])+', vrchní na '+label(a[3])+'. Po pauze zaznělo '+display(a.slice(6))+', tedy '+ans+' melodie.'
      case 12:return ans==='jiný rytmus'?'Tóny jsou stejné. Druhý ale přišel dřív, takže před třetím byla delší mezera.':ans==='jiný tón'?'Prostřední tón se změnil z '+label(a[1])+' na '+label(a[4])+'. Rytmus zůstal stejný.':'Obakrát zaznělo '+display(a.slice(0,3))+' ve stejném rytmu.'
      case 13:{
        const d=a[3]-a[0]
        return 'Druhá melodie začíná o '+Math.abs(d)+' půltóny '+(d<0?'níž':'výš')+'. '+(ans==='ano'?'O stejný kus se posunuly i další dva tóny.':'Prostřední tón by měl být '+label(a[1]+d)+', ale zaznělo '+label(a[4])+'.')
      }
      case 14:return ['Piano znamená slabě, pianissimo velmi slabě.','Piano znamená slabě.','Mezzo znamená středně, piano slabě.','Mezzo znamená středně, forte silně.','Forte znamená silně.','Forte znamená silně, fortissimo velmi silně.','Značka se zleva doprava rozevírá, zvuk zesiluje.','Značka se zleva doprava zavírá, zvuk slábne.','Oblouček spojuje tóny, mezi nimi není mezera.','Tečka u noty znamená, že je tón krátký a oddělený od dalšího.','Čára mezi notami znamená plynulé sklouznutí z jednoho tónu na druhý.','Čárka u noty znamená, že se tón drží po celou svou délku.'][j]
      case 15:return ['Grave je z devíti temp nejpomalejší a zní vážně.','Largo je velmi pomalé a široké.','Lento znamená pomalu.','Adagio je pomalé a klidné.','Andante odpovídá klidné chůzi.','Allegretto je o něco pomalejší než allegro.','Allegro je rychlé a živé.','Vivace je ještě živější než allegro.','Presto je z devíti temp nejrychlejší.'][j]
      case 16:return j<6?(j<3?'Ženské':'Mužské')+' hlasy jsou od nejvyššího '+pairs(16).slice(j<3?0:3,j<3?3:6).map(r=>r[0]).join(' → ')+'.':['Sólista vystupuje sám.','Duo jsou dva lidé.','Trio jsou tři lidé.','Kvarteto jsou čtyři lidé.','Kvinteto je pět lidí.','Sexteto je šest lidí.','Noneto je devět lidí.'][j-6]
    }
  }
  function listen(x){
    const {i,audio,c}=x
    const a=audio.map(e=>e[0])
    if(i===1||i===2) return hear('Tón',[[Guide.pitches[note.indexOf(x.ans)],0]])
    if(i===5){
      const on=x.rhythm.grid
      return HDU.counts(on)+btn('▶ Pomalu','Rhythm.slowDemo('+JSON.stringify(on)+')')
    }
    if(!a.length) return ''
    let buttons=hear('Zadání',audio)
    if(i===0) buttons+=hear('Pomaleji',[[a[0],0],[a[1],1.2]])
    if(i>=8&&i<=10) buttons+=hear('Zdola',line(c))+hear('Shora',line(c.slice().reverse()))
    if(i===11) buttons+=hear('Spodní hlas',line(a.slice(0,3)))+hear('Vrchní hlas',line(a.slice(3,6)))+hear('Po pauze',line(a.slice(6)))
    if(i===12||i===13) buttons+=hear('První melodie',audio.slice(0,3))+hear('Druhá melodie',audio.slice(3).map(([v,t])=>[v,+(t-audio[3][1]).toFixed(2)]))
    return '<div class="replay">'+buttons+'</div>'
  }
  function solution(x){
    return '<p>'+Noty.text(reason(x))+'</p>'+listen(x)+(x.i===5?'':'<div class="worked">Řešení · '+Noty.option(x.i,x.ans)+'</div>')
  }
  function coach(x,opened=false){
    return '<details class="tip" '+(opened?'open':'')+'><summary>Jak na to?</summary><p>'+Noty.text(x.span?'Leží mezi vyznačenými klávesami ještě nějaká další, bílá nebo černá? Když ne, je to půltón. Když jednu přeskočíš, je to celý tón.':hints[x.i])+'</p>'+
      '<details><summary>Ukázat řešení s vysvětlením</summary>'+solution(x)+'</details></details>'
  }
  function review(x,j){
    return '<details class="tip"><summary>'+(x.solved?'':'Přeskočeno · ')+L[x.i][0]+'</summary><b>'+x.t+'</b>'+(x.i===5?'':x.visual)+
      (!x.solved?'':x.i===5?'<p>'+x.rhythmError+'</p>':'<div>Tvá volba · '+Noty.option(x.i,x.chosen)+'</div>')+solution(x)+
      btn('Vrátit se k výkladu','openL('+x.i+')')+'</details>'
  }
  return {coach,review}
})()
