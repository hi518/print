import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'

export default function About() {
  return (
    <div className="h-full w-full">
      <Canvas>
        <OrbitControls />
        <mesh>
          <boxGeometry />
          <meshBasicMaterial color="red" />
        </mesh>
      </Canvas>
    </div>
  )
}
