import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
  apiKey: "AIzaSyBRe4jnl_W9Numr2nATABqQbW_NOH9cAoo",
  authDomain: "the-primal-38bd7.firebaseapp.com",
  databaseURL: "https://the-primal-38bd7-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "the-primal-38bd7",
  storageBucket: "the-primal-38bd7.firebasestorage.app",
  messagingSenderId: "432011858410",
  appId: "1:432011858410:web:b0e6e26b56692600d42293"
};

// Initialize Firebase
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const auth = getAuth(app);
export const database = getDatabase(app);
export default app;

