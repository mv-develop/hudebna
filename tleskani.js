// Count short attacks, not volume peaks sustained across several blocks.
// The audio thread sends only onset times in seconds to the page.
class ClapDetector {
  constructor(rate,onset) {
    this.rate=rate
    this.size=Math.round(.009*rate)
    this.onset=onset
    this.samples=0
    this.floor=.002
    this.previous=0
    this.peak=0
    this.energy=0
    this.last=-1
  }
  push(input) {
    for(let i=0;i<input.length;i++){
      const v=input[i]
      this.energy+=v*v
      this.peak=Math.max(this.peak,Math.abs(v))
      this.samples++
      if(this.samples%this.size)continue
      const t=this.samples/this.rate
      const rms=Math.sqrt(this.energy/this.size)
      const attack=rms>Math.max(.009,3.8*this.floor,1.75*this.previous) && this.peak>.03
      if(t>.25 && t-this.last>.18 && attack) {
        this.last=t
        this.onset(t)
      }
      const weight=t<=.25?.18:rms<this.floor?.12:.035
      this.floor+=weight*(Math.min(rms,.09)-this.floor)
      this.previous=rms
      this.peak=this.energy=0
    }
  }
}
if(typeof AudioWorkletProcessor!=='undefined'){
  registerProcessor('claps',class extends AudioWorkletProcessor{
    constructor(){
      super()
      this.detector=new ClapDetector(sampleRate,time=>this.port.postMessage(time))
    }
    process(inputs){
      const samples=inputs[0]?.[0]
      if(samples)this.detector.push(samples)
      return true
    }
  })
}
