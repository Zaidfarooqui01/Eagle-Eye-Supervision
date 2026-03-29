/**
 * Socket.io hook for real-time attendance/proctor updates
 */

import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

const useSocket = (sessionId, namespace = 'session') => {
  const socketRef = useRef(null);

  useEffect(() => {
    socketRef.current = io('http://localhost:4000');

    if (namespace === 'session') {
      socketRef.current.emit('join-session', sessionId);
    } else {
      socketRef.current.emit('join-proctor', sessionId);
    }

    return () => socketRef.current?.disconnect();
  }, [sessionId]);

  return socketRef.current;
};

export default useSocket;
