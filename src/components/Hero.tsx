'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { GLTFLoader }   from 'three/addons/loaders/GLTFLoader.js'
import { DRACOLoader }  from 'three/addons/loaders/DRACOLoader.js'
import { FontLoader }   from 'three/addons/loaders/FontLoader.js'
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export default function Hero() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const heroRef   = useRef<HTMLElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current!
    const W = () => window.innerWidth
    const H = () => window.innerHeight

    /* ── Mobile detection ── */
    const mobile = W() < 768

    /* ── Section height — less scroll travel on mobile ── */
    if (heroRef.current) {
      heroRef.current.style.height = mobile ? '190vh' : '250vh'
    }

    /* ── Renderer ── */
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, alpha: true })
    renderer.setSize(W(), H())
    renderer.setPixelRatio(mobile ? 1 : Math.min(devicePixelRatio, 2))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.1
    renderer.shadowMap.enabled = !mobile          // shadows off on mobile
    renderer.shadowMap.type    = THREE.PCFSoftShadowMap
    renderer.outputColorSpace  = THREE.SRGBColorSpace
    renderer.setClearColor(0x000000, 0)

    /* ── Scene ── */
    const scene = new THREE.Scene()

    /* ── Camera ──
       Mobile portrait = narrow horizontal frustum.
       Wider FOV + pull camera back so MGX text fits the viewport.  ── */
    const fov  = mobile ? 68 : 50
    const camZ = mobile ? 13 : 9
    const camera = new THREE.PerspectiveCamera(fov, W() / H(), 0.1, 300)
    camera.position.set(0, 0.3, camZ)
    camera.lookAt(0, 0.2, 0)

    /* ── Lighting ── */
    scene.add(new THREE.AmbientLight(0xffffff, mobile ? 1.4 : 1.0))

    const key = new THREE.DirectionalLight(0xffffff, 4.0)
    key.position.set(-5, 8, 6)
    if (!mobile) {
      key.castShadow = true
      key.shadow.mapSize.set(1024, 1024)
    }
    scene.add(key)

    const fill = new THREE.DirectionalLight(0xe8f4ff, 2.0)
    fill.position.set(6, 2, 4)
    scene.add(fill)

    const rim = new THREE.DirectionalLight(0xffffff, 2.5)
    rim.position.set(0, 2, -8)
    scene.add(rim)

    const under = new THREE.PointLight(0x7FA3BF, 1.8, 10, 2)
    under.position.set(0, -2.5, 2)
    scene.add(under)

    /* ── Shadow receiver (desktop only) ── */
    if (!mobile) {
      const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(60, 60),
        new THREE.ShadowMaterial({ opacity: 0.06 })
      )
      ground.rotation.x = -Math.PI / 2
      ground.position.y = -2.5
      ground.receiveShadow = true
      scene.add(ground)
    }

    /* ── 3D Text ──
       Mobile: smaller sizes, text stacked more tightly.
       Desktop: larger, more spread.                          ── */
    const MGX_SIZE = mobile ? 1.3  : 2.4
    const RES_SIZE = mobile ? 0.62 : 1.05
    const MGX_Y   = mobile ? 0.5  : 0.3
    const RES_Y   = mobile ? -1.0 : -1.2

    let mgxMesh: THREE.Mesh | null      = null
    let researchMesh: THREE.Mesh | null = null

    const fontLoader = new FontLoader()
    fontLoader.load('/fonts/helvetiker_bold.typeface.json', (font) => {

      /* "MGX" */
      const mgxGeo = new TextGeometry('MGX', {
        font,
        size:           MGX_SIZE,
        depth:          mobile ? 0.18 : 0.32,
        curveSegments:  mobile ? 8    : 16,
        bevelEnabled:   true,
        bevelThickness: mobile ? 0.03 : 0.05,
        bevelSize:      mobile ? 0.02 : 0.03,
        bevelSegments:  mobile ? 4    : 8,
      })
      mgxGeo.center()

      mgxMesh = new THREE.Mesh(mgxGeo, new THREE.MeshStandardMaterial({
        color: 0xffffff, roughness: 0.1, metalness: 0.08,
        transparent: true, opacity: 0.95,
      }))
      mgxMesh.position.set(0, MGX_Y, -0.6)
      if (!mobile) mgxMesh.castShadow = true
      scene.add(mgxMesh)

      /* "RESEARCH" */
      const resGeo = new TextGeometry('RESEARCH', {
        font,
        size:           RES_SIZE,
        depth:          mobile ? 0.1  : 0.18,
        curveSegments:  mobile ? 6    : 16,
        bevelEnabled:   true,
        bevelThickness: mobile ? 0.02 : 0.03,
        bevelSize:      mobile ? 0.01 : 0.018,
        bevelSegments:  mobile ? 3    : 6,
      })
      resGeo.center()

      researchMesh = new THREE.Mesh(resGeo, new THREE.MeshStandardMaterial({
        color: 0xffffff, roughness: 0.1, metalness: 0.08,
        transparent: true, opacity: 0,
      }))
      researchMesh.position.set(0, RES_Y, -0.6)
      scene.add(researchMesh)

      /* ── Scroll: MGX fades + shrinks + drifts back ── */
      const mgxMat = mgxMesh.material as THREE.MeshStandardMaterial
      const resMat = researchMesh.material as THREE.MeshStandardMaterial

      gsap.to(mgxMesh.scale, {
        x: 0.55, y: 0.55, z: 0.55,
        ease: 'none',
        scrollTrigger: { trigger: heroRef.current, start: '10% top', end: '55% top', scrub: 1.8 },
      })
      gsap.to(mgxMat, {
        opacity: 0,
        ease: 'none',
        scrollTrigger: { trigger: heroRef.current, start: '10% top', end: '50% top', scrub: 1.8 },
      })
      gsap.to(mgxMesh.position, {
        z: -3,
        ease: 'none',
        scrollTrigger: { trigger: heroRef.current, start: '10% top', end: '55% top', scrub: 1.8 },
      })

      /* ── Scroll: RESEARCH rises + fades in ── */
      gsap.to(resMat, {
        opacity: 0.92,
        ease: 'none',
        scrollTrigger: { trigger: heroRef.current, start: '42% top', end: '72% top', scrub: 1.8 },
      })
      gsap.to(researchMesh.position, {
        y: mobile ? 0.3 : 0.1,
        ease: 'none',
        scrollTrigger: { trigger: heroRef.current, start: '42% top', end: '72% top', scrub: 1.8 },
      })
    })

    /* ── Load VR headset GLB ── */
    let headset: THREE.Group | null = null

    const draco = new DRACOLoader()
    draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/')
    const gltfLoader = new GLTFLoader()
    gltfLoader.setDRACOLoader(draco)

    gltfLoader.load(
      '/models/vr-headset.glb',
      (gltf) => {
        headset = gltf.scene

        const box    = new THREE.Box3().setFromObject(headset)
        const center = box.getCenter(new THREE.Vector3())
        const size   = box.getSize(new THREE.Vector3())
        const scale  = (mobile ? 1.8 : 2.8) / Math.max(size.x, size.y, size.z)

        headset.scale.setScalar(scale)
        headset.position.sub(center.multiplyScalar(scale))
        headset.position.z = mobile ? 1.0 : 1.4

        headset.traverse((c) => {
          if ((c as THREE.Mesh).isMesh) {
            const m = c as THREE.Mesh
            if (!mobile) { m.castShadow = true; m.receiveShadow = true }
          }
        })

        scene.add(headset)
        gsap.from(headset.position, { y: headset.position.y - 1.2, duration: 1.6, ease: 'power3.out', delay: 0.3 })
      },
      undefined,
      () => {}
    )

    /* ── Input: mouse (desktop) + touch (mobile) ── */
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 }

    const onMove = (e: MouseEvent) => {
      pointer.tx = ((e.clientX / W()) - 0.5) * 2
      pointer.ty = -((e.clientY / H()) - 0.5) * 2
    }
    const onTouch = (e: TouchEvent) => {
      const t = e.touches[0]
      pointer.tx = ((t.clientX / W()) - 0.5) * 2
      pointer.ty = -((t.clientY / H()) - 0.5) * 2
    }

    window.addEventListener('mousemove', onMove)
    window.addEventListener('touchmove', onTouch, { passive: true })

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

    // Parallax strength — reduced on mobile
    const tiltX = mobile ? 0.12 : 0.28
    const tiltY = mobile ? 0.06 : 0.14
    const textX = mobile ? 0.02 : 0.05
    const textY = mobile ? 0.01 : 0.03

    const tick = () => {
      raf = requestAnimationFrame(tick)
      const t = clock.getElapsedTime()

      pointer.x += (pointer.tx - pointer.x) * 0.04
      pointer.y += (pointer.ty - pointer.y) * 0.04

      if (headset) {
        headset.position.y += (Math.sin(t * 0.6) * 0.08 - headset.position.y + 0.25) * 0.012
        headset.rotation.y += (pointer.x * tiltX - headset.rotation.y) * 0.05
        headset.rotation.x += (pointer.y * tiltY - headset.rotation.x) * 0.05
      }

      if (mgxMesh) {
        mgxMesh.rotation.y += (pointer.x * textX - mgxMesh.rotation.y) * 0.03
        mgxMesh.rotation.x += (pointer.y * textY - mgxMesh.rotation.x) * 0.03
      }

      renderer.render(scene, camera)
    }
    tick()

    /* ── Scroll: camera pushes forward ── */
    const camEndZ = mobile ? 6.0 : 3.0   // don't zoom as deep on mobile

    gsap.to(camera.position, {
      z: camEndZ,
      ease: 'none',
      scrollTrigger: { trigger: heroRef.current, start: 'top top', end: 'bottom top', scrub: 2.2 },
    })
    gsap.to(camera.position, {
      y: -0.3,
      ease: 'none',
      scrollTrigger: { trigger: heroRef.current, start: '35% top', end: 'bottom top', scrub: 2.2 },
    })

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('touchmove', onTouch)
      window.removeEventListener('resize', onResize)
      ScrollTrigger.getAll().forEach(t => t.kill())
      renderer.dispose()
      draco.dispose()
    }
  }, [])

  return (
    <section ref={heroRef} id="hero">
      <div
        className="sticky top-0 h-screen w-full overflow-hidden"
        style={{ background: 'linear-gradient(155deg, #9BB5CB 0%, #C2D3DE 45%, #7FA3BF 100%)' }}
      >
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      </div>
    </section>
  )
}
