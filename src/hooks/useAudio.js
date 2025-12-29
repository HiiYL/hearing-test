import { useState, useRef, useEffect, useCallback } from 'react'

const MIN_FREQ = 20
const MAX_FREQ = 20000

export function useAudio(frequency) {
    const [isPlaying, setIsPlaying] = useState(false)
    const [analyser, setAnalyser] = useState(null)
    const [volume, setVolume] = useState(() => {
        const saved = localStorage.getItem('hearing-test-volume')
        return saved ? parseFloat(saved) : 0.3
    })

    const audioContextRef = useRef(null)
    const oscillatorRef = useRef(null)
    const gainNodeRef = useRef(null)
    const analyserRef = useRef(null)

    // Save volume preference
    useEffect(() => {
        localStorage.setItem('hearing-test-volume', volume.toString())
    }, [volume])

    // Update volume when it changes while playing
    useEffect(() => {
        if (isPlaying && gainNodeRef.current && audioContextRef.current) {
            gainNodeRef.current.gain.setTargetAtTime(
                volume,
                audioContextRef.current.currentTime,
                0.05
            )
        }
    }, [volume, isPlaying])

    // Update frequency when it changes while playing
    useEffect(() => {
        if (isPlaying && oscillatorRef.current && audioContextRef.current) {
            oscillatorRef.current.frequency.setTargetAtTime(
                frequency,
                audioContextRef.current.currentTime,
                0.01
            )
        }
    }, [frequency, isPlaying])

    const initAudioContext = useCallback(() => {
        if (!audioContextRef.current) {
            audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)()
            analyserRef.current = audioContextRef.current.createAnalyser()
            analyserRef.current.fftSize = 2048
            setAnalyser(analyserRef.current)
        }

        // Resume if suspended (autoplay policy)
        if (audioContextRef.current.state === 'suspended') {
            audioContextRef.current.resume()
        }
    }, [])

    const startTone = useCallback(() => {
        initAudioContext()

        // Create oscillator
        oscillatorRef.current = audioContextRef.current.createOscillator()
        oscillatorRef.current.type = 'sine'
        oscillatorRef.current.frequency.setValueAtTime(
            frequency,
            audioContextRef.current.currentTime
        )

        // Create gain node for volume control
        gainNodeRef.current = audioContextRef.current.createGain()
        gainNodeRef.current.gain.setValueAtTime(0, audioContextRef.current.currentTime)
        gainNodeRef.current.gain.linearRampToValueAtTime(
            volume,
            audioContextRef.current.currentTime + 0.05
        )

        // Connect nodes
        oscillatorRef.current.connect(gainNodeRef.current)
        gainNodeRef.current.connect(analyserRef.current)
        analyserRef.current.connect(audioContextRef.current.destination)

        // Start oscillator
        oscillatorRef.current.start()
        setIsPlaying(true)
    }, [frequency, volume, initAudioContext])

    const stopTone = useCallback(() => {
        if (oscillatorRef.current && gainNodeRef.current && audioContextRef.current) {
            // Fade out smoothly
            gainNodeRef.current.gain.linearRampToValueAtTime(
                0,
                audioContextRef.current.currentTime + 0.05
            )

            // Stop oscillator after fade
            const osc = oscillatorRef.current
            setTimeout(() => {
                osc.stop()
                osc.disconnect()
            }, 60)

            oscillatorRef.current = null
        }

        setIsPlaying(false)
    }, [])

    const togglePlay = useCallback(() => {
        if (isPlaying) {
            stopTone()
        } else {
            startTone()
        }
    }, [isPlaying, startTone, stopTone])

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (oscillatorRef.current) {
                oscillatorRef.current.stop()
                oscillatorRef.current.disconnect()
            }
            if (audioContextRef.current) {
                audioContextRef.current.close()
            }
        }
    }, [])

    return {
        isPlaying,
        analyser,
        togglePlay,
        startTone,
        stopTone,
        volume,
        setVolume,
        MIN_FREQ,
        MAX_FREQ
    }
}
