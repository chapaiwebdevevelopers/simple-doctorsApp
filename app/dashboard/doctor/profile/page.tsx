import type { Metadata } from "next"

import { INITIAL_DOCTOR_PROFILE } from "@/const/doctor-profile"
import { DEFAULT_MAX_DOCTOR_TAGS } from "@/const/specialties"
import type { DoctorProfileData } from "@/type/doctor-profile"
import DoctorProfileForm from "@/components/dashboard/doctor/doctor-profile-form"
import { getDoctorProfile } from "@/lib/api/actions/doctor/profile"
import { getSession } from "@/lib/api/token"

// render a route dynamically on every request instead of using static rendering or cached route output.
export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Profile | CuraCloud Doctor",
  description:
    "Manage personal details, credentials, experience, verification documents, and account privacy.",
}
// Combination Data that Try take data from API and if not then take from Session  and If not session
// if not session then take from INITIAL_DOCTOR_PROFILE from static which is empty or default value  (  )

function buildInitialProfile(
  remote: Partial<DoctorProfileData> | null,
  sessionUser?: { name?: string | null; email?: string | null; image?: string | null }
): DoctorProfileData {
  return {
    // Nullish coalescing operator ?? is used to provide default values
    // if the value is null or undefined. This ensures that the profile
    // is always initialized with valid data.
    name: remote?.name ?? sessionUser?.name ?? INITIAL_DOCTOR_PROFILE.name,
    image: remote?.image ?? sessionUser?.image ?? INITIAL_DOCTOR_PROFILE.image,
    intro: remote?.intro ?? INITIAL_DOCTOR_PROFILE.intro,
    dateOfBirth: remote?.dateOfBirth ?? INITIAL_DOCTOR_PROFILE.dateOfBirth,
    gender: remote?.gender ?? INITIAL_DOCTOR_PROFILE.gender,
    phone: remote?.phone ?? INITIAL_DOCTOR_PROFILE.phone,
    email: remote?.email ?? sessionUser?.email ?? INITIAL_DOCTOR_PROFILE.email,
    address: remote?.address ?? INITIAL_DOCTOR_PROFILE.address,
    degrees: remote?.degrees ?? INITIAL_DOCTOR_PROFILE.degrees,
    qualifications:
      remote?.qualifications ?? INITIAL_DOCTOR_PROFILE.qualifications,
    speciality: remote?.speciality ?? INITIAL_DOCTOR_PROFILE.speciality,
    subSpeciality:
      remote?.subSpeciality ?? INITIAL_DOCTOR_PROFILE.subSpeciality,
    bmdcRegistration:
      remote?.bmdcRegistration ?? INITIAL_DOCTOR_PROFILE.bmdcRegistration,
    tags: Array.isArray(remote?.tags)
      ? remote.tags
      : INITIAL_DOCTOR_PROFILE.tags,
    experienceYears:
      remote?.experienceYears ?? INITIAL_DOCTOR_PROFILE.experienceYears,
    experiences: Array.isArray(remote?.experiences)
      ? remote.experiences
      : INITIAL_DOCTOR_PROFILE.experiences,
    achievements: remote?.achievements ?? INITIAL_DOCTOR_PROFILE.achievements,
    degreeCertificates: Array.isArray(remote?.degreeCertificates)
      ? remote.degreeCertificates
      : INITIAL_DOCTOR_PROFILE.degreeCertificates,
    bmdcCertificate:
      remote?.bmdcCertificate ?? INITIAL_DOCTOR_PROFILE.bmdcCertificate,
    identityDocument:
      remote?.identityDocument ?? INITIAL_DOCTOR_PROFILE.identityDocument,
    verificationStatus:
      remote?.verificationStatus ?? INITIAL_DOCTOR_PROFILE.verificationStatus,
    emailNotifications:
      remote?.emailNotifications ?? INITIAL_DOCTOR_PROFILE.emailNotifications,
    smsNotifications:
      remote?.smsNotifications ?? INITIAL_DOCTOR_PROFILE.smsNotifications,
    appointmentAlerts:
      remote?.appointmentAlerts ?? INITIAL_DOCTOR_PROFILE.appointmentAlerts,
    profileVisibility:
      remote?.profileVisibility ?? INITIAL_DOCTOR_PROFILE.profileVisibility,
  }
}

export default async function DoctorProfilePage() {
  const [session, remote] = await Promise.all([
    getSession(),
    getDoctorProfile(),
  ])

  const initialProfile = buildInitialProfile(remote, session?.user)

  // TODO: Replace DEFAULT_MAX_DOCTOR_TAGS with the value from your admin settings API
  const maxTags = DEFAULT_MAX_DOCTOR_TAGS

  return (
    <div className="w-full">
      <DoctorProfileForm
        initialProfile={initialProfile}
        // check APi not null and  Object.keys() returns an array containing all the object's property names.
        profileLoaded={remote !== null && Object.keys(remote).length > 0}
        maxTags={maxTags}
      />
    </div>
  )
}
