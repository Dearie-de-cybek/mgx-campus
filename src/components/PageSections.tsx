'use client'

import dynamic from 'next/dynamic'

const SectionStatement = dynamic(() => import('./SectionStatement'), { ssr: false })
const SectionCampus    = dynamic(() => import('./SectionCampus'),    { ssr: false })
const SectionFocus     = dynamic(() => import('./SectionFocus'),     { ssr: false })

export default function PageSections() {
  return (
    <>
      <SectionStatement />
      <SectionCampus />
      <SectionFocus />
    </>
  )
}
