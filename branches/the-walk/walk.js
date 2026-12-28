(() => {
  const get = id => document.getElementById(id)
  const play = get('play')
  const seek = get('seek')
  const cursor = document.querySelector('.cursor')
  const lift = 10 ** (27 / 20)
  // Forest gain, sea gain, and precomputed RMS of the first minute (see readme).
  const mixes = [[0, 1, '−35.7'], [1, 1, '−35.7'], [lift, 1, '−32.8']]
  const parts = ['forest', 'interval', 'sea']
  const lengths = [61.353708, 60.287062]
  let walking = false, step = 0, mix = 1
  let context, files, session, loading = false
  let offset = 0, frame, seeking = false

  const inInterval = () => walking && step === 1
  const duration = () => lengths[walking && step === 2 ? 1 : 0]
  const currentGains = () => walking ? (step === 0 ? [lift, 0] : [0, 1]) : mixes[mix]
  const position = () => session
    ? Math.max(offset, Math.min(duration(), context.currentTime - session.start))
    : offset
  const clock = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0')
  const label = (button, on) => button.setAttribute('aria-pressed', String(on))

  function drawTime() {
    const t = position()
    get('clock').textContent = inInterval() ? 'No timer' : clock(t) + ' / ' + clock(duration())
    cursor.hidden = inInterval()
    seek.disabled = inInterval()
    if (inInterval()) return
    cursor.style.left = 100 * t / lengths[0] + '%'
    seek.value = t
    seek.setAttribute('aria-valuetext', clock(t) + ' of ' + clock(duration()))
    if (session) frame = requestAnimationFrame(drawTime)
  }

  function show() {
    cancelAnimationFrame(frame)
    label(get('chord'), !walking)
    label(get('walk'), walking)
    get('mix').hidden = walking
    get('steps').hidden = !walking
    Array.from(get('mix').children).forEach((el, i) => label(el, i === mix))
    Array.from(get('steps').children).forEach((el, i) => label(el, i === step))
    get('level').hidden = walking
    get('level').querySelector('strong').textContent = mixes[mix][2]
    get('instruction').textContent = walking ? [
      'Start low. The forest plays with a 27 dB lift. When it ends, the page will wait for you.',
      'What can you hear where you are? Stay as long as you like. You decide when the sea begins.',
      'The sea plays at its recorded level. Choose Forest to go back to the beginning.'
    ][step] : [
      'Only the sea. Look at the number for the first minute, then choose Both.',
      'Start with the volume low. Switch between the sea alone and both recordings. Then bring the forest forward.',
      'Still both places. The forest is now 27 dB stronger than in the original mix.'
    ][mix]
    play.textContent = loading ? 'Loading…' : session ? 'Pause' : inInterval() ? 'Start sea'
      : offset > 0 && offset < duration() ? 'Resume'
      : (offset >= duration() ? 'Replay ' : 'Play ') + (walking ? parts[step] : 'chord')
    play.disabled = loading
    seek.max = duration()
    seek.style.width = 100 * duration() / lengths[0] + '%'
    drawTime()
  }

  function stop() {
    if (!session) return
    offset = position()
    const { sources, out } = session
    session = null
    cancelAnimationFrame(frame)
    const now = context.currentTime
    out.gain.cancelScheduledValues(now)
    out.gain.setTargetAtTime(0, now, .003)
    for (const source of sources) {
      source.onended = null
      source.stop(now + .02)
    }
  }

  function start() {
    if (offset >= duration()) offset = 0
    const out = context.createGain()
    out.connect(context.destination)
    const when = context.currentTime + .025
    out.gain.setValueAtTime(0, when)
    out.gain.linearRampToValueAtTime(1, when + .008)
    const sources = [], gains = []
    const active = { sources, gains, out, start: when - offset }
    session = active
    files.forEach((buffer, i) => {
      if ((walking && step !== i * 2) || offset >= buffer.duration) return
      const source = context.createBufferSource()
      const gain = context.createGain()
      source.buffer = buffer
      gain.gain.value = currentGains()[i]
      source.connect(gain).connect(out)
      sources.push(source)
      gains[i] = gain
      // The forest runs longest in the chord. Its ending, even when muted,
      // keeps the comparison on the same timeline as the other mixes.
      if (i === 0 || walking) source.onended = () => {
        if (session !== active) return
        session = null
        out.disconnect()
        offset = duration()
        if (walking && step === 0) {
          step = 1
          offset = 0
        }
        show()
      }
      source.start(when, offset)
    })
    show()
  }

  async function load(url) {
    const response = await fetch(url)
    if (!response.ok) throw new Error('Missing recording')
    return context.decodeAudioData(await response.arrayBuffer())
  }

  play.onclick = async () => {
    if (session) {
      stop()
      show()
      return
    }
    get('error').hidden = true
    if (inInterval()) choose(true, 2)
    try {
      if (!files) {
        loading = true
        show()
        context ??= new AudioContext()
        // Resume on the gesture, before the first network request.
        const ready = context.resume()
        const links = [...document.querySelectorAll('.originals a')]
        const [decoded] = await Promise.all([Promise.all(links.map(a => load(a.href))), ready])
        files = decoded
        files.forEach((file, i) => { lengths[i] = file.duration })
      } else {
        await context.resume()
      }
      loading = false
      start()
    } catch {
      stop()
      loading = false
      get('error').textContent = location.protocol === 'file:'
        ? 'To mix these files, serve the repository over HTTP. You can also play the originals below.'
        : 'Couldn’t open both recordings. Try again or use the individual files below.'
      get('error').hidden = false
      document.querySelector('details').open = true
      show()
    }
  }

  function choose(mode, part) {
    if (loading) return
    stop()
    walking = mode
    step = part
    offset = 0
    show()
  }
  get('chord').onclick = () => choose(false, 0)
  get('walk').onclick = () => choose(true, 0)
  for (const [i, el] of [...get('steps').children].entries()) el.onclick = () => choose(true, i)
  for (const [i, el] of [...get('mix').children].entries()) el.onclick = () => {
    mix = i
    if (session) session.gains[0].gain.setTargetAtTime(mixes[i][0], context.currentTime, .02)
    show()
  }
  seek.oninput = () => {
    if (session) {
      seeking = true
      stop()
    }
    offset = Math.min(Number(seek.value), duration() - .001)
    show()
  }
  seek.onchange = () => {
    if (seeking && !inInterval()) start()
    seeking = false
  }
  window.addEventListener('pagehide', () => { stop(); show() })
  get('player').hidden = false
  show()
})()
