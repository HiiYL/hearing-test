import { useState, useCallback, useRef, useEffect } from 'react'
import Dial from './components/Dial'
import WaveCanvas from './components/WaveCanvas'
import Controls from './components/Controls'
import Presets from './components/Presets'
import InfoCards from './components/InfoCards'
import SweepControls from './components/SweepControls'
import FrequencyTimeline from './components/FrequencyTimeline'
import VolumeControl from './components/VolumeControl'
import { useAudio } from './hooks/useAudio'

const MIN_FREQ = 20
const MAX_FREQ = 20000

function App() {
  const [frequency, setFrequency] = useState(440)
  const [isSweeping, setIsSweeping] = useState(false)
  const [sweepSpeed, setSweepSpeed] = useState(1)
  const [maxHeard, setMaxHeard] = useState(null)
  const { isPlaying, analyser, togglePlay, startTone, stopTone, volume, setVolume } = useAudio(frequency)

  const sweepIntervalRef = useRef(null)

  const handleFrequencyChange = useCallback((newFreq) => {
    setFrequency(newFreq)
  }, [])

  // Keyboard shortcut for marking heard
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code === 'Space' && isSweeping && isPlaying) {
        e.preventDefault()
        setMaxHeard(frequency)
        setIsSweeping(false)
        stopTone()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isSweeping, isPlaying, frequency, stopTone])

  // Auto-sweep logic
  useEffect(() => {
    if (isSweeping && isPlaying) {
      sweepIntervalRef.current = setInterval(() => {
        setFrequency(prevFreq => {
          const logMin = Math.log10(MIN_FREQ)
          const logMax = Math.log10(MAX_FREQ)
          const logCurrent = Math.log10(prevFreq)
          const step = 0.002 * sweepSpeed
          const newLogFreq = logCurrent + step

          if (newLogFreq >= logMax) {
            setIsSweeping(false)
            return MAX_FREQ
          }

          return Math.round(Math.pow(10, newLogFreq))
        })
      }, 50)
    } else {
      if (sweepIntervalRef.current) {
        clearInterval(sweepIntervalRef.current)
        sweepIntervalRef.current = null
      }
    }

    return () => {
      if (sweepIntervalRef.current) {
        clearInterval(sweepIntervalRef.current)
      }
    }
  }, [isSweeping, isPlaying, sweepSpeed])

  const startSweep = useCallback(() => {
    setFrequency(MIN_FREQ)
    setMaxHeard(null)
    setIsSweeping(true)
    if (!isPlaying) {
      startTone()
    }
  }, [isPlaying, startTone])

  const stopSweep = useCallback(() => {
    setIsSweeping(false)
    stopTone()
  }, [stopTone])

  const markHeard = useCallback(() => {
    setMaxHeard(frequency)
    setIsSweeping(false)
    stopTone()
  }, [frequency, stopTone])

  const resetTest = useCallback(() => {
    setIsSweeping(false)
    stopTone()
    setFrequency(MIN_FREQ)
    setMaxHeard(null)
  }, [stopTone])

  const formatFrequency = (freq) => {
    if (freq >= 1000) {
      return (freq / 1000).toFixed(1).replace(/\.0$/, '') + 'k'
    }
    return freq.toString()
  }

  // Calculate sweep progress percentage
  const sweepProgress = (() => {
    const logMin = Math.log10(MIN_FREQ)
    const logMax = Math.log10(MAX_FREQ)
    const logCurrent = Math.log10(frequency)
    return ((logCurrent - logMin) / (logMax - logMin)) * 100
  })()

  return (
    <div className="app">
      {/* Background effects */}
      <div className="bg-gradient"></div>
      <div className="bg-noise"></div>

      {/* Header */}
      <header className="header">
        <h1>Hearing <span className="gradient-text">Frequency</span> Test</h1>
        <p className="subtitle">Discover your hearing range • 20Hz to 20kHz</p>
      </header>

      {/* Main content */}
      <main className="main">
        {/* Frequency Display & Dial */}
        <div className="dial-container">
          {/* Frequency display */}
          <div className="frequency-display">
            <span className="frequency-value">{formatFrequency(frequency)}</span>
            <span className="frequency-unit">Hz</span>
          </div>

          {/* Max heard indicator */}
          {maxHeard && (
            <div className="max-heard">
              <span className="max-heard-label">🎯 Your limit:</span>
              <span className="max-heard-value">{formatFrequency(maxHeard)} Hz</span>
            </div>
          )}

          {/* Dial wrapper */}
          <div className="dial-wrapper">
            <WaveCanvas isPlaying={isPlaying} analyser={analyser} frequency={frequency} />
            <Dial
              frequency={frequency}
              onFrequencyChange={handleFrequencyChange}
              isPlaying={isPlaying}
              disabled={isSweeping}
            />
          </div>

          {/* Frequency range labels */}
          <div className="frequency-labels">
            <span className="freq-label low">20 Hz</span>
            <span className="freq-label high">20 kHz</span>
          </div>

          {/* Volume Control */}
          <VolumeControl volume={volume} onVolumeChange={setVolume} />
        </div>

        {/* Sweep Controls - Primary Action */}
        <SweepControls
          isSweeping={isSweeping}
          isPlaying={isPlaying}
          sweepSpeed={sweepSpeed}
          sweepProgress={sweepProgress}
          currentFrequency={frequency}
          onSpeedChange={setSweepSpeed}
          onStartSweep={startSweep}
          onStopSweep={stopSweep}
          onMarkHeard={markHeard}
          onReset={resetTest}
        />

        {/* Frequency Timeline with age indicators */}
        <FrequencyTimeline
          currentFrequency={frequency}
          maxHeard={maxHeard}
        />

        {/* Manual Controls - Secondary */}
        {!isSweeping && (
          <>
            <Controls
              isPlaying={isPlaying}
              onToggle={togglePlay}
              isSweeping={isSweeping}
            />

            {/* Preset buttons */}
            <Presets
              currentFrequency={frequency}
              onFrequencySelect={handleFrequencyChange}
              disabled={isSweeping}
            />
          </>
        )}

        {/* Info cards */}
        <InfoCards />
      </main>

      {/* Footer */}
      <footer className="footer">
        <p>🎧 Use headphones for accurate results • Not a medical diagnostic tool</p>
      </footer>
    </div>
  )
}

export default App
