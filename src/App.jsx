import { useState, useCallback, useRef, useEffect } from 'react'
import Dial from './components/Dial'
import WaveCanvas from './components/WaveCanvas'
import Controls from './components/Controls'
import Presets from './components/Presets'
import InfoCards from './components/InfoCards'
import SweepControls from './components/SweepControls'
import FrequencyTimeline from './components/FrequencyTimeline'
import { useAudio } from './hooks/useAudio'

const MIN_FREQ = 20
const MAX_FREQ = 20000

function App() {
  const [frequency, setFrequency] = useState(440) // Start at A4 for manual mode
  const [isSweeping, setIsSweeping] = useState(false)
  const [sweepSpeed, setSweepSpeed] = useState(1) // 1 = normal, 0.5 = slow, 2 = fast
  const [maxHeard, setMaxHeard] = useState(null)
  const [mode, setMode] = useState('sweep') // 'sweep' or 'manual'
  const { isPlaying, analyser, togglePlay, startTone, stopTone } = useAudio(frequency)

  const sweepIntervalRef = useRef(null)

  const handleFrequencyChange = useCallback((newFreq) => {
    setFrequency(newFreq)
  }, [])

  // Auto-sweep logic
  useEffect(() => {
    if (isSweeping && isPlaying) {
      sweepIntervalRef.current = setInterval(() => {
        setFrequency(prevFreq => {
          // Logarithmic increase for perceptually even sweep
          const logMin = Math.log10(MIN_FREQ)
          const logMax = Math.log10(MAX_FREQ)
          const logCurrent = Math.log10(prevFreq)

          // Increase by small logarithmic step (adjustable by speed)
          const step = 0.002 * sweepSpeed
          const newLogFreq = logCurrent + step

          if (newLogFreq >= logMax) {
            // Reached max, stop sweep
            setIsSweeping(false)
            return MAX_FREQ
          }

          return Math.round(Math.pow(10, newLogFreq))
        })
      }, 50) // 50ms interval = 20 updates per second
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
    setFrequency(MIN_FREQ) // Reset to start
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
  }, [frequency])

  const resetTest = useCallback(() => {
    setIsSweeping(false)
    stopTone()
    setFrequency(MIN_FREQ)
    setMaxHeard(null)
  }, [stopTone])

  // Format frequency for display
  const formatFrequency = (freq) => {
    if (freq >= 1000) {
      return (freq / 1000).toFixed(1).replace(/\.0$/, '') + 'k'
    }
    return freq.toString()
  }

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
        </div>

        {/* Sweep Controls - Primary Action */}
        <SweepControls
          isSweeping={isSweeping}
          isPlaying={isPlaying}
          sweepSpeed={sweepSpeed}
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
