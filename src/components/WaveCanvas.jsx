import { useRef, useEffect } from 'react'

const MIN_FREQ = 20
const MAX_FREQ = 20000

function WaveCanvas({ isPlaying, analyser, frequency }) {
    const canvasRef = useRef(null)
    const animationFrameRef = useRef(null)

    // Get hue based on frequency (green for low, yellow for mid, red for high)
    const getFrequencyHue = (freq) => {
        const logMin = Math.log10(MIN_FREQ)
        const logMax = Math.log10(MAX_FREQ)
        const logFreq = Math.log10(freq)
        const normalized = (logFreq - logMin) / (logMax - logMin)
        // 120 = green, 60 = yellow, 0 = red
        return 120 - normalized * 120
    }

    useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return

        const ctx = canvas.getContext('2d')
        const dpr = window.devicePixelRatio || 1

        const setupCanvas = () => {
            const rect = canvas.getBoundingClientRect()
            canvas.width = rect.width * dpr
            canvas.height = rect.height * dpr
            ctx.scale(dpr, dpr)
        }

        setupCanvas()

        const handleResize = () => setupCanvas()
        window.addEventListener('resize', handleResize)

        return () => {
            window.removeEventListener('resize', handleResize)
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current)
            }
        }
    }, [])

    useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return

        const ctx = canvas.getContext('2d')

        const draw = () => {
            if (!isPlaying || !analyser) {
                // Clear canvas when not playing
                const rect = canvas.getBoundingClientRect()
                ctx.clearRect(0, 0, rect.width, rect.height)
                return
            }

            animationFrameRef.current = requestAnimationFrame(draw)

            const bufferLength = analyser.frequencyBinCount
            const dataArray = new Uint8Array(bufferLength)
            analyser.getByteTimeDomainData(dataArray)

            const rect = canvas.getBoundingClientRect()
            const width = rect.width
            const height = rect.height
            const centerX = width / 2
            const centerY = height / 2
            const radius = Math.min(width, height) / 2 - 40

            // Clear canvas
            ctx.clearRect(0, 0, width, height)

            // Draw circular waveform
            ctx.beginPath()

            const sliceAngle = (Math.PI * 2) / bufferLength

            for (let i = 0; i < bufferLength; i++) {
                const v = dataArray[i] / 128.0
                const currentRadius = radius + (v - 1) * 30
                const angle = i * sliceAngle - Math.PI / 2

                const x = centerX + Math.cos(angle) * currentRadius
                const y = centerY + Math.sin(angle) * currentRadius

                if (i === 0) {
                    ctx.moveTo(x, y)
                } else {
                    ctx.lineTo(x, y)
                }
            }

            ctx.closePath()

            // Create stroke style based on frequency
            const hue = getFrequencyHue(frequency)
            ctx.strokeStyle = `hsla(${hue}, 80%, 60%, 0.8)`
            ctx.lineWidth = 2
            ctx.stroke()

            // Add glow effect
            ctx.shadowColor = `hsla(${hue}, 80%, 60%, 0.5)`
            ctx.shadowBlur = 10
            ctx.stroke()
            ctx.shadowBlur = 0
        }

        if (isPlaying && analyser) {
            draw()
        } else {
            // Clear when stopped
            const rect = canvas.getBoundingClientRect()
            ctx.clearRect(0, 0, rect.width, rect.height)
        }

        return () => {
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current)
            }
        }
    }, [isPlaying, analyser, frequency])

    return <canvas ref={canvasRef} className="wave-canvas" />
}

export default WaveCanvas
