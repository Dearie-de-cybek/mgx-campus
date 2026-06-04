'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { GLTFLoader }  from 'three/addons/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export default function SectionStatement() {
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef  = useRef<HTMLCanvasElement>(null)
  const headlineRef = useRef<HTMLDivElement>(null)
  const subRef      = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current!
    const W = () => window.innerWidth
    const H = () => window.innerHeight

    /* ── Renderer ── */
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
    renderer.setSize(W(), H())
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.2
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.setClearColor(0x000000, 0)

    const scene  = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(45, W() / H(), 0.1, 200)
    camera.position.set(0, 3, 14)
    camera.lookAt(0, 1, 0)

    /* ── Lighting — bright ambient + steel blue accents ── */
    scene.add(new THREE.AmbientLight(0xffffff, 0.8))

    const keyLight = new THREE.DirectionalLight(0xffffff, 4.5)
    keyLight.position.set(-6, 10, 6)
    scene.add(keyLight)

    const blueBelow = new THREE.PointLight(0x7FA3BF, 6, 20, 2)
    blueBelow.position.set(0, -1, 3)
    scene.add(blueBelow)

    const coolRim = new THREE.DirectionalLight(0xC2D3DE, 2.0)
    coolRim.position.set(0, 4, -10)
    scene.add(coolRim)

    /* ── Load building ── */
    let building: THREE.Group | null = null

    const draco = new DRACOLoader()
    draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/')
    const loader = new GLTFLoader()
    loader.setDRACOLoader(draco)

    loader.load(
      '/models/building.glb',
      (gltf) => {
        building = gltf.scene
        console.log('Building model loaded successfully in SectionStatement:', building)

        // Adjust materials to make them visible and detailed under the new light theme
        building.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh
            mesh.castShadow = true
            mesh.receiveShadow = true
            if (mesh.material) {
              const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
              mats.forEach((m) => {
                if (m instanceof THREE.MeshStandardMaterial) {
                  // If the color is too dark, make it lighter so it stands out against light background
                  if (m.color.r < 0.1 && m.color.g < 0.1 && m.color.b < 0.1) {
                    m.color.setHex(0x7FA3BF)
                  }
                  m.roughness = 0.3
                  m.metalness = 0.7
                }
              })
            }
          }
        })

        const box    = new THREE.Box3().setFromObject(building)
        const center = box.getCenter(new THREE.Vector3())
        const size   = box.getSize(new THREE.Vector3())
        const scale  = 6 / Math.max(size.x, size.y, size.z)

        building.scale.setScalar(scale)
        building.position.sub(center.multiplyScalar(scale))

        // Start below screen — rises on scroll
        building.position.y -= 6

        scene.add(building)

        /* Building rise on scroll */
        gsap.to(building.position, {
          y: building.position.y + 6,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 85%',
            end: 'top 20%',
            scrub: 1.5,
          },
        })
      },
      undefined,
      (err) => {
        console.error('Error loading building model in SectionStatement:', err)
      }
    )

    /* ── Headline reveal ── */
    gsap.fromTo(headlineRef.current,
      { opacity: 0, y: 40 },
      {
        opacity: 1, y: 0, duration: 1.2, ease: 'power3.out',
        scrollTrigger: { trigger: sectionRef.current, start: 'top 75%' },
      }
    )
    gsap.fromTo(subRef.current,
      { opacity: 0, y: 24 },
      {
        opacity: 1, y: 0, duration: 1, ease: 'power3.out', delay: 0.25,
        scrollTrigger: { trigger: sectionRef.current, start: 'top 75%' },
      }
    )

    /* ── Resize ── */
    const onResize = () => {
      camera.aspect = W() / H()
      camera.updateProjectionMatrix()
      renderer.setSize(W(), H())
    }
    window.addEventListener('resize', onResize)

    /* ── Loop ── */
    const clock = new THREE.Clock()
    let raf: number
    const tick = () => {
      raf = requestAnimationFrame(tick)
      if (building) building.rotation.y += 0.002
      renderer.render(scene, camera)
    }
    tick()

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      ScrollTrigger.getAll()
        .filter(t => t.vars.trigger === sectionRef.current)
        .forEach(t => t.kill())
      renderer.dispose()
      draco.dispose()
    }
  }, [])

  return (
    <section
      ref={sectionRef}
      className="relative min-h-screen overflow-hidden flex items-center justify-center"
      style={{ background: 'linear-gradient(180deg, #9BB5CB 0%, #F4F7FA 100%)' }}
    >
      {/* 3D canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />

      {/* Bottom gradient — blends building into section */}
      <div
        className="absolute inset-x-0 bottom-0 h-48 pointer-events-none z-10"
        style={{ background: 'linear-gradient(to top, #F4F7FA, transparent)' }}
      />

      {/* Top gradient — blends from hero */}
      <div
        className="absolute inset-x-0 top-0 h-32 pointer-events-none z-10"
        style={{ background: 'linear-gradient(to bottom, #9BB5CB 0%, transparent 100%)' }}
      />

      {/* Text content — sits above canvas */}
      <div className="relative z-20 text-center px-6 max-w-[860px] mx-auto">
        <p className="text-accent-dark text-[10px] font-semibold tracking-[0.28em] uppercase mb-6">
          Enugu · Nigeria · Africa
        </p>

        <div ref={headlineRef} style={{ opacity: 0 }}>
          <h2
            className="text-mgx-black font-bold leading-[1.05] tracking-[-0.025em]"
            style={{ fontSize: 'clamp(36px, 6vw, 82px)' }}
          >
            The infrastructure<br />
            <span className="text-accent">Africa</span> was waiting for.
          </h2>
        </div>

        <p
          ref={subRef}
          className="mt-7 text-text-muted text-base md:text-lg leading-relaxed max-w-[520px] mx-auto"
          style={{ opacity: 0 }}
        >
          Built to power the next century of African innovation —
          one breakthrough at a time.
        </p>
      </div>
    </section>
  )
}
