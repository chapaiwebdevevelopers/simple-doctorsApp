import type { DoctorDirectoryItem } from "@/type/doctors"
import type { RawUserRecord } from "@/type/public/doctor"
import { server } from "../defaultserver"

export type DoctorsApiResponse =
  | RawUserRecord[]
  | {
    data?: RawUserRecord[]
    doctors?: RawUserRecord[]
    users?: RawUserRecord[]
    result?: RawUserRecord[]
    total?: number
    count?: number
  }


  // Normalize the Data comes from API
export function normalizeDoctorRes(json: DoctorsApiResponse): {
  doctors: DoctorDirectoryItem[]
  totalCount: number
} {
  const rawList = Array.isArray(json)
    ? json
    : Array.isArray(json?.data)
      ? json.data
      : Array.isArray(json?.doctors)
        ? json.doctors
        : Array.isArray(json?.users)
          ? json.users
          : Array.isArray(json?.result)
            ? json.result
            : []
  // console.log("Rawlist Data:", rawList)

// frontend safety to check data is Doctor Role 
  const doctors: DoctorDirectoryItem[] = rawList
    .filter((user) => !user.role || user.role.toLowerCase() === "doctor")
    .map((user, index) => {
      const currentExp = Array.isArray(user.experiences)
        ? (user.experiences.find((exp) => exp.isCurrent) ??
          user.experiences[0])
        : undefined

      return {
        id:
          user.id ??
          (typeof user._id === "string" ? user._id : user._id?.toString()) ??
          `doctor-${index}`,
        role: user.role,
        name: user.name ?? "Doctor",
        image: user.image,
        intro: user.intro ?? "",
        gender: user.gender,
        phone: user.phone,
        email: user.email,
        address: user.address ?? "",
        speciality: user.speciality ?? "",
        subSpeciality: user.subSpeciality ?? "",
        degrees: user.degrees ?? "",
        qualifications: user.qualifications ?? "",
        bmdcRegistration: user.bmdcRegistration ?? "",
        verificationStatus: user.verificationStatus,
        experienceYears: user.experienceYears ?? "",
        currentPosition: currentExp?.position ?? "",
        workplace: currentExp?.workplace || user.address || "",
        experiences: Array.isArray(user.experiences) ? user.experiences : [],
        achievements: user.achievements ?? "",
        tags: Array.isArray(user.tags) ? user.tags : [],
        rating: typeof user.rating === "number" ? user.rating : undefined,
        reviewCount:
          typeof user.reviewCount === "number" ? user.reviewCount : undefined,
        price: user.price ?? user.onlinePrice ?? "",
        onlinePrice: user.onlinePrice,
        availabilityLabel: user.availabilityLabel,
        availabilityTone: user.availabilityTone ?? "muted",
      }
    })
    console.log("Doctors from FindDoctors.ts",doctors)

    // Checking Total number of Doctor 
  const totalCount =
    !Array.isArray(json) && typeof json?.total === "number"
      ? json.total
      : !Array.isArray(json) && typeof json?.count === "number"
        ? json.count
        : doctors.length

  return { doctors, totalCount }
}



// Common Get method By sending API url
export const getMethod = async <TResponse = unknown>(
  url: string
): Promise<TResponse> => {
  const res = await fetch(url, {
    method: "GET",
    cache: "no-store",
  })

  if (!res.ok) {
    throw new Error(`Request failed (${res.status} ${res.statusText})`)
  }

  return (await res.json()) as TResponse
}

// Find getDoctors Public API
export const findDoctors = async <TResponse = DoctorsApiResponse>(
  query = ""
): Promise<TResponse> => {
  const trimmed = query.trim().replace(/^\?+/, "")
  const url = trimmed ? `${server}/doctors?${trimmed}` : `${server}/doctors`
  return await getMethod<TResponse>(url)
}