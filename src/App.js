import { useState } from 'react';
import './index.css';
import Stars from './Stars';
import HomeScreen from './HomeScreen';
import LobbyScreen from './LobbyScreen';

export default function App() {
  const [session, setSession] = useState(null);

  return (
    <>
      <Stars />
      <div className="content">
        {!session ? (
          <HomeScreen onEnterLobby={setSession} />
        ) : (
          <LobbyScreen session={session} onLeave={() => setSession(null)} />
        )}
      </div>
    </>
  );
}
