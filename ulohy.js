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
  const choose=(level,ans,others)=>mix([ans,...some([...new Set(others)].filter(x=>x!==ans),level?3:2)])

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
  function three(kinds,low,high){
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
  const semitones=n=>n===1?'půltón':n+(n<5?' půltóny':' půltónů')

  // Tasks answered by singing. `sing` holds the wanted tones and `names` their labels.
  const sung={
    0(level){
      const wide=level?between(...(level===1?[1,5]:[6,12]))*pick([1,-1]):0
      const first=level?between(Math.max(-5,-5-wide),Math.min(19,19-wide)):between(-5,19)
      const ns=level?[first,first+wide]:[first],names=plain(ns)
      return {key:ns.join(),t:level?'Zazpívej dva tóny, které uslyšíš':'Zazpívej tón, který uslyšíš',
        how:level?'Zazní dva tóny po sobě. Zazpívej je ve stejném pořadí a každý chvíli drž. Jiná oktáva nevadí.':'Zazní jeden tón. Zazpívej ho a chvíli drž. Zpívej ve své poloze, jiná oktáva nevadí.',
        audio:row(ns,.95),sing:ns,names,
        why:level?'Zazněly tóny '+names.join(' ')+'. Druhý je '+(wide>0?'vyšší.':'nižší.'):'Správný tón je '+names[0]+'.'}
    },
    10(level){
      const pair=level===0||level===2&&Math.random()<.5
      const {c,names}=pair?two(level?[2,3,5,8]:[4,5,7,9],0,14):level===1?three(2,-5,14):three(6,-3,14)
      const [what,order]=pick(pair?[['jen spodní',[0]],['jen vrchní',[1]],['oba, nejdřív spodní',[0,1]],['oba, nejdřív vrchní',[1,0]]]:
        [['jen spodní',[0]],['jen prostřední',[1]],['jen vrchní',[2]],['všechny zdola nahoru',[0,1,2]],['všechny shora dolů',[2,1,0]]])
      const wanted=order.map(k=>names[k])
      return {key:c.join(),t:'Zazní '+(pair?'dva':'tři')+' tóny najednou. Zazpívej '+what+'.',tag:pair?undefined:'Trojzvuk',
        audio:row(c,0),sing:order.map(k=>c[k]),names:wanted,c,
        extra:level<2?btn('▶ Po jednotlivých tónech','sound(q.c.map((n,j)=>[n,j*.72]))'):'',
        why:'Souzvuk má zdola tóny '+names.join(' ')+'. '+(wanted.length>1?'Správné tóny jsou ':'Správný tón je ')+wanted.join(' ')+'.'}
    },
    11(level){
      const lo=weave([0,2,4]),hi=weave(level?[5,7,9]:[7,9,11,12]),up=Math.random()<.5,step=speeds[level]
      return {key:lo+'|'+hi,t:'Zazní dvě melodie najednou. Zazpívej jen '+(up?'vrchní':'spodní')+'.',
        audio:[...row(lo,step),...row(hi,step)],sing:up?hi:lo,names:plain(up?hi:lo),
        extra:level?'':btn('▶ Spodní','sound(q.audio.slice(0,3))')+btn('▶ Vrchní','sound(q.audio.slice(3,6))'),
        why:'Spodní melodie je '+plain(lo).join(' ')+', vrchní '+plain(hi).join(' ')+'.'}
    },
    12(level){
      const {ns}=walk(level===0?3:level===1?4:between(4,5))
      const longs=level<2?[]:pick(ns.length===4?[[0],[1],[2],[0,2],[1,2]]:[[0],[1],[3],[0,3],[1,3],[0,1]])
      let t=0
      const audio=level<2?row(ns,speeds[level]):ns.map((n,j)=>{const at=t;t+=longs.includes(j)?.76:.38;return [n,+at.toFixed(3)]})
      return {key:contour(ns)+'|'+longs,t:'Zazní krátká melodie. Zazpívej ji zpaměti'+(level===2?' i se správným rytmem.':'.'),
        tag:level===2?'Melodie s rytmem':undefined,audio,sing:ns,names:plain(ns),why:'Správné tóny jsou '+plain(ns).join(' ')+'.'}
    },
    13(level){
      const {ns,steps}=walk(level===2?4:3),low=Math.min(...ns),high=Math.max(...ns)
      const shifts=[[5,7,2,-2],[2,5,7,-3,-5],[1,2,3,4,5,-1,-2,-4]][level].filter(d=>low+d>=-5&&high+d<=17)
      const d=pick(shifts),target=ns.map(n=>n+d),names=spell(target,steps)
      return {key:contour(ns)+'|'+d,t:'Zazní melodie a potom nový tón. Zazpívej stejnou melodii od něj.',
        audio:[...row(ns,speeds[level]),[target[0],+(ns.length*speeds[level]+.75).toFixed(3)]],sing:target,names,
        why:'Původní melodie je '+plain(ns).join(' ')+'. Nová začíná o '+semitones(Math.abs(d))+(d>0?' výš':' níž')+', takže se o stejný kus posunou všechny tóny. Správné tóny jsou '+names.join(' ')+'.'}
    }
  }

  // The final quiz has choices instead of singing.
  const heard={
    10(){
      const {c,names}=three(2,-3,14),pos=between(0,2),part=['spodní','prostřední','vrchní']
      return {key:c+'|'+pos,t:'Zazní tři tóny najednou a po pauze jeden z nich. Který to byl?',c,audio:[...row(c,0),[c[pos],1.3]],
        ans:part[pos],opts:mix(part),why:'Souzvuk má zdola tóny '+names.join(' ')+'. Po pauze zaznělo '+names[pos]+', tedy '+part[pos]+' tón.'}
    },
    11(){
      const lo=weave([0,2,4]),hi=weave([7,9,11]),up=Math.random()<.5,step=speeds[2]
      return {key:lo+'|'+hi,t:'Zazní dvě melodie najednou a po pauze jedna z nich. Která to byla?',
        audio:[...row(lo,step),...row(hi,step),...row(up?hi:lo,step,3*step+.75)],ans:up?'vrchní':'spodní',opts:['spodní','vrchní'],
        why:'Spodní melodie je '+plain(lo).join(' ')+', vrchní '+plain(hi).join(' ')+'. Po pauze zazněla '+(up?'vrchní.':'spodní.')}
    },
    12(){
      const {ns}=walk(3),step=speeds[2],again=row(ns,step,3*step+.75),ans=pick(['stejná melodie','jiný tón','jiný rytmus'])
      if(ans==='jiný tón') again[1][0]+=pick([-2,2,3])
      if(ans==='jiný rytmus') again[1][1]-=step*.5
      return {key:contour(ns)+ans,t:'Zazní melodie a po pauze znovu. Byla stejná?',audio:[...row(ns,step),...again],ans,
        opts:['stejná melodie','jiný tón','jiný rytmus'],
        why:ans==='jiný rytmus'?'Tóny jsou stejné. Druhý ale přišel dřív, takže před třetím byla delší mezera.':ans==='jiný tón'?'Prostřední tón se změnil z '+Help.label(ns[1])+' na '+Help.label(again[1][0])+'. Rytmus zůstal stejný.':'Obakrát zaznělo '+plain(ns).join(' ')+' ve stejném rytmu.'}
    },
    13(){
      const {ns}=walk(3),step=speeds[2],d=pick([-3,-2,2,4,5]),again=row(ns.map(n=>n+d),step,3*step+.75),same=Math.random()<.5
      if(!same) again[1][0]+=pick([-2,2])
      return {key:contour(ns)+d+same,t:'Je druhá melodie stejná jako první, jen od jiného tónu?',audio:[...row(ns,step),...again],ans:same?'ano':'ne',opts:['ano','ne'],
        why:'Druhá melodie začíná o '+semitones(Math.abs(d))+(d<0?' níž':' výš')+'. '+(same?'O stejný kus se posunuly i další dva tóny.':'Prostřední tón se ale posunul jinak než ostatní.')}
    }
  }

  // Tasks answered by a choice. Each lesson lists several kinds of questions.
  function notes(i,level){
    const ids=[[[3,4,5,6,7],[3,4,5,6,7,8,9,10],[3,4,5,6,7,8,9,10,11,12,13,14]],[[0,1,2,3,4],[10,11,12,13,14,15,16,17],Guide.pitches.map((_,j)=>j)]][i-1][level]
    const j=pick(ids),name=N(note[j]),names=ids.map(n=>N(note[n]))
    const base={about:j,why:Help.fact(1,j),hear:[['Tón',[[Guide.pitches[j],0]]]]}
    return {
      read:()=>({...base,key:j,t:'Jak se jmenuje tahle nota?',visual:Noty.pitch(j),ans:name,opts:choose(level,name,names),
        how:i===1?'Najdi, na které lince nebo ve které mezeře nota leží, a vyber její název.':'Vyber název noty i se správnou oktávou. Pod osnovou počítej od [c¹] dolů, nad ní od [f²] nahoru.'}),
      find:()=>{
        const picture=n=>Noty.pitch(n,9)
        return {...base,key:j,t:'Která z not je '+name+'?',ans:picture(j),opts:choose(level,picture(j),ids.map(picture)),how:'Podívej se, kde noty leží, a vyber tu správnou.'}
      },
      place:()=>({...base,key:j,t:'Kde v osnově leží nota '+name+'?',ans:Guide.location(j),opts:choose(level,Guide.location(j),ids.map(Guide.location)),how:'Představ si osnovu a vyber správné místo.'}),
      pair:()=>{
        const k=pick(ids.filter(n=>n!==j)),both=(a,b)=>N(note[a])+' '+N(note[b])
        const wrong=[both(k,j),...ids.filter(n=>n!==j&&n!==k).flatMap(n=>[both(j,n),both(n,k)])]
        return {...base,key:j+','+k,t:'Jak se jmenují tyhle dvě noty?',visual:Noty.sequence([j,k],['1.','2.']),ans:both(j,k),opts:choose(level,both(j,k),wrong),
          how:'Přečti obě noty zleva doprava.',why:'První nota je ['+note[j]+']. '+Guide.location(j)+'. Druhá je ['+note[k]+']. '+Guide.location(k)+'.',
          hear:[['Oba tóny',row([Guide.pitches[j],Guide.pitches[k]],.8)]]}
      }
    }
  }
  const beats=[4,2,1,.5,.25,3,1.5]
  function duration(v){
    const whole=Math.floor(v),part={0:'',.25:'¼',.5:'½',.75:'¾'}[v-whole]
    return (whole||'')+part+(part?' doby':whole===1?' doba':whole<5?' doby':' dob')
  }
  // Groups of note values in eighths. Short notes come in pairs that fill whole beats.
  function fill(eighths,level){
    const groups=[[[2],2],[[1],4],[[5],6],[[0],8],...(level?[[[3,3],2],[[6,3],4]]:[])],out=[]
    while(eighths>0){
      const [ns,size]=pick(groups.filter(g=>g[1]<=eighths))
      out.push(...ns);eighths-=size
    }
    return out
  }
  function lengths(level){
    const ids=[[0,1,2],[0,1,2,3,4],[0,1,2,3,4,5,6]][level],rows=pairs(3)
    const j=pick(ids),rest=Math.random()<.5,word=rest?'pomlka':'nota',picture=n=>Noty.diagram(3,n,true,rest)
    const titled=(n,r)=>rows[n][0].replace(/^\S+/,w=>w+(r?' pomlka':' nota'))
    const base={about:j,key:j+word,why:Help.fact(3,j,rest)}
    return {
      read:()=>({...base,t:'Kolik dob trvá tahle '+word+'?',visual:Noty.diagram(3,j,false,rest),ans:duration(beats[j]),opts:choose(level,duration(beats[j]),ids.map(n=>duration(beats[n]))),how:'Podle tvaru poznej, co to je, a vyber, kolik dob to trvá.'}),
      find:()=>({...base,t:'Která '+word+' trvá '+duration(beats[j])+'?',ans:picture(j),opts:choose(level,picture(j),ids.map(picture)),how:'Vyber správný obrázek.'}),
      title:()=>({...base,t:'Jak se jmenuje tahle '+word+'?',visual:Noty.diagram(3,j,false,rest),ans:titled(j,rest),opts:choose(level,titled(j,rest),ids.map(n=>titled(n,rest))),how:'Všímej si hlavičky, nožky, praporku a tečky.'}),
      sum:()=>{
        const k=pick(ids),other=Math.random()<.5,total=beats[j]+beats[k]
        return {...base,key:[j,k].sort().join()+[rest,other].sort(),t:'Kolik dob trvají dohromady?',visual:'<div class="sum">'+picture(j)+'<b>+</b>'+Noty.diagram(3,k,true,other)+'</div>',
          ans:duration(total),opts:choose(level,duration(total),[total+1,total+2,total-1,...(level?[total+.5,total-.5]:[])].filter(v=>v>0).map(duration)),
          how:'Zjisti, kolik dob trvá každá značka, a sečti je.',why:titled(j,rest)[0].toUpperCase()+titled(j,rest).slice(1)+' trvá '+duration(beats[j])+', '+titled(k,other)+' '+duration(beats[k])+'. Dohromady je to '+duration(total)+'.'}
      }
    }
  }
  function meters(level){
    const ids=[[0,1,2],[0,1,2,3],[0,1,2,3,4,5]][level],rows=pairs(4),j=pick(ids),picture=n=>Noty.diagram(4,n)
    const written=n=>n+'/4',count=between(2,4),eighths=level&&Math.random()<.35
    const small=n=>n+(n===1?' osminová':n<5?' osminové':' osminových')
    const base={about:j,key:j,why:Help.fact(4,j)}
    return {
      read:()=>({...base,t:'Co znamená tohle označení?',visual:picture(j),ans:rows[j][1],opts:choose(level,rows[j][1],ids.map(n=>rows[n][1])),how:'Podívej se na značku v osnově a vyber, co znamená.'}),
      find:()=>({...base,t:'Která značka znamená „'+rows[j][1]+'“?',ans:picture(j),opts:choose(level,picture(j),ids.map(picture)),how:'Vyber správný obrázek.'}),
      bar:()=>{
        const inside=fill(count*2,level)
        return {about:'bar',key:inside.join(),t:'Do jakého taktu se vejdou právě tyhle noty?',visual:Noty.bar(inside),ans:written(count),opts:choose(level,written(count),[2,3,4,5].map(written)),
          how:'Sečti doby všech not v taktu.',hint:'Čtvrťová nota je jedna doba, půlová dvě a dvě osminové dohromady jedna. Sečti všechny a máš horní číslo taktu.',
          why:'Noty trvají '+inside.map(n=>duration(beats[n])).join(' + ')+', dohromady '+duration(count)+'. Je to takt '+written(count)+'.'}
      },
      missing:()=>{
        if(eighths){
          const inside=pick([[3],[2],[6],[3,3],[2,3],[3,2],[6,3],[6,2],[2,2],[3,3,3],[2,3,3],[6,3,3],[3,3,3,3],[2,3,2]]),sum=inside.reduce((a,n)=>a+beats[n]*2,0)
          return {about:'missing',key:'8|'+inside,t:'Kolik osminových not v taktu 6/8 chybí?',visual:Noty.bar(inside,'68'),ans:small(6-sum),opts:choose(level,small(6-sum),[1,2,3,4,5].map(small)),
            how:'Spočítej, kolik osminových už v taktu je.',hint:'Do taktu 6/8 se vejde šest osminových not. Čtvrťová nota je stejně dlouhá jako dvě osminové, čtvrťová s tečkou jako tři.',
            why:'V taktu 6/8 je šest osminových. Zapsané noty jsou dlouhé jako '+small(sum)+', takže chybí '+small(6-sum)+'.'}
        }
        const sum=between(1,count-1),inside=fill(sum*2,level)
        return {about:'missing',key:count+'|'+inside,t:'Kolik dob v taktu '+written(count)+' chybí?',visual:Noty.bar(inside,count+'4'),ans:duration(count-sum),opts:choose(level,duration(count-sum),[1,2,3,4].map(duration)),
          how:'Sečti doby zapsaných not a porovnej je s horním číslem taktu.',hint:'Horní číslo říká, kolik dob má celý takt. Odečti od něj doby not, které už v něm jsou.',
          why:'Takt '+written(count)+' má '+duration(count)+'. Zapsané noty trvají '+duration(sum)+', takže chybí '+duration(count-sum)+'.'}
      },
      ...(level<2?{}:{repeat:()=>{
        const bars=between(3,5);let from,to
        do{from=between(1,bars);to=between(from,bars)}while(from===1&&to===bars)
        const run=(a,b)=>Array.from({length:Math.max(0,b-a+1)},(_,k)=>a+k),text=ns=>ns.join(' ')
        const right=text([...run(1,to),...run(from,bars)])
        const wrong=[run(1,bars),[...run(1,bars),...run(from,to)],[...run(1,bars),...run(1,bars)],[...run(1,to),...run(1,bars)],[...run(1,to),...run(to+1,bars),...run(to+1,bars)],[...run(1,to),...run(from,to),...run(from,bars)]].map(text)
        return {about:'repeat',key:'r'+bars+from+to,t:'V jakém pořadí takty zahraješ?',visual:Noty.repeats(bars,from,to),ans:right,opts:choose(level,right,wrong),
          how:'Čísla označují takty. Úsek mezi značkami repetice zahraješ dvakrát.',hint:'Hraj od začátku až ke konci repetice. Pak se vrať na její začátek, zahraj úsek podruhé a pokračuj dál.',
          why:'Opakuje se '+(from===to?'takt '+from:'úsek od taktu '+from+' do taktu '+to)+'. Správné pořadí je '+right+'.'}
      }})
    }
  }
  function steps(level){
    const kinds={}
    if(level!==1){
      const size=between(1,2),from=between(0,12-size),span=[from,from+size]
      const key=between(2,10),up=pick([1,-1]),move=between(1,2),to=key+up*move
      const pressed=n=>N(keyName(n)),hint='Leží mezi klávesami ještě nějaká další, bílá nebo černá? Když ne, je to půltón. Když jednu přeskočíš, je to celý tón.'
      kinds.span=()=>({about:'s'+from,key:span.join(),span,t:'Jak daleko je to z '+pressed(span[0])+' na '+pressed(span[1])+'?',visual:piano(false,span),audio:row(span,.9),
        ans:size===1?'půltón':'celý tón',opts:['půltón','celý tón'],how:'Na klaviatuře jsou vyznačené dvě klávesy. Vyber, jestli je mezi nimi půltón, nebo celý tón.',hint,why:distance(span)})
      kinds.step=()=>({about:'k'+key,key:key+','+to,t:'Která klávesa je o '+(move===1?'půltón':'celý tón')+(up>0?' výš':' níž')+' než '+pressed(key)+'?',visual:piano(false,[key]),
        ans:pressed(to),opts:choose(level,pressed(to),[key-2,key-1,key+1,key+2].map(pressed)),how:'Výchozí klávesa je na klaviatuře vyznačená. Výš znamená doprava, níž doleva.',hint,
        why:distance([Math.min(key,to),Math.max(key,to)])})
    }
    if(level){
      const n=between(3,13),letter=note[n].slice(0,-1),sharp=Math.random()<.5,name=(sharp?sharpened:flattened)(letter)
      const near=letters[(letters.indexOf(letter)+(sharp?1:6))%7],answers=[letter,(sharp?flattened:sharpened)(letter),near,(sharp?flattened:sharpened)(near)].filter(x=>x!==name).map(N)
      const why=(sharp?'Křížek zvýší':'Béčko sníží')+' ['+letter+'] o půltón. Výsledek se jmenuje ['+name+'].'
      const j=between(0,2),rows=pairs(6)
      kinds.read=()=>({about:letter,key:letter+sharp,t:'Jak se jmenuje tahle nota?',visual:Noty.altered(n,sharp?'sharp':'flat'),ans:N(name),opts:choose(level,N(name),answers),how:'Přečti notu a potom se podívej na značku vlevo od ní.',why})
      kinds.make=()=>({about:letter,key:letter+sharp,t:'Který tón vznikne, když '+N(letter)+' '+(sharp?'zvýšíš':'snížíš')+' o půltón?',ans:N(name),opts:choose(level,N(name),answers),how:'Zvýšený tón má koncovku -is, snížený -es. Výjimky jsou [es], [as] a [b].',why})
      kinds.sign=()=>({about:'z'+j,key:j,t:'Co dělá značka před notou?',visual:Noty.diagram(6,j),ans:rows[j][1],opts:mix(rows.slice(0,3).map(r=>r[1])),how:'Podívej se na značku vlevo od noty.',why:Help.fact(6,j)})
    }
    return kinds
  }
  function keys(level){
    const ids=[[0,1,8],[0,1,8,2,9],scales.map((_,j)=>j)][level],j=pick(ids),title=N(scales[j]+' dur')
    const picture=n=>Noty.keySignature(n),tones=Major.model(j).notes
    const amount=n=>n===0?'žádné předznamenání':n<8?n+(n===1?' křížek':n<5?' křížky':' křížků'):(n-7)+(n===8?' béčko':n<12?' béčka':' béček')
    const base={about:j,key:j,why:Help.fact(7,j),hear:[['Stupnice',row(tones.map(n=>n.pitch),.45)]]}
    return {
      sign:()=>({...base,t:'Jaké předznamenání má '+title+'?',ans:picture(j),opts:choose(level,picture(j),ids.map(picture)),how:'Předznamenání jsou křížky nebo béčka hned za houslovým klíčem.'}),
      scale:()=>({...base,t:'Která stupnice má tohle předznamenání?',visual:picture(j),ans:title,opts:choose(level,title,ids.map(n=>N(scales[n]+' dur'))),how:'Spočítej křížky nebo béčka hned za houslovým klíčem.'}),
      count:()=>({...base,t:'Kolik křížků nebo béček má '+title+'?',ans:amount(j),opts:choose(level,amount(j),(level?scales.map((_,n)=>n):[0,1,8,2,9]).map(amount)),how:'Vybav si předznamenání stupnice.'}),
      gap:()=>{
        const at=between(1,6),{name}=tones[at],letter=letters[(Major.model(j).first-3+at)%7]
        const wrong=[letter,sharpened(letter),flattened(letter),tones[at-1].name,tones[at+1].name].map(N)
        return {...base,key:j+'.'+at,t:'Který tón ve stupnici '+title+' chybí?',visual:'<p class="gap">'+tones.map((n,k)=>k===at?'<b>?</b>':N(n.name)).join(' ')+'</p>',ans:N(name),opts:choose(level,N(name),wrong),
          how:'Vyjmenuj si stupnici nahlas a nezapomeň na předznamenání.',why:'Stupnice má tóny '+tones.map(n=>'['+n.name+']').join(' ')+'. '+Help.fact(7,j)}
      }
    }
  }
  function terms(i,level,groups){
    const ids=groups[level],rows=pairs(i),j=pick(ids),[term,meaning]=rows[j]
    const label=n=>i===16?rows[n][0]:Noty.italian(rows[n][0])
    const base={about:j,key:j,why:Help.fact(i,j)},all=ids.map(n=>rows[n][1])
    const kinds={
      mean:()=>({...base,t:i===15?'Co znamená tohle tempo?':'Co znamená „'+label(j)+'“?',visual:i===16?'':Noty.diagram(i,j),ans:meaning,opts:choose(level,meaning,all),how:'Vyber správné vysvětlení.'}),
      word:()=>({...base,t:i===16?'Jak se jmenuje '+(j<6?'':'seskupení, které tvoří ')+meaning+'?':'Jak se italsky řekne „'+meaning+'“?',ans:label(j),opts:choose(level,label(j),ids.map(label)),how:'Vyber správné slovo.'})
    }
    if(i===16&&j===6) delete kinds.word
    // Three members of an ordered list. The question asks for one of its ends.
    const extreme=(pool,first,last,why)=>()=>{
      const three=some(pool,3).sort((a,b)=>a-b),top=Math.random()<.5,right=three[top?2:0]
      return {about:'e'+three,key:three.join()+top,t:top?last:first,ans:label(right),opts:mix(three.map(label)),how:'Porovnej všechny tři možnosti.',why}
    }
    if(i===14){
      const picture=n=>Noty.diagram(14,n,true)
      kinds.sign=()=>({...base,t:'Která značka znamená „'+meaning+'“?',ans:picture(j),opts:choose(level,picture(j),ids.map(picture)),how:'Vyber správný obrázek.'})
      kinds.name=()=>({...base,t:'Jak se jmenuje tahle značka?',visual:Noty.diagram(14,j),ans:label(j),opts:choose(level,label(j),ids.map(label)),how:'Vyber italský název.'})
      kinds.truth=()=>{
        const right=Math.random()<.5,said=right?j:pick(ids.filter(n=>n!==j))
        return {...base,key:j+'.'+said,t:'Je to pravda? '+label(j)+' znamená „'+rows[said][1]+'“.',ans:right?'ano':'ne',opts:['ano','ne'],how:'Rozhodni, jestli vysvětlení patří k tomuhle slovu.'}
      }
      if(level!==1) kinds.order=extreme([0,1,2,3,4,5],'Co je z toho nejtišší?','Co je z toho nejhlasitější?','Od nejtiššího po nejhlasitější jdou takhle: pianissimo, piano, mezzo piano, mezzo forte, forte, fortissimo.')
    }
    if(i===15) kinds.order=extreme(ids,'Které tempo je nejpomalejší?','Které tempo je nejrychlejší?','Od nejpomalejšího po nejrychlejší jdou takhle: '+rows.map(r=>r[0]).join(', ')+'.')
    if(i===16){
      if(level!==1) kinds.voices=extreme([0,1,2,3,4,5],'Který z těchto hlasů je nejvyšší?','Který z těchto hlasů je nejhlubší?','Od nejvyššího po nejhlubší jdou takhle: '+rows.slice(0,6).map(r=>r[0]).join(', ')+'.')
      if(level) kinds.groups=extreme([7,8,9,10,11,12],'Které seskupení má nejmíň lidí?','Které seskupení má nejvíc lidí?','Od nejmenšího po největší jdou takhle: '+rows.slice(7).map(r=>r[0]+' '+parseInt(r[1])).join(', ')+'.')
    }
    return kinds
  }
  const every=n=>Array.from({length:n},(_,k)=>k)
  const written={
    1:level=>notes(1,level),2:level=>notes(2,level),3:lengths,4:meters,6:steps,7:keys,
    5:(level,exam)=>({echo:()=>{
      const rhythm=Rhythm.create(level,exam)
      return {key:rhythm.grid.join(),t:'Zopakuj rytmus, který uslyšíš',ans:'rytmus',opts:['rytmus'],audio:Rhythm.notes(rhythm),visual:'<div id="rhythm"></div>',rhythm,why:'Tleskni na tučné slabiky, na ostatních jen počítej.'}
    }}),
    8:(level,exam)=>({chord:()=>{
      let c,major
      do{major=Math.random()<.5;const root=between(-5,16);c=[root,root+(major?4:3),root+7]}while(!level&&!whites.includes((c[0]+12)%12))
      const names=spell(c,[0,2,4])
      return {key:c.join(),t:'Jaký akord slyšíš?',c,audio:row(c,0),ans:major?'dur':'moll',opts:['dur','moll'],how:'Zazní akord. Vyber, jestli je durový, nebo mollový.',
        extra:!exam&&level<2?btn('▶ Po jednotlivých tónech','sound(q.c.map((n,j)=>[n,j*.72]))'):'',
        why:'Zazněly tóny '+names.join(' ')+'. Mezi spodním a prostředním jsou '+(major?'čtyři':'tři')+' půltóny, proto je to '+(major?'dur':'moll')+'.'}
    }}),
    9:level=>({count:()=>{
      const pair=Math.random()<.5,{c,names}=pair?two(level?[3,4,5,7,8,9]:[4,5,7,9],-5,16):three(level<2?level+1:6,-5,16)
      return {key:c.join(),t:'Kolik tónů zní najednou?',c,audio:row(c,0),ans:pair?'dva':'tři',opts:['dva','tři'],how:'Zazní několik tónů najednou. Vyber, jestli byly dva, nebo tři.',
        extra:level<2?btn('▶ Po jednotlivých tónech','sound(q.c.map((n,j)=>[n,j*.72]))'):'',
        why:'Zazněly tóny '+names.join(' ')+'. '+(pair?'Žádný další mezi nimi není, takže jsou dva.':'Mezi krajními tóny je ještě '+names[1]+', takže jsou tři.')}
    }}),
    14:level=>terms(14,level,[every(6),[6,7,8,9,10,11],every(12)]),
    15:level=>terms(15,level,[[1,3,4,6,8],[0,1,2,3,5,6,8],every(9)]),
    16:level=>terms(16,level,[every(6),[6,7,8,9,10,11,12],every(13)])
  }
  function make(i,level,exam,only){
    const kinds=exam&&heard[i]?{heard:heard[i]}:sung[i]?{sung:sung[i]}:written[i](level,exam)
    const form=pick(only??Object.keys(kinds)),x=kinds[form](level)
    return {i,level,form,visual:'',audio:[],extra:'',...(x.sing?{ans:'zpěv',opts:['zpěv']}:{}),...x,key:form+':'+x.key,forms:(only??Object.keys(kinds)).length}
  }
  const last={}
  // Too similar to the previous task, although not the same.
  const similar=(x,y)=>y&&(x.forms>1&&x.form===y.form||x.about!=null&&x.about===y.about||x.sing&&(x.sing.join()===y.sing?.join()||x.i===10&&x.t===y.t))
  // `only` limits the kinds of questions.
  function next(i,level,exam=false,only=null){
    const used=(S.seen??={})[i]??=[]
    let best,age=Infinity
    for(let n=0;n<200;n++){
      const x=make(i,level,exam,only??undefined),at=used.lastIndexOf(x.key)
      if(at<age){best=x;age=at}
      if(at<0&&(n>40||!similar(x,last[i]))){best=x;break}
    }
    used.push(best.key)
    if(used.length>250) used.shift()
    return last[i]=best
  }
  return {next,make}
})()
