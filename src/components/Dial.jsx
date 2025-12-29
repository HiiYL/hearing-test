import { useRef, useEffect, useCallback } from 'react'

const MIN_FREQ = 20
const MAX_FREQ = 20000

function Dial({ frequency, onFrequencyChange, isPlaying }) {
    const dialRef = useRef(null)
    const isDragging = useRef(false)
    const startAngle = useRef(0)
    const startDialAngle = useRef(0)

    // Convert frequency to dial angle (logarithmic)
    const frequencyToAngle = (freq) => {
        const logMin = Math.log10(MIN_FREQ)
        const logMax = Math.log10(MAX_FREQ)
        const logFreq = Math.log10(freq)
        const normalizedPosition = (logFreq - logMin) / (logMax - logMin)
        return -135 + normalizedPosition * 270
    }

    // Convert dial angle to frequency (logarithmic)
    const angleToFrequency = (angle) => {
        const normalizedPosition = (angle + 135) / 270
        const logMin = Math.log10(MIN_FREQ)
        const logMax = Math.log10(MAX_FREQ)
        const logFreq = logMin + normalizedPosition * (logMax - logMin)
        let freq = Math.round(Math.pow(10, logFreq))
        return Math.max(MIN_FREQ, Math.min(MAX_FREQ, freq))
    }

    const dialAngle = frequencyToAngle(frequency)

    const getEventPosition = (e) => {
        if (e.touches && e.touches.length > 0) {
            return { x: e.touches[0].clientX, y: e.touches[0].clientY }
        }
        return { x: e.clientX, y: e.clientY }
    }

    const handleStart = useCallback((e) => {
        e.preventDefault()
        isDragging.current = true
        dialRef.current?.classList.add('active')

        const pos = getEventPosition(e)
        const rect = dialRef.current?.getBoundingClientRect()
        if (!rect) return

        const centerX = rect.left + rect.width / 2
        const centerY = rect.top + rect.height / 2

        startAngle.current = Math.atan2(pos.y - centerY, pos.x - centerX) * (180 / Math.PI)
        startDialAngle.current = frequencyToAngle(frequency)
    }, [frequency])

    const handleMove = useCallback((e) => {
        if (!isDragging.current) return

        const pos = getEventPosition(e)
        const rect = dialRef.current?.getBoundingClientRect()
        if (!rect) return

        const centerX = rect.left + rect.width / 2
        const centerY = rect.top + rect.height / 2

        const currentAngle = Math.atan2(pos.y - centerY, pos.x - centerX) * (180 / Math.PI)
        let deltaAngle = currentAngle - startAngle.current

        // Handle angle wrapping
        if (deltaAngle > 180) deltaAngle -= 360
        if (deltaAngle < -180) deltaAngle += 360

        // Calculate new dial angle with limits
        let newAngle = startDialAngle.current + deltaAngle
        newAngle = Math.max(-135, Math.min(135, newAngle))

        const newFreq = angleToFrequency(newAngle)
        onFrequencyChange(newFreq)
    }, [onFrequencyChange])

    const handleEnd = useCallback(() => {
        isDragging.current = false
        dialRef.current?.classList.remove('active')
    }, [])

    const handleWheel = useCallback((e) => {
        e.preventDefault()
        const delta = e.deltaY > 0 ? -5 : 5
        const currentAngle = frequencyToAngle(frequency)
        const newAngle = Math.max(-135, Math.min(135, currentAngle + delta))
        const newFreq = angleToFrequency(newAngle)
        onFrequencyChange(newFreq)
    }, [frequency, onFrequencyChange])

    useEffect(() => {
        document.addEventListener('mousemove', handleMove)
        document.addEventListener('mouseup', handleEnd)
        document.addEventListener('touchmove', handleMove)
        document.addEventListener('touchend', handleEnd)

        return () => {
            document.removeEventListener('mousemove', handleMove)
            document.removeEventListener('mouseup', handleEnd)
            document.removeEventListener('touchmove', handleMove)
            document.removeEventListener('touchend', handleEnd)
        }
    }, [handleMove, handleEnd])

    return (
        <div
            ref={dialRef}
            className={`dial ${isPlaying ? 'active' : ''}`}
            onMouseDown={handleStart}
            onTouchStart={handleStart}
            onWheel={handleWheel}
        >
            <div className="dial-glow"></div>
            <div
                className="dial-inner"
                style={{ transform: `rotate(${dialAngle}deg)` }}
            >
                <div className="dial-indicator"></div>
            </div>
            <div className="dial-knob">
                <div className="dial-grip"></div>
            </div>
        </div>
    )
}

export default Dial
