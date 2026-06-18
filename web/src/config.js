const IP = import.meta.env.VITE_ESP32_IP || '192.168.4.1'
export const ESP32_IP = IP
export const API_BASE = `http://${IP}`
