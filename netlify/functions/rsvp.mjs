import { forwardRsvp } from '../../rsvp-proxy.mjs';

// Netlify Functions v2: receives the original Request, returns a Response.
export default async function handler(request) {
  return forwardRsvp(request);
}
