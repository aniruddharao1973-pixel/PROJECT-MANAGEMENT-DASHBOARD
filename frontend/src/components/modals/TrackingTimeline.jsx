// src/components/modals/TrackingTimeline.jsx
import React, { useMemo, useState } from "react";
import { formatDate } from "../../utils/formatDate";
import {
  CheckCircle2,
  XCircle,
  Clock,
  Upload,
  FileSignature,
  User,
  Calendar,
  ChevronDown,
  ChevronRight,
  Activity,
} from "lucide-react";

const TrackingTimeline = ({ document: doc, timeline = [], version = null }) => {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isCustomer = ["customer", "collaborator"].includes(user?.role);

  const [expandedIds, setExpandedIds] = useState({});

  const toggleDetails = (id) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const visibleItems = useMemo(() => {
    const list = Array.isArray(timeline) ? timeline : [];
    return list.filter((item) => !(isCustomer && item.item_type === "approval"));
  }, [timeline, isCustomer]);

  // Determine lifecycle stepper state
  const stepperState = useMemo(() => {
    const hasApproved = visibleItems.some(
      (i) => i.item_type === "approval" && i.approval_action === "approved",
    );
    const hasRejected = visibleItems.some(
      (i) => i.item_type === "approval" && i.approval_action === "rejected",
    );
    const hasSubmitted = visibleItems.some(
      (i) => i.item_type === "approval" && i.approval_action === "submitted",
    );

    const status = doc?.review_status;
    const isPublished =
      hasApproved || status === "approved" || (!hasRejected && !hasSubmitted && status !== "pending");

    return {
      uploaded: visibleItems.length > 0,
      inReview: hasSubmitted || status === "pending",
      rejected: hasRejected || status === "rejected",
      published: isPublished,
    };
  }, [visibleItems, doc?.review_status]);

  if (visibleItems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center mb-3">
          <Activity className="w-5 h-5 text-slate-400" />
        </div>
        <p className="text-[15px] font-semibold text-slate-900">
          No tracking history available
        </p>
        <p className="text-[13px] text-slate-500 mt-1">
          Activity events for this version will appear here once recorded.
        </p>
      </div>
    );
  }

  const latestEventTime = visibleItems[visibleItems.length - 1]?.event_time;

  return (
    <div className="space-y-6">
      {/* Top Meta Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          {version && (
            <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-[12px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
              Version {version.version_number}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-600">
            <Activity className="w-4 h-4 text-slate-400" />
            Activity Tracking
          </span>
        </div>

        {latestEventTime && (
          <span className="inline-flex items-center gap-1.5 text-[13px] text-slate-500">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            {formatDate(latestEventTime)}
          </span>
        )}
      </div>

      {/* Horizontal Lifecycle Stepper */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
        <div className="flex items-center justify-between gap-4">
          {/* Step 1: Uploaded */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center">
              <Upload className="w-4 h-4 text-emerald-600" />
            </div>
            <div>
              <p className="text-[13px] font-semibold text-slate-900">
                Uploaded
              </p>
              <p className="text-[11px] text-slate-500">File ready</p>
            </div>
          </div>

          {/* Connector */}
          <div className="flex-1 h-0.5 bg-slate-200 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full ${
                stepperState.rejected
                  ? "bg-rose-500 w-full"
                  : stepperState.published
                    ? "bg-emerald-500 w-full"
                    : "bg-indigo-500 w-1/2"
              }`}
            />
          </div>

          {/* Step 2: Final State */}
          <div className="flex items-center gap-3 shrink-0">
            <div
              className={`w-9 h-9 rounded-lg border flex items-center justify-center ${
                stepperState.rejected
                  ? "bg-rose-50 border-rose-200"
                  : stepperState.published
                    ? "bg-emerald-50 border-emerald-200"
                    : "bg-amber-50 border-amber-200"
              }`}
            >
              {stepperState.rejected ? (
                <XCircle className="w-4 h-4 text-rose-600" />
              ) : stepperState.published ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              ) : (
                <Clock className="w-4 h-4 text-amber-600" />
              )}
            </div>
            <div>
              <p className="text-[13px] font-semibold text-slate-900">
                {stepperState.rejected
                  ? "Rejected"
                  : stepperState.published
                    ? "Published"
                    : "In Review"}
              </p>
              <p className="text-[11px] text-slate-500">
                {stepperState.rejected
                  ? "Needs re-upload"
                  : stepperState.published
                    ? "Live"
                    : "Pending approval"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Vertical Activity Feed */}
      <div className="relative pl-6 space-y-4">
        {/* Vertical rail */}
        <div className="absolute left-[11px] top-3 bottom-3 w-px bg-slate-200" />

        {visibleItems.map((item, idx) => {
          const itemKey = item.id || `${item.item_type}-${item.version_number}-${idx}`;
          const isVersion = item.item_type === "version";
          const isLatest =
            isVersion && Number(doc?.current_version) === Number(item.version_number);
          const isExpanded = !!expandedIds[itemKey];

          let badge = {
            label: "Published",
            cls: "bg-emerald-50 text-emerald-700 border-emerald-200",
            dot: "bg-emerald-500",
            Icon: CheckCircle2,
          };

          if (isVersion && item.is_signed) {
            badge = {
              label: "Signed",
              cls: "bg-indigo-50 text-indigo-700 border-indigo-200",
              dot: "bg-indigo-500",
              Icon: FileSignature,
            };
          } else if (!isVersion) {
            if (item.approval_action === "approved") {
              badge = {
                label: "Approved",
                cls: "bg-emerald-50 text-emerald-700 border-emerald-200",
                dot: "bg-emerald-500",
                Icon: CheckCircle2,
              };
            } else if (item.approval_action === "rejected") {
              badge = {
                label: "Rejected",
                cls: "bg-rose-50 text-rose-700 border-rose-200",
                dot: "bg-rose-500",
                Icon: XCircle,
              };
            } else {
              badge = {
                label: "Sent for Review",
                cls: "bg-amber-50 text-amber-700 border-amber-200",
                dot: "bg-amber-500",
                Icon: Clock,
              };
            }
          }

          const BadgeIcon = badge.Icon;

          return (
            <div key={itemKey} className="relative">
              {/* Timeline dot */}
              <span
                className={`absolute -left-6 top-4 w-3 h-3 rounded-full ring-4 ring-white ${badge.dot}`}
              />

              {/* Event Card */}
              <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[12px] font-semibold border ${badge.cls}`}
                    >
                      <BadgeIcon className="w-3.5 h-3.5" />
                      {badge.label}
                    </span>

                    {item.version_number != null && (
                      <span className="text-[12px] font-semibold text-slate-600">
                        v{item.version_number}
                      </span>
                    )}

                    {isLatest && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Current
                      </span>
                    )}
                  </div>

                  <span className="inline-flex items-center gap-1 text-[12px] text-slate-500">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    {formatDate(item.event_time)}
                  </span>
                </div>

                {/* Actor & Comment */}
                <div className="flex items-center gap-2 text-[13px] text-slate-700">
                  <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="font-medium">
                    {item.actor_name || item.signed_by_name || "System"}
                  </span>
                </div>

                {(item.approval_comment || item.upload_comment || item.notes) && (
                  <p className="text-[13px] text-slate-600 bg-slate-50 border border-slate-100 rounded-lg px-3 py-2">
                    {item.approval_comment || item.upload_comment || item.notes}
                  </p>
                )}

                {/* Expandable Technical Details */}
                <div className="pt-1 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => toggleDetails(itemKey)}
                    className="inline-flex items-center gap-1 text-[12px] font-medium text-slate-500 hover:text-slate-800 transition-colors"
                  >
                    {isExpanded ? (
                      <ChevronDown className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5" />
                    )}
                    Technical details
                  </button>

                  {isExpanded && (
                    <div className="mt-2 p-3 rounded-lg bg-slate-50 border border-slate-200/80 text-[12px] text-slate-600 grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <span className="text-slate-400">Event Type: </span>
                        <span className="font-medium text-slate-800">
                          {item.item_type}
                        </span>
                      </div>
                      {item.filename && (
                        <div className="truncate">
                          <span className="text-slate-400">File: </span>
                          <span className="font-medium text-slate-800">
                            {item.filename}
                          </span>
                        </div>
                      )}
                      {item.signature_type && (
                        <div>
                          <span className="text-slate-400">Signature: </span>
                          <span className="font-medium text-slate-800 capitalize">
                            {item.signature_type}
                          </span>
                        </div>
                      )}
                      <div>
                        <span className="text-slate-400">Timestamp: </span>
                        <span className="font-medium text-slate-800">
                          {item.event_time
                            ? new Date(item.event_time).toLocaleString()
                            : "—"}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TrackingTimeline;
