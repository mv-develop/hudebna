// The same requirements drive the overview, lesson headings and oral practice.
const HDU=(()=>{
  const topics=[
    ['Smysl pro rytmus','Zopakovat krátký rytmus',[
      [5,'Reprodukce rytmického motivu','Zazní krátký rytmus. Poslechni si ho celý a pak ho zpaměti vytleskej.']
    ]],
    ['Výškové slyšení','Jednotlivý tón, souzvuky a dvojhlas',[
      [0,'Opakování předehraného tónu','Klavír zahraje jeden tón. Zazpívej stejný.'],
      [9,'Počet tónů v souzvuku','Zazní několik tónů najednou. Řekni, jestli byly dva, nebo tři.'],
      [10,'Dvojzvuk','Zazní dva tóny najednou. Zazpívej oba v zadaném pořadí, nebo jen vrchní, nebo jen spodní.'],
      [10,'Trojzvuk','Zazní tři tóny najednou. Zazpívej všechny zdola nahoru nebo shora dolů, nebo jen spodní, prostřední či vrchní.'],
      [11,'Vrchní a spodní hlas','Zazní dvě melodie najednou. Zazpívej jen tóny vrchní, nebo jen tóny spodní.']
    ]],
    ['Hudební paměť','Melodie a melodicko-rytmický motiv',[
      [12,'Jednoduchá melodie','Zazní krátká melodie. Zazpívej ji zpaměti.'],
      [12,'Melodie s rytmem','Zazní krátká melodie, ve které nejsou všechny tóny stejně dlouhé. Zazpívej ji i se správným rytmem.']
    ]],
    ['Tonální cvičení','Dur, moll a změna výchozího tónu',[
      [8,'Sluchové rozlišení dur a moll','Zazní akord. Řekni, jestli je dur, nebo moll.'],
      [13,'Stejná melodie od různých tónů','U zkoušky zpíváš jednoduchou píseň od různých tónů. Tady to trénuješ na krátké melodii.']
    ]],
    ['Hudební teorie','Noty, značky, stupnice a názvosloví',[
      [1,'Čtení not na osnově','Uvidíš notu a řekneš její název i s oktávou, třeba „g jednočárkované“.'],
      [2,'Celý rozsah od malého [g] po [c³]','Stejný úkol, ale i s notami pod osnovou a nad ní. Nejnižší je malé [g], nejvyšší [c³].'],
      [3,'Hodnoty not a pomlky','Uvidíš notu nebo pomlku. Řekni, jak se jmenuje a kolik dob trvá.'],
      [4,'Označení a rozlišení taktů','Uvidíš označení taktu, třeba 3/4. Řekni, jak se takt jmenuje a jaké noty se do něj vejdou.'],
      [4,'Repetice','Uvidíš repetici. Řekni, který úsek se hraje dvakrát.'],
      [6,'Příprava na durové stupnice','Křížky a béčka nejsou v požadavcích uvedené samostatně. Potřebuješ je ale k durovým stupnicím.',true],
      [7,'Durové stupnice','Vyjmenuj tóny stupnice, třeba [G dur], a řekni, jaké má předznamenání.'],
      [14,'Dynamická znaménka','Uvidíš značku, třeba mf. Řekni její italský název a co znamená.'],
      [14,'Italské názvosloví · způsob hry','Vysvětli, co znamená legato, staccato, portamento a tenuto.'],
      [15,'Italské názvosloví · tempo','Vysvětli, co znamená grave, largo, lento, adagio, andante, allegretto, allegro, vivace a presto.'],
      [16,'Pěvecké hlasy','U každého hlasu řekni, jestli je ženský, nebo mužský, a jestli je vysoký, střední, nebo hluboký.'],
      [16,'Seskupení interpretů','Řekni, kolik lidí je sólista, duo, trio, kvarteto, kvinteto, sexteto a noneto.']
    ]]
  ]
  const group=i=>topics.find(t=>t[2].some(r=>r[0]===i))
  const area=i=>i===17?'Opakování všech pěti okruhů':group(i)[0]
  const rows=i=>group(i)?.[2].filter(r=>r[0]===i)||[]
  const title=i=>i===17?'Ústní nácvik a kontrolní kvíz':Noty.text(rows(i).map(r=>r[1]).join(' · '))
  const number=i=>String(i+1).padStart(2,'0')
  function map(){
    return '<details class="examMap" id="examMap" open><summary><span>2. etapa HDU · Pražská konzervatoř</span><b>Co mě čeká u zkoušky?</b></summary>'+
    '<p>Zkouška je jen ústní, písemný test z teorie nebude. Tady je pět okruhů, které aplikace procvičuje. Tóny a melodie v ní zpíváš. Písně, které si máš ke zkoušce připravit, neobsahuje.</p>'+
    topics.map(([area,description,entries])=>'<details class="topic"><summary><b>'+area+'</b><small>'+description+'</small></summary>'+
      entries.map(([i,t,goal,support])=>'<div class="requirement"><div><b>'+Noty.text(t)+'</b><div>'+Noty.text(goal)+'</div></div>'+
        '<div>'+btn((support?'Pomůcka ':'Lekce ')+number(i)+' · '+L[i][0],'openL('+i+')')+
        btn('Zkusit zadání','openL('+i+');Guide.show(2);HDU.focusTask('+JSON.stringify(taskStart[t]??0)+')','outline')+'</div></div>').join('')+'</details>').join('')+
    '<p class="source">Okruhy odpovídají požadavkům školy pro 2. etapu. Konkrétní příklady jsou cvičné, u zkoušky budou jiné.</p>'+
    '<a href="https://prazskakonzervator.cz/pro-uchazece/" target="_blank" rel="noopener">Požadavky Pražské konzervatoře ↗</a></details>'
  }
  // Shown before every lesson: why it matters and what it builds on.
  const purpose=[
    'Zopakovat zahraný tón je přímo v požadavcích. Škola přesně nepíše jak, ale podle podobných škol se skoro jistě odpovídá zpěvem. Tady se naučíš tón zachytit, zazpívat a poznat, jestli jsi výš, nebo níž. Využiješ to i v lekcích 11 až 14.',
    'Názvy not jsou přímo v požadavcích. Zkouška je ústní, takže je musíš umět přečíst a říct nahlas. Začneš notami na osnově, protože se vyskytují nejčastěji. Budeš je potřebovat i u stupnic v lekci 8.',
    'Požadavky určují přesný rozsah not, od malého [g] po [c³]. Noty na osnově už znáš z lekce 2. Tady přidáš ty pod ní a nad ní a budeš umět celý požadovaný rozsah.',
    'Hodnoty not a pomlky jsou přímo v požadavcích. Jsou také základem rytmu. Když víš, kolik dob nota trvá, porozumíš taktům v lekci 5 a snáz si rozpočítáš rytmus v lekci 6.',
    'Označení taktů a repetice jsou přímo v požadavcích. Navazují na délky not z lekce 4. Takt ti řekne, do kolika máš počítat a kde je důraz. To ti pomůže i s rytmem v lekci 6.',
    'Zopakovat rytmus je přímo v požadavcích. Noty k tomu nepotřebuješ, rozhoduje sluch a paměť. Naučíš se rytmus rozpočítat, aby sis ho zapamatovala přesně. Hodí se to i u melodií v lekci 13.',
    'Tahle lekce není samostatný požadavek ke zkoušce. Je to příprava na durové stupnice v lekci 8, které v požadavcích jsou. Každá durová stupnice je složená z půltónů a celých tónů. Když je poznáš, dokážeš si stupnici odvodit a nemusíš se ji učit zpaměti. Půltón navíc rozhoduje o tom, jestli je akord dur, nebo moll.',
    'Durové stupnice jsou přímo v požadavcích. Využiješ tu půltóny, křížky a béčka z lekce 7. Všechny durové stupnice mají stejnou stavbu. Když ji pochopíš na [C dur], dokážeš odvodit i ostatní.',
    'Rozlišit dur a moll sluchem je přímo v požadavcích. O rozdílu rozhoduje jediný tón posunutý o půltón, který znáš z lekce 7. Pro herečku je to užitečné i jinak. Dur a moll často určují náladu scény.',
    'Poznat, jestli zní dva tóny, nebo tři, je přímo v požadavcích. Je to také první krok k lekci 11. Nejdřív musíš slyšet, kolik tónů v souzvuku je. Teprve potom je můžeš hledat po jednom.',
    'Zopakovat tóny dvojzvuku a trojzvuku je přímo v požadavcích. Můžeš dostat za úkol všechny v určitém pořadí, nebo jen jeden z nich. Navazuje to na lekci 10. Tam jsi tóny počítala, tady je od sebe oddělíš a zazpíváš.',
    'Zopakovat vrchní, nebo spodní tóny dvojhlasu je přímo v požadavcích. Naučíš se sledovat a zazpívat jednu melodii, i když zároveň zní druhá. To se ti bude hodit všude, kde hraje nebo zpívá víc lidí najednou.',
    'Hudební paměť je samostatný okruh zkoušky. Uslyšíš krátkou melodii a zazpíváš ji zpaměti. Tady začneš třemi tóny a postupně přidáš další i rytmus.',
    'V požadavcích je zpívat jednoduchou píseň od různých tónů. Tady si to vyzkoušíš na krátké melodii. Když umíš posunout tři tóny, posuneš stejně i celou píseň.',
    'Dynamická znaménka i způsob hry jsou přímo v požadavcích. Říkají, jak má hudba znít, podobně jako poznámky ve scénáři říkají, jak má znít replika. I na jevišti šeptáš, voláš, mluvíš plynule nebo úsečně.',
    'Všech devět názvů temp je přímo v požadavcích. Tempo mění náladu hudby stejně, jako rychlost řeči a chůze mění postavu na jevišti. Když si ke slovu představíš pohyb, lépe si ho zapamatuješ.',
    'Šest pěveckých hlasů a sedm názvů seskupení je přímo v požadavcích. Je to jen třináct slov, takže se je naučíš rychle. Setkáš se s nimi i v divadle, třeba při obsazování rolí v muzikálu.',
    'Tady si vyzkoušíš všech pět okruhů dohromady. U zkoušky musíš umět přejít od rytmu ke sluchu a k teorii. Zjistíš, co už umíš a ke které lekci se ještě vrátit.'
  ]
  function context(i){
    const list=rows(i)
    return '<section class="why"><small>'+area(i)+'</small><b>K čemu je tahle lekce</b><p>'+Noty.text(purpose[i])+'</p>'+
      (i===17?'':'<details><summary>'+(list[0][3]?'Jak souvisí se zkouškou':'Co přesně máš u zkoušky umět')+'</summary>'+
      list.map(r=>'<p><strong>'+Noty.text(r[1])+'.</strong> '+Noty.text(r[2])+'</p>').join('')+
      btn('Vyzkoušet zadání','Guide.show(2)')+' '+btn('Všechny požadavky','HDU.overview()','outline')+'</details>')+'</section>'
  }
  function overview(){home();$('#examMap').open=true;$('#examMap').scrollIntoView()}
  const taskStart={'Trojzvuk':4,'Melodie s rytmem':1,'Repetice':4,'Italské názvosloví · způsob hry':8,'Seskupení interpretů':6}
  const keys=[0,2,4,5,7,9,11,12]
  const scaleName=n=>'['+note[3+keys.indexOf(n)]+']'
  const chord=ns=>ns.map(n=>[n,0])
  const seq=(ns,times)=>ns.map((n,j)=>[n,times?times[j]:j*.72])
  const exercise=(prompt,play,answer,solution,image='')=>({prompt,play,answer,solution,image})
  const sing=(prompt,play,ns,times)=>({...exercise(prompt,play,ns.length>1?'Správné tóny jsou '+ns.map(scaleName).join(' → ')+'.':'Správný tón je '+scaleName(ns[0])+'.',seq(ns,times)),sing:ns})
  const spoken=n=>n<3?'malé '+note[n]:note[n].slice(0,-1)+' '+{'¹':'jednočárkované','²':'dvoučárkované','³':'tříčárkované'}[note[n].slice(-1)]
  function bank(i){
    if(i===0) return [7,2,12,4,0,9,5,11].map(p=>sing('Zazní jeden tón. Zazpívej ho.',[[p,0]],[p]))
    if(i===1||i===2) return (i===1?[5,6,7,8,9,10,11,12,13,3,4]:[2,1,0,3,14,15,16,17,4,5,6,7,8,9,10,11,12,13]).map(j=>
      exercise('Jak se jmenuje tahle nota? Řekni i oktávu.',null,'['+note[j]+'], '+spoken(j)+'. '+Guide.location(j)+'.',[[Guide.pitches[j],0]],Noty.pitch(j)))
    if(i===5) return [[0,2,4,6],[0,2,3,4,6],[0,1,2,4,6],[0,2,4,5,6],[0,1,3,4,6]].map(grid=>{
      const audio=grid.map(k=>[0,k*.43])
      return exercise('Zazní krátký rytmus. Až dohraje, vytleskej ho zpaměti.',audio,'Tleskni na tučné slabiky, na ostatních jen počítej. '+counts(grid),audio)
    })
    if(i===7) return [0,1,8,2,9,3,10,4,11,5,12,6,13,7,14].map(j=>{
      const scale=Major.model(j)
      return exercise('Vyjmenuj tóny stupnice ['+scales[j]+' dur] a řekni, jaké má předznamenání.',null,
        scale.notes.map(n=>'['+n.name+']').join(' ')+'<br>'+(j?'Za klíčem je '+scale.changes.map(n=>'['+n+']').join(' ')+'.':'Bez předznamenání.')+Noty.diagram(7,j),seq(scale.notes.map(n=>n.pitch)))
    })
    if(i===8) return [[2,5,9],[0,4,7],[5,9,12],[0,3,7],[2,6,9],[4,7,11]].map(ns=>exercise('Zazní akord. Je dur, nebo moll?',chord(ns),ns[1]-ns[0]===4?'Dur.':'Moll.',seq(ns)))
    if(i===9) return [[0,7],[2,5,9],[0,4,7],[2,9],[5,12],[5,9,12]].map(ns=>exercise('Zazní několik tónů najednou. Kolik jich bylo?',chord(ns),ns.length===2?'Dva tóny.':'Tři tóny.',seq(ns)))
    if(i===10){
      const orders=[[[0,1],[1,0],[1],[0]],[[0,1,2],[2,1,0],[2],[0],[1]]]
      const words=ns=>[ns.length===2?'oba, nejdřív spodní a potom vrchní':'všechny tři zdola nahoru',ns.length===2?'oba, nejdřív vrchní a potom spodní':'všechny tři shora dolů','jen vrchní','jen spodní','jen prostřední']
      return [[0,7],[0,4,7],[2,9],[2,5,9]].flatMap((ns,j)=>orders[j%2].map((order,k)=>
        sing('Zazní '+(ns.length===2?'dva':'tři')+' tóny najednou. Zazpívej '+words(ns)[k]+'.',chord(ns),order.map(n=>ns[n]))))
    }
    if(i===11) return [[[0,2,4],[11,9,7]],[[4,2,0],[7,9,12]],[[0,4,2],[9,7,11]]].flatMap(([lo,hi])=>
      [hi,lo].map(part=>sing('Zazní dvě melodie najednou. Zazpívej jen '+(part===hi?'vrchní':'spodní')+'.',seq(lo).concat(seq(hi)),part)))
    if(i===12) return [[[0,2,4,2]],[[9,7,4,2],[0,.34,.68,1.36]],[[2,5,4,0]],[[0,4,2,5,4],[0,.68,1.02,1.36,2.04]]].map(([ns,times])=>
      sing(times?'Zazní krátká melodie. Zazpívej ji zpaměti i se správným rytmem.':'Zazní krátká melodie. Zazpívej ji zpaměti.',seq(ns,times),ns,times))
    if(i===13) return [[0,5],[5,0],[0,7],[7,5]].map(([a,b])=>
      sing('Zazní tři tóny a po pauze jeden nový. Zazpívej stejnou melodii tak, aby začínala tím novým tónem.',seq([a,a+2,a],[0,.6,1.2]).concat([[b,2.65]]),[b,b+2,b]))
    const spans=i===6?[[0,1],[0,2],[4,5],[4,6]].map(s=>exercise('Je z ['+keyName(s[0])+'] na ['+keyName(s[1])+'] půltón, nebo celý tón?',null,distance(s),seq(s,[0,.9]),piano(false,s))):[]
    return spans.concat(pairs(i).flatMap(([term,answer],j)=>(i===3?[false,true]:[false]).map(rest=>{
      const question={3:'Jak se jmenuje tahle '+(rest?'pomlka':'nota')+' a kolik dob trvá?',4:j<4?'Jak se jmenuje tenhle takt a jaké noty se do něj vejdou?':'Co znamená tahle značka?',6:j<3?'Jak se jmenuje značka před notou a co dělá?':'Jak se jmenuje tenhle tón?',14:'Jak se tahle značka řekne italsky a co znamená?',15:'Co znamená tohle tempo?',16:'Co znamená „'+term+'“?'}[i]
      const name=i===14?Noty.italian(term):i===4?['Dvoučtvrťový takt','Tříčtvrťový takt','Čtyřčtvrťový takt','Šestiosminový takt','Začátek repetice','Konec repetice'][j]:i===3?term.replace(/^\S+/,w=>w+(rest?' pomlka':' nota')):i===6&&j>=3?Noty.text(term.replace(/ ([a-h])$/,' [$1]')):term
      return exercise(question,null,name+' · '+Noty.option(i,answer),null,i===16?'':Noty.diagram(i,j,false,rest))
    })))
  }
  function counts(grid){
    return '<div class="count">'+['raz','a','dva','a','tři','a','čtyři'].map((s,k)=>grid.includes(k)?'<b>'+s+'</b>':s).join(' ')+'</div>'
  }
  // A band above each task. Segments show what is finished, `now` marks the current one.
  function taskHead(word,n,total,note,filled,segments,now=-1){
    return '<div class="taskHead"><div class="taskName">'+word+' <b>'+n+'</b>'+(total?' <span>z '+total+'</span>':'')+'</div>'+
      '<div class="taskNote">'+note+'</div><div class="taskBar" aria-hidden="true">'+
      Array.from({length:segments},(_,j)=>'<i class="'+(j===now?'now':filled(j)?'full':'')+'"></i>').join('')+'</div></div>'
  }
  let tasks=[],at=0
  function reset(){tasks=[];at=0}
  function show(){
    if(!tasks.length){
      if(idx===17){
        const plan=[[5,1],[0,1],[9,1],[10,0],[10,1],[10,2],[10,3],[10,4],[10,5],[10,6],[10,7],[10,8],[11,0],[11,1],[12,0],[12,1],[8,0],[13,0],[1,3],[2,2],[2,7],[3,0],[3,3],[4,2],[4,5],[7,1],[14,5],[14,9],[15,3],[16,1],[16,9]]
        tasks=plan.map(([i,j])=>({...bank(i)[j],i}))
      }else tasks=bank(idx).map(t=>({...t,i:idx}))
    }
    focusTask(at,false)
  }
  function focusTask(n,move=true){
    if(n<0||n>=tasks.length) return
    silence()
    Sing.stop()
    at=n
    const t=tasks[at]
    const end=at===tasks.length-1
    $('#oral').innerHTML=taskHead('Zadání',n+1,tasks.length,area(t.i)+' · bez známkování',j=>j<n,tasks.length,n)+
      '<h2>'+Noty.text(t.prompt)+'</h2>'+t.image+
      (t.play?btn('▶ Poslechnout zadání','HDU.play(false)','go'):'')+
      (t.sing?'<div id="singOral"></div>':'')+
      '<details class="tip"><summary>Ukázat řešení</summary><p>'+Noty.text(t.answer)+'</p>'+
      (t.solution?btn('▶ Přehrát řešení','HDU.play(true)'):'')+(t.sing?'<p>Na klaviatuře si můžeš tóny zkontrolovat.</p>'+piano():'')+'</details>'+
      '<nav class="stepNav">'+btn(n?'Předchozí':'Zpět k výkladu',n?'HDU.focusTask('+(n-1)+')':'Guide.show(0)')+
      btn(end?'Znovu od začátku':'Další zadání','HDU.focusTask('+(end?0:n+1)+')')+'</nav>'+
      (idx===17?btn('Vysvětlit v lekci '+number(t.i),'openL('+t.i+')','outline'):
       btn('Procvičovat s nápovědou','Guide.practice()','outline'))
    if(t.sing) Sing.mount('#singOral',t.sing,t.sing.map(n=>Noty.text(scaleName(n))))
    if(move) $('#oral').scrollIntoView({block:'nearest'})
  }
  function play(check){const x=tasks[at];sound(check?x.solution:x.play,{rhythm:x.i===5})}
  return {taskHead,context,map,area,title,overview,show,reset,focusTask,play,counts}
})()
