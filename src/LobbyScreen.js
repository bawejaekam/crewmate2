import { useEffect, useState } from 'react';
import { supabase } from './supabase';
import { getColor } from './HomeScreen';

export default function LobbyScreen({ session, onLeave }) {
  const { playerId, roomId, roomCode, isHost, playerName } = session;
  const [players, setPlayers] = useState([]);

  useEffect(() => {
    loadPlayers();
    const channel = supabase.channel('lobby:' + roomId)
      .on('postgres_changes', {
        event: '*', schema: 'public', table: 'players',
        filter: 'room_id=eq.' + roomId
      }, loadPlayers)
      .on('postgres_changes', {
        event: 'UPDATE', schema: 'public', table: 'rooms',
        filter: 'id=eq.' + roomId
      }, (payload) => {
        if (payload.new.status === 'playing') {
          alert('Game starting! More steps coming soon.');
        }
      })
      .subscribe();
    return () => supabase.removeChannel(channel);
  }, [roomId]);

  async function loadPlayers() {
    const { data } = await supabase
      .from('players').select('*')
      .eq('room_id', roomId)
      .order('joined_at');
    setPlayers(data || []);
  }

  async function startGame() {
    await supabase.from('rooms').update({ status: 'playing' }).eq('id', roomId);
  }

  async function leaveRoom() {
    await supabase.from('players').delete().eq('id', playerId);
    onLeave();
  }

  const canStart = players.length >= 4;

  return (
    <div className="screen">
      <div className="logo">
        <h1>WAITING ROOM</h1>
      </div>

      <div className="room-code-box">
        <div className="label">ROOM CODE — SHARE WITH FRIENDS</div>
        <div className="code">{roomCode}</div>
      </div>

      <div className="status-bar">
        <div className="dot" />
        <span>LIVE · {players.length} PLAYER{players.length !== 1 ? 'S' : ''} CONNECTED</span>
      </div>

      <div className="players-list">
        {players.map(p => (
          <div className="player-row" key={p.id}>
            <div
              className="player-avatar"
              style={{ background: getColor(p.name) + '22', color: getColor(p.name) }}
            >
              {p.name[0].toUpperCase()}
            </div>
            <span className="player-name">{p.name}</span>
            {p.id === playerId && <span className="badge badge-you">YOU</span>}
            {p.id !== playerId && <span className="badge badge-ready">READY</span>}
          </div>
        ))}
      </div>

      {!canStart && (
        <div className="min-warn">⚠ Need at least 4 players to start</div>
      )}

      {isHost ? (
        <button className="btn btn-primary" onClick={startGame} disabled={!canStart}>
          START GAME
        </button>
      ) : (
        <div className="wait-msg">Waiting for host to start the game...</div>
      )}

      <button className="btn btn-secondary" onClick={leaveRoom} style={{ marginTop: 8 }}>
        LEAVE ROOM
      </button>
    </div>
  );
}
