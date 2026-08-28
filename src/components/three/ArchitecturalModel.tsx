import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { Float } from '@react-three/drei'

const CHARCOAL = '#211C19'
const BRONZE = '#C79A5B'

/** Deterministic PRNG so the texture "stone" is identical on every visit. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function makeTexture(
  size: number,
  draw: (ctx: CanvasRenderingContext2D, size: number) => void,
  options: { repeat?: [number, number]; srgb?: boolean } = {},
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (ctx) draw(ctx, size)
  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  const [rx, ry] = options.repeat ?? [1, 1]
  texture.repeat.set(rx, ry)
  texture.anisotropy = 4
  if (options.srgb !== false) texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

/** Banded limestone: strata lines, pits and faint seams on an ivory base. */
function drawTravertine(ctx: CanvasRenderingContext2D, size: number) {
  const rand = mulberry32(41)
  ctx.fillStyle = '#EDE5D6'
  ctx.fillRect(0, 0, size, size)

  let y = 0
  while (y < size) {
    const band = 5 + rand() * 16
    const tone = 226 + Math.floor(rand() * 22)
    ctx.fillStyle = `rgb(${tone}, ${tone - 6}, ${tone - 22})`
    ctx.globalAlpha = 0.55 + rand() * 0.4
    ctx.fillRect(0, y, size, band)
    ctx.globalAlpha = 1
    if (rand() > 0.55) {
      ctx.strokeStyle = 'rgba(126, 110, 88, 0.28)'
      ctx.lineWidth = 0.8
      ctx.beginPath()
      ctx.moveTo(0, y + band)
      ctx.lineTo(size, y + band + (rand() - 0.5) * 3)
      ctx.stroke()
    }
    y += band
  }

  // Pitting — travertine's signature voids.
  for (let i = 0; i < 900; i += 1) {
    const alpha = 0.05 + rand() * 0.16
    ctx.fillStyle = `rgba(104, 88, 66, ${alpha})`
    const radius = 0.4 + rand() * (rand() > 0.92 ? 2.6 : 1.1)
    ctx.beginPath()
    ctx.ellipse(rand() * size, rand() * size, radius * (1.4 + rand()), radius, 0, 0, Math.PI * 2)
    ctx.fill()
  }
}

/** Fine lime plaster for the cantilevered volume. */
function drawPlaster(ctx: CanvasRenderingContext2D, size: number) {
  const rand = mulberry32(7)
  ctx.fillStyle = '#F4EFE4'
  ctx.fillRect(0, 0, size, size)
  for (let i = 0; i < 2600; i += 1) {
    const tone = 214 + Math.floor(rand() * 40)
    ctx.fillStyle = `rgba(${tone}, ${tone - 5}, ${tone - 20}, ${0.08 + rand() * 0.12})`
    ctx.fillRect(rand() * size, rand() * size, 1 + rand() * 2.4, 1 + rand() * 2.4)
  }
  // Trowel sweeps.
  for (let i = 0; i < 26; i += 1) {
    ctx.strokeStyle = `rgba(190, 178, 152, ${0.05 + rand() * 0.08})`
    ctx.lineWidth = 6 + rand() * 16
    ctx.beginPath()
    const startY = rand() * size
    ctx.moveTo(-20, startY)
    ctx.bezierCurveTo(size * 0.3, startY + (rand() - 0.5) * 60, size * 0.7, startY + (rand() - 0.5) * 60, size + 20, startY)
    ctx.stroke()
  }
}

/** Vertical teak boards with grain, for the service core behind the louvres. */
function drawTeak(ctx: CanvasRenderingContext2D, size: number) {
  const rand = mulberry32(23)
  const plank = size / 8
  for (let i = 0; i < 8; i += 1) {
    const base = 84 + Math.floor(rand() * 26)
    ctx.fillStyle = `rgb(${base + 34}, ${base}, ${Math.max(30, base - 34)})`
    ctx.fillRect(i * plank, 0, plank, size)
    // Grain streaks.
    for (let g = 0; g < 22; g += 1) {
      const x = i * plank + rand() * plank
      ctx.strokeStyle = `rgba(46, 30, 18, ${0.1 + rand() * 0.22})`
      ctx.lineWidth = 0.7 + rand() * 1.4
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.bezierCurveTo(x + (rand() - 0.5) * 8, size * 0.33, x + (rand() - 0.5) * 8, size * 0.66, x + (rand() - 0.5) * 6, size)
      ctx.stroke()
    }
    ctx.fillStyle = 'rgba(24, 15, 9, 0.65)'
    ctx.fillRect(i * plank - 1, 0, 2, size)
  }
}

/**
 * Window wall drawn twice from one deterministic layout: `lit` renders the
 * warm interior glow used as an emissive map, the base renders dusk glass.
 */
function drawWindows(cols: number, rows: number, lit: boolean, seed: number) {
  return (ctx: CanvasRenderingContext2D, size: number) => {
    const rand = mulberry32(seed)
    ctx.fillStyle = lit ? '#000000' : '#2E3A3D'
    ctx.fillRect(0, 0, size, size)
    const cw = size / cols
    const ch = size / rows
    for (let cx = 0; cx < cols; cx += 1) {
      for (let cy = 0; cy < rows; cy += 1) {
        const roll = rand()
        const pad = Math.max(2, cw * 0.07)
        const x = cx * cw + pad
        const y = cy * ch + pad
        const w = cw - pad * 2
        const h = ch - pad * 2
        if (lit) {
          if (roll > 0.52) {
            const glow = ctx.createLinearGradient(x, y, x, y + h)
            glow.addColorStop(0, '#FFE3B0')
            glow.addColorStop(1, '#E8A65C')
            ctx.fillStyle = glow
            ctx.fillRect(x, y, w, h)
            // A figure of furniture shadow inside the room.
            ctx.fillStyle = 'rgba(80, 45, 16, 0.35)'
            ctx.fillRect(x + w * rand() * 0.5, y + h * 0.55, w * (0.18 + rand() * 0.3), h * 0.45)
          } else if (roll > 0.38) {
            ctx.fillStyle = 'rgba(214, 158, 96, 0.28)'
            ctx.fillRect(x, y, w, h)
          }
        } else {
          const tone = 40 + Math.floor(rand() * 34)
          ctx.fillStyle = `rgb(${tone}, ${tone + 8}, ${tone + 10})`
          ctx.fillRect(x, y, w, h)
          // Sky reflection streak.
          ctx.fillStyle = 'rgba(186, 205, 208, 0.16)'
          ctx.beginPath()
          ctx.moveTo(x, y)
          ctx.lineTo(x + w * 0.5, y)
          ctx.lineTo(x, y + h * 0.7)
          ctx.closePath()
          ctx.fill()
        }
      }
    }
  }
}

interface Textures {
  travertine: THREE.CanvasTexture
  travertineBump: THREE.CanvasTexture
  plaster: THREE.CanvasTexture
  teak: THREE.CanvasTexture
  teakBump: THREE.CanvasTexture
  glassLower: THREE.CanvasTexture
  glassLowerGlow: THREE.CanvasTexture
  glassUpper: THREE.CanvasTexture
  glassUpperGlow: THREE.CanvasTexture
}

function buildTextures(): Textures {
  return {
    travertine: makeTexture(512, drawTravertine, { repeat: [2.2, 1.1] }),
    travertineBump: makeTexture(256, drawTravertine, { srgb: false, repeat: [2.2, 1.1] }),
    plaster: makeTexture(512, drawPlaster, { repeat: [2.6, 1] }),
    teak: makeTexture(512, drawTeak, { repeat: [1, 1] }),
    teakBump: makeTexture(256, drawTeak, { srgb: false }),
    glassLower: makeTexture(512, drawWindows(6, 2, false, 91)),
    glassLowerGlow: makeTexture(512, drawWindows(6, 2, true, 91)),
    glassUpper: makeTexture(512, drawWindows(9, 2, false, 57)),
    glassUpperGlow: makeTexture(512, drawWindows(9, 2, true, 57)),
  }
}

const LOUVER_COUNT = 13
const HEDGES: [number, number, number, number][] = [
  // x, z, width, depth — low clipped planting along the plinth edge
  [-1.85, 1.18, 0.6, 0.22],
  [-1.15, 1.24, 0.5, 0.2],
  [1.98, -0.9, 0.26, 0.7],
]

/**
 * "The Pavilion" — a textured miniature villa built from procedural materials:
 * banded travertine, lime plaster, teak boards, bronze louvres and window walls
 * that actually glow. No external model is downloaded; every surface is drawn
 * onto canvases at mount (§7, §33).
 */
export function ArchitecturalModel({ pointer }: { pointer: { x: number; y: number } }) {
  const group = useRef<THREE.Group>(null)
  const glowLower = useRef<THREE.MeshStandardMaterial>(null)
  const glowUpper = useRef<THREE.MeshStandardMaterial>(null)
  const pool = useRef<THREE.MeshStandardMaterial>(null)

  const textures = useMemo(buildTextures, [])

  useEffect(
    () => () => {
      for (const texture of Object.values(textures)) texture.dispose()
    },
    [textures],
  )

  const louvers = useMemo(
    () => Array.from({ length: LOUVER_COUNT }, (_, i) => -0.27 + (0.54 / (LOUVER_COUNT - 1)) * i),
    [],
  )
  const mullions = useMemo(() => Array.from({ length: 5 }, (_, i) => -0.88 + i * 0.44), [])

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime
    if (group.current) {
      // Mouse tracking + a slow idle drift so the model never sits still.
      const targetY = pointer.x * 0.42 + Math.sin(t * 0.22) * 0.05
      const targetX = -pointer.y * 0.2 + Math.cos(t * 0.17) * 0.02
      const ease = Math.min(1, delta * 2.4)
      group.current.rotation.y += (targetY - group.current.rotation.y) * ease
      group.current.rotation.x += (targetX - group.current.rotation.x) * ease
    }
    // Interior lights breathe; the pool shimmer follows at half phase.
    const pulse = 1.05 + Math.sin(t * 0.7) * 0.18
    if (glowLower.current) glowLower.current.emissiveIntensity = pulse
    if (glowUpper.current) glowUpper.current.emissiveIntensity = pulse * 0.92
    if (pool.current) pool.current.roughness = 0.06 + (Math.sin(t * 0.9) + 1) * 0.02
  })

  return (
    <Float speed={1.05} rotationIntensity={0.1} floatIntensity={0.45} floatingRange={[-0.08, 0.08]}>
      <group ref={group} position={[0, -0.32, 0]} scale={0.94}>
        {/* Terraced plinth */}
        <mesh position={[0, -0.63, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.5, 0.15, 3.15]} />
          <meshStandardMaterial map={textures.travertine} bumpMap={textures.travertineBump} bumpScale={2.2} roughness={0.82} />
        </mesh>
        <mesh position={[0, -0.75, 0]} receiveShadow>
          <boxGeometry args={[3.8, 0.1, 2.55]} />
          <meshStandardMaterial color="#D8CEBA" roughness={0.9} />
        </mesh>

        {/* Reflecting pool with bronze rim */}
        <mesh position={[1.52, -0.548, 0.18]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.02, 2.05]} />
          <meshStandardMaterial ref={pool} color="#28444C" roughness={0.07} metalness={0.9} envMapIntensity={1.6} />
        </mesh>
        <mesh position={[1.52, -0.556, 0.18]}>
          <boxGeometry args={[1.12, 0.028, 2.15]} />
          <meshStandardMaterial color={BRONZE} metalness={0.85} roughness={0.32} />
        </mesh>

        {/* Stepping stones */}
        {[-0.15, 0.28, 0.71].map((x) => (
          <mesh key={x} position={[x + 0.35, -0.545, 0.95]} receiveShadow>
            <boxGeometry args={[0.3, 0.02, 0.3]} />
            <meshStandardMaterial color="#E3DAC6" roughness={0.85} />
          </mesh>
        ))}

        {/* Ground floor — banded travertine */}
        <mesh position={[-0.55, -0.16, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.6, 0.8, 2.05]} />
          <meshStandardMaterial map={textures.travertine} bumpMap={textures.travertineBump} bumpScale={2.6} roughness={0.72} />
        </mesh>

        {/* Lower window wall — dusk glass over glowing interiors */}
        <mesh position={[-0.55, -0.15, 1.035]}>
          <planeGeometry args={[2.28, 0.6]} />
          <meshStandardMaterial
            ref={glowLower}
            map={textures.glassLower}
            emissiveMap={textures.glassLowerGlow}
            emissive="#FFC98C"
            emissiveIntensity={1.05}
            metalness={0.7}
            roughness={0.16}
            envMapIntensity={1.2}
          />
        </mesh>
        {mullions.map((x) => (
          <mesh key={x} position={[-0.55 + x, -0.15, 1.045]}>
            <boxGeometry args={[0.03, 0.62, 0.025]} />
            <meshStandardMaterial color={CHARCOAL} roughness={0.4} metalness={0.35} />
          </mesh>
        ))}

        {/* Cantilevered upper storey — lime plaster */}
        <mesh position={[-0.12, 0.44, -0.1]} castShadow receiveShadow>
          <boxGeometry args={[3.12, 0.68, 1.74]} />
          <meshStandardMaterial map={textures.plaster} roughness={0.66} />
        </mesh>

        {/* Ribbon window on the upper volume */}
        <mesh position={[-0.12, 0.44, 0.775]}>
          <planeGeometry args={[2.92, 0.42]} />
          <meshStandardMaterial
            ref={glowUpper}
            map={textures.glassUpper}
            emissiveMap={textures.glassUpperGlow}
            emissive="#FFC98C"
            emissiveIntensity={0.95}
            metalness={0.7}
            roughness={0.16}
            envMapIntensity={1.2}
          />
        </mesh>

        {/* Roof slab + bronze fascia */}
        <mesh position={[-0.12, 0.815, -0.1]} castShadow>
          <boxGeometry args={[3.42, 0.07, 1.98]} />
          <meshStandardMaterial color={CHARCOAL} roughness={0.5} metalness={0.25} />
        </mesh>
        <mesh position={[-0.12, 0.782, -0.1]}>
          <boxGeometry args={[3.46, 0.018, 2.02]} />
          <meshStandardMaterial color={BRONZE} metalness={0.88} roughness={0.28} envMapIntensity={1.4} />
        </mesh>

        {/* Service core: teak boards behind a bronze louvre screen */}
        <mesh position={[1.35, 0.18, -0.52]} castShadow>
          <boxGeometry args={[0.6, 1.82, 0.6]} />
          <meshStandardMaterial map={textures.teak} bumpMap={textures.teakBump} bumpScale={1.6} roughness={0.62} />
        </mesh>
        {louvers.map((x) => (
          <mesh key={x} position={[1.35 + x, 0.18, -0.185]} castShadow>
            <boxGeometry args={[0.024, 1.86, 0.09]} />
            <meshStandardMaterial color={BRONZE} metalness={0.85} roughness={0.3} envMapIntensity={1.5} />
          </mesh>
        ))}

        {/* Slender columns under the cantilever */}
        {[-1.52, 1.08].map((x) => (
          <mesh key={x} position={[x, -0.16, 0.72]} castShadow>
            <cylinderGeometry args={[0.042, 0.042, 0.8, 20]} />
            <meshStandardMaterial color={CHARCOAL} roughness={0.35} metalness={0.4} />
          </mesh>
        ))}

        {/* Roof garden */}
        {(
          [
            [-1.1, 0.92, -0.5],
            [0.55, 0.92, -0.62],
          ] as const
        ).map(([x, y, z]) => (
          <group key={`${x}${z}`} position={[x, y, z]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.035, 0.05, 0.2, 12]} />
              <meshStandardMaterial color="#544131" roughness={0.85} />
            </mesh>
            <mesh position={[0, 0.21, 0]} castShadow>
              <icosahedronGeometry args={[0.155, 1]} />
              <meshStandardMaterial color="#5F7050" roughness={0.9} flatShading />
            </mesh>
          </group>
        ))}

        {/* Clipped hedges on the terrace */}
        {HEDGES.map(([x, z, w, d]) => (
          <mesh key={`${x}${z}`} position={[x, -0.5, z]} castShadow>
            <boxGeometry args={[w, 0.12, d]} />
            <meshStandardMaterial color="#4E5C42" roughness={0.95} />
          </mesh>
        ))}
      </group>
    </Float>
  )
}
