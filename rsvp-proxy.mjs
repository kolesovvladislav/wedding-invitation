// Server-side adapter for the Google Apps Script web app.
const GOOGLE_SCRIPT = 'https://script.google.com/macros/s/AKfycbzCxIMhzC6Empb34VmypwbkoTBfPS5EmVDuWm3Qnd2YrxVjQsb_bGrTp_3I8Ki5K6kYtA/exec';
const json = (body, status) => new Response(JSON.stringify(body), {status, headers: {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}});
export async function forwardRsvp(request) {
  if (request.method !== 'POST') return json({ok:false}, 405);
  try {
    const body = await request.text();
    if (!body || body.length > 4096) return json({ok:false}, 400);
    const input = JSON.parse(body);
    if (!input || typeof input.name !== 'string' || typeof input.song !== 'string' || !Array.isArray(input.drinks)) return json({ok:false}, 400);
    const upstream = await fetch(GOOGLE_SCRIPT, {method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body,redirect:'follow'});
    if (!upstream.ok) return json({ok:false}, 502);
    const result = await upstream.json();
    return result && result.ok === true ? json({ok:true}, 200) : json({ok:false}, 502);
  } catch (error) { console.error('RSVP forwarding failed:', error); return json({ok:false}, 502); }
}
