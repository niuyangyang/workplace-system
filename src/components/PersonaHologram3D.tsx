import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { withBase } from '../base'

const HOLO_VERTEX_SHADER = /* glsl */ `
#include <common>
#include <skinning_pars_vertex>

varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec2 vUv;

void main() {
  vUv = uv;
  #include <beginnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>

  vec4 worldPosition = modelMatrix * vec4(transformed, 1.0);
  vWorldPos = worldPosition.xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * objectNormal);

  gl_Position = projectionMatrix * viewMatrix * worldPosition;
}
`

const HOLO_FRAGMENT_SHADER = /* glsl */ `
uniform float uTime;
uniform float uMinY;
uniform float uMaxY;
uniform float uHasMap;
uniform sampler2D uMap;

varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec2 vUv;

void main() {
  vec3 N = normalize(vWorldNormal);
  vec3 V = normalize(cameraPosition - vWorldPos);

  // Fresnel 强青蓝边缘轮廓光（贴合参考图的高对比度全息边缘光感）
  float ndotv = clamp(abs(dot(N, V)), 0.0, 1.0);
  float fresnel = pow(1.0 - ndotv, 2.2);
  float fresnelSoft = pow(1.0 - ndotv, 1.25);

  // 真实立体三点照明（突出衣服褶皱、头盔、靴子、装备立体感）
  vec3 L1 = normalize(vec3(0.55, 0.9, 0.75));
  vec3 L2 = normalize(vec3(-0.75, 0.35, 0.45));
  vec3 L3 = normalize(vec3(0.0, -0.8, 0.3));
  float diff1 = clamp(dot(N, L1) * 0.65 + 0.38, 0.0, 1.0);
  float diff2 = clamp(dot(N, L2) * 0.45 + 0.2, 0.0, 1.0);
  float underBounce = clamp(dot(N, L3), 0.0, 1.0) * 0.42;

  // 保留真实写实贴图纹理细节，微调为冷青战术全息色阶
  vec3 albedo = vec3(0.28, 0.38, 0.48);
  if (uHasMap > 0.5) {
    vec3 raw = texture2D(uMap, vUv).rgb;
    float lum = dot(raw, vec3(0.299, 0.587, 0.114));
    // 保留 52% 写实原色 + 48% 战术青灰高对比明暗
    vec3 coolTint = mix(vec3(0.10, 0.20, 0.30), vec3(0.58, 0.84, 0.96), pow(clamp(lum * 1.15, 0.0, 1.0), 0.92));
    albedo = mix(coolTint, raw * vec3(0.76, 0.95, 1.08), 0.52);
  }

  vec3 lit = albedo * (diff1 * 0.92 + diff2 * 0.32 + 0.22);

  // 脚底全息底座向上反光
  float normY = clamp((vWorldPos.y - uMinY) / max(0.001, uMaxY - uMinY), 0.0, 1.0);
  float footGlow = exp(-normY * 5.2) * 0.52;

  // 细微表面全息坐标网格 + 水平扫描纹
  float gridX = smoothstep(0.955, 0.995, abs(cos(vWorldPos.x * 46.0)));
  float gridY = smoothstep(0.955, 0.995, abs(cos(vWorldPos.y * 46.0)));
  float grid = max(gridX, gridY) * 0.16;
  float scanFine = 0.5 + 0.5 * sin(vWorldPos.y * 185.0 - uTime * 3.2);

  // 自上而下扫过的全息扫描光带
  float sweepPos = 1.0 - fract(uTime * 0.2);
  float sweep = exp(-pow((normY - sweepPos) * 22.0, 2.0));

  // 合成最终光学全息色彩
  vec3 cyanRim = vec3(0.32, 0.86, 1.0);
  vec3 electricBlue = vec3(0.18, 0.56, 0.98);
  vec3 col = lit * mix(0.95, 1.04, scanFine);
  col += cyanRim * (fresnel * 1.15 + fresnelSoft * 0.18 + underBounce * 0.38);
  col += electricBlue * (grid + footGlow * 0.75);
  col = mix(col, vec3(0.84, 0.98, 1.0), clamp(sweep * 0.65, 0.0, 0.85));

  // 实体感强、轮廓锐利，边缘微透呈现全息投影质感
  float alpha = clamp(0.86 + fresnel * 0.14 + sweep * 0.1, 0.82, 0.98);
  gl_FragColor = vec4(col, alpha);
}
`

const CONE_VERTEX_SHADER = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

const CONE_FRAGMENT_SHADER = /* glsl */ `
uniform float uTime;
varying vec2 vUv;
void main() {
  float fade = pow(1.0 - vUv.y, 1.8);
  // 垂直光柱条纹（模拟参考图底座向上喷射的全息光束）
  float rays = 0.65 + 0.35 * sin(vUv.x * 62.8318 + uTime * 0.6) * sin(vUv.x * 125.6637 - uTime * 0.9);
  vec3 col = mix(vec3(0.16, 0.54, 0.98), vec3(0.45, 0.9, 1.0), vUv.y);
  gl_FragColor = vec4(col, fade * rays * 0.24);
}
`

const PEDESTAL_VERTEX_SHADER = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

const PEDESTAL_FRAGMENT_SHADER = /* glsl */ `
uniform float uTime;
varying vec2 vUv;
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  if (r > 1.0) discard;
  float a = atan(p.y, p.x);

  // 多层精密同心光环 + 刻度虚线（还原参考图高科技投影圆盘）
  float ringOuter = smoothstep(0.018, 0.0, abs(r - 0.95));
  float ringMid   = smoothstep(0.024, 0.0, abs(r - 0.78));
  float ringInner = smoothstep(0.02, 0.0, abs(r - 0.56));
  float ringCore  = smoothstep(0.016, 0.0, abs(r - 0.34));

  float ticks = step(0.45, sin(a * 48.0 + uTime * 0.45)) * smoothstep(0.045, 0.0, abs(r - 0.86));
  float segs  = step(0.15, sin(a * 8.0 - uTime * 0.35)) * smoothstep(0.032, 0.0, abs(r - 0.67));
  float crossHair = (smoothstep(0.008, 0.0, abs(p.x)) + smoothstep(0.008, 0.0, abs(p.y))) * smoothstep(0.95, 0.2, r) * 0.22;
  float coreGlow = exp(-r * 2.6) * 0.55;

  float intensity = ringOuter * 0.75 + ringMid * 0.95 + ringInner * 0.8 + ringCore * 0.6 + ticks * 0.65 + segs * 0.7 + crossHair + coreGlow;
  vec3 col = mix(vec3(0.18, 0.48, 0.96), vec3(0.42, 0.9, 1.0), clamp(intensity, 0.0, 1.0));
  float alpha = clamp(intensity * 0.72, 0.0, 0.92);
  gl_FragColor = vec4(col, alpha);
}
`

function createHoloMaterial(map: THREE.Texture | null, sharedTime: { value: number }) {
  return new THREE.ShaderMaterial({
    vertexShader: HOLO_VERTEX_SHADER,
    fragmentShader: HOLO_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: true,
    side: THREE.FrontSide,
    uniforms: {
      uTime: sharedTime,
      uMinY: { value: -1.06 },
      uMaxY: { value: 1.06 },
      uHasMap: { value: map ? 1.0 : 0.0 },
      uMap: { value: map },
    },
  })
}

function HologramScene({
  speed,
  paused,
  dragOffsetRef,
  onReady,
}: {
  speed: number
  paused: boolean
  dragOffsetRef: React.MutableRefObject<number>
  onReady: () => void
}) {
  const rootRef = useRef<THREE.Group>(null)
  const particlesRef = useRef<THREE.Points>(null)
  const mixerRef = useRef<THREE.AnimationMixer | null>(null)
  const createdMatsRef = useRef<THREE.ShaderMaterial[]>([])
  const sharedTimeRef = useRef({ value: 0 })
  const [model, setModel] = useState<THREE.Group | null>(null)

  const coneMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: CONE_VERTEX_SHADER,
        fragmentShader: CONE_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: {
          uTime: sharedTimeRef.current,
        },
      }),
    [],
  )

  const pedestalMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: PEDESTAL_VERTEX_SHADER,
        fragmentShader: PEDESTAL_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: {
          uTime: sharedTimeRef.current,
        },
      }),
    [],
  )

  const particleGeo = useMemo(() => {
    const count = 56
    const pos = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 8 + i * 0.6
      const radius = 0.36 + (i % 8) * 0.085
      pos[i * 3] = Math.cos(angle) * radius
      pos[i * 3 + 1] = -1.08 + (i / count) * 2.15
      pos[i * 3 + 2] = Math.sin(angle) * radius
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    return geo
  }, [])

  useEffect(() => {
    let alive = true
    const loader = new GLTFLoader()
    loader.load(
      withBase('/models/persona-3d.glb'),
      (gltf) => {
        if (!alive) return
        const scene = gltf.scene

        // 默认正向朝向镜头（图生 3D 模型一般默认面向 +Z）
        scene.rotation.y = 0
        scene.updateMatrixWorld(true)

        // 先绑定并推进一帧 Idle 动画，再按真实站立姿态计算包围盒
        if (gltf.animations && gltf.animations.length > 0) {
          const mixer = new THREE.AnimationMixer(scene)
          const idleClip =
            gltf.animations.find((a) => /^idle$/i.test(a.name)) ??
            gltf.animations.find((a) => /idle/i.test(a.name)) ??
            gltf.animations[0]
          mixer.clipAction(idleClip).play()
          mixer.update(0.02)
          mixerRef.current = mixer
          scene.updateMatrixWorld(true)
        }

        const box = new THREE.Box3().setFromObject(scene)
        const size = new THREE.Vector3()
        const center = new THREE.Vector3()
        box.getSize(size)
        box.getCenter(center)

        const scale = size.y > 0.001 ? 2.08 / size.y : 1
        scene.scale.setScalar(scale)
        scene.position.set(-center.x * scale, -box.min.y * scale - 1.06, -center.z * scale)

        // 为每个网格保留原始高精 PBR 纹理并套用写实全息边缘光着色器
        const mats: THREE.ShaderMaterial[] = []
        scene.traverse((obj) => {
          const mesh = obj as THREE.Mesh
          if (mesh.isMesh) {
            const origMat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material
            const origMap = (origMat as THREE.MeshStandardMaterial | undefined)?.map ?? null
            const mat = createHoloMaterial(origMap, sharedTimeRef.current)
            mats.push(mat)
            mesh.material = mat
            mesh.frustumCulled = false
          }
        })
        createdMatsRef.current = mats

        setModel(scene)
        onReady()
      },
      undefined,
      () => {
        if (alive) onReady()
      },
    )
    return () => {
      alive = false
    }
  }, [onReady])

  useEffect(() => {
    return () => {
      mixerRef.current?.stopAllAction()
      mixerRef.current = null
      createdMatsRef.current.forEach((m) => m.dispose())
      createdMatsRef.current = []
      coneMaterial.dispose()
      pedestalMaterial.dispose()
      particleGeo.dispose()
    }
  }, [coneMaterial, pedestalMaterial, particleGeo])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const t = state.clock.getElapsedTime()
    sharedTimeRef.current.value = t
    mixerRef.current?.update(dt)

    if (rootRef.current) {
      if (!paused) {
        rootRef.current.rotation.y += dt * speed
      }
      if (Math.abs(dragOffsetRef.current) > 0.0001) {
        rootRef.current.rotation.y += dragOffsetRef.current
        dragOffsetRef.current = 0
      }
    }

    if (particlesRef.current) {
      const attr = particlesRef.current.geometry.getAttribute('position') as THREE.BufferAttribute
      for (let i = 0; i < attr.count; i++) {
        let y = attr.getY(i) + dt * (0.26 + (i % 5) * 0.05)
        if (y > 1.08) y = -1.08
        attr.setY(i, y)
      }
      attr.needsUpdate = true
      if (!paused) particlesRef.current.rotation.y += dt * 0.25
    }
  })

  return (
    <>
      <ambientLight intensity={0.95} />
      <directionalLight position={[2, 4, 3]} intensity={1.3} />

      {/* 3D 写实全息主体（匀速 360° 自转） */}
      <group ref={rootRef}>
        {model && <primitive object={model} />}
      </group>

      {/* 脚下精密多层发光投影圆盘 + 向上体积光束 */}
      <group position={[0, -1.07, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} material={pedestalMaterial}>
          <planeGeometry args={[1.95, 1.95]} />
        </mesh>
        <mesh position={[0, 0.72, 0]} material={coneMaterial}>
          <cylinderGeometry args={[0.58, 0.88, 1.44, 64, 1, true]} />
        </mesh>
      </group>

      {/* 3D 螺旋上升全息光粒 */}
      <points ref={particlesRef} geometry={particleGeo}>
        <pointsMaterial color="#38bdf8" size={0.03} transparent opacity={0.8} sizeAttenuation depthWrite={false} />
      </points>
    </>
  )
}

export default function PersonaHologram3D({
  speed = 0.55,
  paused = false,
}: {
  speed?: number
  paused?: boolean
}) {
  const [ready, setReady] = useState(false)
  const draggingRef = useRef(false)
  const lastXRef = useRef(0)
  const dragOffsetRef = useRef(0)

  return (
    <div
      className="holo-3d-canvas-wrap"
      onPointerDown={(e) => {
        draggingRef.current = true
        lastXRef.current = e.clientX
        ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
      }}
      onPointerMove={(e) => {
        if (!draggingRef.current) return
        const dx = e.clientX - lastXRef.current
        lastXRef.current = e.clientX
        dragOffsetRef.current += dx * 0.012
      }}
      onPointerUp={(e) => {
        draggingRef.current = false
        try {
          ;(e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId)
        } catch {
          // ignore
        }
      }}
      title="可左右拖拽 360° 查看立体全息人物"
    >
      {!ready && <div className="holo-3d-loading">3D 全息建模加载中…</div>}
      <Canvas
        dpr={[1, 2]}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        camera={{ position: [0, 0.06, 3.28], fov: 38 }}
        style={{ background: 'transparent' }}
      >
        <HologramScene
          speed={speed}
          paused={paused}
          dragOffsetRef={dragOffsetRef}
          onReady={() => setReady(true)}
        />
      </Canvas>
    </div>
  )
}
