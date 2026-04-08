import { useEffect, useMemo, useState } from 'react'
import './App.css'

const WEEKDAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']

const HOLIDAYS = {
  '01-01': 'New Year',
  '02-14': 'Valentine',
  '07-04': 'Holiday',
  '10-31': 'Halloween',
  '12-25': 'Xmas',
}

const MONTH_NOTE_STORAGE_KEY = 'wall-calendar-month-notes'
const RANGE_NOTE_STORAGE_KEY = 'wall-calendar-range-notes'

const HERO_THEMES = [
  {
    id: 'alpine',
    label: 'Alpine Blue',
    image:
      'https://images.unsplash.com/photo-1519692933481-e162a57d6721?auto=format&fit=crop&w=1400&q=80',
    colors: {
      accent: '#1f97dd',
      accentSoft: '#d9effd',
      edge: '#0b5f98',
      glow: 'rgb(31 151 221 / 38%)',
    },
  },
  {
    id: 'autumn',
    label: 'Autumn Ember',
    image:
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1400&q=80',
    colors: {
      accent: '#d2672a',
      accentSoft: '#ffe5d5',
      edge: '#8f3c14',
      glow: 'rgb(210 103 42 / 36%)',
    },
  },
  {
    id: 'forest',
    label: 'Forest Moss',
    image:
      'https://images.unsplash.com/photo-1472396961693-142e6e269027?auto=format&fit=crop&w=1400&q=80',
    colors: {
      accent: '#2f8b5f',
      accentSoft: '#ddf4e8',
      edge: '#1f5a3d',
      glow: 'rgb(47 139 95 / 32%)',
    },
  },
  {
    id: 'sunset',
    label: 'Sunset Punch',
    image:
      'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=80',
    colors: {
      accent: '#ca3a49',
      accentSoft: '#fde1e4',
      edge: '#7a1f2b',
      glow: 'rgb(202 58 73 / 34%)',
    },
  },
]

function withNoon(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12)
}

function addDays(date, days) {
  const copy = new Date(date)
  copy.setDate(copy.getDate() + days)
  return copy
}

function toDateKey(date) {
  return withNoon(date).toISOString().slice(0, 10)
}

function toMonthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

function getThemeIndexForMonth(monthIndex) {
  if ([11, 0, 1].includes(monthIndex)) return 0
  if ([2, 3, 4].includes(monthIndex)) return 2
  if ([5, 6, 7].includes(monthIndex)) return 3
  return 1
}

function buildCalendarCells(anchorDate) {
  const year = anchorDate.getFullYear()
  const month = anchorDate.getMonth()
  const monthStart = new Date(year, month, 1, 12)
  const offset = (monthStart.getDay() + 6) % 7
  const gridStart = addDays(monthStart, -offset)

  return Array.from({ length: 42 }, (_, index) => {
    const date = addDays(gridStart, index)
    return {
      date,
      key: toDateKey(date),
      inMonth: date.getMonth() === month,
      day: date.getDate(),
    }
  })
}

function App() {
  const [viewDate, setViewDate] = useState(() => withNoon(new Date()))
  const [startKey, setStartKey] = useState('')
  const [endKey, setEndKey] = useState('')
  const [monthNotes, setMonthNotes] = useState({})
  const [rangeNotes, setRangeNotes] = useState({})
  const [flipDirection, setFlipDirection] = useState('right')

  const monthLabel = useMemo(
    () =>
      new Intl.DateTimeFormat('en-US', {
        month: 'long',
        year: 'numeric',
      }).format(viewDate),
    [viewDate],
  )

  const monthKey = useMemo(() => toMonthKey(viewDate), [viewDate])

  const cells = useMemo(() => buildCalendarCells(viewDate), [viewDate])

  const [orderedStart, orderedEnd] = useMemo(() => {
    if (!startKey) return ['', '']
    if (!endKey) return [startKey, '']
    return startKey <= endKey ? [startKey, endKey] : [endKey, startKey]
  }, [startKey, endKey])

  const rangeKey = orderedStart && orderedEnd ? `${orderedStart}__${orderedEnd}` : ''

  const autoThemeIndex = useMemo(() => getThemeIndexForMonth(viewDate.getMonth()), [viewDate])
  const activeTheme = HERO_THEMES[autoThemeIndex]

  const daysRemaining = useMemo(() => {
    const year = viewDate.getFullYear()
    const month = viewDate.getMonth()
    const monthEnd = new Date(year, month + 1, 0, 12)
    return monthEnd.getDate() - viewDate.getDate()
  }, [viewDate])

  useEffect(() => {
    try {
      const monthRaw = localStorage.getItem(MONTH_NOTE_STORAGE_KEY)
      const rangeRaw = localStorage.getItem(RANGE_NOTE_STORAGE_KEY)
      if (monthRaw) setMonthNotes(JSON.parse(monthRaw))
      if (rangeRaw) setRangeNotes(JSON.parse(rangeRaw))
    } catch {
      setMonthNotes({})
      setRangeNotes({})
    }
  }, [])

  useEffect(() => {
    localStorage.setItem(MONTH_NOTE_STORAGE_KEY, JSON.stringify(monthNotes))
  }, [monthNotes])

  useEffect(() => {
    localStorage.setItem(RANGE_NOTE_STORAGE_KEY, JSON.stringify(rangeNotes))
  }, [rangeNotes])

  const monthNoteValue = monthNotes[monthKey] || ''
  const rangeNoteValue = rangeKey ? rangeNotes[rangeKey] || '' : ''

  function handleSelectDay(dayKey) {
    if (!startKey || (startKey && endKey)) {
      setStartKey(dayKey)
      setEndKey('')
      return
    }

    if (dayKey === startKey) {
      setEndKey(dayKey)
      return
    }

    if (dayKey < startKey) {
      setEndKey(startKey)
      setStartKey(dayKey)
      return
    }

    setEndKey(dayKey)
  }

  function isInRange(dayKey) {
    if (!orderedStart || !orderedEnd) return false
    return dayKey > orderedStart && dayKey < orderedEnd
  }

  function goToPreviousMonth() {
    setFlipDirection('left')
    setViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1, 12))
  }

  function goToNextMonth() {
    setFlipDirection('right')
    setViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1, 12))
  }

  function jumpToToday() {
    setViewDate(withNoon(new Date()))
  }

  function clearSelection() {
    setStartKey('')
    setEndKey('')
  }

  const todayKey = toDateKey(new Date())

  const pageThemeStyle = {
    '--accent': activeTheme.colors.accent,
    '--accent-soft': activeTheme.colors.accentSoft,
    '--edge': activeTheme.colors.edge,
    '--glow': activeTheme.colors.glow,
  }

  return (
    <main className="wall-page" style={pageThemeStyle}>
      <article className="wall-card">
        <div className="spiral-binding" aria-hidden="true">
          {Array.from({ length: 21 }, (_, i) => (
            <span key={i} className="ring" />
          ))}
        </div>

        <header className={`hero-panel flip-${flipDirection}`} key={`${monthKey}-${activeTheme.id}`}>
          <img src={activeTheme.image} alt={`${activeTheme.label} cover visual`} />
          <div className="hero-shape" aria-hidden="true" />
          {/* <span className="theme-chip">{activeTheme.label}</span> */}
          <div className="hero-title">
            <p>{viewDate.getFullYear()}</p>
            <h1>{monthLabel.split(' ')[0].toUpperCase()}</h1>
          </div>
        </header>

        <section className="paper-panel">
          <aside className="notes-column">
            <h2>Month Notes</h2>
            <p>Save reminders for this month. Stored in your browser.</p>

            <textarea
              value={monthNoteValue}
              onChange={(event) =>
                setMonthNotes((prev) => ({ ...prev, [monthKey]: event.target.value }))
              }
              placeholder="Prep routes, call clients, mark birthdays..."
              aria-label="Monthly notes"
            />

            <div className="range-caption">
              <strong>Selected Range</strong>
              <span>
                {orderedStart
                  ? orderedEnd
                    ? `${orderedStart} to ${orderedEnd}`
                    : `${orderedStart} (pick an end date)`
                  : 'No range selected'}
              </span>
            </div>

            <textarea
              value={rangeNoteValue}
              onChange={(event) => {
                if (!rangeKey) return
                setRangeNotes((prev) => ({ ...prev, [rangeKey]: event.target.value }))
              }}
              disabled={!rangeKey}
              placeholder="Attach a note to the current date range"
              aria-label="Date range notes"
            />

            <button type="button" onClick={clearSelection} className="ghost-btn">
              Clear Selection
            </button>
          </aside>

          <div className="calendar-column">
            <div className="calendar-toolbar">
              <button type="button" onClick={goToPreviousMonth} aria-label="Previous month">
                ←
              </button>
              <p>{monthLabel}</p>
              <button type="button" onClick={goToNextMonth} aria-label="Next month">
                →
              </button>
            </div>

            <div className="month-facts" aria-live="polite">
              <span>{daysRemaining <= 0 ? 'Last day of month' : `${daysRemaining} days left`}</span>

            </div>

            <button type="button" className="today-btn" onClick={jumpToToday}>
              Jump to Today
            </button>

            <div className="weekday-row" role="presentation">
              {WEEKDAYS.map((day) => (
                <span key={day}>{day}</span>
              ))}
            </div>

            <div className="date-grid" role="grid" aria-label="Month calendar">
              {cells.map((cell) => {
                const start = orderedStart && cell.key === orderedStart
                const end = orderedEnd && cell.key === orderedEnd
                const active = start || end
                const inRange = isInRange(cell.key)
                const today = cell.key === todayKey
                const holidayLabel = HOLIDAYS[cell.key.slice(5)]

                return (
                  <button
                    type="button"
                    key={cell.key}
                    className={`date-cell ${
                      cell.inMonth ? 'in-month' : 'out-month'
                    } ${inRange ? 'range' : ''} ${active ? 'boundary' : ''} ${
                      today ? 'today' : ''
                    }`}
                    onClick={() => handleSelectDay(cell.key)}
                    aria-label={cell.key}
                  >
                    <span>{cell.day}</span>
                    {holidayLabel ? <small>{holidayLabel}</small> : null}
                  </button>
                )
              })}
            </div>

            <p className="helper-text">
              Tip: click one date for start, click another for end. Click again to start a new range.
            </p>
          </div>
        </section>
      </article>
    </main>
  )
}

export default App
