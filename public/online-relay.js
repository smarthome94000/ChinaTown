// Public Chinatown uses its own HTTPS web service; local development uses its Node server.
export const PRODUCTION_ORIGIN='https://chinatown-c01.onrender.com';
export const ONLINE_RELAY='https://chinatown-chess-rooms.onrender.com';
export function onlineRelay(origin,configured=''){
 return configured?.trim().replace(/\/$/,'') || (origin===PRODUCTION_ORIGIN?ONLINE_RELAY:origin);
}
