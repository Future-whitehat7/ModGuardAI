/** Set this when a community chat exists. Do not invent a platform or a link. */
export const COMMUNITY_CHANNEL_URL: string | null = null;

export const CHANNEL_WAITLIST_COPY = 'Community chat opening soon. Join the list to get the invite.';

export function channelHref(url: string | null) {
  return url && url.trim() ? url.trim() : '#waitlist-form';
}
