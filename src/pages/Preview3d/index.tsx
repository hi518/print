import {
  Suspense,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { Canvas, useLoader } from '@react-three/fiber'
import { OrbitControls, useGLTF, Center, useFBX, Grid } from '@react-three/drei'
import { useLocation, useNavigate } from 'react-router-dom'
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js'
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js'
import * as THREE from 'three'

type PreviewState = {
  filePaths?: string[]
  filePath?: string
} | null

type ModelProps = {
  url: string
  fileName: string
}

function GltfModel({ url }: { url: string }) {
  const gltf = useGLTF(url)
  return <primitive object={gltf.scene} />
}

function FbxModel({ url }: { url: string }) {
  const fbx = useFBX(url)
  return <primitive object={fbx} />
}

function ObjModel({ url }: { url: string }) {
  const obj = useLoader(OBJLoader, url)
  return <primitive object={obj} />
}

function StlModel({ url }: { url: string }) {
  const geometry = useLoader(STLLoader, url)
  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial
        roughness={0.525}
        metalness={0}
        envMapIntensity={2}
        flatShading={true}
        side={THREE.DoubleSide}
        transparent={true}
        opacity={1}
        color={0xAB9184}
      />
    </mesh>
  )
}

function Model({ url, fileName }: ModelProps) {
  const ext = fileName.split('.').pop()?.toLowerCase()

  if (ext === 'fbx') return <FbxModel url={url} />
  if (ext === 'obj') return <ObjModel url={url} />
  if (ext === 'stl') return <StlModel url={url} />

  return <GltfModel url={url} />
}

const SCENE_SIZE = 10
const MODEL_SIZE = 2

function ScalingWrapper({
  children,
  maxSize = MODEL_SIZE,
}: {
  children: React.ReactNode
  maxSize?: number
}) {
  const ref = useRef<THREE.Group>(null)
  const [scale, setScale] = useState(1)

  useLayoutEffect(() => {
    if (!ref.current) return
    const box = new THREE.Box3().setFromObject(ref.current)
    const size = new THREE.Vector3()
    box.getSize(size)
    const maxDim = Math.max(size.x, size.y, size.z)
    if (maxDim > 0) setScale(maxSize / maxDim)
  }, [maxSize])

  return (
    <group ref={ref} scale={scale}>
      {children}
    </group>
  )
}

useGLTF.preload('/noop.glb')

export default function Preview3d() {
  const location = useLocation()
  const navigate = useNavigate()

  const state = (location.state as PreviewState) || null

  const filePaths = useMemo(() => {
    const statePaths =
      state?.filePaths ?? (state?.filePath ? [state.filePath] : null)

    let storedPaths: string[] | null = null
    const rawList = localStorage.getItem('lastModelPaths')
    const rawSingle = localStorage.getItem('lastModelPath')

    if (rawList) {
      try {
        const parsed = JSON.parse(rawList)
        if (Array.isArray(parsed)) {
          storedPaths = parsed.filter((p): p is string => typeof p === 'string')
        }
      } catch {
        storedPaths = null
      }
    } else if (rawSingle) {
      storedPaths = [rawSingle]
    }

    return statePaths ?? storedPaths ?? []
  }, [state])

  type Source = { url: string; fileName: string; index: number }

  const [sources, setSources] = useState<Source[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (filePaths.length === 0 || !window.ipcRenderer) {
      setSources([])
      return
    }

    let cancelled = false
    const objectUrls: string[] = []

    ;(async () => {
      try {
        const results: Source[] = []

        for (let i = 0; i < filePaths.length; i += 1) {
          const currentPath = filePaths[i]
          const data = (await window.ipcRenderer.invoke(
            'read-model-file',
            currentPath,
          )) as ArrayBuffer | Uint8Array

          if (cancelled) return

          const array = data instanceof Uint8Array ? data : new Uint8Array(data)
          const blob = new Blob([array as unknown as BlobPart], {
            type: 'application/octet-stream',
          })
          const url = URL.createObjectURL(blob)
          objectUrls.push(url)

          const fileName = currentPath.split(/[\\/]/).pop() ?? `model-${i + 1}`

          results.push({ url, fileName, index: i })
        }

        if (!cancelled) {
          setSources(results)
          setError(null)
        }
      } catch (e) {
        console.error(e)
        if (!cancelled) {
          setError('Failed to load models')
          setSources([])
        }
      }
    })()

    return () => {
      cancelled = true
      objectUrls.forEach((url) => URL.revokeObjectURL(url))
    }
  }, [filePaths])

  if (filePaths.length === 0) {
    return (
      <div className='flex h-full w-full flex-col items-center justify-center gap-4'>
        <div className='text-white-alpha-65 text-sm'>No model to preview</div>
        <button
          type='button'
          className='btn btn-secondary'
          onClick={() => navigate('/')}
        >
          Back
        </button>
      </div>
    )
  }

  if (error) {
    return (
      <div className='flex h-full w-full flex-col items-center justify-center gap-4'>
        <div className='text-white-alpha-65 text-sm'>{error}</div>
        <button
          type='button'
          className='btn btn-secondary'
          onClick={() => navigate('/')}
        >
          Back
        </button>
      </div>
    )
  }

  if (sources.length === 0) {
    return (
      <div className='flex h-full w-full flex-col items-center justify-center gap-4'>
        <div className='text-white-alpha-65 text-sm'>Loading models...</div>
        <button
          type='button'
          className='btn btn-secondary'
          onClick={() => navigate('/')}
        >
          Back
        </button>
      </div>
    )
  }

  return (
    <div className='flex h-full w-full flex-col'>
      <header className='flex items-center justify-between px-4 py-2'>
        <div className='text-sm text-white-alpha-74'>
          {sources.length === 1
            ? sources[0]?.fileName
            : `${sources.length} models`}
        </div>
        <button
          type='button'
          className='btn btn-secondary'
          onClick={() => navigate('/')}
        >
          Choose another file
        </button>
      </header>
      <div className='flex-1'>
        <Canvas camera={{ position: [0, 1.5, 3], fov: 45 }}>
          <color attach='background' args={['#0d0d0d']} />
          <ambientLight intensity={1} color={0xffffff} />
          <directionalLight
            position={[2.5, 3.5, 2.0]}
            intensity={2.1}
            color={0xfff2d5}
          />
          <directionalLight
            position={[-2.0, 2.0, -1.0]}
            intensity={0.7}
            color={0xd5e9ff}
          />
          <directionalLight
            position={[0.0, -3.0, -2.0]}
            intensity={0.9}
            color={0xffffff}
          />
          <Suspense fallback={null}>
            {sources.map((src, index) => {
              const count = sources.length
              const columns = Math.ceil(Math.sqrt(count))
              const rows = Math.ceil(count / columns)
              const spacing = MODEL_SIZE

              const row = Math.floor(index / columns)
              const col = index % columns

              const x = (col - (columns - 1) / 2) * spacing
              const y = ((rows - 1) / 2 - row) * spacing

              return (
                <group key={src.url} position={[x, y, 0]}>
                  <ScalingWrapper maxSize={MODEL_SIZE}>
                    <Center>
                      <Model url={src.url} fileName={src.fileName} />
                    </Center>
                  </ScalingWrapper>
                </group>
              )
            })}
            <Grid
              args={[SCENE_SIZE, SCENE_SIZE]}
              cellSize={1}
              cellThickness={0.5}
              cellColor='#333'
              sectionSize={MODEL_SIZE}
              sectionThickness={1}
              sectionColor='#555'
              fadeDistance={SCENE_SIZE * 2}
              fadeStrength={1}
              infiniteGrid
            />
            <OrbitControls enableDamping />
          </Suspense>
        </Canvas>
      </div>
    </div>
  )
}
