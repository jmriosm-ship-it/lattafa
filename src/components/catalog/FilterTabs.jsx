import './FilterTabs.css'

export default function FilterTabs({ options, value, onChange }) {
  return (
    <div className="tabs" role="tablist" aria-label="Filtrar productos">
      {options.map((o) => (
        <button
          key={o.key}
          role="tab"
          aria-selected={value === o.key}
          className={`tab ${value === o.key ? 'is-active' : ''}`}
          onClick={() => onChange(o.key)}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
