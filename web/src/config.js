// Served from the ESP32 (production build): talk to the same host the page came from.
// `npm run dev` on a PC: talk to the ESP32 at VITE_ESP32_IP from web/.env.
const IP = import.meta.env.DEV ? (import.meta.env.VITE_ESP32_IP || '192.168.4.1') : location.host
export const ESP32_IP = IP
export const API_BASE = import.meta.env.DEV ? `http://${IP}` : ''
