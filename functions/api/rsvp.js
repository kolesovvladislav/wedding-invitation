import { forwardRsvp } from '../../rsvp-proxy.mjs';

export async function onRequestPost(context) {
  return forwardRsvp(context.request);
}
