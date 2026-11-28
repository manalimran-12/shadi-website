import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { wedding } from './wedding'
import './style.css'

const mapQuery = encodeURIComponent(wedding.venue + ', ' + wedding.address)

function Envelope({ onOpen, opening }) {
  return (
    <div className="cover">
      <div className="curtain curtain-left" aria-hidden="true" />
      <div className="curtain curtain-right" aria-hidden="true" />
      <div className="cover-content">
        <p className="eyebrow">The wedding celebration of</p>
        <div className="cover-monogram" aria-hidden="true">N<i>&amp;</i>A</div>
        <p className="cover-names">Nawal &amp; Aamir</p>
        <p className="cover-date">01 · 01 · 2027</p>
        <button className="open-invitation" type="button" disabled={opening} onClick={onOpen}>
          {opening ? 'Opening invitation' : 'Open invitation'}
        </button>
      </div>
    </div>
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
    const timeout = window.setTimeout(() => setPhase('open'), 3000)
    return () => window.clearTimeout(timeout)
  }, [phase])

  function playMusic() {
    audio.current.volume = 0.4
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
      <main>
        <section className={'hero ' + phase} ref={hero} id="wedding">
          <div className="silk-backdrop" aria-hidden="true" />
          {phase !== 'open' && <Envelope onOpen={open} opening={phase === 'opening'} />}
          <div className="hero-inner" inert={phase !== 'open'} onAnimationEnd={(event) => {
            if (event.target === event.currentTarget && event.animationName === 'card-reveal') setPhase('open')
          }}>
            <p className="bismillah" lang="ar" dir="rtl">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
            <p className="eyebrow">Together with their families</p>
            <h1 ref={title} tabIndex={-1}><span>{wedding.bride}</span><em>&amp;</em><span>{wedding.groom}</span></h1>
            <p className="invitation">request the pleasure of your company<br />at their Barat celebration</p>

            <p className="eyebrow date">{wedding.date}</p>
            <a href="#blessing" className="scroll-link">Scroll to explore<span aria-hidden="true" /></a>
          </div>
        </section>
        <div inert={phase !== 'open'}>
          <nav className="wedding-nav" aria-label="Wedding navigation">
            <a className="monogram" href="#wedding" aria-label="Back to the wedding opening">N <i>&amp;</i> A</a>
            <div><a href="#blessing">Blessing</a><a href="#celebration">Barat</a><a href="#rsvp">RSVP</a></div>
          </nav>
          <section className="section verse" id="blessing">
            <div className="verse-content">
            <blockquote lang="ar" dir="rtl">وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً ۚ إِنَّ فِي ذَٰلِكَ لَآيَاتٍ لِّقَوْمٍ يَتَفَكَّرُونَ</blockquote>
            <p className="translation">Among His signs is that He created spouses for you from among yourselves, so that you may find tranquillity in them. He placed affection and mercy between you. In this are signs for people who reflect.</p>
            <a className="eyebrow subtle-link" href="https://quran.com/30/21" target="_blank" rel="noreferrer">Surah Ar-Rum 30:21</a>
            </div>
          </section>
          <section className="section celebration" id="celebration">
            <div className="event-copy"><p className="eyebrow">Friday · 1 January 2027</p>
            <h2>The Barat</h2>
            <ul className="schedule" aria-label="Barat timings">
              {wedding.schedule.map(({ label, time, dateTime }) => (
                <li key={label}>{label} <time dateTime={dateTime}>{time}</time></li>
              ))}
            </ul>
            <h3>{wedding.venue}</h3>
            <p>{wedding.address}</p>
            <a className="pill" href={wedding.directions} target="_blank" rel="noreferrer">Get directions</a>
            </div>
            <iframe className="map" title={'Google Maps · ' + wedding.venue}
              src={'https://maps.google.com/maps?q=' + mapQuery + '&z=16&output=embed'}
              loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
          </section>
          <RSVP />
          <footer><span>N &amp; A</span><p>1 January 2027</p></footer>
        </div>
      </main>
      {phase === 'open' && <button className="sound" type="button" aria-pressed={playing}
        onClick={() => playing ? audio.current.pause() : playMusic()}>
        <span aria-hidden="true">♫</span> {playing ? 'Pause music' : 'Play music'}
      </button>}
    </>
  )
}

createRoot(document.getElementById('root')).render(<App />)
