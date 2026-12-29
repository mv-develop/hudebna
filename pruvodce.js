// Each lesson has a model and a guided activity. Only the practice view scores answers.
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
  // One cell is one visible action. An empty set of keys marks a rest.
  const beat=(label,keys,span=.7,hold=span*.83,level=.92)=>({label,keys:[keys].flat(),span,hold,level})
  const run=(keys,labels=[],span=.7)=>keys.map((k,j)=>beat(labels[j]??String(j+1),k,span))
  const pause=(time=.5)=>beat('pauza',[],time)
  const item=(name,why,cells=[],image='',flats=false)=>({name,why,cells,image,flats})
  const page=(heading,lead,items,action,keys=false)=>({heading,lead,items,action,keys})
  const tones=ns=>run(ns.map(n=>pitches[n]),ns.map(n=>'['+note[n]+']'))
  const tag=Noty.text
  function pitchPage(i,next){
    const range=i===1?(next?[5,7,9,11,13,6,8,10,12]:[3,4,5,6,7,8,9,10]):next?[2,1,0,3,4,5,10,11,12,13,14,15,16,17]:[3,2,1,0,4,5,13,14,15,16,17]
    const items=range.map(n=>{
      const anchor=i===1&&!next?3:n<=3?3:n<10?5:13
      const path=Array.from({length:Math.abs(n-anchor)+1},(_,j)=>anchor+Math.sign(n-anchor)*j)
      const tip=path.length===1?'Od téhle noty se dobře počítají ostatní.':
        'Od ['+note[anchor]+'] počítej '+(n>anchor?'nahoru':'dolů')+'. '+path.map(k=>'['+note[k]+']').join(' ')
      return {...item('['+note[n]+']',location(n)+'. '+tip,tones([n]),Noty.pitch(n)),marks:[pitches[n]]}
    })
    const row=(name,why,ns)=>item(name,why,tones(ns),Noty.sequence(ns,ns.map(n=>note[n])))
    if(i===1&&next) items.unshift(
      row('Na linkách','Pět linek odspodu. Mezi sousedními linkami vždy jeden tón přeskočíš.',[5,7,9,11,13]),
      row('V mezerách','Čtyři mezery odspodu. Také tady vždy jeden tón přeskočíš.',[6,8,10,12]))
    if(i===2&&!next) items.unshift(
      row('Pod osnovou','Od [c¹] dolů přes malé [h] a malé [a] až k malému [g].',[3,2,1,0]),
      row('Nad osnovou','Od [f²] na horní lince nahoru až k [c³].',[13,14,15,16,17]))
    if(i===1) return next?
      page('Noty na linkách a v mezerách','Na linkách leží odspodu [e¹], [g¹], [h¹], [d²] a [f²]. V mezerách leží odspodu [f¹], [a¹], [c²] a [e²]. Když se naučíš tyhle dvě řady, nemusíš každou notu odpočítávat.',items,'Pusť si „Na linkách“ a říkej názvy nahlas. Pak to samé zkus s „V mezerách“. Nakonec obě řady řekni zpaměti.'):
      page('Jak se čte osnova','Osnova má pět linek a počítají se odspodu. Nota leží buď na lince, nebo v mezeře mezi linkami. Čím výš leží, tím vyšší je tón. Číslice u názvu znamená oktávu. [c¹] se čte „c jednočárkované“, [c²] „c dvoučárkované“.',items,'Klepni postupně na [c¹], [d¹] a [e¹]. Každá další nota leží o jednu pozici výš. [c¹] má vlastní krátkou linku pod osnovou, [d¹] je těsně pod spodní linkou a [e¹] na spodní lince.',true)
    return next?
      page('Celý rozsah od malého [g] po [c³]','U zkoušky máš znát názvy všech těchhle not. Pod [c¹] leží malé [h], malé [a] a malé [g]. Nad horní linkou, kde je [f²], leží [g²], [a²], [h²] a [c³].',items,'Vyber si notu a řekni nahlas její název i s oktávou, třeba „malé a“ nebo „a dvoučárkované“. Tyhle dvě se jmenují podobně, ale jedna leží pod osnovou a druhá nad ní.'):
      page('Noty pod osnovou a nad ní','Příliš vysoké a příliš nízké tóny se na osnovu nevejdou. Píšou se na krátké pomocné linky pod ní nebo nad ní. Pod [c¹] leží malé [h], [a] a [g]. Patří do malé oktávy a píšou se bez číslice.',items,'Pusť si „Pod osnovou“ a sleduj, jak noty klesají. Potom si pusť „Nad osnovou“. Názvy říkej nahlas. Jednotlivé noty si pak projdi po jedné.')
  }
  function lengths(next){
    const index=[2,1,0,3,4,5,6]
    const examples=index.map(j=>{
      const [name,meaning]=pairs(3)[j], value=[4,2,1,.5,.25,3,1.5][j]
      const rest=next,unit=.68
      const why=['Prázdná hlavička bez nožky.','Prázdná hlavička s nožkou.','Plná hlavička s nožkou.','Jeden praporek. Za dobu se vejdou dvě.','Dva praporky. Za dobu se vejdou čtyři.','Dvě doby plus jedna za tečku.','Jedna doba plus půl doby za tečku.'][j]
      // A low knock marks every beat, so that a length can be counted.
      const knock=cell=>({...cell,pulse:true})
      const parts=Array.from({length:Math.ceil(value)},(_,k)=>unit*Math.min(1,value-k))
      const cells=rest?[knock(beat('tón',7,unit,unit)),...parts.map(span=>knock(beat('ticho',[],span))),{...beat('tón',7,unit),pulse:value>=1&&value%1===0}]:
        value<1?Array.from({length:2/value},(_,k)=>({...beat(k%(1/value)?(value===.5?'a':'·'):String(1+k*value),7,unit*value),pulse:k%(1/value)===0})):
        parts.map((span,k)=>knock(beat(k===0?'hraj':span<unit?'½':'drž',k===0?7:[],span,unit*value-.04)))
      const cue=rest?['Visí pod čtvrtou linkou odspodu. Celý takt je ticho.','Leží na třetí lince odspodu.','Má tvar zalomené čárky.','Má jeden háček.','Má dva háčky.','Tečka přidá jednu dobu ticha.','Tečka přidá půl doby ticha.'][j]:why
      return item(name,meaning+'. '+cue,cells,Noty.diagram(3,j,false,rest))
    })
    return next?page('Pomlky','Pomlka znamená ticho. Trvá stejně dlouho jako nota se stejným názvem. V ukázce zazní tón, potom je ticho podle zvolené pomlky a pak zazní druhý tón. Hluboké klepání udává doby.',examples,'Během ticha si v duchu počítej doby. Zkus tlesknout přesně ve chvíli, kdy se klavír znovu ozve.'):
      page('Kolik dob trvá nota','Doba je jeden pravidelný úder, jako krok při chůzi. Čtvrťová nota trvá jednu dobu, půlová dvě a celá čtyři. Osminová a šestnáctinová jsou kratší než jedna doba. V ukázce udává doby hluboké klepání, vyšší tón je nota.',examples,'Pusť si čtvrťovou, půlovou a celou notu a počítej, kolik klepnutí každá trvá. Pak si pusť osminy. Na jedno klepnutí se vejdou dvě. Šestnáctin se vejdou čtyři.')
  }
  function meterPage(next){
    const items=['2/4','3/4','4/4','6/8'].map((name,j)=>{
      const count=[2,3,4,6][j],group=j===3?3:count
      const cells=Array.from({length:count},(_,k)=>beat(String(k+1),7,j===3?.34:.59,.22,k%group===0?1.12:.45))
      return item(name,['Dvoučtvrťový takt. Počítej RAZ dva.','Tříčtvrťový takt. Počítej RAZ dva tři, jako u valčíku.','Čtyřčtvrťový takt. Počítej RAZ dva tři čtyři.','Šestiosminový takt. Počítej RAZ dva tři ČTYŘI pět šest. Důraz je na první a čtvrté osmině.'][j],cells.concat(cells),Noty.diagram(4,j,true))
    })
    return next?page('Repetice','Repetice je dvojitá čára se dvěma tečkami. Úsek mezi dvěma repeticemi se hraje dvakrát. Tečky jsou vždy na té straně čáry, kde leží opakovaný úsek.',[
      item('Začátek','Tečky jsou vpravo od čáry. Opakovaný úsek tady začíná.',run([7,7],['1','2']),Noty.diagram(4,4)),
      item('Konec','Tečky jsou vlevo od čáry. Opakovaný úsek tady končí, vrať se na jeho začátek a zahraj ho znovu. Když začátek není vyznačený, vrať se na začátek skladby.',run([7,7,7,7],['1','2','znovu 1','2']),Noty.diagram(4,5)),
      item('Celý úsek','Dva tóny mezi repeticemi zazní dvakrát.',run([7,7,7,7],['1','2','znovu 1','2']),Noty.repeat())
    ],'U ukázky „Celý úsek“ jeď prstem po notách tak, jak se hrají. Od začátku na konec, zpátky na začátek a ještě jednou na konec.'):
      page('Jak se čte takt','Skladba je svislými čarami rozdělená na takty. Dvě čísla na začátku říkají, co se do jednoho taktu vejde. Horní je počet not, spodní jejich druh. Čtyřka znamená čtvrťovou notu, osmička osminovou.',items,'Klavír zahraje každý takt dvakrát, první dobu silněji. Počítej nahlas a na každé „raz“ tleskni.')
  }
  function accidentals(next){
    // Exactly the two compared keys sound; the key in between is only shown.
    const step=(name,why,[from,to],image='',flats=false)=>({
      ...item(name,why,run([from,to],[from,to].map(k=>'['+keyName(k,flats)+']'),.9),image,flats),marks:[from,to]})
    const change=(n,label,sign)=>Noty.sequence([n,n],[note[n],label],0,{1:sign})
    if(next) return page('Křížek, béčko a odrážka','Tyhle tři značky se jmenují posuvky. Píšou se před notu a mění ji o půltón. Křížek ji zvýší, na klaviatuře jdeš o jednu klávesu doprava. Béčko ji sníží, jdeš o jednu klávesu doleva. Nota přitom v osnově zůstane na stejném místě.',[
      step('Křížek u [f¹]','Místo [f¹] zahraješ nejbližší klávesu vpravo. Jmenuje se [fis].',[5,6],change(6,'fis¹','sharp')),
      step('Křížek u [c¹]','Místo [c¹] zahraješ nejbližší klávesu vpravo. Jmenuje se [cis].',[0,1],change(3,'cis¹','sharp')),
      step('Béčko u [e¹]','Místo [e¹] zahraješ nejbližší klávesu vlevo. Jmenuje se [es].',[4,3],change(5,'es¹','flat'),true),
      step('Béčko u [h¹]','Místo [h¹] zahraješ nejbližší klávesu vlevo. Česky se jmenuje [b], ne „hes“.',[11,10],change(9,'b¹','flat'),true),
      step('Odrážka','Odrážka zruší křížek nebo béčko, které platily předtím. Po [fis] tak zahraješ zase obyčejné [f¹].',[6,5],Noty.sequence([6,6],['fis¹','f¹'],0,{0:'sharp',1:'natural'}))
    ],'Vyber si ukázku a najdi na klaviatuře první notu. Pak podle značky zahraj druhou. Potom si pusť přehrání a zkontroluj se. Ke zvýšené notě se v názvu přidá „is“, ke snížené většinou „es“.',true)
    return page('Půltón a celý tón','Půltón a celý tón říkají, jak daleko jsou od sebe dva tóny. Půltón je krok na nejbližší klávesu, bílou nebo černou. Celý tón jsou dva půltóny, takže jednu klávesu přeskočíš.',[
      step('Půltón [c¹] [cis]','Nejbližší klávesa vpravo od [c¹] je černá [cis]. Je to půltón.',[0,1]),
      step('Půltón [e¹] [f¹]','Mezi [e¹] a [f¹] žádná černá klávesa není. Nejbližší klávesa je tedy rovnou bílá [f¹] a je to také půltón. Stejné je to mezi [h¹] a [c²].',[4,5]),
      step('Celý tón [c¹] [d¹]','Mezi [c¹] a [d¹] leží ještě černá [cis]. Tu přeskočíš, proto je to celý tón.',[0,2]),
      step('Celý tón [e¹] [fis]','Mezi [e¹] a [fis] leží ještě bílá [f¹]. Tu přeskočíš, proto je to celý tón.',[4,6]),
      item('Porovnat','Nejdřív zazní půltón a po pauze celý tón. Oba začínají na [c¹]. Druhý krok je větší.',[...run([0,1],['[c¹]','[cis]'],.9),pause(.7),...run([0,2],['[c¹]','[d¹]'],.9)])
    ],'Zahraj [g¹] a potom nejbližší klávesu vpravo. To je půltón. Zahraj znovu [g¹], ale teď jednu klávesu přeskoč. To je celý tón.',true)
  }
  function rhythmPage(next){
    const patterns=next?[[0,2,3,4,6],[0,1,2,4,6],[0,2,4,5,6]]:[[0,2,4,6],[0,1,2,3,4,5,6,7]]
    const items=patterns.map((grid,j)=>{
      const cells=Array.from({length:8},(_,k)=>beat(k%2?'a':String(1+k/2),grid.includes(k)?0:[],.45,.21,k%2?.62:1))
      return item(next?['Po druhé době','Po první době','Po třetí době'][j]:['Na každou dobu','I mezi dobami'][j],
        next?'Tleskni na bílá políčka. Na šedých jen počítej.':'Počítej „raz a dva a tři a čtyři a“. '+(j?'Tleskni na čísla i na každé „a“.':'Tleskni jen na čísla.'),cells)
    })
    return page(next?'Tlesknutí navíc mezi dobami':'Pravidelné tleskání',next?'V každé ukázce je jedno tlesknutí navíc, mezi dvěma čísly. Počítej pořád stejně rychle a všimni si, kde je.':'U zkoušky uslyšíš krátký rytmus a zopakuješ ho. Pomůže ti pravidelně počítat. Čísla jsou doby a „a“ je přesně uprostřed mezi nimi.',items,'Nejdřív tleskej zároveň s ukázkou. Pak si ji jen poslechni, a až dohraje, vytleskej ji zpaměti.')
  }
  function harmony(i,next){
    const minor=next&&i===9
    const triad=minor?[0,3,7]:[0,4,7],labels=['spodní','prostřední','vrchní']
    const chord=(keys,label='spolu')=>beat(label,keys,1.35,1.01,.92/Math.sqrt(keys.length))
    const split=run(triad,labels)
    if(i===8) return page('Který tón se mění','Durový a mollový akord od stejného tónu se liší jen prostředním tónem. V moll je o půltón níž. Pusť si oba. Tóny zazní nejdřív po jednom a pak najednou.',[
      item('Dur','Tóny [c], [e] a [g].',run(triad,['[c]','[e]','[g]']).concat(chord(triad,'dur')),Noty.chordExample(false)),
      item('Moll','Tóny [c], [es] a [g]. Prostřední je o půltón níž než v dur.',run([0,3,7],['[c]','[es]','[g]']).concat(chord([0,3,7],'moll')),Noty.chordExample(true),true),
      item('Porovnat','Zazní dur, moll a znovu dur. Krajní tóny zůstávají stejné.',[chord(triad,'dur'),chord([0,3,7],'moll'),chord(triad,'dur')])
    ],'Zahraj na klaviatuře [c], [e], [g] a potom [c], [es], [g]. Pak si pusť „Porovnat“ se zavřenýma očima a řekni, kdy zní moll.',true)
    if(i===9) return page(next?'Ještě jednou s jiným tónem':'Dva tóny, nebo tři?',next?'Prostřední tón je teď [es] místo [e], takže souzvuk zní jinak. Úkol je stejný. Poznej, jestli mezi krajními tóny zní ještě třetí.':'Když zní několik tónů najednou, říká se tomu souzvuk. U zkoušky řekneš, jestli má dva tóny, nebo tři. V ukázce zazní tóny nejdřív po jednom a pak najednou.',[
      item('Dvojzvuk','Zní jen [c] a [g].',[split[0],split[2],chord([0,7])],Noty.chordExample(false,true)),
      item('Trojzvuk','K [c] a [g] se přidá prostřední tón ['+(minor?'es':'e')+'].',split.concat(chord(triad)),Noty.chordExample(minor),minor),
      item('Střídání','Zazní dva tóny, potom tři a znovu dva. Tři tóny zní plněji, ale ne hlasitěji.',[chord([0,7],'dva'),chord(triad,'tři'),chord([0,7],'dva')],'',minor)
    ],'Pusť si „Střídání“ se zavřenýma očima. Při každém souzvuku ukaž na prstech, kolik tónů slyšíš.',true)
    const items=next?triad.map((k,j)=>item(labels[j],['Nejnižší tón souzvuku.','Tón mezi spodním a vrchním.','Nejvyšší tón souzvuku.'][j],[chord(triad),beat(labels[j],k,1.2),pause(),...split])):
      [[[0,7],[split[0],split[2]],'Dva tóny'],[triad,split,'Tři tóny']].flatMap(([keys,parts,name])=>[
        item(name+' zdola','Zazní souzvuk a pak jeho tóny od nejnižšího po nejvyšší.',[chord(keys),...parts]),
        item(name+' shora','Zazní souzvuk a pak jeho tóny od nejvyššího po nejnižší.',[chord(keys),...parts.slice().reverse()])])
    return page(next?'Jeden tón ze tří':'Tóny souzvuku po jednom',next?'U zkoušky můžeš dostat za úkol zopakovat jen spodní, jen prostřední, nebo jen vrchní tón. Vyber si jeden z nich. Zazní souzvuk, potom ten jeden tón a nakonec všechny tři zdola nahoru.':'U zkoušky uslyšíš souzvuk a máš zopakovat jeho tóny po jednom, zdola nahoru nebo shora dolů. Spodní tón leží na klaviatuře vlevo, vrchní vpravo.',items,next?'Pusť si ukázku a hned po souzvuku ji zastav. Najdi vybraný tón na klaviatuře. Potom si ukázku pusť celou a zkontroluj se.':'Pusť si ukázku a sleduj, které klávesy svítí. Pak zahraj stejné tóny ve stejném pořadí sama.',true)
  }
  function voices(next){
    const lo=run([0,2,4],['[c¹]','[d¹]','[e¹]']),hi=run([11,9,7],['[h¹]','[a¹]','[g¹]'])
    const both=lo.map((x,j)=>beat('oba',[...x.keys,...hi[j].keys],.7,.58,.67))
    const a=Noty.sequence([3,4,5],['c¹','d¹','e¹']),b=Noty.sequence([9,8,7],['h¹','a¹','g¹'])
    return next?page('Sleduj jen jednu melodii','U zkoušky zazní dvě melodie najednou a ty máš zopakovat jen vrchní, nebo jen spodní. V ukázce zazní obě najednou a po pauze ta vybraná sama.',[
      item('Spodní','Sleduj spodní melodii. Tady jde nahoru.',[...both,pause(),...lo],a),
      item('Vrchní','Sleduj vrchní melodii. Tady jde dolů.',[...both,pause(),...hi],b)
    ],'Zachyť první tón vybrané melodie a poslouchej, kam jde dál. Po pauze si ověř, jestli jsi sledovala tu správnou. V dalších úlohách můžou melodie jít jiným směrem.'):
      page('Dvě melodie najednou','Vrchní melodii tvoří vyšší tóny, spodní nižší. Říká se jim také vrchní a spodní hlas. Pusť si nejdřív každou zvlášť a potom obě dohromady.',[
        item('Spodní hlas','Tři tóny, které jdou nahoru.',lo,a),
        item('Vrchní hlas','Tři tóny, které jdou dolů.',hi,b),
        item('Oba hlasy','Obě melodie zároveň. Postupně se k sobě přibližují.',both,Noty.duet())
      ],'Pusť si „Oba hlasy“ dvakrát. Poprvé sleduj jen spodní melodii, podruhé jen vrchní.')
  }
  function melody(i,next){
    const trans=i===13, uneven=i===12&&!next, spans=uneven?[1,.5,1]:[.7,.7,.7]
    const base=[0,2,4].map((k,j)=>beat(['[c]','[d]','[e]'][j],k,spans[j]))
    const original=Noty.sequence([3,4,5],['c¹','d¹','e¹'],0,{},uneven?[2,4,2]:[])
    const both=(last,signs)=>Noty.sequence([3,4,5,4,5,6],['c¹','d¹','e¹','d¹','e¹',last],0,signs,[],3)
    const shifted=Noty.sequence([4,5,6],['d¹','e¹','fis¹'],0,{2:'sharp'})
    const alt=trans?run([2,4,6],['[d]','[e]','[fis]']):run([0,4,4],['[c]','[e]','[e]'])
    const compare=(cells)=>[...base,pause(.55),...cells]
    if(trans) return page(next?'Stejná, nebo trochu jiná?':'Stejná melodie od jiného tónu',next?'Obě druhé melodie začínají výš a jdou nahoru. Jen jedna je ale stejná jako ta první. Rozhoduje, jak daleko od sebe její tóny jsou.':'Stejná melodie může začít od jiného tónu. Celá pak zní výš nebo níž, ale vzdálenosti mezi tóny i rytmus zůstávají. Odborně se tomu říká transpozice.',next?[
      item('Stejná','Všechny tři tóny jsou o dva půltóny výš. Vzdálenosti mezi nimi zůstaly stejné.',compare(alt),both('fis¹',{5:'sharp'})),
      item('Pozměněná','Z [e] na [f] je jen půltón. V první melodii byl na stejném místě celý tón.',compare(run([2,4,5],['[d]','[e]','[f]'])),both('f¹',{}))
    ]:[
      item('Od [c]','Z [c] na [d] je celý tón, z [d] na [e] také.',base,original),
      item('Od [d]','Z [d] na [e] je celý tón. Druhý krok musí být také celý tón, proto končí na [fis], ne na [f].',alt,shifted),
      item('Obě verze','Nejdřív zazní melodie od [c], po pauze stejná od [d].',compare(alt),both('fis¹',{5:'sharp'}))
    ],next?'Zahraj [d], [e], [fis] a potom [d], [e], [f]. Která z nich je stejná melodie jako [c], [d], [e]?':'Zahraj na klaviatuře [c], [d], [e] a potom [d], [e], [fis]. Poslouchej, že je to stejná melodie, jen o kousek výš.',true)
    return page(next?'Je podruhé stejná?':'Zapamatuj si tři tóny',next?'Zazní krátká melodie a po pauze zazní znovu. Buď je úplně stejná, nebo má jeden jiný tón, nebo jiný rytmus. Pusť si všechny tři možnosti.':'U zkoušky uslyšíš krátkou melodii a máš ji zopakovat. Musíš si zapamatovat tóny i rytmus. Krátké melodii se říká také motiv.',next?[
      item('Stejná melodie','Stejné tóny ve stejném rytmu.',compare(base)),
      item('Jiný tón','Druhý tón je výš než poprvé. Místo [d] zní [e].',compare(alt)),
      item('Jiný rytmus','Tóny jsou stejné. Druhý ale přijde dřív a na třetí se čeká déle.',compare([beat('[c]',0,.35),beat('[d]',2,1.05),base[2]]))
    ]:[
      item('Melodie','Tři tóny, které jdou nahoru. První a třetí jsou dlouhé, prostřední je krátký.',base,original),
      item('Samotný rytmus','Stejný rytmus jako u melodie, ale jen na jednom tónu. Dlouze, krátce, dlouze.',spans.map((s,j)=>beat(['dlouze','krátce','dlouze'][j],0,s)),Noty.sequence([3,3,3],['c¹','c¹','c¹'],0,{},[2,4,2])),
      item('Dvakrát','Melodie zazní, po pauze zazní znovu.',compare(base))
    ],next?'Pusť si ukázky se zavřenýma očima. Po každé řekni, jestli byla melodie stejná, nebo co se v ní změnilo.':'Pusť si melodii a pak ji zpaměti zahraj na klaviatuře. Začíná na [c].',true)
  }
  function dynamics(next){
    const rows=pairs(14), levels=[.18,.32,.49,.69,.89,1.15]
    const items=rows.map(([term,meaning],j)=>{
      const hints=['Asi jako šeptání.','Asi jako tichá řeč.','Mezzo znamená středně, piano slabě.','Mezzo znamená středně, forte silně.','Asi jako hlasitá řeč.','Nejsilnější z těchto šesti značek.','Značka se zleva doprava rozevírá.','Značka se zleva doprava zavírá.','V notách je tóny spojuje oblouček. Mezi tóny není mezera.','V notách je u noty tečka. Mezi tóny je krátké ticho.','Klavír sklouznout neumí. Uslyšíš jen první a poslední tón.','V notách je u noty krátká čárka.']
      const keys=j===8?[9,11,12]:j===10?[5,14]:[9,9,9]
      const cells=keys.map((k,n)=>beat(String(n+1),k,.66,j===9?.14:j===8?.72:j===11?.65:.52,
        j===6?[.23,.56,1.1][n]:j===7?[1.1,.56,.23][n]:levels[j]??.84))
      return item(j<6?term:Noty.italian(term),'<b>'+Noty.italian(term)+'</b> znamená '+meaning+'. '+hints[j],cells,Noty.diagram(14,j))
    })
    return next?page('Způsob hry','Čtyři italská slova říkají, jak se tóny hrají. Jsou to legato, staccato, portamento a tenuto. U zkoušky máš vědět, co znamenají.',items.slice(8),'Pusť si legato a hned po něm staccato. Řekni, čím se liší. Potom vysvětli česky všechna čtyři slova.'):
      page('Jak hlasitě se hraje','Dynamické značky říkají, jak hlasitě se hraje. Vycházejí ze dvou italských slov. Piano znamená slabě, forte silně. Od nejslabší po nejsilnější jdou takhle: pp, p, mp, mf, f, ff.',items.slice(0,8),'Vyber si značku a řekni nahlas její italský název a co znamená. Pak si pusť ukázku a zkontroluj se.')
  }
  function tempo(next){
    const list=pairs(15).map(([term,meaning],j)=>{
      const bpm=[44,50,59,76,94,110,132,162,190][j]
      const cue=['Jako smuteční průvod','Jako dlouhé pomalé kroky','Jako když se ti nikam nechce','Jako klidná procházka','Jako běžná chůze','Jako svižná chůze','Jako když pospícháš','Jako poskakování','Jako běh na tramvaj'][j]
      return item(Noty.italian(term),meaning[0].toUpperCase()+meaning.slice(1)+'. '+cue+'.',run([9,9,9,9,9,9],['1','2','3','1','2','3'],60/bpm),Noty.diagram(15,j))
    })
    return next?page('Všech devět temp','Jsou seřazená od nejpomalejšího po nejrychlejší. První čtyři jsou pomalá, andante a allegretto střední a poslední tři rychlá.',list,'Zakryj si české významy a u každého slova řekni, co znamená. Pak zkus všech devět vyjmenovat od nejpomalejšího.'):
      page('Tři různá tempa','Tempo je rychlost skladby. Píše se italským slovem nad začátek osnovy. Začni třemi tempy, která se od sebe hodně liší.',[list[1],list[3],list[6]],'Pusť si všechna tři za sebou a choď po pokoji do jejich rytmu. U každého řekni italské slovo a co znamená. Rychlosti v ukázkách jsou jen přibližné.')
  }
  function cast(next){
    const rows=pairs(16)
    const items=rows.map(([term,meaning],j)=>{
      if(j<6){
        const group=j<3?0:3
        const ladder=rows.slice(group,group+3).map(([name],k)=>'<div class="'+(k+group===j?'current':'')+'">'+['vyšší','střední','hlubší'][k]+' <b>'+name+'</b></div>').join('')
        return item(term,meaning+'. '+['Nejvyšší ze tří ženských hlasů.','Leží mezi sopránem a altem.','Nejhlubší ze tří ženských hlasů.','Nejvyšší ze tří mužských hlasů.','Leží mezi tenorem a basem.','Nejhlubší ze tří mužských hlasů.'][j],[], '<div class="ladder">'+ladder+'</div>')
      }
      const n=Number(meaning[0])
      const people=Array.from({length:n},(_,k)=>'<span><svg viewBox="0 0 32 40" width="32" aria-hidden="true"><circle cx="16" cy="9" r="8"/><path d="M2 39V29Q2 19 16 19T30 29V39Z"/></svg>'+(k+1)+'</span>').join('')
      return item(term,meaning+'. '+['Vystupuje sám.','Dvojice.','Trojice.','Čtveřice.','Pětice.','Šestice.','Devítice.'][n===9?6:n-1],[],'<div class="people">'+people+'</div>')
    })
    return next?page('Kolik lidí hraje nebo zpívá','Interpret je člověk, který hraje nebo zpívá. Název seskupení říká, kolik interpretů vystupuje společně.',items.slice(6),'Řekni zpaměti názvy pro jednoho, dva, tři, čtyři, pět, šest a devět lidí. Sedm a osm v požadavcích není.'):
      page('Šest pěveckých hlasů','Pěvecké hlasy se dělí podle výšky. Tři jsou ženské a tři mužské. Nejsnáz si je zapamatuješ v pořadí od nejvyššího.',items.slice(0,6),'Vyjmenuj zpaměti ženské hlasy od nejvyššího a potom mužské. Pak zkus obě trojice v opačném pořadí.')
  }
  function lesson(i,next){
    if(i===0){
      const samples=next?[[7,9],[7,7],[7,5]]:[[0,7],[7,0],[0,0],[0,12]]
      const items=samples.map(([a,b],j)=>{
        const labels=[a,b].map(n=>'['+note[3+steps.indexOf(n)]+']')
        return item((next?['O kousek výš','Stejně','O kousek níž']:['Výš','Níž','Stejně','Oktáva'])[j],
          labels[0]+' a potom '+labels[1]+'. '+(b===a?'Je to dvakrát stejný tón.':b===12?'Oba se jmenují [c]. Druhý je o oktávu výš.':b>a?'Druhý tón je vyšší. Na klaviatuře leží víc vpravo.':'Druhý tón je nižší. Na klaviatuře leží víc vlevo.'),run([a,b],labels,.9))
      })
      return next?page('Malé rozdíly','Všechny tři dvojice začínají na [g¹]. Druhý tón je o jednu bílou klávesu výš, stejný, nebo o jednu bílou klávesu níž.',items,'Zahraj na klaviatuře [g¹]. Pak zahraj tón o kousek vyšší a tón o kousek nižší. V části „U zkoušky“ budeš hledat klávesu podle jednoho tónu, který uslyšíš.',true):
        page('Výš, níž, nebo stejně?','U zkoušky klavír zahraje jeden tón a ty ho máš zopakovat. K tomu potřebuješ poznat, jestli je jiný tón výš, níž, nebo stejně. Vyšší tóny leží na klaviatuře vpravo, nižší vlevo.',items,'Pusť si ukázku se zavřenýma očima a řekni, jestli byl druhý tón výš, níž, nebo stejně. Pak otevři oči a zkontroluj se podle svítících kláves.',true)
    }
    if(i===1||i===2) return pitchPage(i,next)
    if(i===3) return lengths(next)
    if(i===4) return meterPage(next)
    if(i===5) return rhythmPage(next)
    if(i===6) return accidentals(next)
    if(i>=8&&i<=10) return harmony(i,next)
    if(i===11) return voices(next)
    if(i===12||i===13) return melody(i,next)
    if(i===14) return dynamics(next)
    if(i===15) return tempo(next)
    if(i===16) return cast(next)
  }
  let stage,selection,model,active,frame,revision=0,waiting=false
  // Guide the learner's own playing, one key at a time, without scoring it.
  let trail=[],position=-1,tipTimer
  function keyButton(n){return $('#work [data-note="'+n+'"]')}
  function stepHint(){
    const n=trail[position]
    const key=keyButton(n)
    key.classList.add('targetKey')
    $('#keyHint').innerHTML=tag('Zahraj ['+key.textContent+'] · '+(position+1)+' z '+trail.length)
  }
  function clearTrail(){
    clearTimeout(tipTimer)
    if(position>=0) keyButton(trail[position])?.classList.remove('targetKey')
    position=-1
    const hint=$('#keyHint')
    if(hint) hint.textContent=''
    const button=$('#playAlong')
    if(button) button.textContent='Zahrát si s nápovědou'
  }
  function tryKeys(){
    const cancel=position>=0
    stop()
    silence()
    if(cancel) return
    const singles=active.cells.filter(c=>c.keys.length===1)
    trail=(singles.length?singles:active.cells).flatMap(c=>c.keys)
    position=0
    $('#playAlong').textContent='Hrát volně'
    stepHint()
  }
  function touch(n){
    // If a piano demo is playing, let the learner take over.
    if(position<0){stop();return}
    const target=trail[position]
    clearTimeout(tipTimer)
    if(n!==target){
      $('#keyHint').textContent='Zkus zvýrazněnou klávesu '+(n>target?'vlevo.':'vpravo.')
      tipTimer=setTimeout(stepHint,feedbackTime.detail)
      return
    }
    keyButton(target).classList.remove('targetKey')
    position++
    if(position<trail.length){stepHint();return}
    position=-1
    $('#keyHint').textContent='Máš to! Teď to zkus zpaměti.'
    $('#playAlong').textContent='Zahrát si s nápovědou'
    tipTimer=setTimeout(clearTrail,feedbackTime.detail)
  }
  function stop(){
    clearTrail()
    revision++
    cancelAnimationFrame(frame)
    document.querySelectorAll('#work .sounding').forEach(el=>el.classList.remove('sounding'))
    const control=$('#guideListen')
    if(control){control.textContent='▶ Přehrát';control.dataset.playing='no'}
  }
  function lock(){waiting=true}
  function unlock(){waiting=false}
  function start(){
    selection=[0,0]
    stage=-1
    waiting=false
    show(0,false)
  }
  function tabs(){
    const names=idx===17?['Začátek',null,'Kvíz','Ústní nácvik']:idx===7?['Výklad',null,'Procvičování','U zkoušky']:['Ukázka','Zkusíme spolu','Procvičování','U zkoušky']
    const order=idx===17?[0,3,2]:idx===7?[0,2,3]:[0,1,2,3]
    return '<nav class="stepTabs" aria-label="Části lekce">'+order.map((k,j)=>
      '<button '+(stage===k?'aria-current="step"':'')+' onclick="Guide.show('+k+')"><span>'+(j+1)+'</span>'+names[k]+'</button>').join('')+'</nav>'
  }
  function extra(){
    const video=L[idx][3]
    const rows=Noty.exampleRows(idx)
    const overview=[0,1,2,13].includes(idx)?Noty.intro(idx):''
    return (overview||rows?'<details class="tip"><summary>'+(rows?'Přehled všech příkladů':'Přehled not na osnově')+'</summary><p>'+L[idx][2]+'</p>'+overview+rows+'</details>':'')+
      '<p class="film"><a target="_blank" rel="noopener" href="https://www.youtube.com/watch?v='+video[0]+'">▷ Video: '+video[1]+' ↗</a><small>'+video[2]+' · '+video[3]+'</small>'+video[4]+'</p>'
  }
  function show(k,move=true){
    if(waiting||stage===k) return
    stop();Chords.stop();Major.stop();Rhythm.stop();silence()
    stage=k
    const box=$('#guide')
    box.hidden=k>=2
    $('#test').hidden=k!==2
    $('#oral').hidden=k!==3
    $('#stages').innerHTML=tabs()
    if(k===3){
      HDU.show()
    }else if(k===2){
      Study.start()
    }else if(idx===17){
      box.innerHTML='<h2>Ústní nácvik</h2><p>Projdeš si zadání ze všech pěti okruhů. Na teorii odpovídej nahlas, rytmus vytleskej a tóny najdi na klaviatuře. Pak si otevři řešení a porovnej ho se svou odpovědí. Nic se tu neznámkuje.</p>'+
        btn('Začít ústní nácvik','Guide.show(3)','go')+
        '<h2>Kvíz</h2><p>'+L[17][2]+' Otázku můžeš přeskočit a vrátit se k ní před koncem. Hotovou odpověď už změnit nejde.</p>'+
        btn(round?'Zpět ke kvízu':'Začít kvíz','Guide.practice()')+extra()
    }else if(idx===7){
      if(!$('#major')){
        box.innerHTML='<section id="major"></section>'+extra()
        Major.show(0,0,false)
      }else Major.resume()
    }else{
      const custom=idx===8&&!k
      model=custom?null:lesson(idx,k)
      box.innerHTML=(custom?'<p>'+L[8][2]+'</p>'+Chords.lesson():
        (idx===0&&k?earTraining():'')+'<h2>'+tag(model.heading)+'</h2><p>'+tag(model.lead)+'</p><div class="studio"><div class="samplesMenu">'+
        model.items.map((it,j)=>'<button aria-pressed="'+(selection[k]===j)+'" onclick="Guide.select('+j+',true)">'+tag(it.name)+'</button>').join('')+
        '</div><div id="work"></div></div><div class="action"><b>Zkus si to</b><div>'+tag(model.action)+'</div></div>')+
        '<div class="advance">'+(k?btn('Zpět k ukázce','Guide.show(0)','back'):'')+
        btn(k?(round?'Zpět k úloze →':'Chci to zkusit sama →'):'Zkusíme spolu →','Guide.show('+(k+1)+')','go')+'</div>'+extra()
      if(!custom) select(selection[k])
    }
    if(move) $('#stages').scrollIntoView({block:'start'})
  }
  let ear=-1
  function earTraining(){
    ear=-1
    return '<div class="ear"><b>Poslech bez nápovědy</b><p>Zazní dva tóny. Řekni nahlas, jestli byl druhý výš, níž, nebo stejně. Pak klepni na „Ukázat řešení“.</p><div class="replay">'+btn('▶ Pustit dvojici','Guide.earPair(true)','go')+'<span id="earOptions"></span></div><div id="earResult" role="status"></div></div>'
  }
  function earPair(fresh){
    stop()
    if(fresh){
      ear=pick([0,1,2].filter(j=>j!==ear))
      $('#earResult').innerHTML=''
      $('#earOptions').innerHTML=btn('▶ Znovu','Guide.earPair(false)')+btn('Ukázat řešení','Guide.reveal()')
    }
    sound([[7,0],[[9,7,5][ear],.9]])
  }
  function reveal(){
    if(ear<0)return
    select(ear,true)
    $('#earResult').innerHTML=tag(['Výš. Po [g¹] zaznělo [a¹].','Stejně. Dvakrát zaznělo [g¹].','Níž. Po [g¹] zaznělo [f¹].'][ear])
  }
  function select(j,demo=false){
    stop();silence()
    selection[stage]=j
    active=model.items[j]
    document.querySelectorAll('.samplesMenu button').forEach((el,k)=>el.setAttribute('aria-pressed',j===k))
    const {cells,image,why,flats,marks}=active
    const strip=cells.map((cell,n)=>{
      const rest=!cell.keys.length
      return '<button class="slice'+(rest?' quietStep':'')+'" data-slot="'+n+'" '+(rest?'disabled':'onclick="Guide.single('+n+')"')+'>'+tag(cell.label)+'</button>'
    }).join('')
    $('#work').innerHTML=image+'<div class="reason">'+tag(why)+'</div>'+
      (cells.length?'<div class="player"><button id="guideListen" onclick="Guide.play()">▶ Přehrát</button><div class="strips '+(cells.length>8?'long':'')+'" style="--cells:'+cells.length+'">'+strip+'</div></div>':'')+
      (model.keys?piano(flats,marks,true)+'<div class="keyPractice"><button id="playAlong" onclick="Guide.tryKeys()">Zahrát si s nápovědou</button><span id="keyHint" role="status"></span></div>':'')
    if(demo&&cells.length)play()
  }
  function light(n){
    document.querySelectorAll('#work .sounding').forEach(el=>el.classList.remove('sounding'))
    if(n<0) return
    const cell=active.cells[n]
    $('#work [data-slot="'+n+'"]').classList.add('sounding')
    if(model.keys) for(const key of cell.keys) $('#work [data-note="'+key+'"]')?.classList.add('sounding')
  }
  function events(cell,t){return (cell.pulse?[[-5,t,.15,.4]]:[]).concat(cell.keys.map(n=>[n,t,cell.hold,cell.level]))}
  function single(n){
    stop()
    light(n)
    const token=revision
    sound(events(active.cells[n],0),{clap:idx===5})
    setTimeout(()=>{if(revision===token) light(-1)},active.cells[n].span*1000)
  }
  async function play(){
    const playing=$('#guideListen').dataset.playing==='yes'
    stop();silence()
    if(playing) return
    const token=revision
    const times=[],audio=[]
    let total=0
    for(const cell of active.cells){
      times.push(total)
      audio.push(...events(cell,total))
      total+=cell.span
    }
    const button=$('#guideListen')
    button.textContent='■ Zastavit'
    button.dataset.playing='yes'
    const clock=await sound(audio,{follow:true,clap:idx===5})
    if(token!==revision) return
    if(!clock){stop();return}
    let prev=-1
    function step(){
      if(token!==revision) return
      const t=clock()
      if(t>=total){stop();return}
      const n=times.findLastIndex(time=>time<=t)
      if(n!==prev){light(n);prev=n}
      frame=requestAnimationFrame(step)
    }
    step()
  }
  return {start,show,stop,select,earPair,reveal,play,single,tryKeys,touch,practice:()=>show(2),lock,unlock,goals,reflect,location,pitches}
})()
