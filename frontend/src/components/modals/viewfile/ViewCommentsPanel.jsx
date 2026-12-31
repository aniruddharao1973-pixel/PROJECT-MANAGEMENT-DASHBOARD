// src/components/modals/viewfile/ViewCommentsPanel.jsx
import React, { useEffect, useRef, useState } from "react";
import { socket, joinDocumentRoom, leaveDocumentRoom } from "../../../socket";
import { useDocumentsApi } from "../../../api/documentsApi";
import { Send, Loader2, MessageSquare } from "lucide-react";

const ViewCommentsPanel = ({ file, user, pushToast }) => {
  const documentId = file.document_id || file.id;
  const { getComments, addComment } = useDocumentsApi();

  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const [typingUsers, setTypingUsers] = useState({});
  const typingTimeouts = useRef({});
  const commentsEndRef = useRef(null);
  const textareaRef = useRef(null);

  const token = localStorage.getItem("token");

  // Auto-scroll to bottom on new comments
  useEffect(() => {
    commentsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [comments]);

  // Load comments + join room
  useEffect(() => {
    if (!documentId) return;

    joinDocumentRoom(documentId, user, token);

    (async () => {
      setLoading(true);
      try {
        const res = await getComments(documentId);
        setComments(res.data || []);
      } catch {
        pushToast("Failed to load comments", "error");
      } finally {
        setLoading(false);
      }
    })();

    const onNewComment = (c) => {
      setComments((prev) => {
        if (prev.some((x) => x.id === c.id)) return prev;
        return [...prev, c];
      });
    };

    const onTyping = (payload) => {
      if (payload.userId === user.id) return;

      setTypingUsers((t) => ({ ...t, [payload.userId]: payload.name }));

      if (typingTimeouts.current[payload.userId]) {
        clearTimeout(typingTimeouts.current[payload.userId]);
      }

      typingTimeouts.current[payload.userId] = setTimeout(() => {
        setTypingUsers((t) => {
          const updated = { ...t };
          delete updated[payload.userId];
          return updated;
        });
      }, 1500);
    };

    socket.on("new_comment", onNewComment);
    socket.on("typing", onTyping);

    return () => {
      leaveDocumentRoom(documentId, user);
      socket.off("new_comment", onNewComment);
      socket.off("typing", onTyping);
    };
  }, [documentId]);

  const emitTyping = () => {
    socket.emit("typing", { documentId, userId: user.id, name: user.name });
  };

  const handleSend = async () => {
    if (!message.trim() || sending) return;

    setSending(true);
    try {
      const res = await addComment(documentId, message.trim());

      setComments((prev) => {
        if (prev.some((x) => x.id === res.data.id)) return prev;
        return [...prev, res.data];
      });

      setMessage("");
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
      }
    } catch {
      pushToast("Failed to send comment", "error");
    } finally {
      setSending(false);
    }
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;

    if (diff < 60000) return "Just now";
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) {
      return date.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      });
    }
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-hidden bg-white">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between bg-white shrink-0">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-slate-500" />
          <h3 className="text-[14px] font-semibold text-slate-900">Comments</h3>
        </div>
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
          {comments.length}
        </span>
      </div>

      {/* Typing indicator */}
      {Object.values(typingUsers).length > 0 && (
        <div className="px-4 py-2 bg-indigo-50/60 border-b border-indigo-100 shrink-0">
          <div className="flex items-center gap-2 text-[12px] text-indigo-700 font-medium">
            <span className="flex gap-1">
              <span
                className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce"
                style={{ animationDelay: "0ms" }}
              />
              <span
                className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce"
                style={{ animationDelay: "150ms" }}
              />
              <span
                className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce"
                style={{ animationDelay: "300ms" }}
              />
            </span>
            <span>{Object.values(typingUsers).join(", ")} typing…</span>
          </div>
        </div>
      )}

      {/* Comments Feed */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-slate-50/60">
        {loading ? (
          <div className="space-y-3 animate-pulse">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-14 bg-slate-200/60 rounded-xl" />
            ))}
          </div>
        ) : comments.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-4 py-10">
            <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 shadow-sm flex items-center justify-center mb-3">
              <MessageSquare className="w-5 h-5 text-slate-400" />
            </div>
            <h4 className="text-[14px] font-semibold text-slate-900">
              No comments yet
            </h4>
            <p className="text-[13px] text-slate-500 mt-1">
              Start a discussion about this document.
            </p>
          </div>
        ) : (
          comments.map((c, idx) => {
            const mine = c.user_id === user.id;
            const showHeader =
              idx === 0 || comments[idx - 1].user_id !== c.user_id;
            const displayName = mine ? "You" : c.user_name || "User";
            const initial = (mine ? user.name : c.user_name)?.[0]?.toUpperCase() || "?";

            return (
              <div
                key={c.id}
                className={`flex gap-2.5 ${mine ? "flex-row-reverse" : "flex-row"}`}
              >
                {/* Avatar */}
                <div className="shrink-0 mt-0.5">
                  {showHeader ? (
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-semibold ${
                        mine
                          ? "bg-indigo-100 text-indigo-700 border border-indigo-200"
                          : "bg-slate-200 text-slate-700 border border-slate-300/70"
                      }`}
                    >
                      {initial}
                    </div>
                  ) : (
                    <div className="w-7" />
                  )}
                </div>

                {/* Bubble */}
                <div
                  className={`flex-1 max-w-[82%] flex flex-col ${
                    mine ? "items-end" : "items-start"
                  }`}
                >
                  {showHeader && (
                    <div
                      className={`flex items-center gap-2 mb-1 ${
                        mine ? "flex-row-reverse" : "flex-row"
                      }`}
                    >
                      <span className="text-[12px] font-semibold text-slate-700">
                        {displayName}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {formatTime(c.created_at)}
                      </span>
                    </div>
                  )}

                  <div
                    className={`px-3.5 py-2.5 text-[13.5px] leading-relaxed whitespace-pre-wrap break-words ${
                      mine
                        ? "bg-indigo-600 text-white rounded-2xl rounded-tr-sm shadow-sm"
                        : "bg-white border border-slate-200 text-slate-800 rounded-2xl rounded-tl-sm shadow-xs"
                    }`}
                  >
                    {c.message}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={commentsEndRef} />
      </div>

      {/* Composer */}
      <div className="p-3.5 border-t border-slate-200 bg-white shrink-0">
        <div className="flex items-end gap-2 rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 focus-within:bg-white focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/15 transition-all">
          <textarea
            ref={textareaRef}
            className="flex-1 bg-transparent resize-none focus:outline-none text-[13.5px] text-slate-800 placeholder:text-slate-400 leading-relaxed max-h-28 py-0.5"
            placeholder="Write a comment..."
            value={message}
            rows={1}
            onChange={(e) => {
              setMessage(e.target.value);
              emitTyping();
              e.target.style.height = "auto";
              e.target.style.height = Math.min(e.target.scrollHeight, 112) + "px";
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            data-gramm="false"
            data-gramm_editor="false"
            data-enable-grammarly="false"
            autoCorrect="off"
            autoComplete="off"
            spellCheck="false"
          />

          <button
            type="button"
            onClick={handleSend}
            disabled={sending || !message.trim()}
            aria-label="Send comment"
            className={`shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
              !sending && message.trim()
                ? "bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs"
                : "bg-slate-200/80 text-slate-400 cursor-not-allowed"
            }`}
          >
            {sending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>
        </div>

        <p className="text-[11px] text-slate-400 mt-1.5 px-1">
          Press <kbd className="font-medium text-slate-500">Enter</kbd> to send ·{" "}
          <kbd className="font-medium text-slate-500">Shift + Enter</kbd> for new line
        </p>
      </div>
    </div>
  );
};

export default ViewCommentsPanel;
