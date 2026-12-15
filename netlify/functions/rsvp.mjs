import { forwardRsvp } from '../../rsvp-proxy.mjs';

export default async function handler(request) {
  return forwardRsvp(request);
}

export const config = { path: '/api/rsvp' };
