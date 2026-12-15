import Constants from 'expo-constants';
import { Platform } from 'react-native';

const PORT = 8000;

// Where the Laravel backend lives.
// 1. EXPO_PUBLIC_API_URL in mobile/.env wins if you set it (needed for tunnel mode or a deployed server).
// 2. Otherwise use the IP of the computer running `expo start` (Metro). That is the same computer
//    that runs the backend, so the app always finds it, even after your IP changes.
function resolveApiUrl() {
    const fromEnv = process.env.EXPO_PUBLIC_API_URL?.trim();
    if (fromEnv) return fromEnv.replace(/\/$/, '');

    const hostUri =
        Constants.expoConfig?.hostUri ?? (Constants as any).expoGoConfig?.debuggerHost;
    const host = hostUri?.split(':')[0];

    if (host) return `http://${host}:${PORT}`;

    return Platform.OS === 'android' ? `http://10.0.2.2:${PORT}` : `http://localhost:${PORT}`;
}

export const API_URL = resolveApiUrl();
