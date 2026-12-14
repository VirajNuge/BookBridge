"use client";
import React from "react";

interface TrackingEntry {
  status: string;
  timestamp: string | Date;
  note: string;
}

interface Props {
  trackingHistory: TrackingEntry[];
  currentStatus: string;
}

const TRACKING_STEPS = ["order_placed", "picked_up", "in_transit", "out_for_delivery", "delivered"];
const STEP_LABELS: Record<string, string> = {
  order_placed: "Order Placed",
  picked_up: "Picked Up",
  in_transit: "In Transit",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
};

const TrackingTimeline: React.FC<Props> = ({ trackingHistory, currentStatus }) => {
  const currentIndex = TRACKING_STEPS.indexOf(currentStatus);
  const historyMap = new Map(trackingHistory.map((h) => [h.status, h]));

  return (
    <div className="flex flex-col gap-0">
      <h3 className="font-monument-black text-purple text-lg mb-4">Delivery Tracking</h3>
      {TRACKING_STEPS.map((step, i) => {
        const isDone = i < currentIndex;
        const isCurrent = i === currentIndex;
        const entry = historyMap.get(step);
        return (
          <div key={step} className="flex gap-4">
            <div className="flex flex-col items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-monument-black flex-shrink-0 ${
                  isDone ? "bg-green-500 text-white" : isCurrent ? "bg-purple text-white" : "bg-gray-200 text-gray-400"
                }`}
              >
                {isDone ? "✓" : i + 1}
              </div>
              {i < TRACKING_STEPS.length - 1 && (
                <div className={`w-0.5 h-8 ${isDone ? "bg-green-500" : "bg-gray-200"}`} />
              )}
            </div>
            <div className="pb-4">
              <p className={`font-monument-black text-sm ${isDone ? "text-green-600" : isCurrent ? "text-purple" : "text-gray-400"}`}>
                {STEP_LABELS[step]}
              </p>
              {entry && (
                <p className="font-monument text-text-secondary text-xs mt-0.5">
                  {new Date(entry.timestamp).toLocaleString()}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default TrackingTimeline;