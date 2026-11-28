import React from "react";
import { GraduationCap, Video } from "lucide-react";

export const buildPeriodTimes = (periods = 6) =>
  Object.fromEntries(
    Array.from({ length: Math.max(1, Number(periods) || 6) }, (_, index) => {
      const start = 8 * 60 + 30 + index * 50;
      const end = start + 45;
      const format = (minutes) =>
        `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
      return [String(index + 1), { start: format(start), end: format(end) }];
    }),
  );

export const defaultOnlineSettings = (periods = 6) => ({
  provider: "google-meet",
  organizerEmail: "",
  schoolEmailDomain: "",
  reminderMinutes: 10,
  periodTimes: buildPeriodTimes(periods),
});

export function DeliveryModeSwitch({ value, onChange, compact = false }) {
  return (
    <div
      className={`delivery-mode-switch ${compact ? "compact" : ""}`}
      aria-label="Scheduling delivery mode"
    >
      <button
        className={value === "physical" ? "active" : ""}
        onClick={() => onChange("physical")}
        type="button"
      >
        <GraduationCap size={15} /> Physical
      </button>
      <button
        className={value === "online" ? "active" : ""}
        onClick={() => onChange("online")}
        type="button"
      >
        <Video size={15} /> Online
      </button>
    </div>
  );
}
