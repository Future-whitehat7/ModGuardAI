import { CHANNEL_WAITLIST_COPY, COMMUNITY_CHANNEL_URL, channelHref } from '../../community/channel';

export function JoinChannel({ placement }: { placement: 'hero' | 'end' }) {
  const href = channelHref(COMMUNITY_CHANNEL_URL);
  const external = href.startsWith('http');
  return (
    <p className={placement === 'hero' ? 'join-cta' : 'join-cta join-cta-end'}>
      <a className="btn-accent" href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
        {COMMUNITY_CHANNEL_URL ? 'Join the community' : CHANNEL_WAITLIST_COPY}
      </a>
    </p>
  );
}
