import React, { useEffect, useMemo, useState } from "react";
import {
  BellRing,
  BookOpenCheck,
  CalendarDays,
  CheckCircle2,
  Clock3,
  GraduationCap,
  LogOut,
  ShieldCheck,
  Video,
  Wifi,
} from "lucide-react";
import { API_URL, clearStudentSession, getToken } from "./lib/auth";

const dayOrder = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const minutesNow = () => {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
};

const parseMinutes = (value = "") => {
  const [hours, minutes] = value.split(":").map(Number);
  return Number.isFinite(hours) && Number.isFinite(minutes)
    ? hours * 60 + minutes
    : null;
};

const classStatus = (entry, timing, today) => {
  if (entry.status === "cancelled") return "Cancelled";
  if (entry.day !== today) return "Upcoming";
  const start = parseMinutes(timing.start);
  const end = parseMinutes(timing.end);
  const now = minutesNow();
  if (start !== null && end !== null && now >= start && now < end) {
    return "Live";
  }
  if (end !== null && now >= end) return "Completed";
  return "Upcoming";
};

const formatPublishedAt = (value) => {
  if (!value) return "Not published";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recently updated";
  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
};

const greeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

export function StudentPortal() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API_URL}/api/v1/student/me`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok) {
          throw new Error(payload.detail || "Could not load student schedule");
        }
        setData(payload);
      })
      .catch((requestError) => setError(requestError.message));
  }, []);

  const signOut = () => {
    clearStudentSession();
    window.location.assign("/login");
  };

  const calendar = useMemo(() => {
    const entries = data?.entries || [];
    const days = dayOrder.filter((day) =>
      entries.some((entry) => entry.day === day),
    );
    const periods = [...new Set(entries.map((entry) => Number(entry.period)))].sort(
      (a, b) => a - b,
    );
    return { entries, days, periods };
  }, [data]);

  const dashboard = useMemo(() => {
    if (!data) return null;
    const ordered = [...(data.entries || [])].sort((left, right) => {
      const dayDifference = dayOrder.indexOf(left.day) - dayOrder.indexOf(right.day);
      return dayDifference || Number(left.period) - Number(right.period);
    });
    const todayEntries = ordered.filter((entry) => entry.day === data.today);
    const statuses = todayEntries.map((entry) => ({
      entry,
      status: classStatus(
        entry,
        data.periodTimes?.[String(entry.period)] || {},
        data.today,
      ),
    }));
    const activeOrUpcoming = statuses.find(({ status }) =>
      ["Live", "Upcoming"].includes(status),
    );
    const todayIndex = dayOrder.indexOf(data.today);
    const nextWeekly = dayOrder
      .map((_, offset) => dayOrder[(Math.max(todayIndex, -1) + offset + 1) % dayOrder.length])
      .flatMap((day) => ordered.filter((entry) => entry.day === day))
      .at(0);
    const nextEntry = activeOrUpcoming?.entry || nextWeekly || ordered[0] || null;
    const nextTiming = nextEntry
      ? data.periodTimes?.[String(nextEntry.period)] || {}
      : {};
    const nextStatus = nextEntry
      ? classStatus(nextEntry, nextTiming, data.today)
      : "Upcoming";
    return {
      todayEntries,
      statuses,
      nextEntry,
      nextTiming,
      nextStatus,
      completed: statuses.filter(({ status }) => status === "Completed").length,
      remaining: statuses.filter(({ status }) =>
        ["Live", "Upcoming"].includes(status),
      ).length,
    };
  }, [data]);

  if (error) {
    return (
      <div className="portal-state">
        <ShieldCheck size={28} />
        <h1>Student access unavailable</h1>
        <p>{error}</p>
        <button className="secondary-button" onClick={signOut}>
          Back to login
        </button>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="portal-state">
        <div className="brand-mark">
          <CalendarDays size={22} />
        </div>
        <p>Loading your class timetable...</p>
      </div>
    );
  }

  const gridColumns = {
    gridTemplateColumns: `96px repeat(${Math.max(calendar.days.length, 1)}, minmax(150px, 1fr))`,
    minWidth: `${96 + Math.max(calendar.days.length, 1) * 150}px`,
  };
  const firstName = data.student.name.split(" ")[0];
  const initials = data.student.name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("");
  const nextSubstitution = (data.substitutions || []).find(
    (item) =>
      item.day === dashboard.nextEntry?.day &&
      Number(item.period) === Number(dashboard.nextEntry?.period),
  );
  const nextTeacher = nextSubstitution?.substitute || dashboard.nextEntry?.teacher;
  const progress = dashboard.todayEntries.length
    ? Math.round((dashboard.completed / dashboard.todayEntries.length) * 100)
    : 0;

  return (
    <div className="student-shell">
      <header className="student-topbar">
        <div className="student-brand">
          <div className="brand-mark">
            <CalendarDays size={21} />
          </div>
          <div>
            <strong>Schedulo</strong>
            <span>Student timetable</span>
          </div>
        </div>
        <div className="student-profile">
          <span className="student-avatar" aria-hidden="true">{initials}</span>
          <span>
            <strong>{data.student.name}</strong>
            <small>{data.student.className}</small>
          </span>
          <button className="icon-button" onClick={signOut} title="Sign out">
            <LogOut size={17} />
          </button>
        </div>
      </header>

      <main className="student-main student-calendar-page">
        <div className="student-dashboard-heading">
          <div>
            <h1>{greeting()}, {firstName}.</h1>
            <p>
              {new Date().toLocaleDateString("en-IN", {
                weekday: "long",
                day: "numeric",
                month: "long",
              })} · {data.student.className} · {data.school.name}
            </p>
          </div>
          <span className={`student-delivery-state ${data.deliveryMode}`}>
            {data.deliveryMode === "online" ? <Wifi size={13} /> : <GraduationCap size={13} />}
            {data.deliveryMode === "online" ? "Online learning" : "On campus"}
          </span>
        </div>

        <section className="student-focus-layout">
          <article className="student-next-class">
            <div className="student-next-topline">
              <span>
                {dashboard.nextStatus === "Live"
                  ? "Class in progress"
                  : dashboard.nextEntry?.day === data.today
                    ? "Up next"
                    : "Next school day"}
              </span>
              {dashboard.nextEntry && (
                <small>{dashboard.nextEntry.day} · Period {dashboard.nextEntry.period}</small>
              )}
            </div>
            {dashboard.nextEntry ? (
              <>
                <div className="student-next-subject">
                  <div className="student-next-icon"><BookOpenCheck size={22} /></div>
                  <div>
                    <h2>{dashboard.nextEntry.subject}</h2>
                    <p>{nextSubstitution ? `Substitute: ${nextTeacher}` : nextTeacher}</p>
                  </div>
                </div>
                <div className="student-next-footer">
                  <span><Clock3 size={15} /> {dashboard.nextTiming.start || "Time pending"}{dashboard.nextTiming.end ? `–${dashboard.nextTiming.end}` : ""}</span>
                  {dashboard.nextEntry.online?.meetingUrl && dashboard.nextStatus !== "Completed" ? (
                    <a
                      className="student-next-join"
                      href={dashboard.nextEntry.online.meetingUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <Video size={17} /> {dashboard.nextStatus === "Live" ? "Join now" : "Join class"}
                    </a>
                  ) : (
                    <span className="student-link-pending">Meeting link pending</span>
                  )}
                </div>
              </>
            ) : (
              <div className="student-next-empty">
                <CalendarDays size={24} />
                <strong>No classes scheduled</strong>
                <span>Your next published class will appear here.</span>
              </div>
            )}
          </article>

          <aside className="student-day-overview">
            <div className="student-overview-title">
              <div>
                <span>Today</span>
                <strong>{dashboard.todayEntries.length ? `${dashboard.completed} of ${dashboard.todayEntries.length} done` : "No classes"}</strong>
              </div>
              <b>{progress}%</b>
            </div>
            <div className="student-progress-track" aria-label={`${progress}% of today's classes completed`}>
              <span style={{ width: `${progress}%` }} />
            </div>
            <div className="student-overview-rows">
              <div><CalendarDays size={16} /><span>Classes today</span><strong>{dashboard.todayEntries.length}</strong></div>
              <div><CheckCircle2 size={16} /><span>Completed</span><strong>{dashboard.completed}</strong></div>
              <div><Clock3 size={16} /><span>Remaining</span><strong>{dashboard.remaining}</strong></div>
              <div><BellRing size={16} /><span>Reminder</span><strong>{data.reminderMinutes} min</strong></div>
            </div>
          </aside>
        </section>

        <div className="student-reminder-strip">
          <BellRing size={17} />
          <div>
            <strong>Class reminders are on</strong>
            <span>Students and teachers are notified {data.reminderMinutes} minutes before class.</span>
          </div>
          <small>Updated {formatPublishedAt(data.publication?.publishedAt)}</small>
        </div>

        {data.publication?.simulated && (
          <div className="demo-provider-banner">
            <ShieldCheck size={16} />
            <span>This timetable currently uses demo meeting links. Your school can sync live Google Meet rooms at any time.</span>
          </div>
        )}

        <section className="student-today-section">
          <div className="student-section-heading">
            <div>
              <h2>Today’s classes</h2>
              <p>A quick view of your day, in period order.</p>
            </div>
            <span>{dashboard.todayEntries.length} scheduled</span>
          </div>
          {dashboard.statuses.length ? (
            <div className="student-today-list">
              {dashboard.statuses.map(({ entry, status }) => {
                const timing = data.periodTimes?.[String(entry.period)] || {};
                const substitution = (data.substitutions || []).find(
                  (item) => item.day === entry.day && Number(item.period) === Number(entry.period),
                );
                return (
                  <article className={`student-today-item ${status.toLowerCase()}`} key={entry.entryKey || `${entry.day}-${entry.period}`}>
                    <div className="student-today-time">
                      <strong>{timing.start || `P${entry.period}`}</strong>
                      <small>{timing.end || `Period ${entry.period}`}</small>
                    </div>
                    <div className="student-today-subject">
                      <span>Period {entry.period}</span>
                      <strong>{entry.subject}</strong>
                      <small>{substitution?.substitute || entry.teacher}{substitution ? " · Substitute" : ""}</small>
                    </div>
                    <span className={`student-calendar-status ${status.toLowerCase()}`}>{status}</span>
                    {entry.online?.meetingUrl && status !== "Completed" && status !== "Cancelled" ? (
                      <a className="student-today-join" href={entry.online.meetingUrl} target="_blank" rel="noreferrer" title={`Join ${entry.subject}`}>
                        <Video size={16} /> <span>Join</span>
                      </a>
                    ) : (
                      <span className="student-today-done"><CheckCircle2 size={16} /></span>
                    )}
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="student-today-empty">
              <CalendarDays size={22} />
              <div><strong>No classes today</strong><span>Your next class is shown above.</span></div>
            </div>
          )}
        </section>

        <section className="student-calendar-panel" id="weekly-calendar">
          <div className="student-calendar-meta">
            <div>
              <h2>Weekly class calendar</h2>
              <p>Class links and substitutions update automatically.</p>
            </div>
            <strong>{calendar.entries.length} classes</strong>
          </div>

          {calendar.entries.length ? (
            <div className="student-calendar-scroll">
              <div className="student-calendar-grid student-calendar-head" style={gridColumns}>
                <span>Period</span>
                {calendar.days.map((day) => (
                  <span className={day === data.today ? "today" : ""} key={day}>
                    {day.slice(0, 3)}
                    {day === data.today && <small>Today</small>}
                  </span>
                ))}
              </div>

              {calendar.periods.map((period) => {
                const timing = data.periodTimes?.[String(period)] || {};
                return (
                  <div className="student-calendar-grid student-calendar-row" style={gridColumns} key={period}>
                    <div className="student-period-label">
                      <strong>P{period}</strong>
                      <small>{timing.start || ""}</small>
                      <small>{timing.end || ""}</small>
                    </div>
                    {calendar.days.map((day) => {
                      const entry = calendar.entries.find(
                        (item) => item.day === day && Number(item.period) === period,
                      );
                      if (!entry) {
                        return (
                          <div className="student-calendar-cell free" key={`${day}-${period}`}>
                            <span>Free period</span>
                          </div>
                        );
                      }

                      const substitution = (data.substitutions || []).find(
                        (item) =>
                          item.day === day && Number(item.period) === period,
                      );
                      const status = classStatus(entry, timing, data.today);
                      const cancelled = status === "Cancelled";
                      return (
                        <div
                          className={`student-calendar-cell ${day === data.today ? "today" : ""} ${substitution ? "substitution" : ""} ${cancelled ? "cancelled" : ""}`}
                          key={entry.entryKey || `${day}-${period}`}
                        >
                          <span className={`student-calendar-status ${status.toLowerCase()}`}>
                            {substitution ? "Substitution" : status}
                          </span>
                          <strong>{entry.subject}</strong>
                          <small>{substitution?.substitute || entry.teacher}</small>
                          {entry.online?.meetingUrl && !cancelled && status !== "Completed" ? (
                            <a
                              className="student-calendar-join"
                              href={entry.online.meetingUrl}
                              target="_blank"
                              rel="noreferrer"
                            >
                              <Video size={14} /> Join
                            </a>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="student-empty-day">
              <CalendarDays size={24} />
              <strong>No classes published yet</strong>
              <span>Your approved class timetable will appear here.</span>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
