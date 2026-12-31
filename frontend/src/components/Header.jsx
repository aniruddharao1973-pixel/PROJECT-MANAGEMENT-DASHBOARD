// src/components/Header.jsx
import React, { useEffect, useRef, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { toast } from "react-toastify";
import {
  Menu,
  LogOut,
  Bell,
  ChevronDown,
  X,
  CheckCheck,
  User,
  Upload,
  CheckCircle2,
  XCircle,
  Clock,
  Activity,
} from "lucide-react";
import { useAutoSync } from "../socket/AutoRefreshSocket";
import {
  socket,
  onNotification,
  disconnectSocket,
  attachNotificationAutoJoin,
  ensureSocketConnected,
} from "../socket";
import useAxios from "../api/axios";
import { useNavigate } from "react-router-dom";
import Breadcrumb from "./Breadcrumb";
import { useBreadcrumb } from "../context/BreadcrumbContext";
import BaseModal from "./modals/BaseModal";

const Header = ({ setSidebarOpen }) => {
  const { user, logout, token } = useAuth();
  const { items: breadcrumbItems } = useBreadcrumb();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifTab, setNotifTab] = useState("all"); // "all" | "unread"
  const [open, setOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  const dropdownRef = useRef(null);
  const accountRef = useRef(null);
  const navigate = useNavigate();
  const api = useAxios();

  const notificationAudioRef = useRef(null);
  const hasUserInteractedRef = useRef(false);
  const isInitialLoadRef = useRef(true);
  const notificationKeysRef = useRef(new Set());

  const playNotificationSound = () => {
    if (!hasUserInteractedRef.current) return;
    if (!notificationAudioRef.current) return;
    try {
      const audio = notificationAudioRef.current;
      audio.pause();
      audio.currentTime = 0;
      audio.play().catch(() => { });
    } catch {
      // ignore audio errors
    }
  };

  const handleLogout = () => {
    setAccountOpen(false);
    setLogoutModalOpen(true);
  };

  const confirmLogout = () => {
    setLogoutModalOpen(false);
    try {
      disconnectSocket();
    } catch {
      // ignore
    }
    notificationKeysRef.current = new Set();
    setNotifications([]);
    setUnreadCount(0);
    isInitialLoadRef.current = true;
    logout();
    toast.info("Signed out successfully");
  };

  const notificationKey = (n) => {
    return `${n.notification_type ?? ""}|${n.entity_type ?? ""}|${n.entity_id ?? ""}|${n.created_at ?? ""}`;
  };

  const fetchNotifications = async () => {
    try {
      const res = await api.get("/notifications");
      const data = Array.isArray(res.data) ? res.data : [];

      const set = new Set();
      for (const n of data) {
        set.add(notificationKey(n));
      }
      notificationKeysRef.current = set;

      setNotifications(data);
      setUnreadCount(data.filter((n) => !n.is_read).length);

      setTimeout(() => {
        isInitialLoadRef.current = false;
      }, 0);
    } catch (err) {
      console.error("Failed to load notifications", err);
      setNotifications([]);
      setUnreadCount(0);
      isInitialLoadRef.current = false;
    }
  };

  useAutoSync(["documents", "folders", "projects", "recycle-bin"], () => {
    if (user?.id) fetchNotifications();
  });

  const getNotificationTooltip = (n) => {
    if (n.entity_type === "document") {
      switch (n.notification_type) {
        case "approved":
          return "Document approved — click to open";
        case "rejected":
          return "Document rejected — click to view details";
        case "review_required":
          return "Document requires review — click to review";
        case "uploaded":
          return "New document uploaded — click to open";
        default:
          return "Document notification";
      }
    }
    return "Notification";
  };

  const handleNotificationClick = (n) => {
    try {
      if (n.target_url) {
        let finalUrl = n.target_url;
        if (
          n.entity_type === "document" &&
          n.entity_id &&
          !finalUrl.includes("?doc=")
        ) {
          finalUrl = `${finalUrl}?doc=${n.entity_id}`;
        }
        setOpen(false);
        navigate(finalUrl);
      } else if (n.entity_type === "document" && n.entity_id) {
        setOpen(false);
        const fallbackUrl =
          n.notification_type === "review_required" &&
            (user.role === "admin" || user.role === "techsales")
            ? `/reviews/${n.entity_id}`
            : `/documents/${n.entity_id}?doc=${n.entity_id}`;
        navigate(fallbackUrl);
      } else {
        setOpen(false);
      }
    } catch (navErr) {
      console.warn("Navigation error on notification click:", navErr);
    }

    if (!n.is_read && n.id && !String(n.id).startsWith("rt-")) {
      api
        .patch(`/notifications/${n.id}/read`)
        .then(() => {
          setNotifications((prev) =>
            prev.map((x) => (x.id === n.id ? { ...x, is_read: true } : x)),
          );
          setUnreadCount((c) => Math.max(0, c - 1));
        })
        .catch((e) => {
          console.warn("Failed to mark notification read", e);
        });
    }
  };

  const dismissNotification = async (notificationId) => {
    if (!notificationId) return;
    try {
      await api.patch(`/notifications/${notificationId}/dismiss`);
      const wasUnread = notifications.find(
        (n) => n.id === notificationId && !n.is_read,
      );
      setNotifications((prev) => prev.filter((n) => n.id !== notificationId));
      if (wasUnread) {
        setUnreadCount((count) => Math.max(0, count - 1));
      }
    } catch (err) {
      console.error("Failed to dismiss notification", err);
    }
  };

  const markAllAsRead = async () => {
    const unread = notifications.filter((n) => !n.is_read);
    if (unread.length === 0) return;

    try {
      await Promise.all(
        unread.map((n) => api.patch(`/notifications/${n.id}/read`)),
      );
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error("Failed to mark notifications read", err);
    }
  };

  useEffect(() => {
    if (user?.id) {
      fetchNotifications();
    }
  }, [user?.id]);

  useEffect(() => {
    const audio = new Audio(
      `${import.meta.env.BASE_URL}sounds/notification.wav`,
    );
    audio.volume = 0.4;
    audio.preload = "auto";
    notificationAudioRef.current = audio;
  }, []);

  useEffect(() => {
    if (!user?.id) return;

    const handler = (payload) => {
      try {
        const enriched = {
          id: payload.id || `rt-${Date.now()}`,
          message: payload.message,
          notification_type: payload.notification_type ?? "system",
          entity_type: payload.entity_type ?? null,
          entity_id: payload.entity_id ?? null,
          target_url: payload.target_url ?? null,
          is_read: false,
          created_at: payload.createdAt || new Date().toISOString(),
        };

        const key = notificationKey(enriched);
        if (notificationKeysRef.current.has(key)) return;

        notificationKeysRef.current.add(key);
        setNotifications((prev) => [enriched, ...prev]);
        setUnreadCount((c) => c + 1);

        if (!isInitialLoadRef.current) {
          playNotificationSound();
        }
      } catch (e) {
        console.error("Notification handler error:", e);
      }
    };

    onNotification(handler);
    const onConnect = () => fetchNotifications();
    socket.on("connect", onConnect);

    return () => {
      socket.off("connect", onConnect);
      socket.off("notification:new");
    };
  }, [user?.id]);

  useEffect(() => {
    const handlePointerDown = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, []);

  useEffect(() => {
    const unlockAudio = async () => {
      if (!notificationAudioRef.current) return;
      try {
        const audio = notificationAudioRef.current;
        await audio.play();
        audio.pause();
        audio.currentTime = 0;
        hasUserInteractedRef.current = true;
      } catch {
        // ignore
      }
      document.removeEventListener("click", unlockAudio);
      document.removeEventListener("keydown", unlockAudio);
    };

    document.addEventListener("click", unlockAudio, { once: true });
    document.addEventListener("keydown", unlockAudio, { once: true });
    return () => {
      document.removeEventListener("click", unlockAudio);
      document.removeEventListener("keydown", unlockAudio);
    };
  }, []);

  useEffect(() => {
    if (user) return;
    try {
      disconnectSocket();
    } catch {
      // ignore
    }
    notificationKeysRef.current = new Set();
    setNotifications([]);
    setUnreadCount(0);
    isInitialLoadRef.current = true;
  }, [user]);

  useEffect(() => {
    if (!user?.id || !token) return;
    ensureSocketConnected(token);
    attachNotificationAutoJoin(user);

    return () => {
      socket.off("connect");
      socket.off("connect_error");
    };
  }, [user?.id, token]);

  const roleLabel =
    user?.role === "admin"
      ? "Administrator"
      : user?.role === "techsales"
        ? "Tech Sales"
        : user?.role === "customer"
          ? "Customer"
          : user?.role === "collaborator"
            ? "Collaborator"
            : user?.role === "department"
              ? "Department"
              : "Member";

  return (
    <header className="w-full h-[68px] sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/90 shrink-0">
      <div className="h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* LEFT: Mobile Menu + Breadcrumbs / Workspace Title */}
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={() => {
              if (typeof setSidebarOpen === "function") {
                setSidebarOpen(true);
              }
            }}
            aria-label="Open menu"
            className="inline-flex xl:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="min-w-0 flex-1">
            {breadcrumbItems.length > 0 ? (
              <Breadcrumb items={breadcrumbItems} />
            ) : (
              <div className="flex items-center gap-2.5">
                <h1 className="text-[17px] font-bold text-slate-900 tracking-[-0.02em]">
                  Kestrel<span className="text-indigo-600">Hub</span>
                </h1>
                <span className="hidden sm:inline text-slate-300 font-light">
                  /
                </span>
                <span className="hidden sm:inline text-[13.5px] font-medium text-slate-500">
                  Workspace Overview
                </span>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: Activity Shortcut + Notifications + Account */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {(user?.role === "admin" || user?.role === "techsales") && (
            <button
              type="button"
              onClick={() => navigate("/admin/activity-log")}
              title="Activity Log"
              aria-label="Activity Log"
              className="h-10 w-10 rounded-xl bg-white hover:bg-slate-100 text-slate-500 hover:text-slate-900 border border-slate-200/90 flex items-center justify-center transition-colors shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
            >
              <Activity className="w-[18px] h-[18px]" />
            </button>
          )}

          {/* Notifications Bell */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                setOpen((v) => !v);
                setAccountOpen(false);
              }}
              aria-expanded={open}
              aria-haspopup="dialog"
              aria-label="Notifications"
              className="relative h-10 w-10 rounded-xl bg-white hover:bg-slate-100 text-slate-600 hover:text-slate-900 border border-slate-200/90 flex items-center justify-center transition-colors shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
            >
              <Bell className="w-[18px] h-[18px]" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[11px] font-semibold flex items-center justify-center border-2 border-white">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>

            {open && (
              <div
                className="absolute right-0 mt-2.5 z-50 w-[410px] max-w-[calc(100vw-2rem)] bg-white rounded-2xl shadow-2xl shadow-slate-900/12 border border-slate-200 overflow-hidden"
                onPointerDown={(e) => e.stopPropagation()}
                role="dialog"
                aria-label="Notifications panel"
              >
                {/* Header */}
                <div className="px-5 pt-4 pb-3 border-b border-slate-200 bg-white space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-[15.5px] font-semibold text-slate-900">
                        Notifications
                      </span>
                      {unreadCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                          {unreadCount} unread
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllAsRead}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[12px] font-medium text-indigo-600 hover:bg-indigo-50 transition-colors"
                        >
                          <CheckCheck className="w-3.5 h-3.5" />
                          Mark all read
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setOpen(false)}
                        className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                        aria-label="Close notifications"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* All / Unread Tabs */}
                  <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100">
                    <button
                      type="button"
                      onClick={() => setNotifTab("all")}
                      className={`flex-1 py-1.5 rounded-md text-[12.5px] font-semibold transition-all ${notifTab === "all"
                        ? "bg-white text-slate-900 shadow-xs"
                        : "text-slate-500 hover:text-slate-800"
                        }`}
                    >
                      All ({notifications.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setNotifTab("unread")}
                      className={`flex-1 py-1.5 rounded-md text-[12.5px] font-semibold transition-all ${notifTab === "unread"
                        ? "bg-white text-slate-900 shadow-xs"
                        : "text-slate-500 hover:text-slate-800"
                        }`}
                    >
                      Unread ({unreadCount})
                    </button>
                  </div>
                </div>

                {/* Notification List */}
                <div className="max-h-[380px] overflow-y-auto divide-y divide-slate-100">
                  {(() => {
                    const visible =
                      notifTab === "unread"
                        ? notifications.filter((n) => !n.is_read)
                        : notifications;

                    if (visible.length === 0) {
                      return (
                        <div className="px-6 py-12 text-center">
                          <div className="w-11 h-11 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center mx-auto mb-3">
                            <Bell className="w-5 h-5 text-slate-400" />
                          </div>
                          <p className="text-[14.5px] font-semibold text-slate-800">
                            {notifTab === "unread"
                              ? "No unread notifications"
                              : "You're all caught up"}
                          </p>
                          <p className="text-[13px] text-slate-500 mt-1">
                            New uploads, approvals, and updates will appear here.
                          </p>
                        </div>
                      );
                    }

                    return visible.map((n, i) => {
                      const typeMeta = {
                        uploaded: {
                          icon: Upload,
                          bg: "bg-indigo-50 text-indigo-600 border-indigo-100",
                        },
                        approved: {
                          icon: CheckCircle2,
                          bg: "bg-emerald-50 text-emerald-600 border-emerald-100",
                        },
                        rejected: {
                          icon: XCircle,
                          bg: "bg-rose-50 text-rose-600 border-rose-100",
                        },
                        review_required: {
                          icon: Clock,
                          bg: "bg-amber-50 text-amber-600 border-amber-100",
                        },
                      }[n.notification_type] || {
                        icon: Bell,
                        bg: "bg-slate-100 text-slate-600 border-slate-200",
                      };

                      const TypeIcon = typeMeta.icon;

                      return (
                        <div
                          key={n.id || i}
                          className={`group relative px-4 py-3.5 flex items-start gap-3 transition-colors ${n.is_read
                            ? "bg-white hover:bg-slate-50"
                            : "bg-indigo-50/35 hover:bg-indigo-50/60"
                            }`}
                        >
                          <div
                            className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 ${typeMeta.bg}`}
                          >
                            <TypeIcon className="w-4 h-4" />
                          </div>

                          <div
                            className="flex-1 min-w-0 cursor-pointer pr-6"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleNotificationClick(n);
                            }}
                            title={getNotificationTooltip(n)}
                          >
                            <div className="flex items-center gap-1.5">
                              {!n.is_read && (
                                <span className="w-2 h-2 rounded-full bg-indigo-600 shrink-0" />
                              )}
                              <p className="text-[13.5px] text-slate-800 leading-snug font-medium break-words">
                                {n.message}
                              </p>
                            </div>
                            <p className="text-[12px] text-slate-500 mt-1">
                              {n.created_at
                                ? new Date(n.created_at).toLocaleString(
                                  "en-US",
                                  {
                                    month: "short",
                                    day: "numeric",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  },
                                )
                                : "Just now"}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              dismissNotification(n.id);
                            }}
                            className="opacity-0 group-hover:opacity-100 absolute top-3 right-3 p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all"
                            title="Dismiss"
                            aria-label="Dismiss notification"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    });
                  })()}
                </div>

                {/* Footer */}
                {(user?.role === "admin" || user?.role === "techsales") && (
                  <div className="px-4 py-2.5 border-t border-slate-200 bg-slate-50 flex items-center justify-center">
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        navigate("/admin/activity-log");
                      }}
                      className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-indigo-600 hover:text-indigo-800 transition-colors"
                    >
                      <Activity className="w-3.5 h-3.5" />
                      View full Activity Log
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="hidden sm:block h-6 w-px bg-slate-200 mx-0.5" />

          {/* Account Dropdown */}
          <div className="relative" ref={accountRef}>
            <button
              type="button"
              onClick={() => {
                setAccountOpen((v) => !v);
                setOpen(false);
              }}
              className="flex items-center gap-2.5 h-10 pl-2 pr-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-200/90 transition-colors shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
              aria-expanded={accountOpen}
              aria-haspopup="menu"
            >
              <div className="h-7 w-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-semibold text-xs shadow-xs">
                {user?.name ? user.name[0]?.toUpperCase() : "U"}
              </div>
              <div className="hidden sm:flex flex-col items-start text-left">
                <span className="text-[13px] font-semibold text-slate-900 leading-tight whitespace-nowrap">
                  {user?.name || "User"}
                </span>
                <span className="text-[11px] text-slate-500 leading-tight whitespace-nowrap">
                  {roleLabel}
                </span>
              </div>
              <ChevronDown className="w-4 h-4 text-slate-400" />
            </button>

            {accountOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2.5 min-w-[290px] max-w-[380px] w-max bg-white rounded-2xl shadow-2xl shadow-slate-900/12 border border-slate-200/90 ring-1 ring-slate-900/[0.03] overflow-hidden z-50"
              >
                {/* Profile Header */}
                <div className="px-4 py-4 bg-slate-50/70 border-b border-slate-100">
                  <div className="flex items-center gap-3.5">
                    <div className="relative shrink-0">
                      <div className="h-11 w-11 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-semibold text-[15px] shadow-sm">
                        {user?.name ? user.name[0]?.toUpperCase() : "U"}
                      </div>
                      <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-[14.5px] font-semibold text-slate-900 whitespace-nowrap">
                          {user?.name || "User"}
                        </p>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100 whitespace-nowrap">
                          {roleLabel}
                        </span>
                      </div>
                      <p className="text-[12.5px] text-slate-500 mt-0.5 break-all">
                        {user?.email || roleLabel}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="p-2">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="group w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[13.5px] font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="w-7 h-7 rounded-lg bg-rose-50 group-hover:bg-rose-100 flex items-center justify-center transition-colors">
                        <LogOut className="w-3.5 h-3.5 text-rose-600" />
                      </span>
                      Sign out
                    </span>
                    <span className="text-[11px] font-medium text-rose-400">
                      End session
                    </span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Sign Out Confirmation Modal */}
      <BaseModal
        open={logoutModalOpen}
        onClose={() => setLogoutModalOpen(false)}
        maxWidth="sm:max-w-md"
        hideHeader
      >
        <div className="space-y-6">
          <div className="flex items-start gap-4">
            <div className="h-11 w-11 rounded-xl bg-rose-50 text-rose-600 border border-rose-100 flex items-center justify-center shrink-0">
              <LogOut className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-[19px] font-semibold text-slate-900 tracking-tight leading-snug">
                Sign out of PM Workspace?
              </h3>
              <p className="text-[15px] text-slate-600 mt-1.5 leading-relaxed">
                You will be signed out of{" "}
                <span className="font-medium text-slate-800">
                  {user?.email || user?.name || "your account"}
                </span>{" "}
                and will need to sign in again to access your projects.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setLogoutModalOpen(false)}
              className="btn-secondary h-10 px-4"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={confirmLogout}
              className="btn-danger h-10 px-5"
            >
              <LogOut className="w-4 h-4" />
              Sign out
            </button>
          </div>
        </div>
      </BaseModal>
    </header>
  );
};

export default Header;
