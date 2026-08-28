import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import {
  ContactShadows,
  Environment,
  Lightformer,
  PerspectiveCamera,
  Sparkles,
} from '@react-three/drei'
import { ArchitecturalModel } from './ArchitecturalModel'

/**
 * Scroll-driven camera: as the page scrolls the camera rises AND orbits a few
 * degrees around the model, so leaving the hero reads as a slow crane shot
 * rather than a static card (§7).
 */
function ScrollRig() {
  const { camera } = useThree()
  const progress = useRef(0)

  useEffect(() => {
    const onScroll = () => {
      progress.current = Math.min(1, window.scrollY / window.innerHeight)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useFrame((_, delta) => {
    const p = progress.current
    const angle = 0.18 + p * 0.5
    const radius = 6.6 - p * 1.1
    const targetX = Math.sin(angle) * radius
    const targetZ = Math.cos(angle) * radius
    const targetY = 1.4 + p * 1.5
    const ease = Math.min(1, delta * 2)
    camera.position.x += (targetX - camera.position.x) * ease
    camera.position.y += (targetY - camera.position.y) * ease
    camera.position.z += (targetZ - camera.position.z) * ease
    camera.lookAt(0, 0.05, 0)
  })

  return null
}

/** Slow rise-and-fall on the key light — the "lighting animation" of §7. */
function BreathingLights() {
  const key = useRef<{ intensity: number } | null>(null)
  useFrame(({ clock }) => {
    if (key.current) key.current.intensity = 2.0 + Math.sin(clock.elapsedTime * 0.55) * 0.3
  })
  return (
    <>
      <ambientLight intensity={0.5} color="#F6F2EA" />
      <directionalLight
        ref={key as never}
        position={[3.6, 5.4, 3.0]}
        intensity={2.0}
        color="#FFEBD0"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-4.2, 2.2, -2.8]} intensity={0.5} color="#C79A5B" />
      <spotLight position={[0, 5.8, -4.2]} angle={0.6} penumbra={1} intensity={0.6} color="#8FA6AD" />
    </>
  )
}

export default function HeroCanvas() {
  const [pointer, setPointer] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      setPointer({
        x: (event.clientX / window.innerWidth) * 2 - 1,
        y: (event.clientY / window.innerHeight) * 2 - 1,
      })
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  return (
    <Canvas
      shadows
      // Cap the pixel ratio: full DPR on a 3x display costs far more than it shows.
      dpr={[1, 1.6]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      className="!absolute inset-0"
      aria-hidden
    >
      <PerspectiveCamera makeDefault fov={37} position={[1.2, 1.4, 6.5]} />
      <ScrollRig />
      <BreathingLights />

      {/*
        Studio environment built from light panels — rendered once (frames={1})
        and entirely local, so bronze, glass and water pick up believable
        reflections without downloading an HDRI.
      */}
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2.6} color="#FFE9CB" position={[5, 6, 4]} scale={[9, 7, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.1} color="#9FB4BC" position={[-6, 4, -3]} scale={[10, 8, 1]} target={[0, 0, 0]} />
        <Lightformer form="ring" intensity={1.4} color="#C79A5B" position={[0, 7, -6]} scale={[5, 5, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={0.6} color="#F6F2EA" position={[0, -4, 6]} scale={[12, 4, 1]} target={[0, 0, 0]} />
      </Environment>

      <ArchitecturalModel pointer={pointer} />

      {/* Warm dust motes drifting around the pavilion */}
      <Sparkles count={46} scale={[7, 4, 5]} size={1.7} speed={0.28} opacity={0.5} color="#E5CB9C" position={[0, 0.6, 0]} />

      <ContactShadows position={[0, -1.34, 0]} opacity={0.46} scale={11} blur={2.5} far={4} color="#171310" />
      <fog attach="fog" args={['#171310', 9.5, 20]} />
    </Canvas>
  )
}
