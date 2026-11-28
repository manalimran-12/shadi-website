export const wedding = {
  bride: 'Nawal Imran',
  groom: 'Muhammad Aamir Sheikh',
  date: 'Friday, 1 January 2027',
  schedule: [
    { label: 'Arrival', time: '8:00 PM', dateTime: '20:00+05:00' },
    { label: 'Dinner', time: '10:00 PM', dateTime: '22:00+05:00' },
  ],
  venue: 'Samanzar Luxury Banquet',
  address: 'D-52, Block N, North Nazimabad Town, Karachi',
  directions: 'https://maps.app.goo.gl/8qtUGkzySmNou82VA',
  father: 'Muhammad Imran Farooq',
  mother: 'Muslima Imran',
  sisters: ['Manal Imran', 'Amna Imran'],
  // Drop your own copy of the instrumental "Lover" into public/ with this name.
  // Until it's there, the site falls back to the original soft piece.
  music: import.meta.env.BASE_URL + 'lover-instrumental.mp3',
  musicFallback: import.meta.env.BASE_URL + 'quiet-garden.wav',
}
