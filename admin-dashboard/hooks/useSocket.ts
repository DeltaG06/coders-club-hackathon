'use client';

import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';

// Backend WebSocket URL (same port as HTTP API)
const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:5009';

/**
 * useSocket — connects to the backend Socket.IO server.
 * Calls onComplaintNew when a new complaint is submitted.
 * Calls onComplaintUpdated when a complaint status changes.
 */
export function useSocket({
    onComplaintNew,
    onComplaintUpdated,
}: {
    onComplaintNew?: (complaint: any) => void;
    onComplaintUpdated?: (complaint: any) => void;
}) {
    const socketRef = useRef<Socket | null>(null);

    useEffect(() => {
        const socket = io(WS_URL, { transports: ['websocket', 'polling'] });
        socketRef.current = socket;

        socket.on('connect', () => {
            console.log('[Socket] Connected:', socket.id);
        });

        if (onComplaintNew) socket.on('complaint:new', onComplaintNew);
        if (onComplaintUpdated) socket.on('complaint:updated', onComplaintUpdated);

        socket.on('disconnect', () => {
            console.log('[Socket] Disconnected');
        });

        return () => {
            socket.disconnect();
        };
    }, []); // eslint-disable-line react-hooks/exhaustive-deps
}
