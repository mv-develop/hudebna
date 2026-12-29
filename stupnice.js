// The fifteen major scales: their tones, notation and key signatures.
const Major=(()=>{
  // Czech note names in the order of the seven natural pitches.
  const letters=['c','d','e','f','g','a','h']
  const raised=['cis','dis','eis','fis','gis','ais','his']
  const lowered=['ces','des','es','fes','ges','as','b']
  const whites=[0,2,4,5,7,9,11,12,14,16,17,19,21,23,24]
  const octave=['¹','²','³']
  const roots=[0,4,1,5,2,6,3,0,3,6,2,5,1,4,7]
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
  function signature(k){
    if(!k) return '[C dur] nemá za klíčem žádný křížek ani béčko.'
    const {changes}=model(k),count=changes.length
    const words=k<=7?['křížek','křížky','křížků']:['béčko','béčka','béček']
    return '['+scales[k]+' dur] má '+count+' '+words[count===1?0:count<5?1:2]+', '+changes.map(n=>'['+n+']').join(' ')+'.'
  }
  function view(k){
    const {first,notes}=model(k)
    const options=(from,to)=>scales.slice(from,to).map((s,j)=>'<option value="'+(from+j)+'"'+(from+j===k?' selected':'')+'>'+s+' dur</option>').join('')
    return '<label class="chooseScale">Stupnice <select onchange="Major.choose(+this.value)">'+options(0,1)+'<optgroup label="S křížky">'+options(1,8)+'</optgroup><optgroup label="S béčky">'+options(8,15)+'</optgroup></select></label>'+
      '<div class="scaleRow">'+notes.map((n,j)=>Noty.name(n.name)+(j<7?'<i>'+([2,6].includes(j)?'½':'1')+'</i>':'')).join('')+'</div>'+
      '<small>1 je celý tón, ½ je půltón.</small>'+
      '<p>'+Noty.text(signature(k))+'</p>'+
      '<div class="notationBox">'+Noty.scaleStaff(k,first,notes.map(n=>n.label))+'</div>'+
      btn('▶ Přehrát stupnici','Major.play('+k+')')
  }
  function choose(k){silence();$('#major').innerHTML=view(k)}
  function play(k){sound(model(k).notes.map((n,j)=>[n.pitch,j*.5]))}
  return {model,view,choose,play}
})()
