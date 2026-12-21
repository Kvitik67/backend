import { useEffect } from "react";

const paths = {
  dashboard: ["M3 12h7V3H3v9Zm0 9h7v-6H3v6Zm11 0h7V12h-7v9Zm0-12h7V3h-7v6Z"],
  equipment: [
    "M3 5h18v11H3z",
    "M8 20h8",
    "M12 16v4",
  ],
  tags: ["M20.6 13.4 12 22l-9-9V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z", "M7.5 7.5h.01"],
  building: [
    "M4 21V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v16",
    "M15 9h4a1 1 0 0 1 1 1v11",
    "M2 21h20",
    "M8 8h3M8 12h3M8 16h3",
  ],
  employees: [
    "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2",
    "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
    "M22 21v-2a4 4 0 0 0-3-3.9",
    "M16 3.1a4 4 0 0 1 0 7.8",
  ],
  movement: ["M4 7h13l-3-3", "M20 17H7l3 3"],
  repair: ["M14.7 6.3a4 4 0 1 0 5 5L21 10l-7-7-1.3 1.3Z", "M13 8 3 18v3h3l10-10"],
  writeoff: ["M3 6h18", "M8 6V4h8v2", "M5 6l1 15h12l1-15", "M10 11v6M14 11v6"],
  reports: ["M3 3v18h18", "M7 15v3M12 9v9M17 5v13"],
  users: [
    "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
    "M4 21a8 8 0 0 1 16 0",
  ],
  plus: ["M12 5v14", "M5 12h14"],
  edit: ["M12 20h9", "M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5Z"],
  trash: ["M3 6h18", "M8 6V4h8v2", "M6 6l1 15h10l1-15", "M10 11v6M14 11v6"],
  close: ["M18 6 6 18", "M6 6l12 12"],
  search: ["M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z", "m21 21-4.35-4.35"],
  logout: ["M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4", "m16 17 5-5-5-5", "M21 12H9"],
  history: ["M3 3v6h6", "M3.5 9a9 9 0 1 0 2.1-3.4L3 9", "M12 7v5l4 2"],
  alert: ["M12 9v4M12 17h.01", "M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"],
  check: ["m20 6-11 11-5-5"],
  download: ["M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", "m7 10 5 5 5-5", "M12 15V3"],
  key: ["M21 2l-2 2m-7.6 7.6a5.5 5.5 0 1 1-7.8 7.8 5.5 5.5 0 0 1 7.8-7.8Zm0 0L19 5m0 0 2 2m-2-2-2-2"],
  chevronLeft: ["m15 18-6-6 6-6"],
  chevronRight: ["m9 18 6-6-6-6"],
  menu: ["M3 6h18M3 12h18M3 18h18"],
  arrowRight: ["M5 12h14", "m13 6 6 6-6 6"],
};

export default function Icon({ name, size = 18, className = "" }) {
  const content = paths[name] || paths.equipment;
  return (
    <svg
      className={`icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {content.map((d, index) => (
        <path key={index} d={d} />
      ))}
    </svg>
  );
}
