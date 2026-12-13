import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { adSlots } from '../../config/adSlots';
import { DAILY_CATEGORIES, DAILY_PAGE_SIZE, dailyCategory, feedProgress, freshness, pageFeed, sponsoredCard, type DailyCategory, type DailyItem } from '../../lib/daily';
import { SwipeDeck } from './SwipeDeck';
import type { DailyStat } from './useDailyFeed';

type Filter = 'All' | DailyCategory;

function monogram(source: string) {
  const parts = source.split(/[^A-Za-z0-9]+/).filter(Boolean);
  return `${parts[0]?.[0] ?? 'M'}${parts[1]?.[0] ?? ''}`.toUpperCase();
}

/** List-row visual: the story's own image, or a source monogram when it has none. */
function ListThumb({ item }: { item: DailyItem }) {
  const [imageFailed, setImageFailed] = useState(false);
  if (item.image && !imageFailed) {
    return <img className="daily-list-thumb" src={item.image} alt="" onError={() => setImageFailed(true)} />;
  }
  return <span className="daily-list-thumb daily-list-tile" aria-hidden="true">{monogram(item.source)}</span>;
}

function StoryCard({ item }: { item: DailyItem }) {
  const [imageFailed, setImageFailed] = useState(false);
  const category = dailyCategory(item);
  const when = freshness(item.published || '');
  const showImage = Boolean(item.image) && !imageFailed;
  return (
    <article className="daily-story" data-category={category ?? 'Cybersecurity'}>
      {showImage ? (
        <img src={item.image ?? ''} alt="" onError={() => setImageFailed(true)} />
      ) : (
        <div className="daily-tile" aria-hidden="true">{monogram(item.source)}</div>
      )}
      <div className="daily-story-body">
        <p className="daily-kicker">
          {category ? <span className="daily-chip">{category}</span> : null}
          <span>{item.source || 'Source'}</span>
          {when ? <time dateTime={item.published}>{when.label}</time> : null}
          {when?.fresh ? <span className="daily-new">New</span> : null}
        </p>
        <h3><a href={item.url}>{item.title}</a></h3>
        {item.summary ? <p>{item.summary}</p> : null}
      </div>
    </article>
  );
}

function matches(item: DailyItem, filter: Filter) {
  if (filter === 'All') return true;
  return dailyCategory(item) === filter;
}

export function DailyHub({
  items,
  stats,
  asOf,
  showList,
}: {
  items: DailyItem[];
  stats: DailyStat[];
  asOf: string;
  showList: boolean;
}) {
  const [filter, setFilter] = useState<Filter>('All');
  const [shown, setShown] = useState(DAILY_PAGE_SIZE);
  const [fullOpen, setFullOpen] = useState(false);
  const filtered = useMemo(() => items.filter((item) => matches(item, filter)), [filter, items]);
  const visible = showList ? filtered : filtered.slice(0, 12);
  const page = pageFeed(visible.length, shown);
  const shownItems = visible.slice(0, page.count);
  const sponsor = sponsoredCard(adSlots['home-between'].sponsor);

  const pickFilter = (category: Filter) => {
    setFilter(category);
    setShown(DAILY_PAGE_SIZE);
  };

  return (
    <div>
      <div className="daily-filters" role="tablist" aria-label="Daily categories">
        {(['All', ...DAILY_CATEGORIES] as Filter[]).map((category) => (
          <button
            key={category}
            type="button"
            role="tab"
            aria-selected={filter === category}
            className={filter === category ? 'on' : ''}
            onClick={() => pickFilter(category)}
          >
            {category}
          </button>
        ))}
      </div>
      {asOf ? <p className="daily-note">Feed time {asOf.slice(0, 16).replace('T', ' ')} UTC</p> : null}
      {stats.length > 0 && filter === 'All' ? (
        <ul className="daily-stats">
          {stats.map((stat) => (
            <li key={stat.label}>
              <a href={stat.url}>
                <span>{stat.value.toLocaleString('en-US')}</span>
                {stat.label}
                {stat.source ? <small>{stat.source}</small> : null}
              </a>
            </li>
          ))}
        </ul>
      ) : null}
      {visible.length === 0 ? (
        <p className="daily-note">Nothing in this category right now.</p>
      ) : showList ? (
        <>
          <ul className="daily-list">
            {shownItems.map((item) => (
              <li key={item.url}>
                <a href={item.url}>
                  <ListThumb item={item} />
                  <span className="daily-list-text">
                    <span>{item.source}{item.date ? ` · ${item.date}` : ''}</span>
                    {item.title}
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <p className="daily-progress" aria-live="polite">{feedProgress(page.count, page.total)}</p>
          {page.hasMore ? (
            <button type="button" className="daily-show-more" onClick={() => setShown(page.nextShown)}>
              Show {Math.min(DAILY_PAGE_SIZE, page.remaining)} more
            </button>
          ) : (
            <p className="daily-end">Nothing more for now.</p>
          )}
          <div className="daily-full">
            <button type="button" className="daily-disclosure" aria-expanded={fullOpen} aria-controls="daily-full-stories" onClick={() => setFullOpen((value) => !value)}>
              {fullOpen ? 'Hide full stories' : `Full stories with summaries (${shownItems.length})`}
            </button>
            {fullOpen ? (
              <div id="daily-full-stories">
                <SwipeDeck
                  items={sponsor ? [{ kind: 'sponsor' as const, sponsor }, ...shownItems.map((item) => ({ kind: 'news' as const, item }))] : shownItems.map((item) => ({ kind: 'news' as const, item }))}
                  label="ModGuard Daily stories"
                  getKey={(entry) => (entry.kind === 'sponsor' ? 'sponsor' : entry.item.url)}
                  render={(entry) => (entry.kind === 'sponsor' ? (
                    <article className="daily-story daily-sponsored">
                      <p className="daily-kicker">Sponsored</p>
                      <h3><a href={entry.sponsor.href}>{entry.sponsor.name}</a></h3>
                      <p>{entry.sponsor.message}</p>
                    </article>
                  ) : (
                    <StoryCard item={entry.item} />
                  ))}
                />
              </div>
            ) : null}
          </div>
        </>
      ) : (
        <>
          <SwipeDeck
            items={sponsor ? [{ kind: 'sponsor' as const, sponsor }, ...visible.map((item) => ({ kind: 'news' as const, item }))] : visible.map((item) => ({ kind: 'news' as const, item }))}
            label="ModGuard Daily stories"
            getKey={(entry) => (entry.kind === 'sponsor' ? 'sponsor' : entry.item.url)}
            render={(entry) => (entry.kind === 'sponsor' ? (
              <article className="daily-story daily-sponsored">
                <p className="daily-kicker">Sponsored</p>
                <h3><a href={entry.sponsor.href}>{entry.sponsor.name}</a></h3>
                <p>{entry.sponsor.message}</p>
              </article>
            ) : (
              <StoryCard item={entry.item} />
            ))}
          />
          <Link className="offer-link" to="/daily">Open ModGuard Daily</Link>
        </>
      )}
    </div>
  );
}
