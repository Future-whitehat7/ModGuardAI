import { CHANNEL_WAITLIST_COPY, COMMUNITY_CHANNEL_URL, channelHref } from '../../community/channel';

export function JoinChannel({ placement }: { placement: 'hero' | 'end' }) {
  const href = channelHref(COMMUNITY_CHANNEL_URL);
  const external = href.startsWith('http');
  return (
    <div className={placement === 'hero' ? 'join-cta' : 'join-cta join-cta-end'}>
      <a className="btn-accent" href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
        Join the community
      </a>
      {COMMUNITY_CHANNEL_URL ? null : <p className="join-note">{CHANNEL_WAITLIST_COPY}</p>}
    </div>
  );
}
