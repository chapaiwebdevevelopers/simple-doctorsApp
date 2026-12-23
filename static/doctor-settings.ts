import type { SettingsSectionMeta } from "@/type/doctor-settings"

export const DOCTOR_SETTINGS_COPY = {
  pageTitle: "Appointment Settings",
  pageSubtitle:
    "Control appointment duration, booking limits, advance windows, cancellation policies, and patient restrictions.",
  unsavedBadge: "Unsaved changes",
  savedBadge: "All changes saved",
  resetButton: "Reset Defaults",
  discardButton: "Discard",
  saveButton: "Save Changes",
  savingButton: "Saving...",
  stickyBarMessage: "You have unsaved changes to your appointment rules.",
  bookingInstructionsPlaceholder:
    "Add notes patients will see before confirming their booking...",
  bookingInstructionsHint:
    "Shown on the appointment confirmation screen (e.g., documents to bring or fasting guidelines).",
  ageLimitHint: "Leave empty to allow patients of all ages.",
  addHospitalButton: "Add Hospital",
  noHospitalsTitle: "No hospitals or chambers added yet.",
  noHospitalsHint:
    "Add your hospital name, chamber/room number, and consultation fees so they appear in your schedule.",
} as const

export const DOCTOR_SETTINGS_SECTIONS: readonly SettingsSectionMeta[] = [
  {
    id: "duration",
    title: "Duration & Buffers",
    description:
      "Set default consultation lengths, break buffers, and supported visit types.",
  },
  {
    id: "hospitals",
    title: "Hospitals & Chambers",
    description:
      "Add hospitals or clinics with room numbers, in-person fees, and online consultation prices.",
  },
  {
    id: "limits",
    title: "Booking Limits",
    description:
      "Prevent overbooking by capping daily, slot-level, and per-patient appointments.",
  },
  {
    id: "advance",
    title: "Advance Booking Window",
    description:
      "Control how early or how far in advance patients are allowed to schedule.",
  },
  {
    id: "cancellation",
    title: "Cancellation & Rescheduling",
    description:
      "Define free cancellation cutoffs, late fees, reschedule limits, and grace periods.",
  },
  {
    id: "patients",
    title: "Patient Restrictions",
    description:
      "Choose who can book appointments and set eligibility or no-show safeguards.",
  },
  {
    id: "rules",
    title: "Other Rules & Reminders",
    description:
      "Configure confirmation behavior, walk-ins, automated reminders, and patient notes.",
  },
]

export const DOCTOR_SETTINGS_RULE_LABELS = {
  enforceDailyCap: {
    title: "Enforce daily appointment cap",
    description:
      "Automatically stop accepting bookings once your daily limit is reached.",
  },
  allowSameDayBooking: {
    title: "Allow same-day appointments",
    description:
      "Let patients book open slots on the current day (subject to minimum notice).",
  },
  allowCancellation: {
    title: "Allow patient cancellations",
    description:
      "Patients can cancel their own upcoming appointments from their dashboard.",
  },
  allowRescheduling: {
    title: "Allow patient rescheduling",
    description:
      "Patients can move an appointment to another open time slot before the cutoff.",
  },
  allowFirstTimePatients: {
    title: "Accept first-time patients",
    description:
      "Allow new patients without previous visit history to book with you.",
  },
  requirePhoneVerification: {
    title: "Require verified phone number",
    description:
      "Patients must have a verified phone number before completing a booking.",
  },
  requireSymptomNote: {
    title: "Require reason for visit",
    description:
      "Ask patients to add a brief symptom or visit note when scheduling.",
  },
  restrictRepeatNoShows: {
    title: "Auto-restrict repeat no-shows",
    description:
      "Flag or require approval after a patient misses multiple appointments.",
  },
  allowOnlineBooking: {
    title: "Online booking",
    description:
      "Allow patients to book appointments online from your public profile.",
  },
  autoConfirmBookings: {
    title: "Auto-confirm new bookings",
    description:
      "Confirm appointments immediately instead of placing them in pending review.",
  },
  allowWalkIns: {
    title: "Allow walk-in patients",
    description:
      "Reserve room for clinic staff to add unscheduled walk-in visits.",
  },
  preventDuplicateBooking: {
    title: "Prevent duplicate booking",
    description:
      "Stop the same patient from booking multiple overlapping or duplicate slots.",
  },
  sendConfirmationEmail: {
    title: "Send booking confirmation",
    description:
      "Email patients immediately with date, time, and visit instructions.",
  },
  sendReminder24h: {
    title: "24-hour reminder",
    description: "Notify patients one day before their scheduled appointment.",
  },
  sendReminder1h: {
    title: "1-hour reminder",
    description:
      "Send a final reminder 60 minutes prior to the consultation start time.",
  },
} as const
