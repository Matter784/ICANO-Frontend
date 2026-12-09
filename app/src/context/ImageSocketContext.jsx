import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useCallback,
} from "react";
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";

const BASE_URL = import.meta.env.VITE_WS_URL ?? "http://localhost:8081/ws";
const WS_URL = BASE_URL.replace(/^http:/, window.location.protocol);

const ImageSocketContext = createContext(null);

export function ImageSocketProvider({ children }) {
  const [batchImages, setBatchImages] = useState({});
  const [batchTotals, setBatchTotals] = useState({});
  const [batchStatuses, setBatchStatuses] = useState({});
  const [connected, setConnected] = useState(false);
  const clientRef = useRef(null);

  useEffect(() => {
    const client = new Client({
      webSocketFactory: () => {
        const token = localStorage.getItem("token");

        if (!token) {
          throw new Error("No auth token available");
        }

        return new SockJS(`${WS_URL}?token=${token}`);
      },

      reconnectDelay: 5000,

      onConnect: () => {
        setConnected(true);

        client.subscribe("/user/queue/image", (frame) => {
          try {
            console.log(`subscribed to websocket /user/queue/image`);
            const payload = JSON.parse(frame.body);
            const { status, image } = payload;

            console.log(`socket received: ${status} ${image}`);
            // Update batch status regardless of whether image is present
            if (status) {
              const bid = image ? String(image.batchId) : null;
              if (bid) {
                setBatchStatuses((prev) => ({ ...prev, [bid]: status }));
              }
            }

            if (status === "FAILED" || !image) return;

            const bid = String(image.batchId);

            setBatchImages((prev) => {
              const existing = prev[bid] ?? [];

              const filtered = existing.filter(
                (img) => img.image_id !== image.image_id,
              );

              const updated = [...filtered, image]
                .sort((a, b) => b.score - a.score)
                .slice(0, 25);

              return { ...prev, [bid]: updated };
            });
          } catch (err) {
            console.error("[ImageSocket] parse error", err);
          }
        });
      },

      onDisconnect: () => setConnected(false),
      onStompError: (frame) =>
        console.error("[ImageSocket] STOMP error", frame),
      onWebSocketError: (e) => console.error("[ImageSocket] WS error", e),
    });

    client.activate();
    clientRef.current = client;

    return () => client.deactivate();
  }, []);

  const registerBatch = useCallback((batchId, total) => {
    setBatchTotals((prev) =>
      prev[batchId] === total ? prev : { ...prev, [batchId]: total },
    );
  }, []);

  const getStreamedImages = useCallback(
    (batchId) => batchImages[String(batchId)] ?? [],
    [batchImages],
  );

  const isDone = useCallback(
    (batchId) => {
      const bid = String(batchId);
      const status = batchStatuses[bid];
      if (status === "COMPLETED" || status === "FAILED") return true;

      return false;
    },
    [batchImages, batchTotals, batchStatuses],
  );

  const getBatchStatus = useCallback(
    (batchId) => batchStatuses[String(batchId)] ?? null,
    [batchStatuses],
  );

  return (
    <ImageSocketContext.Provider
      value={{
        connected,
        registerBatch,
        getStreamedImages,
        isDone,
        getBatchStatus,
      }}
    >
      {children}
    </ImageSocketContext.Provider>
  );
}

export const useImageSocket = () => useContext(ImageSocketContext);
