'use client'

import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const FOCUS_AREAS = [
  {
    id: 'ai',
    label: 'Artificial Intelligence',
    short: 'AI',
    desc: 'Building intelligent systems that learn, adapt, and solve complex African challenges.',
    asset: 'circuit.glb',
    accent: '#F5A623',
  },
  {
    id: 'robotics',
    label: 'Robotics',
    short: 'ROB',
    desc: 'Designing autonomous machines that extend human capability across agriculture, industry, and healthcare.',
    asset: 'robot-arm.glb',
    accent: '#F5A623',
  },
  {
    id: 'automation',
    label: 'Automation',
    short: 'AUT',
    desc: 'Streamlining systems and processes through intelligent automation at every scale.',
    asset: 'drone.glb',
    accent: '#F5A623',
  },
  {
    id: 'cyber',
    label: 'Cybersecurity',
    short: 'CYB',
    desc: 'Protecting Africa\'s digital infrastructure with world-class security research and innovation.',
    asset: 'server.glb',
    accent: '#F5A623',
  },
  {
    id: 'smart',
    label: 'Smart Systems',
    short: 'SYS',
    desc: 'Engineering interconnected systems — cities, grids, and networks — that think and respond.',
    asset: 'satellite.glb',
    accent: '#F5A623',
  },
  {
    id: 'digital',
    label: 'Digital Transformation',
    short: 'DIG',
    desc: 'Driving the shift to digital-first economies, institutions, and communities across Africa.',
    asset: 'circuit.glb',
    accent: '#F5A623',
  },
  {
    id: 'research',
    label: 'Research',
    short: 'RES',
    desc: 'Producing rigorous, applied research that generates solutions rooted in African reality.',
    asset: 'building.glb',
    accent: '#F5A623',
  },
  {
    id: 'tech',
    label: 'Technology',
    short: 'TEC',
    desc: 'Developing and deploying emerging technologies that leapfrog outdated paradigms.',
    asset: 'robot.glb',
    accent: '#F5A623',
  },
  {
    id: 'ventures',
    label: 'Entrepreneurship',
    short: 'ENT',
    desc: 'Nurturing founders, funding ideas, and building the next generation of African ventures.',
    asset: 'building.glb',
    accent: '#F5A623',
  },
]

export default function SectionFocus() {
  const sectionRef = useRef<HTMLElement>(null)
  const gridRef    = useRef<HTMLDivElement>(null)

  useEffect(() => {
    /* Staggered card reveal on scroll */
    const cards = gridRef.current?.querySelectorAll<HTMLElement>('.focus-card')
    if (cards?.length) {
      gsap.fromTo(cards,
        { opacity: 0, y: 48 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          ease: 'power3.out',
          stagger: 0.08,
          scrollTrigger: {
            trigger: gridRef.current,
            start: 'top 80%',
          },
        }
      )
    }

    return () => {
      ScrollTrigger.getAll()
        .filter(t => t.vars.trigger === gridRef.current)
        .forEach(t => t.kill())
    }
  }, [])

  return (
    <section
      ref={sectionRef}
      id="focus"
      className="bg-white py-28 md:py-36 px-6"
    >
      <div className="max-w-[1200px] mx-auto">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between mb-16 gap-6">
          <div>
            <p className="text-accent text-[10px] font-semibold tracking-[0.28em] uppercase mb-4">
              Core Focus
            </p>
            <h2
              className="text-mgx-black font-bold leading-[1.05] tracking-[-0.025em]"
              style={{ fontSize: 'clamp(28px, 4vw, 52px)' }}
            >
              9 domains.<br />One ecosystem.
            </h2>
          </div>
          <p className="text-gray-400 text-sm leading-relaxed max-w-[320px]">
            Every focus area is deeply interconnected — built to compound
            knowledge and accelerate breakthroughs.
          </p>
        </div>

        {/* Grid */}
        <div
          ref={gridRef}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-gray-200"
        >
          {FOCUS_AREAS.map((area) => (
            <div
              key={area.id}
              className="focus-card group relative bg-white p-8 md:p-10
                hover:bg-gray-50 transition-colors duration-300 cursor-default overflow-hidden"
              style={{ opacity: 0 }}
            >
              {/* Index + short code */}
              <div className="flex items-center justify-between mb-6">
                <span
                  className="text-[10px] font-bold tracking-[0.2em] uppercase"
                  style={{ color: '#D4D4D4' }}
                >
                  {String(FOCUS_AREAS.indexOf(area) + 1).padStart(2, '0')}
                </span>
                <span
                  className="text-[10px] font-bold tracking-[0.18em] uppercase text-accent
                    opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                >
                  {area.short}
                </span>
              </div>

              {/* Label */}
              <h3
                className="text-mgx-black font-bold mb-3 tracking-tight"
                style={{ fontSize: 'clamp(18px, 2vw, 24px)' }}
              >
                {area.label}
              </h3>

              {/* Description */}
              <p className="text-gray-400 text-sm leading-relaxed">
                {area.desc}
              </p>

              {/* Hover accent line */}
              <div
                className="absolute bottom-0 left-0 h-[2px] w-0 group-hover:w-full
                  transition-all duration-500 ease-out"
                style={{ background: '#F5A623' }}
              />
            </div>
          ))}
        </div>

      </div>
    </section>
  )
}
