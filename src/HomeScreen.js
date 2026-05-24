import { useState } from 'react';
import { supabase } from './supabase';

const COLORS = ['#f87171','#fb923c','#fbbf24','#34d399','#38bdf8','#818cf8','#c084fc','#f472b6','#a3e635','#67e8f9'];

function genId() { return Math.random().toString(36).slice(2, 10); }
function genCode() { return Math.random().toString(36).slice(2, 8).toUpperCase(); }
export function getColor(name) {
  let h = 0;
  for (let c of name) h = (h * 31 + c.charCodeAt(0)) % COLORS.length;
  return COLORS[h];
}

export default function HomeScreen({ onEnterLobby }) {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function createRoom() {
    if (!name.trim()) { setError('Enter your name first'); return; }
    setLoading(true); setError('');
    const roomCode = genCode();
    const roomId = genId();
    const playerId = genId();
    try {
      const { error: re } = await supabase.from('rooms').insert({
        id: roomId, host_id: playerId, status: 'waiting', settings: { code: roomCode }
      });
      if (re) throw re;
      const { error: pe } = await supabase.from('players').insert({
        id: playerId, room_id: roomId, name: name.trim(), role: 'crewmate'
      });
      if (pe) throw pe;
      onEnterLobby({ playerId, roomId, roomCode, isHost: true, playerName: name.trim() });
    } catch (e) {
      setError('Could not create room. Check Supabase setup.');
      setLoading(false);
    }
  }

  async function joinRoom() {
    if (!name.trim()) { setError('Enter your name first'); return; }
    if (code.trim().length !== 6) { setError('Enter a 6-character room code'); return; }
    setLoading(true); setError('');
    try {
      const { data: rooms, error: re } = await supabase
        .from('rooms').select('*')
        .eq('settings->>code', code.trim().toUpperCase())
        .eq('status', 'waiting');
      if (re) throw re;
      if (!rooms || rooms.length === 0) {
        setError('Room not found or game already started');
        setLoading(false); return;
      }
      const room = rooms[0];
      const playerId = genId();
      const { error: pe } = await supabase.from('players').insert({
        id: playerId, room_id: room.id, name: name.trim(), role: 'crewmate'
      });
      if (pe) throw pe;
      onEnterLobby({ playerId, roomId: room.id, roomCode: code.trim().toUpperCase(), isHost: false, playerName: name.trim() });
    } catch (e) {
      setError('Could not join room. ' + (e.message || ''));
      setLoading(false);
    }
  }

  return (
    <div className="screen">
      <div className="logo">
        <h1>CREWMATE</h1>
        <p>SOCIAL DEDUCTION · ONLINE MULTIPLAYER</p>
      </div>
      <div className="card">
        <label>YOUR NAME</label>
        <input
          type="text"
          placeholder="Enter your name..."
          maxLength={16}
          value={name}
          onChange={e => setName(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && createRoom()}
        />
        <button className="btn btn-primary" onClick={createRoom} disabled={loading}>
          {loading ? 'CONNECTING...' : 'CREATE ROOM'}
        </button>
        <div className="divider"><span>OR</span></div>
        <label>ROOM CODE</label>
        <input
          type="text"
          placeholder="XXXXXX"
          maxLength={6}
          value={code}
          onChange={e => setCode(e.target.value.toUpperCase())}
          style={{ textTransform: 'uppercase', letterSpacing: '4px', textAlign: 'center' }}
          onKeyDown={e => e.key === 'Enter' && joinRoom()}
        />
        <button className="btn btn-secondary" onClick={joinRoom} disabled={loading}>
          JOIN ROOM
        </button>
        <div className="error">{error}</div>
      </div>
    </div>
  );
}
