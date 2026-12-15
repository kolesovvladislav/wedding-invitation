import { forwardRsvp } from '../rsvp-proxy.mjs';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/rsvp') return forwardRsvp(request);
    return env.ASSETS.fetch(request);
  }
};
