// SVG coordinates are staff spaces measured down from the top line.
// Bravura uses 250 font units per staff space, positive upwards.
const Noty = (() => {
  const name=value=>`<span class="pitch-name">${value}</span>`
  const text=copy=>copy.replace(/\[([^\]]+)\]/g,(_,value)=>name(value))
  function sign(id,x,y,center=false) {
    if(!musicGlyphs[id]) throw new Error("Missing music symbol "+id)
    const [advance,path]=musicGlyphs[id]
    return `<path transform="translate(${center?x-advance/2:x} ${y}) scale(.004 -.004)" d="${path}"/>`
  }
  const line=(x,y,x2,y2,w=.13)=>`<path d="M${x} ${y}L${x2} ${y2}" stroke="currentColor" stroke-width="${w}"/>`
  function staff(width,ink,label,unit=11,top=-1.85,bottom=6.1) {
    const rules=[0,1,2,3,4].map(y=>line(0,y,width,y,.105)).join('')
    return `<svg class="score" role="img" aria-label="${label}" width="${width*unit}" viewBox="0 ${top} ${width} ${bottom-top}" fill="currentColor">${rules}${sign('clef',.55,3)}${ink}</svg>`
  }
  function ledger(x,y) {
    let lines=''
    for(let k=5;k<=y;k++) lines+=line(x-1,k,x+1,k,.16)
    for(let k=-1;k>=y;k--) lines+=line(x-1,k,x+1,k,.16)
    return lines
  }
  function heads(x,ys,value=4,accidental='',dotted=false,stemEnd=null) {
    const head=value===1?'whole':value===2?'half':'black'
    const high=Math.min(...ys),low=Math.max(...ys)
    let ink=ledger(x,low)+(high===low?'':ledger(x,high))
    if(accidental) ink+=sign(accidental,x-1.08-musicGlyphs[accidental][0],low)
    for(const y of ys) ink+=sign(head,x,y,true)
    if(value!==1) {
      const up=stemEnd!==null||high+low>4
      const end=stemEnd??(up?Math.min(high-3.5,2):Math.max(low+3.5,2))
      const stemX=x+(up ? .53 : -.53)
      ink+=line(stemX,up?low-.16:high+.16,stemX,end,.12)
      if(value>=8 && stemEnd===null) ink+=sign('flag'+value,stemX-.06,end)
    }
    if(dotted) ink+=sign('dot',x+1.04,Number.isInteger(low)?low-.5:low)
    return ink
  }
  const tone=(x,y,...rest)=>heads(x,[y],...rest)
  const pitchY=n=>6.5-n/2
  function pitch(n,unit=17) {
    return staff(15,tone(9,pitchY(n)),'Nota v houslovém klíči',unit,-3,7.5)
  }
  function meter(term,example=false) {
    if(term==='repeatStart'||term==='repeatEnd'){
      const left=term==='repeatStart'
      const mark=sign(term,left?4.3:12.45,4)
      const notes=[0,1].map(k=>tone((left?8:6)+k*3.4,3)).join('')
      return staff(left?15:13.92,mark+notes,'Repetiční znaménko',example?11:15)
    }
    const [upper,lower]=term.split('')
    let ink=sign(upper,5.05,1,true)+sign(lower,5.05,3,true)
    if(!example) return staff(10,ink,'Taktové označení',17)
    if(lower==='8') {
      // Two beams, one per dotted-quarter beat.
      for(const x of [7.6,14.4]){
        for(let i=0;i<3;i++) ink+=tone(x+2*i,3,8,'',false,-.5)
        ink+=line(x+.47,-.25,x+4.59,-.25,.5)
      }
    } else {
      for(let i=0;i<Number(upper);i++) ink+=tone(7.7+i*13/Number(upper),3)
    }
    return staff(21,ink+line(20.92,0,20.92,4,.16),'Takt s ukázkou rytmu',11)
  }
  // One bar with the given note lengths, optionally with a time signature.
  function bar(lengths,term=''){
    let x=term?8:5.6
    let ink=term?sign(term[0],5.05,1,true)+sign(term[1],5.05,3,true):''
    for(const n of lengths){
      ink+=tone(x,3,[1,2,4,8,16,2,4][n],'',n>4)
      x+=[4.4,3.6,2.8,2.4,2.4,4,3.2][n]
    }
    return staff(x,ink+line(x-.08,0,x-.08,4,.16),'Takt s notami',15)
  }
  // Numbered bars with one repeated section.
  function repeats(count,from,to){
    const width=4.4
    let ink=''
    for(let k=1;k<=count;k++){
      const x=4.2+(k-1)*width
      if(k===from) ink+=sign('repeatStart',x-.1,4)
      if(k===to) ink+=sign('repeatEnd',x+width-1.5,4)
      else if(k+1!==from) ink+=line(x+width-.08,0,x+width-.08,4,.16)
      ink+=`<text x="${x+width/2}" y="7" font-size="2.1" font-weight="700" text-anchor="middle" fill="#42238a">${k}</text>`
    }
    return staff(4.2+count*width,ink,'Takty '+from+' až '+to+' mezi značkami repetice, celkem '+count,15,-1.85,7.6)
  }
  const altered=(n,accidental)=>staff(12,tone(8,pitchY(n),4,accidental),'Nota s posuvkou',17,-3,7.5)
  function length(index,rest=false,example=false) {
    const value=[1,2,4,8,16,2,4][index],dotted=index>4
    let ink=rest?sign('rest'+value,6.6,value===1?1:2,true):tone(6.6,3, value,'',dotted)
    if(rest&&dotted) ink+=sign('dot',7.62,1.5)
    return staff(10,ink,rest?'Pomlka':'Nota',example?10:16)
  }
  function alteration(index,example=false) {
    const mark=['sharp','flat','natural','sharp','flat','flat','sharp'][index]
    const y=[3.5,2,3.5,3.5,2,4,5][index]
    return staff(10,tone(7,y,4,mark),'Nota s posuvkou',example?11:16)
  }
  function signature(index){
    const sharps=index<=7
    const positions=sharps?[0,1.5,-.5,1,2.5,.5,2]:[2,.5,2.5,1,3,1.5,3.5]
    return positions.slice(0,sharps?index:index-7)
      .map((y,i)=>sign(sharps?'sharp':'flat',3.95+i*1.25,y)).join('')
  }
  function keyStaff(index) {
    return staff(14.5,signature(index),key(index),11)
  }
  function sequence(indices,labels,keyIndex=0,alterations={}) {
    const start=keyIndex?6.6:alterations[0]?6.6:5,step=indices.length>5?2.45:indices.length===2?4.6:3.3
    let ink=signature(keyIndex)
    indices.forEach((n,j)=>{
      const x=start+j*step
      ink+=tone(x,pitchY(n),4,alterations[j])
      ink+=`<text x="${x}" y="8.45" font-size="1.37" text-anchor="middle" fill="#534199">${labels[j]}</text>`
    })
    return staff(start+step*(indices.length-1)+1.55,ink,labels.join(' '),14,-2.85,9.1)
  }
  // Key signatures occupy additional horizontal space before the first note.
  function scaleStaff(index,first,labels) {
    const count=index>7?index-7:index
    const start=5.1+count*1.25
    let ink=signature(index)
    labels.forEach((label,j)=>{
      const x=start+j*2.35
      ink+='<g data-degree="'+j+'">'+tone(x,pitchY(first+j))+'<rect x="'+(x-1.16)+'" y="-2.8" width="2.32" height="9" fill="transparent"/></g>'
    })
    return staff(start+18,ink,scales[index]+' dur, '+labels.join(' '),16,-2.95,6.4)
  }
  const dynamicsNames={
    pp:'pianissimo',p:'piano',mp:'mezzo piano',mf:'mezzo forte',f:'forte',ff:'fortissimo'
  }
  function italian(term){
    return '<i lang="it" class="italianTerm">'+(dynamicsNames[term]??term)+'</i>'
  }
  function dynamics(term,example,tempo){
    if(term==='portamento'){
      const glide=tone(5,3.5)+tone(12.5,1)+line(5.95,3.2,11.55,1.3,.15)+
        '<text x="8.6" y="1" text-anchor="middle" style="font:italic 1.44px Georgia,serif">port.</text>'
      return staff(14.5,glide,'Výrazové označení',example?10.5:15)
    }
    const xs=[5.7,9,12.3]
    let ink=xs.map((x,j)=>tone(x,term==='legato'?[2.5,2,1.5][j]:2.5)).join('')
    if(tempo) {
      ink+=`<text x=".2" y="-2.25" style="font:bold 1.65px Georgia,serif">${term[0].toUpperCase()+term.slice(1)}</text>`
    }else if(term==='crescendo'||term==='decrescendo'){
      const [a,b]=term==='crescendo'?[5,13.2]:[13.2,5]
      ink+=line(a,5.65,b,5.05,.15)+line(a,5.65,b,6.25,.15)
    }else if(term==='legato'){
      ink+='<path d="M5.7 3.5 C7 5.18 11 5.18 12.3 3.5 C11 5.52 7 5.52 5.7 3.5"/>'
    }else if(term==='staccato'||term==='tenuto'){
      for(const x of xs) ink+=term==='staccato'?`<circle cx="${x}" cy="3.5" r=".19"/>`:line(x-.64,3.5,x+.64,3.5,.17)
    }else{
      ink+=sign(term,5.7,6.25,true)
    }
    return staff(14.5,ink,tempo?term:'Výrazové označení',example?10.5:15,tempo?-4:-1.85,tempo?6.1:7.45)
  }
  function diagram(i,index,example=false,rest=false){
    const term=pairs(i)[index][0]
    if(i===3) return length(index,rest,example)
    if(i===4) return meter(term,example)
    if(i===6) return alteration(index,example)
    if(i===7) return keyStaff(index)
    if(i===14||i===15) return dynamics(term,example,i===15)
    return ''
  }
  // An image of movement helps to remember an unfamiliar tempo word.
  const walk=['Jako smuteční průvod','Jako dlouhé pomalé kroky','Jako když se ti nikam nechce','Jako klidná procházka','Jako běžná chůze','Jako svižná chůze','Jako když pospícháš','Jako poskakování','Jako běh na tramvaj']
  function exampleRows(i,extra) {
    const rows=pairs(i)
    if(!rows.length) return ''
    return '<div class="examples">'+rows.map(([term,answer],j)=>{
      let picture=diagram(i,j,true)
      if(i===3) picture='<div class="durations"><div>'+picture+'<small>Nota</small></div><div>'+diagram(i,j,true,true)+'<small>Pomlka</small></div></div>'
      const title=i===4?['Dvoučtvrťový takt','Tříčtvrťový takt','Čtyřčtvrťový takt','Šestiosminový takt','Začátek repetice','Konec repetice'][j]:term
      let heading=title, description=answer
      if(i===14) heading=italian(term)
      if(i===15) description+='<small>'+walk[j]+'</small>'
      if(i===6 && j>=3) {
        heading=term.replace(/ [fhce]$/,s=>' '+name(s.trim()))
        description=name(answer)
      }
      if(i===7) {
        heading=name(term)
        if(j>0) description=answer.split(', ').map(name).join(' ')
      }
      return `<div class="example">${picture}<div><b>${heading}</b><div class="meaning">${description}</div></div>${extra(j)}</div>`
    }).join('')+'</div>'
  }
  function intro(i){
    const run=(a,b)=>sequence(note.slice(a,b+1).map((_,k)=>a+k),note.slice(a,b+1))
    const sample=(title,svg)=>'<figure>'+svg+'<figcaption>'+title+'</figcaption></figure>'
    const group=(...items)=>'<div class="samples">'+items.join('')+'</div>'
    if(i===0) return run(3,10)
    if(i===1) return group(sample('Na linkách',sequence([5,7,9,11,13],['e¹','g¹','h¹','d²','f²'])),sample('V mezerách',sequence([6,8,10,12],['f¹','a¹','c²','e²'])))
    if(i===2) return group(sample('Spodní část rozsahu',run(0,8)),sample('Horní část rozsahu',run(9,17)))
    if(i===5) return HDU.counts([0,2,3,4,6])
    if(i===6) return '<div class="keyPair">'+[['Půltón z [e¹] na [f¹]',[4,5]],['Celý tón z [c¹] na [d¹], [cis] přeskočíš',[0,2]]].map(([title,ns])=>'<figure>'+piano(false,ns,true)+'<figcaption>'+text(title)+'</figcaption></figure>').join('')+'</div>'
    if(i===8) return Chords.lesson()
    if(i===11) return group(sample('Vrchní melodie klesá, spodní stoupá',duet()))
    if(i===13) return group(sample('Původní melodie',run(3,5)),sample('O celý tón výš',sequence([4,5,6],['d¹','e¹','fis¹'],0,{2:'sharp'})))
    return ''
  }
  function option(i,value){
    if(i===1||i===2||(i===6&&['fis','b','es','cis'].includes(value))) return name(value)
    if(i!==7) return value
    if(value.endsWith(' dur')) return name(value)
    const index=scales.findIndex((_,j)=>key(j)===value)
    return keyStaff(index)
  }
  function duet(){
    return staff(16,[0,1,2].map(j=>{
      const x=5+j*4
      const y=5-j*.5
      return ledger(x,y)+sign('black',x,y,true)+line(x-.53,y+.16,x-.53,y+3.45)+tone(x,2+j*.5,4,'',false,-1.5+j*.5)
    }).join(''),'Dvě současné melodie',16,-2,9)
  }
  return {pitch,diagram,italian,sequence,scaleStaff,exampleRows,intro,option,name,text,bar,repeats,altered,keySignature:keyStaff}
})()
