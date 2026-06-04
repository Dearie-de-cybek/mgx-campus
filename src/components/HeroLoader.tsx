'use client'

import dynamic from 'next/dynamic'

const Hero = dynamic(() => import('./Hero'), {
  ssr: false,
  loading: () => <div className="h-screen bg-gray-950" />,
})

export default function HeroLoader() {
  return <Hero />
}
