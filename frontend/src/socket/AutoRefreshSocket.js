// src/socket/AutoRefreshSocket.js
import { useEffect, useRef } from "react";
import { io } from "socket.io-client";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

export const socket = io(API_BASE, {
  autoConnect: false, // 🔑 IMPORTANT
  transports: ["websocket"], // 🚨 IIS-safe
  withCredentials: true,
  reconnection: true,
});

export function connectAutoRefreshSocket() {
  if (!socket.connected) {
    socket.connect();
  }
}

let refreshCallbacks = [];

export const onAutoRefresh = (callback) => {
  refreshCallbacks.push(callback);
  return () => {
    refreshCallbacks = refreshCallbacks.filter((cb) => cb !== callback);
  };
};

const triggerRefresh = () => {
  refreshCallbacks.forEach((cb) => cb());
};

socket.on("document-updated", triggerRefresh);
socket.on("download-permission-updated", triggerRefresh);
socket.on("version-created", triggerRefresh);
socket.on("document-deleted", triggerRefresh);

/**
 * Subscribe a page/component to real-time backend `data-sync` events
 * for one or more scopes: "documents" | "folders" | "projects" | "customers" | "departments" | "recycle-bin"
 */
export function useAutoSync(scopes, onSync) {
  const callbackRef = useRef(onSync);
  const timerRef = useRef(null);
  const scopesKey = Array.isArray(scopes) ? scopes.join(",") : String(scopes || "");

  useEffect(() => {
    callbackRef.current = onSync;
  }, [onSync]);

  useEffect(() => {
    connectAutoRefreshSocket();
    const targetScopes = scopesKey.split(",").filter(Boolean);

    const scheduleSync = () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        callbackRef.current?.();
      }, 250);
    };

    const handleDataSync = (payload) => {
      const incoming = payload?.scopes || [];
      if (
        targetScopes.length === 0 ||
        incoming.some((s) => targetScopes.includes(s))
      ) {
        scheduleSync();
      }
    };

    const handleLegacy = () => {
      if (
        targetScopes.includes("documents") ||
        targetScopes.includes("folders") ||
        targetScopes.includes("recycle-bin")
      ) {
        scheduleSync();
      }
    };

    socket.on("data-sync", handleDataSync);
    socket.on("document-updated", handleLegacy);
    socket.on("download-permission-updated", handleLegacy);
    socket.on("version-created", handleLegacy);
    socket.on("document-deleted", handleLegacy);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      socket.off("data-sync", handleDataSync);
      socket.off("document-updated", handleLegacy);
      socket.off("download-permission-updated", handleLegacy);
      socket.off("version-created", handleLegacy);
      socket.off("document-deleted", handleLegacy);
    };
  }, [scopesKey]);
}
