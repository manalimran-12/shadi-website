import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { wedding } from './wedding'
import './style.css'

const mapQuery = encodeURIComponent(wedding.venue + ', ' + wedding.address)

function Envelope({ onOpen, opening }) {
  return (
    <div className="cover">
      <div className="envelope-lining" aria-hidden="true" />
      <div className="envelope-flap" aria-hidden="true" />
      <div className="envelope-pocket" aria-hidden="true" />
      <div className="cover-heading"><p className="eyebrow">A wedding invitation</p><p>Nawal &amp; Aamir</p></div>
      <button className="open-invitation seal" type="button" aria-label="Open the wedding invitation" disabled={opening} onClick={onOpen}>
        <span>N<i>&amp;</i>A</span>
      </button>
      <p className="cover-caption">With love, we invite you<br /><span>Tap the seal to open</span></p>
    </div>
  )
}

function SaveTheDate() {
  const celebration = new Date('2027-01-01T20:00:00+05:00').getTime()
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(interval)
  }, [])
  const remaining = Math.max(0, Math.floor((celebration - now) / 1000))
  const units = [
    ['Days', Math.floor(remaining / 86400)],
    ['Hours', Math.floor(remaining / 3600) % 24],
    ['Minutes', Math.floor(remaining / 60) % 60],
    ['Seconds', remaining % 60],
  ]
  return (
    <section className="section save-date" id="date">
      <div className="date-copy reveal">
        <p className="eyebrow">A new year. A beautiful beginning.</p>
        <h2>Save the date</h2>
        <p className="section-intro">Join us as we begin a lifetime together,<br />surrounded by the people we love.</p>
        {remaining > 0 ? <div className="countdown" aria-label="Time until the Barat">
          {units.map(([label, value]) => <div key={label}><strong>{String(value).padStart(2, '0')}</strong><span>{label}</span></div>)}
        </div> : <p className="section-intro">With love, Nawal &amp; Aamir</p>}
        <a className="pill" href={import.meta.env.BASE_URL + 'nawal-aamir.ics'} download>Add to calendar</a>
      </div>
      <div className="calendar reveal" aria-label="January 2027, wedding on Friday the first">
        <p className="calendar-month">January <span>2027</span></p>
        <div className="calendar-grid" aria-hidden="true">
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => <span className="weekday" key={'day' + i}>{day}</span>)}
          {Array.from({ length: 4 }, (_, i) => <span key={'empty' + i} />)}
          {Array.from({ length: 31 }, (_, i) => <span className={i === 0 ? 'wedding-day' : ''} key={i}>{i + 1}</span>)}
        </div>
        <p className="calendar-caption">Friday, the first of January</p>
      </div>
    </section>
  )
}

function RSVP() {
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState('')
  function prepare(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const name = String(data.get('name')).trim()
    if (!name) {
      event.currentTarget.elements.name.focus()
      setStatus('Please enter your name.')
      return
    }
    const attending = data.get('attendance') === 'yes'
    const count = Number(data.get('guests'))
    const guestCount = count === 1 ? '1 guest' : count + ' guests'
    setMessage('Barat RSVP for Nawal & Aamir — ' + name + '. ' +
      (attending ? 'Joyfully accepts (' + guestCount + ').' : 'Regretfully declines.'))
    setStatus('')
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(message)
      setStatus('Copied. Paste your reply into a message to the hosts.')
    } catch {
      setStatus('Select and copy your reply from the box above.')
    }
  }
  return (
    <section className="section rsvp" id="rsvp">
      <p className="eyebrow">We look forward to celebrating with you</p>
      <h2>The pleasure of your company</h2>
      <p>RSVP via WhatsApp to the bride’s father.</p>
      <form onSubmit={prepare} onChange={() => { setMessage(''); setStatus('') }}>
        <label>Your name<input name="name" autoComplete="name" required maxLength={100} /></label>
        <label>Will you attend?
          <select name="attendance" required defaultValue="" onChange={(event) => {
            event.currentTarget.form.elements.guests.disabled = event.currentTarget.value !== 'yes'
          }}>
            <option value="" disabled>Select your reply</option>
            <option value="yes">Joyfully accepts</option>
            <option value="no">Regretfully declines</option>
          </select>
        </label>
        <label>Guests including you<input name="guests" type="number" min="1" step="1" defaultValue="1" disabled required /></label>
        <button className="pill" type="submit">Prepare RSVP</button>
      </form>
      {message && <div className="reply">
        <label>Your RSVP message<textarea readOnly value={message} rows={3} /></label>
        {wedding.rsvpWhatsApp
          ? <a className="pill" href={'https://wa.me/' + wedding.rsvpWhatsApp + '?text=' + encodeURIComponent(message)} target="_blank" rel="noreferrer">Send on WhatsApp</a>
          : <button className="pill" onClick={copy}>Copy reply to send to the hosts</button>}
      </div>}
      <p role="status">{status}</p>
    </section>
  )
}

function App() {
  const [phase, setPhase] = useState('closed')
  const [playing, setPlaying] = useState(false)
  const audio = useRef(null)
  const title = useRef(null)
  const hero = useRef(null)


  useEffect(() => {
    document.body.classList.toggle('sealed', phase !== 'open')
    if (phase === 'open') title.current.focus({ preventScroll: true })
    return () => document.body.classList.remove('sealed')
  }, [phase])

  useEffect(() => {
    if (phase !== 'opening') return
    const timeout = window.setTimeout(() => setPhase('open'), 4200)
    return () => window.clearTimeout(timeout)
  }, [phase])

  useEffect(() => {
    if (phase !== 'open') return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const elements = [...document.querySelectorAll('.reveal, .palace-panorama')]
    const scene = hero.current
    let frame = 0
    let currentScroll = window.scrollY

    function paint() {
      frame = 0
      const difference = window.scrollY - currentScroll
      currentScroll += difference * .16
      const progress = motion.matches ? 0 : Math.min(1, Math.max(0, currentScroll / scene.offsetHeight))
      scene.style.setProperty('--scene-depth', progress)
      for (const element of elements) {
        const bounds = element.getBoundingClientRect()
        const entry = Math.max(0, Math.min(1, (window.innerHeight - bounds.top) / (window.innerHeight * .6)))
        const depth = motion.matches ? 0 : 1 - entry
        element.style.setProperty('--lift', depth * 55 + 'px')
        element.style.setProperty('--tilt', depth * 7 + 'deg')
        element.style.setProperty('--visibility', motion.matches ? 1 : .3 + entry * .7)
        const travel = motion.matches ? 0 : (window.innerHeight / 2 - bounds.top - bounds.height / 2) * .08
        element.style.setProperty('--travel', Math.max(-60, Math.min(60, travel)) + 'px')
      }
      if (Math.abs(difference) > .2) frame = requestAnimationFrame(paint)
    }
    function update() {
      if (!frame) frame = requestAnimationFrame(paint)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    motion.addEventListener('change', update)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      motion.removeEventListener('change', update)
    }
  }, [phase])

  function playMusic() {
    audio.current.volume = 0.18
    audio.current.play().catch(() => setPlaying(false))
  }

  function open() {
    if (phase !== 'closed') return
    playMusic()
    setPhase(window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'open' : 'opening')
  }

  return (
    <>
      <audio ref={audio} src={wedding.music} preload="auto" loop
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <div className={'experience ' + phase}>
      {phase !== 'open' && <Envelope onOpen={open} opening={phase === 'opening'} />}
      {phase === 'open' && (
          <nav className="wedding-nav" aria-label="Wedding navigation">
            <a className="monogram" href="#wedding" aria-label="Back to the wedding opening">N <i>&amp;</i> A</a>
            <div><a href="#date">Date</a><a href="#celebration">Evening</a><a href="#venue">Venue</a><a href="#rsvp">RSVP</a></div>
          </nav>
      )}
      <main>
        <section className={'hero ' + phase} ref={hero} id="wedding">
          <div className="hero-landscape" aria-hidden="true"><div className="palace-scene" /></div>
          <div className="flower-layer flowers-left" aria-hidden="true" />
          <div className="flower-layer flowers-right" aria-hidden="true" />
          <div className="hero-inner" inert={phase !== 'open'}>
            <p className="bismillah" lang="ar" dir="rtl">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
            <p className="eyebrow">Together with their families</p>
            <h1 ref={title} tabIndex={-1}><span>{wedding.bride}</span><em>&amp;</em><span>{wedding.groom}</span></h1>
            <p className="invitation">request the pleasure of your company<br />at their Barat celebration</p>

            <p className="eyebrow date">{wedding.date}</p>
            <a href="#blessing" className="scroll-link">Scroll to explore<span aria-hidden="true" /></a>
          </div>
        </section>
        <div inert={phase !== 'open'}>

          <section className="section verse" id="blessing">
            <div className="verse-content reveal">
            <p className="eyebrow">In His love &amp; mercy</p>
            <h2>A blessed beginning</h2>
            <blockquote lang="ar" dir="rtl">وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً ۚ إِنَّ فِي ذَٰلِكَ لَآيَاتٍ لِّقَوْمٍ يَتَفَكَّرُونَ</blockquote>
            <p className="translation">Among His signs is that He created spouses for you from among yourselves, so that you may find tranquillity in them. He placed affection and mercy between you. In this are signs for people who reflect.</p>
            <a className="eyebrow subtle-link" href="https://quran.com/30/21" target="_blank" rel="noreferrer">Surah Ar-Rum 30:21</a>
            </div>
          </section>
          <SaveTheDate />
          <section className="section celebration" id="celebration">
            <div className="reveal">
              <p className="eyebrow">Friday · 1 January 2027</p>
              <h2>An evening to remember</h2>
              <p className="section-intro">The Barat celebration of Nawal &amp; Aamir</p>
            </div>
            <div className="schedule">
              <article className="event reveal">
                <p className="event-time">8<span>PM</span></p>
                <h3>The arrival</h3>
                <p>Join our families as we gather<br />to celebrate the bride and groom.</p>
                <time dateTime="2027-01-01T20:00:00+05:00">Arrival at 8:00 PM</time>
              </article>
              <article className="event reveal">
                <p className="event-time">10<span>PM</span></p>
                <h3>Dinner together</h3>
                <p>An evening of warm wishes,<br />shared stories, and a celebratory meal.</p>
                <time dateTime="2027-01-01T22:00:00+05:00">Dinner at 10:00 PM</time>
              </article>
            </div>
          </section>
          <div className="palace-panorama" role="img" aria-label="Watercolour palace gardens with peacocks"><div /></div>
          <section className="section venue" id="venue">
            <div className="venue-copy reveal">
              <p className="eyebrow">The setting for our celebration</p>
              <h2>Meet us here</h2>
              <h3>{wedding.venue}</h3>
              <p>{wedding.address}</p>
              <p className="venue-date">1 January 2027 · Arrival at 8:00 PM</p>
              <a className="pill" href={wedding.directions} target="_blank" rel="noreferrer">Open Google Maps</a>
            </div>
            <iframe className="map" title={'Google Maps · ' + wedding.venue}
              src={'https://maps.google.com/maps?q=' + mapQuery + '&z=16&output=embed'}
              loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
          </section>
          <RSVP />
          <section className="section closing">
            <div className="reveal"><p className="eyebrow">With love &amp; gratitude</p>
            <h2>Your presence is a blessing</h2>
            <p className="section-intro">Please keep us in your duas as we begin this new chapter.<br />We look forward to sharing this beautiful evening with you.</p>
            <p className="signature">Nawal &amp; Aamir</p></div>
          </section>
          <footer><span>N <i>&amp;</i> A</span><p>Karachi · 1 January 2027</p></footer>
        </div>
      </main>
      </div>
      {phase === 'open' && <button className="sound" type="button" aria-pressed={playing}
        onClick={() => playing ? audio.current.pause() : playMusic()}>
        <span aria-hidden="true">♫</span> {playing ? 'Pause music' : 'Play music'}
      </button>}
    </>
  )
}

createRoot(document.getElementById('root')).render(<App />)
