
import { useEffect, useState, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import Scene from './Scene'

function useStage() {
  const calc = () => {
    let h = window.innerHeight, w = (h * 9) / 16
    if (w > window.innerWidth) {
      w = window.innerWidth
      h = (w * 16) / 9
    }
    return { w: Math.floor(w), h: Math.floor(h), dpr: 1920 / Math.floor(h) }
  }
  const [s, set] = useState(calc)
  useEffect(() => {
    const on = () => set(calc())
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return s
}

export default function App() {
  const stage = useStage()
  const q = new URLSearchParams(window.location.search)
  const density = q.has('q') ? Number(q.get('q')) : 1
  const [playId, setPlayId] = useState(0)
  const [paused, setPaused] = useState(false)
  const [exportReq, setExportReq] = useState(null)
  const [progress, setProgress] = useState(null)
  const audioRef = useRef(null)
  const [musicPlaying, setMusicPlaying] = useState(false)

  const toggleMusic = async () => {
    if (!audioRef.current) return
    if (musicPlaying) {
      audioRef.current.pause()
      setMusicPlaying(false)
    } else {
      try {
        await audioRef.current.play()
        setMusicPlaying(true)
      } catch {
        setMusicPlaying(false)
      }
    }
  }

  useEffect(() => {
    const on = (e) => {
      if (e.code === 'Space') {
        e.preventDefault()
        setPaused((p) => !p)
      } else if (e.key === 'r' || e.key === 'R') {
        setPaused(false)
        setPlayId((n) => n + 1)
      } else if (e.key === 'f' || e.key === 'F') {
        document.fullscreenElement
          ? document.exitFullscreen()
          : document.documentElement.requestFullscreen?.()
      } else if ((e.key === 'e' || e.key === 'E') && progress === null) {
        setProgress(0)
        setExportReq({
          fps: q.has('xfps') ? Number(q.get('xfps')) : e.shiftKey ? 60 : 30,
          id: Date.now()
        })
      }
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [progress])

  return (
    <div className="stage">
      <div style={{ width: stage.w, height: stage.h }}>
        <Canvas
          dpr={stage.dpr}
          gl={{ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }}
          camera={{ fov: 38, near: 0.1, far: 200, position: [0, 1, 30] }}
        >
          <Scene
            key={playId}
            density={density}
            playId={playId}
            paused={paused}
            exportRequest={exportReq}
            onExportProgress={setProgress}
            onStats={(s) => {
              window.__bouquetStats = s
              console.info('[bouquet]', s.roses + s.foliage + s.dust, 'particles', s)
            }}
          />
        </Canvas>
      </div>

      {progress !== null && (
        <div className="progress" style={{ transform: `scaleX(${progress})` }} />
      )}

      <audio ref={audioRef} src="/havin.mp3" loop preload="auto" />

      <div style={{
        position: 'fixed',
        bottom: '7%',
        left: 0,
        width: '100%',
        textAlign: 'center',
        zIndex: 10,
        pointerEvents: 'none'
      }}>
        <div style={{
          color: '#fff',
          fontSize: 'clamp(30px, 8vw, 48px)',
          fontWeight: 'bold',
          textShadow: '0 2px 15px #ff1744',
          marginBottom: '18px'
        }}>
          Havin ❤️
        </div>

        <button
          onClick={toggleMusic}
          style={{
            pointerEvents: 'auto',
            border: '1px solid #ff8da1',
            borderRadius: '30px',
            padding: '13px 25px',
            background: 'rgba(80, 0, 25, 0.85)',
            color: 'white',
            fontSize: '16px'
          }}
        >
          {musicPlaying ? '⏸ Müziği durdur' : '🎵 Müziği başlat'}
        </button>
      </div>
    </div>
  )
}
