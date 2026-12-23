import type {
  BlockedDateRange,
  DayAvailability,
  DayOfWeek,
} from "@/type/doctor-schedule"

export const JS_DAY_TO_KEY: readonly DayOfWeek[] = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
]

export const INITIAL_WEEKLY_AVAILABILITY: DayAvailability[] = [
  {
    day: "monday",
    label: "Monday",
    active: true,
    ranges: [
      { start: "09:00", end: "12:00" },
      { start: "14:00", end: "17:00" },
    ],
  },
  {
    day: "tuesday",
    label: "Tuesday",
    active: true,
    ranges: [
      { start: "09:00", end: "12:00" },
      { start: "14:00", end: "17:00" },
    ],
  },
  {
    day: "wednesday",
    label: "Wednesday",
    active: true,
    ranges: [{ start: "09:00", end: "13:00" }],
  },
  {
    day: "thursday",
    label: "Thursday",
    active: true,
    ranges: [
      { start: "09:00", end: "12:00" },
      { start: "14:00", end: "17:00" },
    ],
  },
  {
    day: "friday",
    label: "Friday",
    active: true,
    ranges: [{ start: "09:00", end: "12:00" }],
  },
  {
    day: "saturday",
    label: "Saturday",
    active: false,
    ranges: [],
  },
  {
    day: "sunday",
    label: "Sunday",
    active: false,
    ranges: [],
  },
]

export const INITIAL_BLOCKED_DATES: BlockedDateRange[] = []

// Demo booked slot times for preview until connected to the appointments API
export const DEMO_BOOKED_TIMES: readonly string[] = ["09:00", "09:30", "11:00"]

export const DEFAULT_NEW_SHIFT = {
  start: "09:00",
  end: "12:00",
} as const

