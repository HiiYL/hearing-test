import { useState, useRef, useCallback, useEffect } from 'react'

/**
 * FrequencyVerifier - Uses microphone to capture audio and analyze the frequency
 * to verify that the generated tone matches the expected frequency.
 */
function FrequencyVerifier({ expectedFrequency, isPlaying }) {
    const [isListening, setIsListening] = useState(false)
    const [detectedFrequency, setDetectedFrequency] = useState(null)
    const [accuracy, setAccuracy] = useState(null)
    const [error, setError] = useState(null)
    const [history, setHistory] = useState([])

    const audioContextRef = useRef(null)
    const analyserRef = useRef(null)
    const streamRef = useRef(null)
    const rafRef = useRef(null)

    const SAMPLE_RATE = 48000
    const FFT_SIZE = 8192 // Higher for better frequency resolution

    const startListening = useCallback(async () => {
        try {
            setError(null)

            // Request microphone access
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    echoCancellation: false,
                    noiseSuppression: false,
                    autoGainControl: false,
                    sampleRate: SAMPLE_RATE
                }
            })
            streamRef.current = stream

            // Create audio context
            const audioContext = new (window.AudioContext || window.webkitAudioContext)({
                sampleRate: SAMPLE_RATE
            })
            audioContextRef.current = audioContext

            // Create analyser node
            const analyser = audioContext.createAnalyser()
            analyser.fftSize = FFT_SIZE
            analyser.smoothingTimeConstant = 0.8
            analyserRef.current = analyser

            // Connect microphone to analyser
            const source = audioContext.createMediaStreamSource(stream)
            source.connect(analyser)

            setIsListening(true)

            // Start frequency detection loop
            detectFrequency()
        } catch (err) {
            console.error('Microphone access error:', err)
            setError('Could not access microphone. Please allow microphone permissions.')
        }
    }, [])

    const stopListening = useCallback(() => {
        if (rafRef.current) {
            cancelAnimationFrame(rafRef.current)
            rafRef.current = null
        }

        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop())
            streamRef.current = null
        }

        if (audioContextRef.current) {
            audioContextRef.current.close()
            audioContextRef.current = null
        }

        setIsListening(false)
    }, [])

    // Autocorrelation-based pitch detection for more accurate results
    const autoCorrelate = useCallback((buffer, sampleRate) => {
        const SIZE = buffer.length
        const MAX_SAMPLES = Math.floor(SIZE / 2)
        let bestOffset = -1
        let bestCorrelation = 0
        let foundGoodCorrelation = false
        const correlations = new Array(MAX_SAMPLES)

        // Find RMS to check if there's enough signal
        let rms = 0
        for (let i = 0; i < SIZE; i++) {
            const val = buffer[i]
            rms += val * val
        }
        rms = Math.sqrt(rms / SIZE)

        // Not enough signal
        if (rms < 0.01) return -1

        let lastCorrelation = 1
        for (let offset = 0; offset < MAX_SAMPLES; offset++) {
            let correlation = 0
            for (let i = 0; i < MAX_SAMPLES; i++) {
                correlation += Math.abs(buffer[i] - buffer[i + offset])
            }
            correlation = 1 - correlation / MAX_SAMPLES
            correlations[offset] = correlation

            // Find first peak
            if (correlation > 0.9 && correlation > lastCorrelation) {
                foundGoodCorrelation = true
                if (correlation > bestCorrelation) {
                    bestCorrelation = correlation
                    bestOffset = offset
                }
            } else if (foundGoodCorrelation) {
                // We've passed the peak
                const shift = (correlations[bestOffset + 1] - correlations[bestOffset - 1]) / correlations[bestOffset]
                return sampleRate / (bestOffset + 8 * shift)
            }
            lastCorrelation = correlation
        }

        if (bestCorrelation > 0.01) {
            return sampleRate / bestOffset
        }
        return -1
    }, [])

    const detectFrequency = useCallback(() => {
        if (!analyserRef.current || !audioContextRef.current) return

        const analyser = analyserRef.current
        const sampleRate = audioContextRef.current.sampleRate
        const bufferLength = analyser.fftSize
        const buffer = new Float32Array(bufferLength)

        const detect = () => {
            analyser.getFloatTimeDomainData(buffer)

            const frequency = autoCorrelate(buffer, sampleRate)

            if (frequency > 0 && frequency < 22000) {
                const roundedFreq = Math.round(frequency)
                setDetectedFrequency(roundedFreq)

                // Calculate accuracy
                if (expectedFrequency > 0) {
                    const diff = Math.abs(roundedFreq - expectedFrequency)
                    const accuracyPercent = Math.max(0, 100 - (diff / expectedFrequency) * 100)
                    setAccuracy(accuracyPercent.toFixed(1))
                }
            }

            rafRef.current = requestAnimationFrame(detect)
        }

        detect()
    }, [expectedFrequency, autoCorrelate])

    // Log reading to history
    const logReading = useCallback(() => {
        if (detectedFrequency && expectedFrequency) {
            const reading = {
                timestamp: new Date().toLocaleTimeString(),
                expected: expectedFrequency,
                detected: detectedFrequency,
                diff: detectedFrequency - expectedFrequency,
                accuracy: accuracy
            }
            setHistory(prev => [...prev.slice(-9), reading])
        }
    }, [detectedFrequency, expectedFrequency, accuracy])

    const clearHistory = useCallback(() => {
        setHistory([])
    }, [])

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            stopListening()
        }
    }, [stopListening])

    const getAccuracyColor = (acc) => {
        if (acc >= 99) return '#10b981'
        if (acc >= 95) return '#22d3ee'
        if (acc >= 90) return '#f59e0b'
        return '#ef4444'
    }

    const getDiffColor = (diff) => {
        const abs = Math.abs(diff)
        if (abs <= 2) return '#10b981'
        if (abs <= 10) return '#22d3ee'
        if (abs <= 50) return '#f59e0b'
        return '#ef4444'
    }

    return (
        <div className="frequency-verifier">
            <div className="verifier-header">
                <h3>🎤 Frequency Verification</h3>
                <p>Uses your microphone to verify the generated tone frequency</p>
            </div>

            {error && (
                <div className="verifier-error">
                    ⚠️ {error}
                </div>
            )}

            <div className="verifier-controls">
                {!isListening ? (
                    <button className="btn btn-verify" onClick={startListening}>
                        <svg viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" />
                            <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" />
                        </svg>
                        Start Microphone
                    </button>
                ) : (
                    <button className="btn btn-stop-verify" onClick={stopListening}>
                        <svg viewBox="0 0 24 24" fill="currentColor">
                            <rect x="6" y="6" width="12" height="12" rx="2" />
                        </svg>
                        Stop Listening
                    </button>
                )}

                {isListening && (
                    <button className="btn btn-log" onClick={logReading} disabled={!detectedFrequency}>
                        📝 Log Reading
                    </button>
                )}
            </div>

            {isListening && (
                <div className="verifier-results">
                    <div className="result-row">
                        <div className="result-item">
                            <span className="result-label">Expected</span>
                            <span className="result-freq expected">{expectedFrequency} Hz</span>
                        </div>
                        <div className="result-item">
                            <span className="result-label">Detected</span>
                            <span
                                className="result-freq detected"
                                style={{ color: detectedFrequency ? getAccuracyColor(parseFloat(accuracy) || 0) : '#888' }}
                            >
                                {detectedFrequency ? `${detectedFrequency} Hz` : 'Listening...'}
                            </span>
                        </div>
                        <div className="result-item">
                            <span className="result-label">Accuracy</span>
                            <span
                                className="result-accuracy"
                                style={{ color: accuracy ? getAccuracyColor(parseFloat(accuracy)) : '#888' }}
                            >
                                {accuracy ? `${accuracy}%` : '—'}
                            </span>
                        </div>
                    </div>

                    {!isPlaying && (
                        <div className="verifier-tip">
                            💡 Press "Play Tone" or "Start Hearing Test" to generate audio for verification
                        </div>
                    )}
                </div>
            )}

            {history.length > 0 && (
                <div className="verifier-history">
                    <div className="history-header">
                        <h4>📊 Logged Readings</h4>
                        <button className="btn-clear" onClick={clearHistory}>Clear</button>
                    </div>
                    <table className="history-table">
                        <thead>
                            <tr>
                                <th>Time</th>
                                <th>Expected</th>
                                <th>Detected</th>
                                <th>Diff</th>
                                <th>Accuracy</th>
                            </tr>
                        </thead>
                        <tbody>
                            {history.map((reading, idx) => (
                                <tr key={idx}>
                                    <td>{reading.timestamp}</td>
                                    <td>{reading.expected} Hz</td>
                                    <td>{reading.detected} Hz</td>
                                    <td style={{ color: getDiffColor(reading.diff) }}>
                                        {reading.diff > 0 ? '+' : ''}{reading.diff} Hz
                                    </td>
                                    <td style={{ color: getAccuracyColor(parseFloat(reading.accuracy)) }}>
                                        {reading.accuracy}%
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    )
}

export default FrequencyVerifier
