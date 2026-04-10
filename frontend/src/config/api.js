// Centralized API configuration
// On native mobile (Capacitor), localhost won't work — we need the machine's LAN IP.
// In web dev mode, localhost is fine.

import { Capacitor } from '@capacitor/core';

const isNative = Capacitor.isNativePlatform();

// ⚠️  Change this to your computer's local network IP when testing on a real device
const DEV_MACHINE_IP = '192.168.1.100';

const API_BASE_URL = isNative
  ? `http://${DEV_MACHINE_IP}:5000`
  : 'http://localhost:5000';

export default API_BASE_URL;
