import { useEffect, useRef, useState, useCallback } from 'react';
import { playBookingChimeSound } from '../utils/soundAlerts';

/**
 * Custom hook to connect to Django Channels WebSockets
 * Handles automatic reconnects, ping/pong keep-alive, and event dispatching.
 *
 * @param {Object} options
 * @param {'notifications' | 'availability' | 'unified'} options.channelType
 * @param {string} [options.hotelId] - Hotel UUID if scoped to a specific hotel
 * @param {Function} [options.onNotification] - Callback for online booking notifications
 * @param {Function} [options.onAvailabilityChange] - Callback for live room availability updates
 * @param {boolean} [options.enableChime=true] - Whether to automatically chime on booking notification
 */
export function useHotelWebSocket({
  channelType = 'notifications',
  hotelId = null,
  onNotification = null,
  onAvailabilityChange = null,
  enableChime = true,
}) {
  const [isConnected, setIsConnected] = useState(false);
  const [lastNotification, setLastNotification] = useState(null);
  const [lastAvailabilityEvent, setLastAvailabilityEvent] = useState(null);

  const wsRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);
  const pingIntervalRef = useRef(null);
  const reconnectAttemptRef = useRef(0);
  const isMountedRef = useRef(true);

  // Stable callback refs
  const onNotificationRef = useRef(onNotification);
  onNotificationRef.current = onNotification;

  const onAvailabilityRef = useRef(onAvailabilityChange);
  onAvailabilityRef.current = onAvailabilityChange;

  const buildWebSocketUrl = useCallback(() => {
    const apiBase = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '');
    const wsBase = apiBase.replace(/^http:/i, 'ws:').replace(/^https:/i, 'wss:');

    let path = 'ws/hotel-notifications/';
    if (channelType === 'availability') {
      path = 'ws/hotel-availability/';
    } else if (channelType === 'unified') {
      path = 'ws/live/';
    }

    if (hotelId) {
      path = `${path}${hotelId}/`;
    }

    return `${wsBase}/${path}`;
  }, [channelType, hotelId]);

  const connect = useCallback(() => {
    if (!isMountedRef.current) return;

    try {
      const url = buildWebSocketUrl();
      const ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => {
        if (!isMountedRef.current) return;
        setIsConnected(true);
        reconnectAttemptRef.current = 0;

        // If hotelId exists, send explicit subscribe action
        if (hotelId) {
          ws.send(JSON.stringify({ action: 'subscribe_hotel', hotel_id: hotelId }));
        }

        // Setup 25s keep-alive ping
        if (pingIntervalRef.current) clearInterval(pingIntervalRef.current);
        pingIntervalRef.current = setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ action: 'ping' }));
          }
        }, 25000);
      };

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);

          // 1. Online Booking Notification (Audio chime + Pulse toast)
          if (message.type === 'booking_notification') {
            const data = message.data || {};
            setLastNotification(data);

            if (enableChime) {
              playBookingChimeSound();
            }

            if (onNotificationRef.current) {
              onNotificationRef.current(data);
            }
          }

          // 2. Room Availability Changed (Live availability sync)
          if (message.type === 'room_availability_changed') {
            const data = message.data || {};
            setLastAvailabilityEvent(data);

            if (onAvailabilityRef.current) {
              onAvailabilityRef.current(data);
            }
          }
        } catch (err) {
          console.warn('Error parsing incoming WebSocket frame:', err);
        }
      };

      ws.onclose = () => {
        if (!isMountedRef.current) return;
        setIsConnected(false);
        if (pingIntervalRef.current) clearInterval(pingIntervalRef.current);

        // Exponential backoff reconnect: 1.5s, 3s, 5s, max 10s
        const delay = Math.min(10000, 1500 * Math.pow(1.5, reconnectAttemptRef.current));
        reconnectAttemptRef.current += 1;

        if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = setTimeout(() => {
          connect();
        }, delay);
      };

      ws.onerror = (err) => {
        // ws.onclose handles reconnection
      };
    } catch (e) {
      console.warn('WebSocket connection attempt failed:', e);
    }
  }, [buildWebSocketUrl, hotelId, enableChime]);

  useEffect(() => {
    isMountedRef.current = true;
    connect();

    return () => {
      isMountedRef.current = false;
      if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
      if (pingIntervalRef.current) clearInterval(pingIntervalRef.current);
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [connect]);

  // Method to manually push messages
  const sendMessage = useCallback((msg) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(typeof msg === 'string' ? msg : JSON.stringify(msg));
    }
  }, []);

  return {
    isConnected,
    lastNotification,
    lastAvailabilityEvent,
    sendMessage,
  };
}
