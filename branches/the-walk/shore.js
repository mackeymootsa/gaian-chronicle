// The drawing is a score. Time runs left to right on the same axis for both files.
// Each number is the distance below full scale of the largest absolute sample
// in 100 ms, rounded to the nearest dB. See readme.md for the short recipe.
(() => {
  const skog = [
    52,55,42,53,54,58,54,55,54,58,56,53,52,55,54,54,54,56,52,50,47,52,54,55,45,51,52,36,46,47,49,39,
    39,47,53,54,53,58,54,55,56,57,52,49,52,56,56,53,53,55,52,59,57,54,54,54,50,52,55,49,57,56,54,56,
    59,52,55,35,52,53,56,52,49,51,52,50,46,49,48,50,52,45,48,51,52,48,52,47,50,50,54,53,50,51,54,55,
    52,50,56,53,50,54,53,50,48,57,57,54,54,54,54,54,54,59,56,56,56,54,58,57,52,57,50,56,54,53,57,55,
    56,56,53,48,51,53,53,52,56,55,51,52,55,53,56,54,49,50,50,53,52,53,57,57,53,55,55,53,57,56,53,53,
    53,52,53,54,56,52,53,58,54,54,55,55,53,56,61,60,54,51,48,51,53,57,52,51,55,56,59,57,57,51,53,50,
    50,50,48,48,51,51,55,55,50,52,51,53,49,49,53,57,55,58,59,58,54,59,56,58,57,56,59,55,59,54,54,52,
    54,53,52,54,54,53,54,56,52,54,54,60,58,53,50,57,57,56,58,58,56,54,56,57,53,55,57,57,55,56,56,57,
    55,57,58,56,54,54,60,57,59,58,60,57,60,61,60,53,56,54,56,58,55,59,56,61,59,58,56,56,58,56,55,58,
    53,55,55,61,56,54,58,53,59,58,60,60,59,56,57,56,58,58,58,53,54,57,55,58,54,50,53,56,53,55,57,61,
    61,61,60,56,57,55,57,54,56,56,61,54,55,58,56,57,60,62,55,57,57,57,53,54,55,59,53,51,54,56,55,57,
    55,56,54,57,56,60,50,53,55,51,58,59,60,56,59,58,56,57,53,50,56,53,53,54,54,57,55,56,55,58,57,55,
    57,58,54,56,54,58,57,56,56,57,58,58,56,55,61,57,59,57,57,59,61,60,58,59,61,57,58,60,56,57,57,59,
    58,61,61,56,62,56,60,58,58,60,60,62,62,60,58,57,59,56,58,59,58,58,57,61,59,59,59,57,61,64,61,55,
    58,63,58,61,63,57,57,58,60,58,56,56,58,56,55,53,56,58,60,54,58,61,59,54,57,57,56,55,57,55,55,54,
    61,59,60,53,53,59,55,55,55,59,59,54,55,59,60,58,56,54,54,54,53,57,59,59,57,57,56,60,59,58,59,56,
    56,54,57,60,56,54,57,56,57,56,55,58,61,61,61,57,62,59,59,62,59,61,59,59,63,63,54,51,57,61,61,58,
    56,58,59,58,56,57,57,57,59,58,56,56,55,54,58,50,54,54,53,59,57,60,58,57,58,55,58,52,53,51,54,55,
    57,56,55,54,51,56,54,57,55,56,55,58,52,45,55,48,55,47,46,49,49,48,53,56,55,58,56,56,55,55,58,55,
    56,56,55,57,53,54,
  ]
  const hav = [
    22,24,25,25,23,24,26,21,21,21,23,24,26,17,22,22,26,23,28,26,26,26,24,24,17,19,24,21,25,22,26,25,
    30,30,29,28,27,29,30,25,29,32,28,30,24,27,19,17,19,26,30,28,30,28,28,30,29,28,28,28,29,31,26,30,
    24,29,29,28,28,28,29,30,27,30,30,31,30,28,26,22,26,29,30,30,28,28,22,26,29,30,30,32,28,32,29,32,
    27,30,31,31,29,33,30,29,27,29,29,27,30,28,28,28,27,29,30,27,28,29,28,30,29,28,27,22,26,29,28,27,
    30,28,29,33,27,31,29,28,29,32,28,28,28,33,32,28,31,22,22,23,28,28,28,29,31,27,28,29,29,26,28,28,
    24,29,30,27,31,28,28,29,28,30,26,29,28,32,29,31,27,29,30,30,27,30,29,29,30,29,27,28,28,28,27,29,
    28,29,29,28,27,29,27,27,29,32,30,30,31,27,27,27,25,28,30,29,27,29,27,31,29,30,29,29,28,26,30,27,
    28,28,28,26,27,28,26,27,27,27,26,29,30,27,29,26,29,29,31,28,30,29,27,31,31,27,29,25,27,29,29,31,
    27,28,26,28,28,28,28,25,28,28,28,26,27,27,27,27,28,26,29,27,29,27,26,30,27,27,29,29,26,27,26,26,
    24,27,28,29,27,26,28,27,28,28,28,25,29,25,27,28,29,26,29,28,28,28,28,29,27,31,27,27,23,28,28,31,
    28,29,31,31,28,28,29,27,29,30,28,30,26,33,28,29,32,29,29,30,27,31,27,32,29,31,30,30,28,30,26,28,
    28,30,30,32,32,31,29,32,29,30,31,30,29,26,29,33,31,27,28,27,28,28,30,28,30,29,29,32,28,31,27,31,
    33,32,30,29,27,32,30,30,29,29,29,32,30,30,28,30,31,31,25,30,29,30,27,29,31,30,31,33,29,30,27,29,
    28,30,28,31,31,31,30,32,33,31,32,28,32,26,29,28,29,28,28,29,32,28,30,28,29,25,27,28,26,31,29,26,
    25,29,28,27,28,28,29,32,27,28,28,27,28,28,29,28,29,29,29,29,27,29,31,29,30,27,29,29,29,26,27,29,
    30,26,30,26,28,27,30,28,28,30,25,26,29,29,25,29,30,29,24,28,29,30,29,28,29,27,29,30,26,29,29,29,
    31,29,29,27,28,27,24,25,26,29,27,26,31,28,29,27,27,27,25,29,30,31,31,31,28,25,26,27,26,20,19,24,
    21,23,19,22,22,24,23,23,24,26,24,29,22,25,27,25,26,28,28,29,27,24,23,23,17,22,19,12,18,17,25,20,
    19,20,17,17,20,18,18,19,18,25,21,20,21,25,25,28,29,31,29,29,27,28,30,27,29,31,26,
  ]
  const canvas = document.querySelector('#shore')
  const ctx = canvas.getContext('2d')
  const duration = 61.353708

  function paint() {
    const { width: w, height: h } = canvas.getBoundingClientRect()
    if (!w || !h || !ctx) return
    const scale = Math.min(window.devicePixelRatio || 1, 3)
    canvas.width = Math.round(w * scale)
    canvas.height = Math.round(h * scale)
    ctx.scale(scale, scale)
    const horizon = h * .55
    const moon = w * .713
    const unit = w / (10 * duration)

    // Keep the decorative grain, branches and reflected light still on redraw.
    let seed = 1312
    function random() {
      seed = (seed * 16807) % 2147483647
      return seed / 2147483647
    }
    function wash(gradient, colors) {
      colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color))
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, w, h)
    }
    wash(ctx.createLinearGradient(0, 0, 0, h),
      ['#0b1c2a', '#214451', '#b69b79', '#ffc880', '#275764', '#122e41', '#071923'])
    wash(ctx.createRadialGradient(moon, horizon, 0, moon, horizon, h * .67),
      ['#fff8b6', '#ffc47a99', '#ef99683d', '#db866100'])

    for (let i = 0; i < w / 4; i++) {
      const x = w * random(), y = random() * h * .31, r = random() * 1.15
      ctx.fillStyle = 'rgba(255,244,218,' + random() * .82 + ')'
      ctx.fillRect(x, y, r, r)
    }
    ctx.fillStyle = '#ffedb9'
    ctx.beginPath()
    ctx.arc(moon, h * .256, h * .064, 0, 2 * Math.PI)
    ctx.fill()
    for (let i = 0; i < 80; i++) {
      ctx.fillStyle = random() < .5 ? '#744b4814' : '#fff3ca19'
      ctx.fillRect(w * random(), h * (.19 + .2 * random()), w * random() * .28, 1)
    }

    // Distant hills. Only the dark foreground and the blue edge use the recordings.
    for (let layer = 0; layer < 3; layer++) {
      ctx.fillStyle = ['#805d5c4d', '#23384666', '#12353b88'][layer]
      ctx.beginPath()
      ctx.moveTo(0, horizon)
      for (let x = 0; x <= w + 1; x++) {
        const d = (x - moon) / w
        const rise = .13 - layer * .022 + Math.abs(d) * .19 + Math.sin(17*d + 2*layer) * .035
        ctx.lineTo(x, horizon - h * (rise + Math.sin(39*d + 4*layer) * .01 + random() * .016))
      }
      ctx.lineTo(w, horizon)
      ctx.fill()
    }
    skog.forEach((db, i) => {
      const x = (i + .5) * unit
      const height = (.06 + (65 - db) * .0118) * h
      const width = Math.max(unit, height * .077)
      ctx.fillStyle = ['#071c22', '#10292b', '#0a2022'][i % 3]
      ctx.fillRect(x - unit * .55, horizon - height * .66, unit * 1.1, height * .66)
      ctx.beginPath()
      for (const side of [-1, 1]) {
        ctx.moveTo(x, horizon - height)
        for (let k = 1; k <= 13; k++) {
          const y = horizon - height * (1 - k/14)
          const b = side * width * k/13
          ctx.lineTo(x + b * (.64 + random() * .66), y)
          ctx.lineTo(x + b * .27, y - height * random() * .055)
        }
        ctx.lineTo(x, horizon)
      }
      ctx.fill()
    })

    // The sea stops short of the right-hand edge. Leave the last second open.
    const end = w * 60.287062 / duration
    const water = ctx.createLinearGradient(0, horizon, 0, h)
    water.addColorStop(0, '#78c8c0')
    water.addColorStop(.24, '#337b8c')
    water.addColorStop(.66, '#102f45')
    water.addColorStop(1, '#071923')
    ctx.fillStyle = water
    ctx.fillRect(0, horizon, end, h - horizon)
    for (let i = 0; i < w * 4; i++) {
      const x = random() * end, t = random()
      const reflection = Math.abs(x - moon) < h * (.025 + .2 * t) * random()
      ctx.fillStyle = reflection ? '#ffda8ebb' : (random() < .5 ? '#8bd5de50' : '#0720326b')
      ctx.fillRect(x, horizon + h * t * .43, Math.min(end - x, 1 + random() * t * 32), .5 + t * 1.3)
    }
    ctx.beginPath()
    hav.forEach((db, i) => {
      const y = horizon + h * (.075 + (34 - db) * .0138)
      ctx.lineTo(Math.min(end, (i + .5) * unit), y)
    })
    ctx.strokeStyle = '#9ce7e9'
    ctx.lineWidth = 1.2
    ctx.stroke()
    ctx.lineTo(end, h)
    ctx.lineTo(0, h)
    ctx.fillStyle = '#061722df'
    ctx.fill()
    ctx.fillStyle = '#ffedb4'
    ctx.fillRect(0, horizon, w, 1)
  }

  if (window.ResizeObserver) new ResizeObserver(paint).observe(canvas)
  else window.addEventListener('resize', paint)
  paint()
})()
