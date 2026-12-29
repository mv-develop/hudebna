// Hints cue a strategy. Worked examples and exam review use the actual question.
const Help=(()=>{
  const hints=[
    'Poslechni si tón, chvíli počkej a představ si ho v hlavě. Teprve potom ho zazpívej na „ná“. Když ukazatel hlásí níž, jdi hlasem kousek výš, a naopak.',
    'Spodní linka je [e¹], mezera nad ní [f¹], druhá linka [g¹]. Takhle počítej po jedné až k hledané notě.',
    'Pod osnovou počítej od [c¹] dolů. Jsou tam malé [h], [a] a [g]. Nad osnovou počítej od horní linky [f²] nahoru. Jsou tam [g²], [a²], [h²] a [c³].',
    'Prázdná nota bez nožky je celá, prázdná s nožkou půlová a plná s nožkou čtvrťová. Jeden praporek znamená osminovou, dva šestnáctinovou. Celá pomlka visí pod linkou, půlová na lince leží. Tečka přidá polovinu délky.',
    'U čísel je nahoře počet not a dole jejich druh. Takt 3/4 má tři čtvrťové noty. U repetice se podívej, na které straně čáry jsou tečky. Tam leží opakovaný úsek.',
    'Počítej nahlas „raz a dva a tři a čtyři a“ a všímej si, na kterých slabikách zazní tlesknutí. Začni v pomalém tempu.',
    'Křížek zvyšuje, na klaviatuře jdeš o klávesu doprava. Béčko snižuje, jdeš o klávesu doleva. Odrážka křížek nebo béčko zruší.',
    '[C dur] nemá nic, [G dur] má jeden křížek [fis] a [F dur] jedno béčko [b]. Křížky přibývají v pořadí stupnic [G], [D], [A], [E], [H], [Fis], [Cis]. Béčka v pořadí [F], [B], [Es], [As], [Des], [Ges], [Ces].',
    'Poslechni si akord a řekni si, jestli zní spíš vesele, nebo smutně. Když si nejsi jistá, zazpívej si spodní a prostřední tón. V dur jsou od sebe dál, v moll blíž.',
    'Najdi v souzvuku nejnižší a nejvyšší tón. Pokud mezi nimi slyšíš ještě jeden, jsou tři.',
    'Pusť si souzvuk několikrát. Nejsnáz uslyšíš vrchní tón, potom spodní. Prostřední hledej nakonec. Tón si nejdřív představ, pak ho zazpívej.',
    'Zachyť první tón melodie, kterou máš zpívat, a jdi jen za ní. Když tě druhá melodie ruší, pusť si zadání ještě jednou a sleduj zase jen tu svou.',
    'Nejdřív si řekni, kudy melodie jde, jestli nahoru, nebo dolů. Zazpívej první dva tóny, potom přidávej další.',
    'Nejdřív si písničku zazpívej tak, jak ji znáš. Pak poslouchej nový tón, představ si na něm první slabiku a teprve potom začni.',
    'Piano znamená slabě, forte silně a mezzo středně. Dvě stejná písmena znamenají „velmi“. Rozevírající se značka zesiluje, zavírající se zeslabuje.',
    'Od nejpomalejšího po nejrychlejší jdou takhle: grave, largo, lento, adagio, andante, allegretto, allegro, vivace, presto.',
    'Ženské hlasy jsou od nejvyššího soprán, mezzosoprán a alt. Mužské tenor, baryton a bas. U ostatních slov jde o počet lidí.'
  ]
  const shortName=p=>['c','cis','d','es','e','f','fis','g','as','a','b','h'][(p+12)%12]+(p<0?'':p<12?'¹':p<24?'²':'³')
  const label=p=>'['+shortName(p)+']'
  const line=notes=>notes.map((n,j)=>[n,j*.72])
  const hear=(name,audio)=>btn('▶ '+name,'sound('+JSON.stringify(audio)+')')
  // Explains one term. For lessons 2 and 3 `j` is the position of the note.
  function fact(i,j,rest=false){
    switch(i){
      case 1:case 2:{
        const n=j,anchor=n<10?5:13
        const path=Array.from({length:Math.abs(n-anchor)+1},(_,k)=>'['+note[anchor+k*Math.sign(n-anchor)]+']')
        return Guide.location(n)+'. '+(n===anchor?'Tuhle notu se vyplatí znát zpaměti.':'Od '+(anchor===5?'spodní':'horní')+' linky počítej '+path.join(' → '))
      }
      case 3:{
        const shape=(rest?['Visí pod čtvrtou linkou','Leží na třetí lince','Vypadá jako zalomená čárka','Má jeden háček','Má dva háčky','Leží na třetí lince a má tečku','Vypadá jako zalomená čárka a má tečku']:['Prázdná hlavička bez nožky','Prázdná hlavička s nožkou','Plná hlavička s nožkou','Plná hlavička s jedním praporkem','Plná hlavička se dvěma praporky','Prázdná hlavička s nožkou a tečkou','Plná hlavička s nožkou a tečkou'])[j]
        return shape+'. Je to '+pairs(3)[j][0].replace(/^\S+/,w=>w+(rest?' pomlka':' nota'))+'. '+['Trvá čtyři doby, tedy celý takt 4/4.','Trvá dvě doby.','Trvá jednu dobu.','Trvá půl doby.','Trvá čtvrt doby.','Dvě doby a jedna za tečku jsou tři.','Jedna doba a půl doby za tečku je jeden a půl.'][j]
      }
      case 4:return ['Horní dvojka a spodní čtyřka znamenají dvě čtvrťové noty. Počítej RAZ dva.','Horní trojka a spodní čtyřka znamenají tři čtvrťové noty. Počítej RAZ dva tři.','Horní čtyřka a spodní čtyřka znamenají čtyři čtvrťové noty. Počítej RAZ dva tři čtyři.','Horní šestka a spodní osmička znamenají šest osminových not. Počítej RAZ dva tři ČTYŘI pět šest.','Tečky jsou vpravo od čáry, takže opakovaný úsek tady začíná.','Tečky jsou vlevo od čáry, takže opakovaný úsek tady končí. Vrať se na jeho začátek a zahraj ho znovu.'][j]
      case 6:return ['Křížek zvýší tón o půltón, tedy o klávesu doprava.','Béčko sníží tón o půltón, tedy o klávesu doleva.','Odrážka zruší předchozí křížek nebo béčko.','Zvýšené [f] se jmenuje [fis]. Je to černá klávesa hned vpravo od [f].','Snížené [h] se česky jmenuje [b]. Je to černá klávesa hned vlevo od [h].','Snížené [e] se jmenuje [es]. Je to černá klávesa hned vlevo od [e].','Zvýšené [c] se jmenuje [cis]. Je to černá klávesa hned vpravo od [c].'][j]
      case 7:{
        if(j===0) return '[C dur] se hraje jen na bílých klávesách, proto nemá žádný křížek ani béčko.'
        const altered=key(j).split(', ').map(n=>'['+n+']').join(' ')
        return '['+scales[j]+' dur] má v předznamenání '+altered+'. '+(j===8?'Místo každého [h] se hraje [b].':j<8?'Pomůcka. Poslední křížek je vždy půltón pod tónem, podle kterého se stupnice jmenuje.':'Pomůcka. Stupnice se jmenuje podle předposledního béčka.')
      }
      case 14:return ['Piano znamená slabě, pianissimo velmi slabě.','Piano znamená slabě.','Mezzo znamená středně, piano slabě.','Mezzo znamená středně, forte silně.','Forte znamená silně.','Forte znamená silně, fortissimo velmi silně.','Značka se zleva doprava rozevírá, zvuk zesiluje.','Značka se zleva doprava zavírá, zvuk slábne.','Oblouček spojuje tóny, mezi nimi není mezera.','Tečka u noty znamená, že je tón krátký a oddělený od dalšího.','Čára mezi notami znamená plynulé sklouznutí z jednoho tónu na druhý.','Čárka u noty znamená, že se tón drží po celou svou délku.'][j]
      case 15:return ['Grave je z devíti temp nejpomalejší a zní vážně.','Largo je velmi pomalé a široké.','Lento znamená pomalu.','Adagio je pomalé a klidné.','Andante odpovídá klidné chůzi.','Allegretto je o něco pomalejší než allegro.','Allegro je rychlé a živé.','Vivace je ještě živější než allegro.','Presto je z devíti temp nejrychlejší.'][j]
      case 16:return j<6?(j<3?'Ženské':'Mužské')+' hlasy jsou od nejvyššího '+pairs(16).slice(j<3?0:3,j<3?3:6).map(r=>r[0]).join(' → ')+'.':['Sólista vystupuje sám.','Duo jsou dva lidé.','Trio jsou tři lidé.','Kvarteto jsou čtyři lidé.','Kvinteto je pět lidí.','Sexteto je šest lidí.','Noneto je devět lidí.'][j-6]
    }
  }
  function listen(x){
    const {i,audio,c}=x
    const a=audio.map(e=>e[0])
    if(x.hear) return x.hear.map(([name,sounds])=>hear(name,sounds)).join('')
    if(i===5){
      const on=x.rhythm.grid
      return HDU.counts(on)+btn('▶ Pomalu','Rhythm.slowDemo('+JSON.stringify(on)+')')
    }
    if(!a.length) return ''
    if(x.say) return hear('Melodie',x.melody)
    let buttons=hear('Zadání',audio)
    if(x.sing) return '<div class="replay">'+buttons+hear('Řešení',x.melody??line(x.sing))+'</div><p>Na klaviatuře si můžeš tóny zkontrolovat.</p>'+piano()
    if(i>=8&&i<=10) buttons+=hear('Zdola',line(c))+hear('Shora',line(c.slice().reverse()))
    if(i===8) buttons+=versions(x)
    if(i===11) buttons+=hear('Spodní hlas',line(a.slice(0,3)))+hear('Vrchní hlas',line(a.slice(3,6)))+hear('Po pauze',line(a.slice(6)))
    if(i===12||i===13) buttons+=hear('První melodie',audio.slice(0,3))+hear('Druhá melodie',audio.slice(3).map(([v,t])=>[v,+(t-audio[3][1]).toFixed(2)]))
    return '<div class="replay">'+buttons+'</div>'
  }
  // The same chord in both versions, offered once the learner has answered.
  function versions(x){
    const form=(name,third)=>hear(name,[0,third,7].map(n=>[x.c[0]+n,0]))
    return form('Tenhle akord jako dur',4)+form('Tenhle akord jako moll',3)
  }
  function contrast(x){
    return '<div class="contrast"><b>V čem je rozdíl?</b><p>Pusť si stejný akord v obou podobách. Mění se jen prostřední tón.</p><div class="replay">'+versions(x)+'</div></div>'
  }
  function solution(x){
    return (x.say?'<p><b>'+Noty.text(x.say)+'</b></p>':'')+'<p>'+Noty.text(x.why)+'</p>'+listen(x)+(x.i===5||x.sing||x.say?'':'<div class="worked">Řešení · '+x.ans+'</div>')
  }
  function coach(x,opened=false){
    return '<details class="tip" '+(opened?'open':'')+'><summary>Jak na to?</summary><p>'+Noty.text(x.hint??hints[x.i])+'</p>'+
      '<details><summary>Ukázat řešení s vysvětlením</summary>'+solution(x)+'</details></details>'
  }
  function review(x,j){
    return '<details class="tip"><summary>'+(x.solved?'':'Přeskočeno · ')+L[x.i][0]+'</summary><b>'+x.t+'</b>'+(x.i===5?'':x.visual)+
      (!x.solved||x.sing||x.say?'':x.i===5?'<p>'+x.rhythmError+'</p>':'<div>Tvá volba · '+x.chosen+'</div>')+solution(x)+
      btn('Vrátit se k výkladu','openL('+x.i+')')+'</details>'
  }
  return {coach,review,contrast,label,fact}
})()
