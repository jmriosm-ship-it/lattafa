const toMinutes = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

// "09:00" -> "9:00 a. m."
export function formatTime(hhmm) {
  const [h, m] = hhmm.split(':').map(Number)
  const suffix = h >= 12 ? 'p. m.' : 'a. m.'
  const h12 = h % 12 || 12
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`
}

// Día de la semana (0-6) y minutos del día en la zona horaria de la tienda.
function nowIn(timeZone, date) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone, weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false,
  }).formatToParts(date)
  const get = (t) => parts.find((p) => p.type === t)?.value
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'))
  return { day, minutes: (Number(get('hour')) % 24) * 60 + Number(get('minute')) }
}

// Devuelve el índice del grupo de horario de hoy y si la tienda está abierta ahora.
export function getStatus(hours, timeZone, date = new Date()) {
  const { day, minutes } = nowIn(timeZone, date)
  const todayIndex = hours.findIndex((g) => g.days.includes(day))
  if (todayIndex === -1) return { todayIndex, open: false }
  const g = hours[todayIndex]
  return { todayIndex, open: minutes >= toMinutes(g.open) && minutes < toMinutes(g.close) }
}
