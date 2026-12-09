import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  X,
  ArrowRight,
} from "lucide-react";

const BASE_URL = import.meta.env.VITE_WS_URL ?? "http://localhost:8081/ws";
const WS_URL = BASE_URL.replace(/^http:/, window.location.protocol);

const MAX_VISIBLE = 3;

// ---------------------------------------------------------------------------
// Type → visual theme mapping
// COMPLETE → green  |  ERROR → red  |  PROCESSING → blue  |  default → slate
// ---------------------------------------------------------------------------

const TYPE_THEME = {
  COMPLETE: {
    wrapper: "border-green-200 bg-green-50",
    icon: "text-green-500",
    title: "text-green-700",
    body: "text-green-600",
    badge: "bg-green-100 text-green-700",
    dismiss:
      "text-green-400 hover:bg-green-100 hover:text-green-600 focus:ring-green-400",
    link: "text-green-700 hover:text-green-900",
    Icon: CheckCircle2,
  },
  ERROR: {
    wrapper: "border-red-200 bg-red-50",
    icon: "text-red-500",
    title: "text-red-700",
    body: "text-red-600",
    badge: "bg-red-100 text-red-700",
    dismiss:
      "text-red-400 hover:bg-red-100 hover:text-red-600 focus:ring-red-400",
    link: "text-red-700 hover:text-red-900",
    Icon: AlertCircle,
  },
  PROCESSING: {
    wrapper: "border-blue-200 bg-blue-50",
    icon: "text-blue-500",
    title: "text-blue-700",
    body: "text-blue-600",
    badge: "bg-blue-100 text-blue-700",
    dismiss:
      "text-blue-400 hover:bg-blue-100 hover:text-blue-600 focus:ring-blue-400",
    link: "text-blue-700 hover:text-blue-900",
    Icon: Loader2,
  },
};

const DEFAULT_THEME = {
  wrapper: "border-surface-200 bg-surface-50",
  icon: "text-surface-500",
  title: "text-surface-700",
  body: "text-surface-600",
  badge: "bg-surface-100 text-surface-700",
  dismiss:
    "text-surface-400 hover:bg-surface-100 hover:text-surface-600 focus:ring-surface-400",
  link: "text-surface-700 hover:text-surface-900",
  Icon: AlertCircle,
};

function resolveTheme(type = "") {
  return TYPE_THEME[type.toUpperCase()] ?? DEFAULT_THEME;
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

const NotificationSocketContext = createContext(null);

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

/**
 * Wraps the app and listens on /user/queue/notification.
 *
 * Payload shape (SocketNotification.java):
 *   { type, link, key, title, message }
 *
 * notificationMap: Record<key, { body: SocketNotification; count: number }>
 */
export function NotificationSocketProvider({ children }) {
  const [notificationMap, setNotificationMap] = useState({});
  const [order, setOrder] = useState([]);
  const [dismissed, setDismissed] = useState(new Set());
  const clientRef = useRef(null);

  // -------------------------------------------------------------------------
  // WebSocket
  // -------------------------------------------------------------------------

  useEffect(() => {
    const client = new Client({
      webSocketFactory: () => {
        const token = localStorage.getItem("token");
        if (!token) throw new Error("No auth token available");
        return new SockJS(`${WS_URL}?token=${token}`);
      },

      reconnectDelay: 5000,

      onConnect: () => {
        console.log("[NotificationSocket] connected");

        client.subscribe("/user/queue/notification", (frame) => {
          try {
            const payload = JSON.parse(frame.body);
            const { key } = payload;

            if (!key) {
              console.warn(
                "[NotificationSocket] received payload without key",
                payload,
              );
              return;
            }

            console.log("[NotificationSocket] received", payload);

            setNotificationMap((prev) => {
              const existing = prev[key];
              return {
                ...prev,
                [key]: {
                  body: payload,
                  count: existing ? existing.count + 1 : 1,
                },
              };
            });

            setOrder((prev) => (prev.includes(key) ? prev : [...prev, key]));

            // Re-surface if same key fires again after being dismissed
            setDismissed((prev) => {
              if (!prev.has(key)) return prev;
              const next = new Set(prev);
              next.delete(key);
              return next;
            });
          } catch (err) {
            console.error("[NotificationSocket] parse error", err);
          }
        });
      },

      onDisconnect: () => console.log("[NotificationSocket] disconnected"),
      onStompError: (frame) =>
        console.error("[NotificationSocket] STOMP error", frame),
      onWebSocketError: (e) =>
        console.error("[NotificationSocket] WS error", e),
    });

    client.activate();
    clientRef.current = client;

    return () => client.deactivate();
  }, []);

  // -------------------------------------------------------------------------
  // Dismiss
  // -------------------------------------------------------------------------

  const dismiss = useCallback((key) => {
    setDismissed((prev) => new Set([...prev, key]));
  }, []);

  // -------------------------------------------------------------------------
  // Derive visible slice (first MAX_VISIBLE active keys)
  // -------------------------------------------------------------------------

  const activeKeys = order.filter((k) => !dismissed.has(k));
  const visibleKeys = activeKeys.slice(0, MAX_VISIBLE);

  return (
    <NotificationSocketContext.Provider value={{ notificationMap, dismiss }}>
      {children}
      <NotificationToastStack
        visibleKeys={visibleKeys}
        notificationMap={notificationMap}
        onDismiss={dismiss}
      />
    </NotificationSocketContext.Provider>
  );
}

// ---------------------------------------------------------------------------
// Toast stack
// ---------------------------------------------------------------------------

function NotificationToastStack({ visibleKeys, notificationMap, onDismiss }) {
  if (visibleKeys.length === 0) return null;

  return (
    <div className="fixed right-4 top-4 z-50 flex flex-col gap-2">
      {visibleKeys.map((key) => {
        const entry = notificationMap[key];
        if (!entry) return null;
        return (
          <NotificationToast
            key={key}
            notificationKey={key}
            body={entry.body}
            count={entry.count}
            onDismiss={onDismiss}
          />
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Individual toast
// ---------------------------------------------------------------------------

function NotificationToast({ notificationKey, body, count, onDismiss }) {
  const navigate = useNavigate();
  const { type, title, message, link } = body;
  const theme = resolveTheme(type);
  const { Icon } = theme;

  const handleLinkClick = () => {
    onDismiss(notificationKey);
    navigate(link);
  };

  return (
    <div
      role="alert"
      className={`flex w-80 items-start gap-3 rounded-xl border px-4 py-3 shadow-lg ${theme.wrapper}`}
    >
      <Icon
        className={`mt-0.5 h-4 w-4 shrink-0 ${theme.icon} ${type?.toUpperCase() === "PROCESSING" ? "animate-spin" : ""}`}
      />

      <div className="min-w-0 flex-1">
        <p
          className={`text-xs font-semibold uppercase tracking-wide ${theme.title}`}
        >
          {title}
        </p>

        <p className={`mt-0.5 text-sm ${theme.body}`}>
          {message}
          {count > 1 && (
            <span
              className={`ml-1.5 inline-flex items-center rounded-full px-1.5 py-0.5 text-xs font-medium ${theme.badge}`}
            >
              ×{count}
            </span>
          )}
        </p>

        {link && (
          <button
            onClick={handleLinkClick}
            className={`mt-1.5 inline-flex items-center gap-1 text-xs font-medium underline-offset-2 hover:underline ${theme.link}`}
          >
            View <ArrowRight className="h-3 w-3" />
          </button>
        )}
      </div>

      <button
        onClick={() => onDismiss(notificationKey)}
        aria-label={`Dismiss ${title} notification`}
        className={`ml-auto shrink-0 rounded-md p-0.5 transition-colors focus:outline-none focus:ring-2 ${theme.dismiss}`}
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export const useNotificationSocket = () =>
  useContext(NotificationSocketContext);
