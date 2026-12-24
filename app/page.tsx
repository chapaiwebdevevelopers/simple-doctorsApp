import type { Metadata } from "next"

import CtaSection from "@/components/home/cta-section"
import HeroSection from "@/components/home/hero-section"
import HowItWorksSection from "@/components/home/how-it-works-section"
import SpecialtiesSection from "@/components/home/specialties-section"
import TopDoctorsSection from "@/components/home/top-doctors-section"
import {
  findDoctors,
  normalizeDoctorRes,
} from "@/lib/api/public/findDoctors"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "CuraCloud | Find & Book the Best Doctors Near You",
  description:
    "CuraCloud connects you with verified specialists. Book appointments in minutes, manage your health records, and get care that fits your schedule.",
}

export default async function HomePage() {
  let initialDoctors: ReturnType<typeof normalizeDoctorRes>["doctors"] = []
  let initialTotalCount = 0

  try {
    const json = await findDoctors("")
    const normalized = normalizeDoctorRes(json)
    initialDoctors = normalized.doctors
    initialTotalCount = normalized.totalCount
  } catch (error) {
    console.error("HomePage initial doctors fetch failed:", error)
  }

  const todayIso = new Date().toISOString().slice(0, 10)

  return (
    <main className="min-h-[calc(100vh-4rem)] w-full bg-page">
      <HeroSection
        initialDoctors={initialDoctors}
        initialTotalCount={initialTotalCount}
        todayIso={todayIso}
      />
      <SpecialtiesSection doctors={initialDoctors} />
      <TopDoctorsSection doctors={initialDoctors} />
      <HowItWorksSection />
      <CtaSection />
    </main>
  )
}
