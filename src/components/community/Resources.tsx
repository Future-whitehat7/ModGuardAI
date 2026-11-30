import { useMemo, useState } from 'react';
import { RESOURCE_CATEGORIES, filterResources, resourcesByCategory } from '../../community/resources';

export function Resources() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const groups = useMemo(() => resourcesByCategory(filterResources(query, category)), [query, category]);
  const searching = query.trim().length > 0 || category.length > 0;

  return (
    <section id="resources" className="community-block" aria-labelledby="resources-title">
      <p className="eyebrow">OSINT and security resources</p>
      <h2 id="resources-title" className="display section-display text-ice">Public tools, in one list.</h2>
      <p className="community-copy">Use these to protect yourself and others. Research only what you are authorized to, and respect privacy and local law.</p>
      <div className="resource-tools">
        <label>
          Search
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Name or use" />
        </label>
        <div className="preset-row" role="group" aria-label="Filter by category">
          <button type="button" className={category === '' ? 'on' : undefined} onClick={() => setCategory('')}>All</button>
          {RESOURCE_CATEGORIES.map((item) => (
            <button key={item} type="button" className={category === item ? 'on' : undefined} onClick={() => setCategory(item)}>{item}</button>
          ))}
        </div>
      </div>
      {groups.length === 0 ? <p className="community-empty">No tools match that search.</p> : groups.map((group) => (
        <details key={group.category} className="resource-fold" open={searching || undefined}>
          <summary>{group.category}</summary>
          <ul className="resource-list">
            {group.items.map((item) => (
              <li key={item.url}>
                <p className="community-kicker">{item.access}</p>
                <a href={item.url} target="_blank" rel="noopener noreferrer">{item.name}</a>
                <p>Use it for: {item.useFor}</p>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </section>
  );
}
