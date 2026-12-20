import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { pad } from '../data'
export default function CaseNav({ base, items, current, name }) {
  const navigate = useNavigate()
  const url = (i) => '/lab/' + base + '?item=' + (i + 1)
  return (
    <>
      <nav className="cb-index" aria-label={name}>
        {items.map(([label, short], i) => (
          <Link to={url(i)} key={i} aria-current={current === i ? 'page' : undefined}>
            <div>
              <b>{label}</b>
              <span>{short}</span>
            </div>
            <ChevronRight size={15} />
          </Link>
        ))}
      </nav>
      <label className="cb-mobile-chooser">
        <span>
          {name} · {pad(current + 1)} / {items.length}
        </span>
        <select className="ds-select" value={current} onChange={(e) => navigate(url(+e.target.value))}>
          {items.map(([label, short], i) => (
            <option value={i} key={i}>
              {label}　·　{short}
            </option>
          ))}
        </select>
      </label>
    </>
  )
}
