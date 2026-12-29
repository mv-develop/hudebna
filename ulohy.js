// A large pool of tasks for every lesson and level. Tasks are drawn at random and
// one that was already used returns only after the pool is exhausted.
const Tasks=(()=>{
  const N=value=>Noty.name(value)
  const letters='c d e f g a h'.split(' '),whites=[0,2,4,5,7,9,11]
  const sharpened=l=>l+'is',flattened=l=>({e:'es',a:'as',h:'b'})[l]??l+'es'
  const mark=octave=>['','¹','²','³'][octave+1]
  const some=(from,count)=>mix(from).slice(0,count)
  const row=(ns,step,t=0)=>ns.map((n,j)=>[n,+(t+j*step).toFixed(3)])
  const between=(a,b)=>a+Math.floor(Math.random()*(b-a+1))
  const choose=(ans,others)=>mix([ans,...some([...new Set(others)].filter(x=>x!==ans),2)])

  // Name each tone by its letter, so that chords and transposed melodies are spelled correctly.
  function spell(pitches,steps){
    let best=null,cost=Infinity
    for(let first=0;first<7;first++){
      let sum=0
      const names=pitches.map((p,k)=>{
        const letter=((first+steps[k])%7+7)%7,delta=((p-whites[letter]+18)%12+12)%12-6
        if(Math.abs(delta)>1){sum=Infinity;return ''}
        sum+=Math.abs(delta)
        const l=letters[letter]
        return '['+(delta>0?sharpened(l):delta<0?flattened(l):l)+mark(Math.floor((p-delta)/12))+']'
      })
      if(sum<cost){best=names;cost=sum}
    }
    return best
  }
  const plain=ns=>ns.map(n=>Help.label(n))
  const intervalSteps={2:1,3:2,4:2,5:3,7:4,8:5,9:5}
  function two(sizes,low,high){
    const size=pick(sizes),root=between(low,high-size),c=[root,root+size]
    return {c,names:spell(c,[0,intervalSteps[size]])}
  }
  const inversions=[[[0,4,7],[0,2,4]],[[0,3,7],[0,2,4]],[[0,3,8],[0,2,5]],[[0,4,9],[0,2,5]],[[0,5,9],[0,3,5]],[[0,5,8],[0,3,5]]]
  function triad(kinds,low,high){
    const [shape,steps]=pick(inversions.slice(0,kinds)),root=between(low,high-shape[2]),c=shape.map(n=>n+root)
    return {c,names:spell(c,steps)}
  }
  // Neighbouring tones always differ, so that each one can be heard separately.
  function walk(count){
    const scale=[0,2,4,5,7,9,11,12],at=[between(0,4)]
    while(at.length<count){
      const next=at.at(-1)+pick([-2,-1,1,2])
      if(scale[next]!=null) at.push(next)
    }
    return {ns:at.map(k=>scale[k]),steps:at.map(k=>k-at[0])}
  }
  function weave(tones,count=3){
    const ns=[pick(tones)]
    while(ns.length<count) ns.push(pick(tones.filter(n=>n!==ns.at(-1))))
    return ns
  }
  const contour=ns=>ns.map(n=>n-ns[0]).join()
  const speeds=[.82,.67,.55]
  const every=n=>Array.from({length:n},(_,k)=>k)
  // Offered only after a mistake, because it gives the answer away.
  const apart=()=>btn('▶ Po jednotlivých tónech','sound(q.c.map((n,j)=>[n,j*.72]))')
  const semitones=n=>n===1?'půltón':n+(n<5?' půltóny':' půltónů')

  // Tasks answered by singing. `sing` holds the wanted tones and `names` their labels.
  const sung={
    0(level){
      const n=pick([every(16).map(k=>k-3),every(25).map(k=>k-5),[...every(6).map(k=>k-5),...every(12).map(k=>k+13)]][level]),[name]=plain([n])
      return {key:n,t:'Zazpívej tón, který uslyšíš',how:'Zazní jeden tón. Zazpívej ho a chvíli drž. Zpívej ve své poloze, jiná oktáva nevadí.',
        audio:[[n,0]],sing:[n],names:[name],why:'Správný tón je '+name+'.'}
    },
    10(level){
      const pair=level===0||level===2&&Math.random()<.5
      const {c,names}=pair?two(level?[2,3,5,8]:[4,5,7,9],0,14):level===1?triad(2,-5,14):triad(6,-3,14)
      const [what,order]=pick(pair?[['jen spodní',[0]],['jen vrchní',[1]],['oba, nejdřív spodní',[0,1]],['oba, nejdřív vrchní',[1,0]]]:
        [['jen spodní',[0]],['jen prostřední',[1]],['jen vrchní',[2]],['všechny zdola nahoru',[0,1,2]],['všechny shora dolů',[2,1,0]]])
      const wanted=order.map(k=>names[k])
      return {key:c.join(),t:'Zazní '+(pair?'dva':'tři')+' tóny najednou. Zazpívej '+what+'.',tag:pair?undefined:'Trojzvuk',
        audio:row(c,0),sing:order.map(k=>c[k]),names:wanted,c,
        help:apart(),
        why:'Souzvuk má zdola tóny '+names.join(' ')+'. '+(wanted.length>1?'Správné tóny jsou ':'Správný tón je ')+wanted.join(' ')+'.'}
    },
    11(level){
      const lo=weave([0,2,4]),hi=weave(level?[5,7,9]:[7,9,11,12]),up=Math.random()<.5,step=speeds[level]
      return {key:lo+'|'+hi,t:'Zazní dvě melodie najednou. Zazpívej jen '+(up?'vrchní':'spodní')+'.',
        audio:[...row(lo,step),...row(hi,step)],sing:up?hi:lo,names:plain(up?hi:lo),
        help:btn('▶ Spodní','sound(q.audio.slice(0,3))')+btn('▶ Vrchní','sound(q.audio.slice(3,6))'),
        why:'Spodní melodie je '+plain(lo).join(' ')+', vrchní '+plain(hi).join(' ')+'.'}
    },
    12(level){
      const {ns}=walk(level===0?3:level===1?4:between(4,5))
      const longs=level<2?[]:pick(ns.length===4?[[0],[1],[2],[0,2],[1,2]]:[[0],[1],[3],[0,3],[1,3],[0,1]])
      let t=0
      const audio=level<2?row(ns,speeds[level]):ns.map((n,j)=>{const at=t;t+=longs.includes(j)?.76:.38;return [n,+at.toFixed(3)]})
      return {key:contour(ns)+'|'+longs,t:'Zazní krátká melodie. Zazpívej ji zpaměti'+(level===2?' i se správným rytmem.':'.'),audio,melody:audio,
        ...(level===2?{tag:'Melodie s rytmem',say:plain(ns).join(' '),how:'Poslechni si celou melodii a zazpívej ji najednou, stejně rychle a ve stejném rytmu. Pak se porovnej s nahrávkou.'}:{sing:ns,names:plain(ns)}),why:'Správné tóny jsou '+plain(ns).join(' ')+'.'}
    },
    13(level){
      const song=pick(Songs.list),low=Math.min(...song.notes),high=Math.max(...song.notes)
      const d=pick((level?[-5,-4,-3,-2,-1,1,2,3,4,5,6]:[-3,-2,2,3,4,5]).filter(d=>low+d>=-5&&high+d<=21))
      // A repeated tone is heard as one, only the changes can be followed.
      const kept=song.notes.map((_,j)=>j).filter(j=>!j||song.notes[j]!==song.notes[j-1])
      const target=kept.map(j=>song.notes[j]+d),names=spell(target,kept.map(j=>song.steps[j])),start=song.notes[0]+d
      return {key:song.name,about:song.name,t:'Zazpívej začátek písně „'+song.name+'“ od nového tónu.',quick:true,
        how:level===2?'Zazní jen tón, od kterého máš začít. Písničku zazpívej celou a plynule.':'Zazní začátek písničky, pak pauza a nový tón. Zazpívej písničku plynule od něj.',
        visual:'<p class="lyrics">'+song.text+'</p>'+(level===2?'':'<p class="songCue" role="status"></p>'),audio:level===2?[[start,0,2]]:Songs.question(song,start),
        extra:level===2?btn('▶ Připomenout písničku','Songs.play('+Songs.list.indexOf(song)+')'):btn('▶ Jen nový tón','sound([['+start+',0,2]])'),
        sing:target,names,melody:Songs.events(song,d),
        why:'Píseň začíná na '+names[0]+', o '+semitones(Math.abs(d))+(d>0?' výš':' níž')+' než v ukázce. O stejný kus se posunou všechny tóny. Melodie jde '+names.join(' ')+'.'}
    }
  }

  const said=n=>n<3?'malé '+note[n]:note[n].slice(0,-1)+' '+{'¹':'jednočárkované','²':'dvoučárkované','³':'tříčárkované'}[note[n].slice(-1)]
  const beats=[4,2,1,.5,.25,3,1.5]
  function duration(v){
    const whole=Math.floor(v),part={0:'',.25:'¼',.5:'½',.75:'¾'}[v-whole]
    return (whole||'')+part+(part?' doby':whole===1?' doba':whole<5?' doby':' dob')
  }
  const titled=(n,rest)=>pairs(3)[n][0].replace(/^\S+/,w=>w+(rest?' pomlka':' nota'))
  const meterNames=['Dvoučtvrťový takt','Tříčtvrťový takt','Čtyřčtvrťový takt','Šestiosminový takt','Začátek repetice','Konec repetice']
  // Note values that fill the given number of beats. Short notes come in pairs.
  function fill(count,level){
    const groups=[[[2],1],[[1],2],[[5],3],[[0],4],...(level?[[[3,3],1],[[6,3],2]]:[])],out=[]
    while(count>0){
      const [ns,size]=pick(groups.filter(g=>g[1]<=count))
      out.push(...ns);count-=size
    }
    return out
  }
  function bar(level){
    const count=between(2,4)
    let inside
    do inside=fill(count,level); while(inside.length<2)
    return {about:'bar',key:inside.join(),t:'Do jakého taktu se vejdou právě tyhle noty?',visual:Noty.bar(inside),count,
      hint:'Čtvrťová nota je jedna doba, půlová dvě a dvě osminové dohromady jedna. Sečti všechny a máš horní číslo taktu.',
      why:'Noty trvají '+inside.map(n=>duration(beats[n])).join(' + ')+', dohromady '+duration(count)+'. Je to takt '+count+'/4.'}
  }
  const altered=(letter,sharp)=>({name:(sharp?sharpened:flattened)(letter),why:(sharp?'Křížek zvýší':'Béčko sníží')+' ['+letter+'] o půltón. Výsledek se jmenuje ['+(sharp?sharpened:flattened)(letter)+'].'})
  const signature=j=>j?'Za klíčem je '+Major.model(j).changes.map(n=>'['+n+']').join(' ')+'.':'Je bez předznamenání.'
  const recited=j=>Major.model(j).notes.map(n=>'['+n.name+']').join(' ')
  const wordOf=(i,n)=>i===16?pairs(i)[n][0]:Noty.italian(pairs(i)[n][0])
  // Three members of an ordered list, from one end to the other.
  const orders={14:[every(6),'Od nejtiššího po nejhlasitější jdou takhle: pianissimo, piano, mezzo piano, mezzo forte, forte, fortissimo.','Co je z toho nejtišší?','Co je z toho nejhlasitější?','Seřaď od nejtiššího po nejhlasitější: '],
    15:[every(9),'Od nejpomalejšího po nejrychlejší jdou takhle: grave, largo, lento, adagio, andante, allegretto, allegro, vivace, presto.','Které tempo je nejpomalejší?','Které tempo je nejrychlejší?','Seřaď tempa od nejpomalejšího: '],
    16:[every(6),'Od nejvyššího po nejhlubší jdou takhle: soprán, mezzosoprán, alt, tenor, baryton, bas.','Který z těchto hlasů je nejvyšší?','Který z těchto hlasů je nejhlubší?','Seřaď hlasy od nejvyššího: ']}
  const three=ids=>some(ids,3).sort((a,b)=>a-b)

  // The easy level offers a choice of answers. Each lesson lists several kinds of questions.
  const choice={
    notes(i){
      const ids=i===1?[3,4,5,6,7]:[0,1,2,3,4],j=pick(ids),name=N(note[j]),picture=n=>Noty.pitch(n,9)
      const base={about:j,key:j,why:Help.fact(1,j),hear:[['Tón',[[Guide.pitches[j],0]]]]}
      return {
        read:()=>({...base,t:'Jak se jmenuje tahle nota?',visual:Noty.pitch(j),ans:name,opts:choose(name,ids.map(n=>N(note[n]))),how:'Najdi, na které lince nebo ve které mezeře nota leží, a vyber její název.'}),
        find:()=>({...base,t:'Která z not je '+name+'?',ans:picture(j),opts:choose(picture(j),ids.map(picture)),how:'Podívej se, kde noty leží, a vyber tu správnou.'}),
        place:()=>({...base,t:'Kde v osnově leží nota '+name+'?',ans:Guide.location(j),opts:choose(Guide.location(j),ids.map(Guide.location)),how:'Představ si osnovu a vyber správné místo.'}),
        pair:()=>{
          const k=pick(ids.filter(n=>n!==j)),both=(a,b)=>N(note[a])+' '+N(note[b])
          return {...base,...twoNotes(j,k),t:'Jak se jmenují tyhle dvě noty?',ans:both(j,k),how:'Přečti obě noty zleva doprava.',
            opts:choose(both(j,k),[both(k,j),...ids.filter(n=>n!==j&&n!==k).flatMap(n=>[both(j,n),both(n,k)])])}
        }
      }
    },
    3(){
      const ids=[0,1,2,3,4],j=pick(ids),rest=Math.random()<.5,word=rest?'pomlka':'nota',picture=n=>Noty.diagram(3,n,true,rest)
      const base={about:j,key:j+word,why:Help.fact(3,j,rest)}
      return {
        read:()=>({...base,t:'Kolik dob trvá tahle '+word+'?',visual:Noty.diagram(3,j,false,rest),ans:duration(beats[j]),opts:choose(duration(beats[j]),ids.map(n=>duration(beats[n]))),how:'Podle tvaru poznej, co to je, a vyber, kolik dob to trvá.'}),
        find:()=>({...base,t:'Která '+word+' trvá '+duration(beats[j])+'?',ans:picture(j),opts:choose(picture(j),ids.map(picture)),how:'Vyber správný obrázek.'}),
        title:()=>({...base,t:'Jak se jmenuje tahle '+word+'?',visual:Noty.diagram(3,j,false,rest),ans:titled(j,rest),opts:choose(titled(j,rest),ids.map(n=>titled(n,rest))),how:'Všímej si hlavičky, nožky a praporku.'})
      }
    },
    4(){
      const ids=[0,1,2],rows=pairs(4),j=pick(ids),picture=n=>Noty.diagram(4,n),base={about:j,key:j,why:Help.fact(4,j)}
      return {
        read:()=>({...base,t:'Co znamená tohle označení?',visual:picture(j),ans:rows[j][1],opts:choose(rows[j][1],ids.map(n=>rows[n][1])),how:'Podívej se na značku v osnově a vyber, co znamená.'}),
        find:()=>({...base,t:'Která značka znamená „'+rows[j][1]+'“?',ans:picture(j),opts:choose(picture(j),ids.map(picture)),how:'Vyber správný obrázek.'}),
        bar:()=>{
          const x=bar(1)
          return {...x,ans:x.count+'/4',opts:['2/4','3/4','4/4'],how:'Sečti doby všech not v taktu.'}
        }
      }
    },
    6(){
      const n=between(3,9),letter=note[n].slice(0,-1),sharp=Math.random()<.5,{name,why}=altered(letter,sharp),j=between(0,2),rows=pairs(6)
      const answers=[letter,(sharp?flattened:sharpened)(letter),letters[(letters.indexOf(letter)+(sharp?1:6))%7]].map(N)
      return {
        read:()=>({about:letter,key:letter+sharp,t:'Jak se jmenuje tahle nota?',visual:Noty.altered(n,sharp?'sharp':'flat'),ans:N(name),opts:choose(N(name),answers),how:'Přečti notu a potom se podívej na značku vlevo od ní.',why}),
        make:()=>({about:letter,key:letter+sharp,t:'Který tón vznikne, když '+N(letter)+' '+(sharp?'zvýšíš':'snížíš')+' o půltón?',ans:N(name),opts:choose(N(name),answers),how:'Zvýšený tón má koncovku -is, snížený -es. Výjimky jsou [es], [as] a [b].',why}),
        sign:()=>({about:'z'+j,key:j,t:'Co dělá značka před notou?',visual:Noty.diagram(6,j),ans:rows[j][1],opts:mix(rows.slice(0,3).map(r=>r[1])),how:'Podívej se na značku vlevo od noty.',why:Help.fact(6,j)})
      }
    },
    7(){
      const ids=[0,1,8],j=pick(ids),title=N(scales[j]+' dur'),picture=n=>Noty.keySignature(n),tones=Major.model(j).notes
      const base={about:j,key:j,why:Help.fact(7,j),hear:[['Stupnice',row(tones.map(n=>n.pitch),.45)]]}
      return {
        sign:()=>({...base,t:'Jaké předznamenání má '+title+'?',ans:picture(j),opts:choose(picture(j),ids.map(picture)),how:'Předznamenání jsou křížky nebo béčka hned za houslovým klíčem.'}),
        scale:()=>({...base,t:'Která stupnice má tohle předznamenání?',visual:picture(j),ans:title,opts:choose(title,ids.map(n=>N(scales[n]+' dur'))),how:'Spočítej křížky nebo béčka hned za houslovým klíčem.'}),
        gap:()=>{
          const at=between(1,6),{name}=tones[at],letter=letters[(Major.model(j).first-3+at)%7]
          return {...base,key:j+'.'+at,t:'Který tón ve stupnici '+title+' chybí?',visual:'<p class="gap">'+tones.map((n,k)=>k===at?'<b>?</b>':N(n.name)).join(' ')+'</p>',ans:N(name),
            opts:choose(N(name),[letter,sharpened(letter),flattened(letter),tones[at-1].name,tones[at+1].name].map(N)),
            how:'Vyjmenuj si stupnici nahlas a nezapomeň na předznamenání.',why:'Stupnice má tóny '+recited(j)+'. '+Help.fact(7,j)}
        }
      }
    },
    terms(i){
      const ids=i===15?[1,3,4,6,8]:every(6),rows=pairs(i),j=pick(ids),meaning=rows[j][1],label=n=>wordOf(i,n),picture=n=>Noty.diagram(14,n,true)
      const base={about:j,key:j,why:Help.fact(i,j)}
      return {
        mean:()=>({...base,t:i===15?'Co znamená tohle tempo?':'Co znamená „'+label(j)+'“?',visual:i===16?'':Noty.diagram(i,j),ans:meaning,opts:choose(meaning,ids.map(n=>rows[n][1])),how:'Vyber správné vysvětlení.'}),
        word:()=>({...base,t:i===16?'Jak se jmenuje '+meaning+'?':'Jak se italsky řekne „'+meaning+'“?',ans:label(j),opts:choose(label(j),ids.map(label)),how:'Vyber správné slovo.'}),
        order:()=>{
          const chosen=three(ids),top=Math.random()<.5,[,why,first,final]=orders[i]
          return {about:'e'+chosen,key:chosen.join()+top,t:top?final:first,ans:label(chosen[top?2:0]),opts:mix(chosen.map(label)),how:'Porovnej všechny tři možnosti.',why}
        },
        ...(i===14?{
          sign:()=>({...base,t:'Která značka znamená „'+meaning+'“?',ans:picture(j),opts:choose(picture(j),ids.map(picture)),how:'Vyber správný obrázek.'}),
          name:()=>({...base,t:'Jak se jmenuje tahle značka?',visual:Noty.diagram(14,j),ans:label(j),opts:choose(label(j),ids.map(label)),how:'Vyber italský název.'})
        }:{})
      }
    }
  }
  function twoNotes(j,k){
    return {key:j+','+k,visual:Noty.sequence([j,k],['1.','2.']),why:'První nota je ['+note[j]+']. '+Guide.location(j)+'. Druhá je ['+note[k]+']. '+Guide.location(k)+'.',
      hear:[['Oba tóny',row([Guide.pitches[j],Guide.pitches[k]],.8)]]}
  }

  // From the middle level on the learner says the answer aloud, as at the exam, and checks it herself.
  const aloud={
    notes(i,level){
      const ids=[[[],[3,4,5,6,7,8,9,10],every(12).map(n=>n+3)],[[],every(8).map(n=>n+10),every(18)]][i-1][level],j=pick(ids),k=pick(ids.filter(n=>n!==j))
      return {
        read:()=>({about:j,key:j,t:'Jak se jmenuje tahle nota? Řekni i oktávu.',visual:Noty.pitch(j),say:'['+note[j]+'], '+said(j),why:Help.fact(1,j),hear:[['Tón',[[Guide.pitches[j],0]]]]}),
        pair:()=>({about:j,...twoNotes(j,k),t:'Přečti obě noty i s oktávou.',say:said(j)+', '+said(k)})
      }
    },
    3(level){
      const j=pick(every(level===1?5:7)),rest=Math.random()<.5
      return {read:()=>({about:j,key:j+(rest?'p':'n'),t:'Jak se jmenuje tahle '+(rest?'pomlka':'nota')+' a kolik dob trvá?',visual:Noty.diagram(3,j,false,rest),say:titled(j,rest)+', '+duration(beats[j]),why:Help.fact(3,j,rest)})}
    },
    4(level){
      const j=pick(every(level===1?4:6))
      return {
        read:()=>({about:j,key:j,t:j<4?'Jak se jmenuje tenhle takt a jaké noty se do něj vejdou?':'Co znamená tahle značka?',visual:Noty.diagram(4,j),say:meterNames[j]+', '+pairs(4)[j][1],why:Help.fact(4,j),tag:j>3?'Repetice':undefined}),
        bar:()=>{const x=bar(1);return {...x,say:'takt '+x.count+'/4'}},
        ...(level<2?{}:{repeat:()=>{
          const bars=between(3,5);let from,to
          do{from=between(1,bars);to=between(from,bars)}while(from===1&&to===bars)
          const run=(a,b)=>Array.from({length:Math.max(0,b-a+1)},(_,k)=>a+k),right=[...run(1,to),...run(from,bars)].join(' ')
          return {about:'repeat',key:bars+'.'+from+to,t:'V jakém pořadí takty zahraješ?',visual:Noty.repeats(bars,from,to),say:right,tag:'Repetice',
            hint:'Hraj od začátku až ke konci repetice. Pak se vrať na její začátek, zahraj úsek podruhé a pokračuj dál.',
            why:'Opakuje se '+(from===to?'takt '+from:'úsek od taktu '+from+' do taktu '+to)+'.'}
        }})
      }
    },
    6(level){
      const sharp=Math.random()<.5,letter=pick(level===2?letters:sharp?['c','d','f','g','a']:['d','e','g','a','h']),{name,why}=altered(letter,sharp),j=between(0,2),rows=pairs(6)
      return {
        read:()=>({about:letter,key:letter+sharp,t:'Jak se jmenuje tahle nota?',visual:Noty.altered(3+letters.indexOf(letter),sharp?'sharp':'flat'),say:'['+name+']',why}),
        make:()=>({about:letter,key:letter+sharp,t:'Který tón vznikne, když '+N(letter)+' '+(sharp?'zvýšíš':'snížíš')+' o půltón?',say:'['+name+']',why}),
        sign:()=>({about:'z'+j,key:j,t:'Jak se jmenuje značka před notou a co dělá?',visual:Noty.diagram(6,j),say:rows[j][0]+', '+rows[j][1],why:Help.fact(6,j)})
      }
    },
    7(level){
      const j=pick(level===1?[0,1,8,2,9,3,10]:every(15)),base={about:j,key:j,hear:[['Stupnice',row(Major.model(j).notes.map(n=>n.pitch),.45)]]}
      return {
        recite:()=>({...base,t:'Vyjmenuj tóny stupnice '+N(scales[j]+' dur')+' a řekni, jaké má předznamenání.',say:recited(j),why:signature(j)+Noty.keySignature(j)}),
        scale:()=>({...base,t:'Která durová stupnice má tohle předznamenání?',visual:Noty.keySignature(j),say:'['+scales[j]+' dur]',why:Help.fact(7,j)})
      }
    },
    terms(i,level){
      const all=every(pairs(i).length),ids=level===2?all:i===15?[0,1,2,3,5,6,8]:all.slice(6),j=pick(ids),[,meaning]=pairs(i)[j],label=n=>wordOf(i,n)
      const base={about:j,key:j,why:Help.fact(i,j),tag:i===14&&j>7?'Italské názvosloví · způsob hry':i===16&&j>5?'Seskupení interpretů':undefined}
      const kinds={
        mean:()=>({...base,t:i===14?'Jak se tahle značka řekne italsky a co znamená?':i===15?'Co znamená tohle tempo?':j<6?'Jaký hlas je „'+label(j)+'“?':'Kolik lidí je „'+label(j)+'“?',visual:i===16?'':Noty.diagram(i,j),say:(i===14?label(j)+', ':'')+meaning}),
        word:()=>({...base,t:i===16?(j===6?'Jak se jmenuje člověk, který vystupuje sám?':'Jak se jmenuje '+(j<6?'':'seskupení, které tvoří ')+meaning+'?'):'Jak se italsky řekne „'+meaning+'“?',say:label(j)})
      }
      if(level===2||i===15) kinds.order=()=>{
        const chosen=three(orders[i][0]),[,why,,,task]=orders[i]
        return {about:'e'+chosen,key:chosen.join(),t:task+mix(chosen).map(label).join(', ')+'.',say:chosen.map(label).join(', '),why}
      }
      return kinds
    }
  }
  const theory=i=>level=>level?(aloud[i]??aloud[i<3?'notes':'terms']).apply(null,aloud[i]?[level]:[i,level]):choice[i]?choice[i]():choice[i<3?'notes':'terms'](i)
  const listened={
    5:(level,exam)=>({echo:()=>{
      const rhythm=Rhythm.create(level,exam)
      return {key:rhythm.grid.join(),t:'Zopakuj rytmus, který uslyšíš',ans:'rytmus',opts:['rytmus'],audio:Rhythm.notes(rhythm),visual:'<div id="rhythm"></div>',rhythm,why:'Tleskni na tučné slabiky, na ostatních jen počítej.'}
    }}),
    8:(level,exam)=>({chord:()=>{
      let c,major
      do{major=Math.random()<.5;const root=between(-5,16);c=[root,root+(major?4:3),root+7]}while(!level&&!whites.includes((c[0]+12)%12))
      return {key:c.join(),t:'Jaký akord slyšíš?',c,audio:row(c,0),ans:major?'dur':'moll',opts:['dur','moll'],how:'Zazní akord. Vyber, jestli je durový, nebo mollový.',extra:!exam&&level<2?apart():'',
        why:'Zazněly tóny '+spell(c,[0,2,4]).join(' ')+'. Mezi spodním a prostředním jsou '+(major?'čtyři':'tři')+' půltóny, proto je to '+(major?'dur':'moll')+'.'}
    }}),
    9:level=>({count:()=>{
      const pair=Math.random()<.5,{c,names}=pair?two(level?[3,4,5,7,8,9]:[4,5,7,9],-5,16):triad(level<2?level+1:6,-5,16)
      return {key:c.join(),t:'Kolik tónů zní najednou?',c,audio:row(c,0),ans:pair?'dva':'tři',opts:['dva','tři'],how:'Zazní několik tónů najednou. Vyber, jestli byly dva, nebo tři.',help:apart(),
        why:'Zazněly tóny '+names.join(' ')+'. '+(pair?'Žádný další mezi nimi není, takže jsou dva.':'Mezi krajními tóny je ještě '+names[1]+', takže jsou tři.')}
    }})
  }
  function make(i,level,exam){
    const kinds=sung[i]?{sung:sung[i]}:(listened[i]??theory(i))(level,exam)
    const form=pick(Object.keys(kinds)),x=kinds[form](level)
    return {i,level,form,visual:'',audio:[],extra:'',help:'',...(x.sing?{ans:'zpěv',opts:['zpěv']}:x.say?{ans:'nahlas',opts:['nahlas']}:{}),...x,key:(x.say?'nahlas ':'')+form+':'+x.key,forms:Object.keys(kinds).length}
  }
  const last={}
  // Too similar to the previous task, although not the same.
  const similar=(x,y)=>y&&(x.forms>1&&x.form===y.form||x.about!=null&&x.about===y.about||x.sing&&(x.sing.join()===y.sing?.join()||x.i===10&&x.t===y.t))
  function next(i,level,exam=false){
    const used=(S.seen??={})[i]??=[]
    let best,age=Infinity
    for(let n=0;n<200;n++){
      const x=make(i,level,exam),at=used.lastIndexOf(x.key)
      if(at<age){best=x;age=at}
      if(at<0&&(n>40||!similar(x,last[i]))){best=x;break}
    }
    used.push(best.key)
    if(used.length>250) used.shift()
    return last[i]=best
  }
  return {next,make}
})()
