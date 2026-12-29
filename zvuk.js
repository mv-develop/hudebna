// Salamander Grand Piano V3, Alexander Holm (CC BY 3.0).
// Ten stereo recordings every three semitones from A3 to C6, spaced 3.2 s apart.
// Corrections in cents for the measured fundamentals relative to A4 = 440 Hz.
const tuning = [-0.8, 1.5, -1, 2.8, -1.6, -3.5, -3.3, -4.7, -7.2, -8.8]
const voices = new Set()
let bank, ctx, generation = 0, playingKeys = false

// One dropped connection must not leave a lesson silent.
async function download(request, attempts = 3) {
  try {
    const response = await request()
    if (!response.ok) throw new Error('Zvuk ' + response.status)
    return await response.arrayBuffer()
  } catch (error) {
    if (attempts <= 1) throw error
    await new Promise(resolve => setTimeout(resolve, 300))
    return download(request, attempts - 1)
  }
}

function loadPiano() {
  return bank ??= download(() => fetch('klavir.mp3'))
    .then(bytes => new OfflineAudioContext(2, 1, 44100).decodeAudioData(bytes))
    .catch(error => {
      bank = null // allow another attempt after a network interruption
      throw error
    })
}
loadPiano().catch(() => {})

// Clap, Single 3, 8, 11 and 13 by InspectorJ, Freesound (CC BY 4.0).
// Four trimmed claps, 0.3 s apart. The order is fixed so that equal rhythms sound equal.
let clapBank, clapTurn = 0
function loadClaps() {
  return clapBank ??= download(() => fetch('tlesknuti.wav'))
    .then(bytes => new OfflineAudioContext(1, 1, 44100).decodeAudioData(bytes))
    .catch(error => {
      clapBank = null
      throw error
    })
}
loadClaps().catch(() => {})

function playClap(buffer, turn, start, level) {
  const gate = ctx.createGain()
  const envelope = ctx.createGain()
  const source = ctx.createBufferSource()
  source.buffer = buffer
  source.connect(envelope).connect(gate).connect(ctx.destination)
  envelope.gain.value = level
  const voice = {source, gate, note: 'clap'}
  voices.add(voice)
  source.onended = () => {
    voices.delete(voice)
    gate.disconnect()
  }
  source.start(start, turn % 4 * .3, .29)
}

function fade(voice) {
  const now = ctx.currentTime
  voice.gate.gain.setTargetAtTime(0, now, .006)
  voice.source.stop(now + .04)
  voices.delete(voice)
}

function silence() {
  generation++
  voices.forEach(fade)
  document.getElementById('soundStatus').textContent = ''
}

function playNote(buffer, note, start, hold, release, level) {
  const envelope = ctx.createGain()
  const gate = ctx.createGain()
  const source = ctx.createBufferSource()
  source.connect(envelope).connect(gate).connect(ctx.destination)
  const voice = {source, gate, note}
  voices.add(voice)
  source.onended = () => {
    voices.delete(voice)
    gate.disconnect()
  }
  const index = Math.max(0, Math.min(tuning.length-1, Math.round(note / 3) + 1))
  const root = 3 * (index - 1)
  envelope.gain.setValueAtTime(level, start)
  source.buffer = buffer
  source.playbackRate.value = 2 ** ((note - root + tuning[index] / 100) / 12)
  source.start(start, index * 3.2)
  envelope.gain.setValueAtTime(level, start + hold)
  envelope.gain.exponentialRampToValueAtTime(.0001, start + hold + release)
  source.stop(start + hold + release + .005)
}

async function sound(events, {manual = false, rhythm = false, follow = false, chords = false} = {}) {
  Sing.stop('Mikrofon je při přehrávání vypnutý.')
  if (!manual || !playingKeys) silence()
  playingKeys = manual
  const request = generation
  const status = document.getElementById('soundStatus')
  status.textContent = ''
  const loading = setTimeout(() => {
    if (request === generation) status.textContent = 'Načítám zvuk…'
  }, 250)
  try {
    ctx ??= new AudioContext({latencyHint: 'interactive'})
    const [, buffer] = await Promise.all([ctx.resume(), rhythm ? loadClaps() : loadPiano()])
    if (request !== generation) return
    status.textContent = ''
    const start = ctx.currentTime + ((rhythm || follow) && !manual ? .08 : .006)
    const times = [...new Set(events.map(e => e[1]))].sort((a,b) => a-b)
    for (const [note, time, duration, level] of events) {
      if (rhythm) {
        const turn = manual ? clapTurn++ : times.indexOf(time)
        playClap(buffer, turn, start + time, level ?? (manual || time ? .8 : 1))
        continue
      }
      // Overview examples specify the sounding duration and dynamics per key.
      if (duration != null) {
        playNote(buffer,note,start+time,Math.max(.035,duration-.07),.065,level??.9)
        continue
      }
      if (manual) {
        for (const v of voices) if (v.note === note) fade(v)
        if (voices.size >= 6) fade(voices.values().next().value)
      }
      // Keep the duration identical on both sides of an A/B comparison.
      if(chords && events.filter(e=>e[1]===time).length===3){
        playNote(buffer,note,start+time,.94,.36,.94/Math.sqrt(3))
        continue
      }
      // Preserve the hammer attack and natural decay. Dampen before the next
      // onset, leaving a short resonance and a clear gap between phrases.
      const next = times.find(t => t > time)
      const gap = next == null ? .68 : next - time
      const hold = manual ? 1.75 : times.length === 1 ? 1.4 : Math.min(.72, gap * .82)
      const release = manual || times.length === 1 ? .57 : Math.min(.26, gap * .65)
      const count = events.filter(e => e[1] === time).length
      playNote(buffer, note, start + time, hold, release, .94 / Math.sqrt(count))
    }
    // The animation must follow the scheduled audio, including output latency.
    if((rhythm || follow) && !manual) {
      const latency=(ctx.outputLatency||0)+(ctx.baseLatency||0)
      return ()=>request===generation ? ctx.currentTime-start-latency : Infinity
    }
  } catch (error) {
    if (request === generation) status.textContent = 'Zvuk se nepodařilo přehrát. Zkus to znovu.'
    console.error(error)
  } finally {
    clearTimeout(loading)
  }
}

function playKey(key){
  const pitch=Number(key.dataset.note)
  sound([[pitch,0]],{manual:true})
}

// Trigger on contact, keeping standard button activation for keyboard users.
document.addEventListener('pointerdown', event => {
  const key = event.target.closest('.keys button')
  if (key && event.button === 0) playKey(key)
})
document.addEventListener('click', event => {
  const key = event.target.closest('.keys button')
  if (key && event.detail === 0) playKey(key)
})
window.addEventListener('pagehide', silence)
