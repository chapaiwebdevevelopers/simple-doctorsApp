import type {
  ConsultationMode,
  DoctorAppointmentSettings,
  PatientAccessPolicy,
  SelectOption,
} from "@/type/doctor-settings"

export const INITIAL_DOCTOR_SETTINGS: DoctorAppointmentSettings = {
  // Duration & buffer
  defaultDurationMinutes: 30,
  followUpDurationMinutes: 15,
  followUpEligibilityDays: 14,
  followUpInstructions:
    "Follow-up visits apply within the eligibility window with your previous prescription or test reports.",
  bufferBeforeMinutes: 0,
  bufferAfterMinutes: 10,
  consultationMode: "both",
  onlinePrice: "",
  onlineFollowUpPrice: "",
  hospitals: [],

  // Booking limits
  enforceDailyCap: true,
  maxAppointmentsPerDay: 20,
  maxAppointmentsPerSlot: 1,
  maxActiveBookingsPerPatient: 3,

  // Advance booking
  allowSameDayBooking: true,
  minNoticeHours: 2,
  maxAdvanceDays: 30,

  // Cancellation & rescheduling
  allowCancellation: true,
  cancellationCutoffHours: 12,
  lateCancellationFeePercent: 25,
  allowRescheduling: true,
  maxReschedules: 2,
  noShowGraceMinutes: 15,

  // Patient restrictions
  patientAccessPolicy: "all",
  allowFirstTimePatients: true,
  requirePhoneVerification: true,
  requireSymptomNote: false,
  restrictRepeatNoShows: true,
  maxNoShowsBeforeRestriction: 3,
  minPatientAge: "",
  maxPatientAge: "",

  // Other rules & notifications
  allowOnlineBooking: true,
  autoConfirmBookings: true,
  allowWalkIns: false,
  preventDuplicateBooking: true,
  sendConfirmationEmail: true,
  sendReminder24h: true,
  sendReminder1h: true,
  bookingInstructions:
    "Please arrive 10 minutes early with your previous prescriptions or lab reports.",
}

export const DURATION_OPTIONS: readonly SelectOption<number>[] = [
  { value: 15, label: "15 minutes" },
  { value: 20, label: "20 minutes" },
  { value: 30, label: "30 minutes" },
  { value: 45, label: "45 minutes" },
  { value: 60, label: "60 minutes" },
  { value: 90, label: "90 minutes" },
]

export const BUFFER_OPTIONS: readonly SelectOption<number>[] = [
  { value: 0, label: "No buffer" },
  { value: 5, label: "5 minutes" },
  { value: 10, label: "10 minutes" },
  { value: 15, label: "15 minutes" },
  { value: 30, label: "30 minutes" },
]

export const MIN_NOTICE_OPTIONS: readonly SelectOption<number>[] = [
  { value: 0, label: "Any time" },
  { value: 1, label: "1 hour before" },
  { value: 2, label: "2 hours before" },
  { value: 4, label: "4 hours before" },
  { value: 12, label: "12 hours before" },
  { value: 24, label: "24 hours before" },
  { value: 48, label: "48 hours before" },
]

export const MAX_ADVANCE_OPTIONS: readonly SelectOption<number>[] = [
  { value: 7, label: "7 days ahead" },
  { value: 14, label: "14 days ahead" },
  { value: 30, label: "30 days ahead" },
  { value: 60, label: "60 days ahead" },
  { value: 90, label: "90 days ahead" },
]

export const CANCELLATION_CUTOFF_OPTIONS: readonly SelectOption<number>[] = [
  { value: 2, label: "2 hours before" },
  { value: 6, label: "6 hours before" },
  { value: 12, label: "12 hours before" },
  { value: 24, label: "24 hours before" },
  { value: 48, label: "48 hours before" },
]

export const NO_SHOW_GRACE_OPTIONS: readonly SelectOption<number>[] = [
  { value: 5, label: "5 minutes" },
  { value: 10, label: "10 minutes" },
  { value: 15, label: "15 minutes" },
  { value: 20, label: "20 minutes" },
  { value: 30, label: "30 minutes" },
]

export const CONSULTATION_MODE_OPTIONS: readonly SelectOption<ConsultationMode>[] =
  [
    {
      value: "both",
      label: "In-person & Video",
      description: "Patients can pick clinic visit or online consultation.",
    },
    {
      value: "in_person",
      label: "In-person only",
      description: "Only accept physical visits at your clinic.",
    },
    {
      value: "video",
      label: "Video only",
      description: "Conduct all appointments online via video call.",
    },
  ]

export const PATIENT_ACCESS_OPTIONS: readonly SelectOption<PatientAccessPolicy>[] =
  [
    {
      value: "all",
      label: "All Patients",
      description: "Anyone with a verified account can book open slots.",
    },
    {
      value: "returning_only",
      label: "Returning Only",
      description: "Restrict bookings to patients you have treated before.",
    },
    {
      value: "approval_required",
      label: "Approval Required",
      description: "Review and approve each request before confirming.",
    },
  ]
