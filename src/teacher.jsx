import React, { useMemo } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  LogOut,
  Radio,
  ShieldCheck,
  Video,
  Wifi,
} from "lucide-react";
import { clearTeacherSession } from "./lib/auth";

const teachers = [
  {
    id: "teacher_001",
    name: "Aarav Sharma",
    subject: "English",
    status: "Present",
    checkIn: "8:34 AM",
    source: "RFID",
    lastUpdated: "8:36 AM",
    classesToday: 5,
    substitutionsToday: 1,
    monthlyAttendance: "94%",
    presentDays: 22,
    lateDays: 2,
    absentDays: 1,
    teachingState: "Ready",
    deliveryMode: "Online",
  },
];

const demoMeetUrl = "https://meet.google.com/lookup/schedulo-demo";

const masterTimetable = [
  { teacherId: "teacher_001", day: "Monday", period: 1, className: "Class 6A", subject: "English", start: "8:30 AM", meetingUrl: demoMeetUrl },
  { teacherId: "teacher_001", day: "Monday", period: 3, className: "Class 7B", subject: "English", start: "10:10 AM", meetingUrl: demoMeetUrl },
  { teacherId: "teacher_001", day: "Monday", period: 5, className: "Class 8A", subject: "English", start: "11:50 AM", meetingUrl: demoMeetUrl },
  { teacherId: "teacher_001", day: "Tuesday", period: 1, className: "Class 7A", subject: "English" },
  { teacherId: "teacher_001", day: "Tuesday", period: 2, className: "Class 6B", subject: "English" },
  { teacherId: "teacher_001", day: "Tuesday", period: 4, className: "Class 8B", subject: "English" },
  { teacherId: "teacher_001", day: "Wednesday", period: 2, className: "Class 6A", subject: "English" },
  { teacherId: "teacher_001", day: "Wednesday", period: 3, className: "Class 7B", subject: "English" },
  { teacherId: "teacher_001", day: "Wednesday", period: 6, className: "Class 8A", subject: "English" },
  { teacherId: "teacher_001", day: "Thursday", period: 1, className: "Class 6B", subject: "English" },
  { teacherId: "teacher_001", day: "Thursday", period: 4, className: "Class 7A", subject: "English" },
  { teacherId: "teacher_001", day: "Friday", period: 2, className: "Class 8B", subject: "English" },
  { teacherId: "teacher_001", day: "Friday", period: 5, className: "Class 6A", subject: "English" },
];

const substitutionDuties = [
  {
    teacherId: "teacher_001",
    day: "Monday",
    period: 4,
    className: "Class 8A",
    subject: "Mathematics",
    replacing: "Priya Mehta",
    meetingUrl: demoMeetUrl,
  },
];

// Sample attendance rows, dated relative to today so the demo never looks stale.
const daysAgo = (count) =>
  new Date(Date.now() - count * 24 * 60 * 60 * 1000).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

const attendanceHistory = [
  { date: daysAgo(1), status: "Present", time: "8:31 AM", source: "RFID" },
  { date: daysAgo(2), status: "Present", time: "8:28 AM", source: "RFID" },
  { date: daysAgo(3), status: "Late", time: "9:02 AM", source: "RFID" },
  { date: daysAgo(4), status: "Present", time: "8:30 AM", source: "Manual" },
  { date: daysAgo(5), status: "Absent", time: "-", source: "Cutoff" },
];

const dayOrder = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const demoToday = "Monday";
const currentPeriod = 3;

export function TeacherPortal({ teacherId }) {
  const teacher = teachers.find((item) => item.id === teacherId) || teachers[0];
  const timetable = useMemo(
    () => masterTimetable.filter((entry) => entry.teacherId === teacher.id),
    [teacher.id],
  );
  const substitutions = useMemo(
    () => substitutionDuties.filter((entry) => entry.teacherId === teacher.id),
    [teacher.id],
  );

  return (
    <div className="teacher-shell">
      <TeacherTopbar teacher={teacher} />
      <main className="teacher-main">
        <section className="teacher-hero">
          <div>
            <div className="eyebrow">
              <ShieldCheck size={14} /> TEACHER PORTAL
            </div>
            <h1>Good morning, {teacher.name}.</h1>
            <p>
              Your read-only teaching day, live class links, attendance state,
              and substitution duties are synced from the school timetable.
            </p>
          </div>
          <TeacherLiveStatus teacher={teacher} />
        </section>

        <TeacherSummaryCards
          teacher={teacher}
          timetable={timetable}
          substitutions={substitutions}
        />

        <div className="teacher-grid">
          <TeacherTodaySchedule
            timetable={timetable}
            substitutions={substitutions}
          />
          <TeacherSubstitutions substitutions={substitutions} />
        </div>

        <TeacherWeeklyTimetable timetable={timetable} />
        <TeacherAttendanceSummary teacher={teacher} history={attendanceHistory} />
      </main>
    </div>
  );
}

export function TeacherTopbar({ teacher }) {
  const signOut = () => {
    clearTeacherSession();
    window.location.href = "/login";
  };

  return (
    <header className="teacher-topbar">
      <div className="teacher-brand">
        <div className="brand-mark">
          <CalendarDays size={22} />
        </div>
        <div>
          <strong>Schedulo</strong>
          <span>Teacher portal</span>
        </div>
      </div>
      <div className="teacher-profile">
        <div className="teacher-avatar-large">AS</div>
        <div>
          <strong>{teacher.name}</strong>
          <span>{teacher.subject}</span>
        </div>
        <button className="icon-button teacher-signout" onClick={signOut} title="Sign out">
          <LogOut size={17} />
        </button>
      </div>
    </header>
  );
}

export function TeacherLiveStatus({ teacher }) {
  const statuses = ["Present", "Late", "Absent", "Left early", "Not checked in"];

  return (
    <div className="teacher-status-card">
      <div className="teacher-status-head">
        <Radio size={17} />
        <span>Live attendance status</span>
      </div>
      <div className="teacher-status-current">
        <strong>{teacher.status}</strong>
        <small>Current state</small>
      </div>
      <div className="teacher-status-list">
        {statuses.map((status) => (
          <span className={status === teacher.status ? "active" : ""} key={status}>
            {status}
          </span>
        ))}
      </div>
      <div className="teacher-status-meta">
        <span>Check-in time <b>{teacher.checkIn}</b></span>
        <span>Source <b>{teacher.source}</b></span>
        <span>Last updated <b>{teacher.lastUpdated}</b></span>
      </div>
      <div className="teacher-online-state">
        <Wifi size={15} />
        <span>Online availability</span>
        <strong>{teacher.teachingState}</strong>
      </div>
    </div>
  );
}

export function TeacherSummaryCards({ teacher, timetable, substitutions }) {
  const todaysEntries = timetable.filter((entry) => entry.day === demoToday);
  const nextEntry =
    todaysEntries.find((entry) => entry.period > currentPeriod) || todaysEntries[0];
  const cards = [
    { label: "Classes today", value: teacher.classesToday, icon: CalendarDays },
    { label: "Substitutions today", value: teacher.substitutionsToday, icon: ShieldCheck },
    {
      label: "Next class",
      value: nextEntry ? `P${nextEntry.period}` : "Free",
      detail: nextEntry ? `${nextEntry.className} · ${nextEntry.subject}` : "No more classes",
      icon: Clock3,
    },
    { label: "Monthly attendance", value: teacher.monthlyAttendance, icon: CheckCircle2 },
  ];

  return (
    <section className="teacher-summary-grid">
      {cards.map(({ label, value, detail, icon: Icon }) => (
        <div className="teacher-summary-card" key={label}>
          <Icon size={18} />
          <span>{label}</span>
          <strong>{value}</strong>
          {detail && <small>{detail}</small>}
        </div>
      ))}
    </section>
  );
}

export function TeacherTodaySchedule({ timetable, substitutions }) {
  const todaysEntries = timetable.filter((entry) => entry.day === demoToday);
  const todaysSubstitutions = substitutions.filter((entry) => entry.day === demoToday);
  const rows = Array.from({ length: 6 }, (_, index) => {
    const period = index + 1;
    const entry = todaysEntries.find((item) => item.period === period);
    const substitution = todaysSubstitutions.find((item) => item.period === period);
    return { period, entry, substitution };
  });

  return (
    <section className="teacher-panel">
      <div className="teacher-panel-heading">
        <div>
          <h2>Today’s schedule</h2>
          <p>{demoToday} periods in chronological order.</p>
        </div>
      </div>
      <div className="teacher-period-list">
        {rows.map(({ period, entry, substitution }) => {
          const state = substitution
            ? "substitution"
            : period === currentPeriod
              ? "current"
              : period === currentPeriod + 1
                ? "next"
                : entry
                  ? "class"
                  : "free";
          return (
            <div className={`teacher-period-row ${state}`} key={period}>
              <strong>Period {period}</strong>
              <div>
                {substitution ? (
                  <>
                    <b>{substitution.className}</b>
                    <span>{substitution.subject} · substitution</span>
                  </>
                ) : entry ? (
                  <>
                    <b>{entry.className}</b>
                    <span>{entry.subject}</span>
                  </>
                ) : (
                  <>
                    <b>Free</b>
                    <span>No assigned class</span>
                  </>
                )}
              </div>
              {(substitution?.meetingUrl || entry?.meetingUrl) && (
                <a
                  className="teacher-join-button"
                  href={substitution?.meetingUrl || entry?.meetingUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Video size={15} /> {state === "current" ? "Start" : "Join"}
                </a>
              )}
              <em>{state}</em>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function TeacherSubstitutions({ substitutions }) {
  const todaysSubstitutions = substitutions.filter((entry) => entry.day === demoToday);

  return (
    <section className="teacher-panel">
      <div className="teacher-panel-heading">
        <div>
          <h2>Substitution duties</h2>
          <p>Daily coverage generated from the absence plan.</p>
        </div>
      </div>
      {todaysSubstitutions.length ? (
        <div className="teacher-sub-list">
          {todaysSubstitutions.map((item) => (
            <div className="teacher-sub-card" key={`${item.day}-${item.period}`}>
              <span>Substitution assigned</span>
              <strong>Period {item.period}</strong>
              <b>{item.className}</b>
              <small>Subject: {item.subject}</small>
              <small>Replacing: {item.replacing}</small>
              {item.meetingUrl && (
                <a className="teacher-join-button" href={item.meetingUrl} target="_blank" rel="noreferrer">
                  <Video size={15} /> Join class
                </a>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state compact">
          No substitution duties assigned today.
        </div>
      )}
    </section>
  );
}

export function TeacherWeeklyTimetable({ timetable }) {
  const days = dayOrder.filter((day) => timetable.some((entry) => entry.day === day));
  const periods = [...new Set(timetable.map((entry) => entry.period))].sort((a, b) => a - b);
  const gridColumns = {
    gridTemplateColumns: `70px repeat(${Math.max(days.length, 1)}, minmax(118px, 1fr))`,
  };

  return (
    <section className="teacher-panel">
      <div className="teacher-panel-heading">
        <div>
          <h2>Weekly timetable</h2>
          <p>Filtered from the master timetable for this teacher only.</p>
        </div>
      </div>
      <div className="schedule-table teacher-weekly-table">
        <div className="schedule-head" style={gridColumns}>
          <span>Period</span>
          {days.map((day) => (
            <span key={day}>{day.slice(0, 3)}</span>
          ))}
        </div>
        {periods.map((period) => (
          <div className="schedule-row" style={gridColumns} key={period}>
            <strong>P{period}</strong>
            {days.map((day) => {
              const entry = timetable.find(
                (item) => item.day === day && item.period === period,
              );
              return (
                <div className={`schedule-cell ${entry ? "" : "teacher-free-cell"}`} key={`${day}-${period}`}>
                  {entry ? (
                    <div className="schedule-entry">
                      <b>{entry.className}</b>
                      <small>{entry.subject}</small>
                      {entry.meetingUrl && (
                        <a className="teacher-cell-join" href={entry.meetingUrl} target="_blank" rel="noreferrer" title="Join class">
                          <Video size={13} /> Join
                        </a>
                      )}
                    </div>
                  ) : (
                    <span>Free period</span>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </section>
  );
}

export function TeacherAttendanceSummary({ teacher, history }) {
  return (
    <section className="teacher-panel teacher-attendance-panel">
      <div className="teacher-panel-heading">
        <div>
          <h2>Attendance summary</h2>
          <p>RFID and manual entries both feed this attendance record.</p>
        </div>
      </div>
      <div className="teacher-attendance-grid">
        <div><span>Present days</span><strong>{teacher.presentDays}</strong></div>
        <div><span>Late days</span><strong>{teacher.lateDays}</strong></div>
        <div><span>Absent days</span><strong>{teacher.absentDays}</strong></div>
        <div><span>Attendance</span><strong>{teacher.monthlyAttendance}</strong></div>
      </div>
      <div className="teacher-history-list">
        {history.map((item) => (
          <div className="teacher-history-row" key={item.date}>
            <span>{item.date}</span>
            <strong>{item.status}</strong>
            <small>{item.time}</small>
            <em>{item.source}</em>
          </div>
        ))}
      </div>
    </section>
  );
}
