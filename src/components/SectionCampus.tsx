'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { GLTFLoader }  from 'three/addons/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const STATS = [
  { value: 12,   suffix: '',  label: 'Research Programs'   },
  { value: 500,  suffix: '+', label: 'Innovators & Builders' },
  { value: 9,    suffix: '',  label: 'Core Focus Areas'    },
  { value: 2024, suffix: '',  label: 'Year Founded'        },
]

export default function SectionCampus() {
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef  = useRef<HTMLCanvasElement>(null)
  const statsRef   = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current!

    /* Canvas dimensions = left column, not full window */
    const W = () => canvas.clientWidth
    const H = () => canvas.clientHeight

    /* ── Renderer ── */
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
    renderer.setSize(W(), H())
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.1
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.setClearColor(0x000000, 0)

    const scene  = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(48, W() / H(), 0.1, 200)
    camera.position.set(0, 3, 12)
    camera.lookAt(0, 1, 0)

    /* ── Lighting ── */
    scene.add(new THREE.AmbientLight(0xffffff, 0.8))

    const key = new THREE.DirectionalLight(0xffffff, 4.5)
    key.position.set(-5, 10, 6)
    scene.add(key)

    const blueLight = new THREE.PointLight(0x7FA3BF, 6, 18, 2)
    blueLight.position.set(0, -0.5, 3)
    scene.add(blueLight)

    const coolTop = new THREE.DirectionalLight(0xaaccff, 1.5)
    coolTop.position.set(3, 8, -6)
    scene.add(coolTop)

    /* ── Draco ── */
    const draco = new DRACOLoader()
    draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/')
    const loader = new GLTFLoader()
    loader.setDRACOLoader(draco)

    const loadModel = (path: string, targetSize: number) =>
      new Promise<THREE.Group>((resolve) => {
        loader.load(
          path,
          (gltf) => {
            const g = gltf.scene

            // Traverse to adjust materials for premium slate-blue light theme
            g.traverse((child) => {
              if ((child as THREE.Mesh).isMesh) {
                const mesh = child as THREE.Mesh
                if (mesh.material) {
                  const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
                  mats.forEach((m) => {
                    if (m instanceof THREE.MeshStandardMaterial) {
                      if (path.includes('building.glb') && m.color.r < 0.1 && m.color.g < 0.1 && m.color.b < 0.1) {
                        // Lighten building materials so they reflect lights nicely
                        m.color.setHex(0x7FA3BF)
                      }
                      m.roughness = 0.3
                      m.metalness = 0.7
                    }
                  })
                }
              }
            })

            const box   = new THREE.Box3().setFromObject(g)
            const center = box.getCenter(new THREE.Vector3())
            const size   = box.getSize(new THREE.Vector3())
            const s = targetSize / Math.max(size.x, size.y, size.z)
            g.scale.setScalar(s)
            g.position.sub(center.multiplyScalar(s))
            resolve(g)
          },
          undefined,
          (err) => {
            console.error(`Error loading model ${path}:`, err)
            resolve(new THREE.Group())
          }
        )
      })

    /* ── Load assets ── */
    let building: THREE.Group | null  = null
    let satellite: THREE.Group | null = null
    let circuit: THREE.Group | null   = null
    let robot: THREE.Group | null     = null

    // Load building first — most important
    loadModel('/models/building.glb', 5).then((g) => {
      building = g
      building.position.set(0, 0, 0)
      scene.add(building)
      console.log('Building model loaded successfully in SectionCampus')
    })

    // Accent objects — load after building
    loadModel('/models/satellite.glb', 1.0).then((g) => {
      satellite = g
      satellite.position.set(3.5, 3.5, 0.5)
      scene.add(satellite)
    })

    loadModel('/models/circuit.glb', 0.8).then((g) => {
      circuit = g
      circuit.position.set(-3, 2, 1)
      scene.add(circuit)
    })

    loadModel('/models/robot.glb', 1.2).then((g) => {
      robot = g
      robot.position.set(-3.5, -0.5, 1.5)
      scene.add(robot)
    })

    /* ── Resize ── */
    const onResize = () => {
      camera.aspect = W() / H()
      camera.updateProjectionMatrix()
      renderer.setSize(W(), H())
      ScrollTrigger.refresh()
    }
    window.addEventListener('resize', onResize)

    /* ── Render loop ── */
    const clock = new THREE.Clock()
    let raf: number

    const tick = () => {
      raf = requestAnimationFrame(tick)
      const t = clock.getElapsedTime()

      // Building — slow continuous rotation
      if (building) building.rotation.y += 0.003

      // Satellite — orbits building
      if (satellite) {
        satellite.position.x = Math.cos(t * 0.35) * 3.8
        satellite.position.z = Math.sin(t * 0.35) * 2
        satellite.position.y = 2.8 + Math.sin(t * 0.6) * 0.4
        satellite.rotation.y += 0.01
      }

      // Circuit — floats, rotates on its own axis
      if (circuit) {
        circuit.position.x = Math.cos(t * 0.2 + Math.PI) * 3.2
        circuit.position.z = Math.sin(t * 0.2 + Math.PI) * 1.5
        circuit.position.y = 1.5 + Math.cos(t * 0.5) * 0.3
        circuit.rotation.z += 0.008
        circuit.rotation.y += 0.005
      }

      // Robot — bobs gently, slight rotation
      if (robot) {
        robot.position.y = -0.5 + Math.sin(t * 0.7) * 0.25
        robot.rotation.y += 0.004
      }

      renderer.render(scene, camera)
    }
    tick()

    /* ── Stat counters ── */
    const statEls = statsRef.current?.querySelectorAll<HTMLElement>('.stat-value')
    statEls?.forEach((el, i) => {
      const target = STATS[i].value
      const obj = { val: 0 }
      gsap.to(obj, {
        val: target,
        duration: 2,
        ease: 'power2.out',
        snap: { val: 1 },
        onUpdate: () => { el.textContent = String(Math.round(obj.val)) },
        scrollTrigger: { trigger: statsRef.current, start: 'top 80%' },
      })
    })

    /* ── Content slide in ── */
    gsap.fromTo(contentRef.current,
      { opacity: 0, x: 40 },
      {
        opacity: 1, x: 0, duration: 1, ease: 'power3.out',
        scrollTrigger: { trigger: sectionRef.current, start: 'top 70%' },
      }
    )

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      ScrollTrigger.getAll()
        .filter(t => t.vars.trigger === sectionRef.current || t.vars.trigger === statsRef.current)
        .forEach(t => t.kill())
      renderer.dispose()
      draco.dispose()
    }
  }, [])

  return (
    <section
      ref={sectionRef}
      className="relative bg-white overflow-hidden"
      style={{ minHeight: '100vh' }}
    >
      {/* ── Split layout ── */}
      <div className="flex flex-col md:flex-row min-h-screen">

        {/* Left — sticky 3D canvas with slate-blue background */}
        <div className="relative md:sticky md:top-0 md:h-screen md:w-1/2 h-[55vw] w-full bg-gradient-to-b from-[#C2D3DE] to-[#9BB5CB] overflow-hidden">
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

          {/* Subtle vignette edges */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ boxShadow: 'inset 0 0 80px rgba(30,43,60,0.15)' }}
          />

          {/* Cool blue glow at base */}
          <div
            className="absolute inset-x-0 bottom-0 h-32 pointer-events-none"
            style={{ background: 'linear-gradient(to top, rgba(127,163,191,0.2), transparent)' }}
          />
        </div>

        {/* Right — scrollable content */}
        <div
          ref={contentRef}
          className="md:w-1/2 flex items-center px-8 md:px-16 py-20 md:py-0 bg-mgx-bg-light"
          style={{ opacity: 0 }}
        >
          <div className="max-w-[480px]">

            {/* Eyebrow */}
            <p className="text-accent text-[10px] font-semibold tracking-[0.28em] uppercase mb-5">
              The Campus
            </p>

            {/* Headline */}
            <h2
              className="text-mgx-black font-bold leading-[1.05] tracking-[-0.025em] mb-6"
              style={{ fontSize: 'clamp(30px, 4vw, 56px)' }}
            >
              Where Africa&apos;s next<br />chapter is written.
            </h2>

            {/* Description */}
            <p className="text-text-muted text-base leading-relaxed mb-12">
              MGX Campus is a first-of-its-kind innovation ecosystem rooted in
              Enugu, Nigeria — engineered to produce world-class research,
              technology, and entrepreneurship that solve real African problems
              at global scale.
            </p>

            {/* Stats */}
            <div ref={statsRef} className="grid grid-cols-2 gap-x-8 gap-y-8 mb-12">
              {STATS.map((s, i) => (
                <div key={i}>
                  <p className="text-mgx-black font-bold tracking-tight mb-1"
                    style={{ fontSize: 'clamp(28px, 4vw, 48px)' }}>
                    <span className="stat-value">0</span>
                    <span className="text-accent">{s.suffix}</span>
                  </p>
                  <p className="text-text-light text-[11px] font-medium tracking-[0.1em] uppercase">
                    {s.label}
                  </p>
                </div>
              ))}
            </div>

            {/* CTAs */}
            <div className="flex items-center gap-4">
              <a
                href="#about"
                className="inline-flex items-center gap-2 px-6 py-3.5
                  bg-accent text-white text-[11px] font-bold tracking-[0.1em]
                  uppercase rounded-sm hover:bg-accent-dark shadow-md hover:shadow-lg transition-all duration-200 active:scale-[0.98]"
              >
                Explore Campus
              </a>
              <a
                href="#apply"
                className="inline-flex items-center gap-2 px-6 py-3.5
                  border border-accent/40 text-accent text-[11px] font-bold
                  tracking-[0.1em] uppercase rounded-sm hover:border-accent hover:bg-accent/5
                  transition-all duration-200 active:scale-[0.98]"
              >
                Apply Now
              </a>
            </div>

          </div>
        </div>
      </div>
    </section>
  )
}
