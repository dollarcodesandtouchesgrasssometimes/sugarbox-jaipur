import { Environment, Lightformer } from '@react-three/drei'

/** Studio lighting built from soft panels, so no HDR file is downloaded. */
export function Studio({ intensity = 1 }: { intensity?: number }) {
  return (
    <>
      <Environment resolution={128} frames={1}>
        <color attach="background" args={['#4a2a20']} />
        <Lightformer form="rect" intensity={5 * intensity} color="#fff1df" position={[-4, 5, 3]} scale={[5, 3, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={3.2 * intensity} color="#ffc7a0" position={[5, 2, -2]} scale={[2, 5, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={0.9 * intensity} color="#ffd0a0" position={[0, 0, 7]} scale={[8, 4, 1]} target={[0, 0, 0]} />
      </Environment>
      <directionalLight position={[-4, 6, 5]} intensity={2.1 * intensity} color="#ffeeda" />
      <directionalLight position={[5, 3, -3]} intensity={1.5 * intensity} color="#ffb48c" />
    </>
  )
}
