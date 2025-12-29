import { useState, useCallback } from 'react'
import Dial from './components/Dial'
import WaveCanvas from './components/WaveCanvas'
import Controls from './components/Controls'
import Presets from './components/Presets'
import InfoCards from './components/InfoCards'
import { useAudio } from './hooks/useAudio'

function App() {
  const [frequency, setFrequency] = useState(440)
  const { isPlaying, analyser, togglePlay } = useAudio(frequency)

  const handleFrequencyChange = useCallback((newFreq) => {
    setFrequency(newFreq)
  }, [])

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
        <p className="subtitle">Discover your hearing range from 20Hz to 20,000Hz</p>
      </header>

      {/* Main content */}
      <main className="main">
        <div className="dial-container">
          {/* Frequency display */}
          <div className="frequency-display">
            <span className="frequency-value">{formatFrequency(frequency)}</span>
            <span className="frequency-unit">Hz</span>
          </div>

          {/* Dial wrapper */}
          <div className="dial-wrapper">
            <WaveCanvas isPlaying={isPlaying} analyser={analyser} frequency={frequency} />
            <Dial
              frequency={frequency}
              onFrequencyChange={handleFrequencyChange}
              isPlaying={isPlaying}
            />
          </div>

          {/* Frequency range labels */}
          <div className="frequency-labels">
            <span className="freq-label low">20 Hz</span>
            <span className="freq-label high">20 kHz</span>
          </div>
        </div>

        {/* Controls */}
        <Controls isPlaying={isPlaying} onToggle={togglePlay} />

        {/* Preset buttons */}
        <Presets
          currentFrequency={frequency}
          onFrequencySelect={handleFrequencyChange}
        />

        {/* Info cards */}
        <InfoCards />
      </main>

      {/* Footer */}
      <footer className="footer">
        <p>Use headphones for best results • Not a medical diagnostic tool</p>
      </footer>
    </div>
  )
}

export default App
