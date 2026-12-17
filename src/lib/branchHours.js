export const BRANCH_DAYS = [
  { key: "monday", short: "Mon", full: "Monday" },
  { key: "tuesday", short: "Tue", full: "Tuesday" },
  { key: "wednesday", short: "Wed", full: "Wednesday" },
  { key: "thursday", short: "Thu", full: "Thursday" },
  { key: "friday", short: "Fri", full: "Friday" },
  { key: "saturday", short: "Sat", full: "Saturday" },
  { key: "sunday", short: "Sun", full: "Sunday" },
];

const DAYS = BRANCH_DAYS;

function formatTime(value) {
  const match = /^(\d{1,2}):(\d{2})/.exec(value || "");
  if (!match) return value;
  const hour = Number(match[1]);
  const period = hour >= 12 ? "PM" : "AM";
  return `${hour % 12 || 12}:${match[2]} ${period}`;
}

function formatDayRanges(days) {
  const groups = [];
  days.forEach((day) => {
    const previous = groups[groups.length - 1];
    if (previous && previous.end === day.index - 1) {
      previous.end = day.index;
    } else {
      groups.push({ start: day.index, end: day.index });
    }
  });
  return groups
    .map(({ start, end }) => (
      start === end
        ? DAYS[start].short
        : `${DAYS[start].short}–${DAYS[end].short}`
    ))
    .join(", ");
}

export function formatBranchHours(branch) {
  const closedDays = new Set(
    (Array.isArray(branch?.closedDays) ? branch.closedDays : [])
      .map((day) => String(day).toLowerCase()),
  );
  const closed = DAYS.filter((day) => closedDays.has(day.key));
  if (closed.length === DAYS.length) return "Closed every day";

  if (!branch?.openingTime || !branch?.closingTime) {
    return closed.length
      ? `Hours not set · Closed ${closed.map((day) => day.full).join(", ")}`
      : "Hours not set";
  }

  const openDays = DAYS
    .map((day, index) => ({ ...day, index }))
    .filter((day) => !closedDays.has(day.key));
  const daysLabel = openDays.length === DAYS.length
    ? "Daily"
    : `Open ${formatDayRanges(openDays)}`;
  const timeLabel = `${formatTime(branch.openingTime)}–${formatTime(branch.closingTime)}`;
  const closedLabel = closed.length
    ? ` · Closed ${closed.map((day) => day.full).join(", ")}`
    : "";
  return `${daysLabel} · ${timeLabel}${closedLabel}`;
}
