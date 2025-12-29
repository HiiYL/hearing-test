const PRESETS = [
    { freq: 20, label: '20 Hz' },
    { freq: 100, label: '100 Hz' },
    { freq: 440, label: '440 Hz' },
    { freq: 1000, label: '1 kHz' },
    { freq: 4000, label: '4 kHz' },
    { freq: 8000, label: '8 kHz' },
    { freq: 12000, label: '12 kHz' },
    { freq: 16000, label: '16 kHz' },
    { freq: 20000, label: '20 kHz' },
]

function Presets({ currentFrequency, onFrequencySelect }) {
    const isActive = (freq) => {
        // Consider "active" if within 5% of the preset frequency
        const tolerance = freq * 0.05
        return Math.abs(currentFrequency - freq) <= tolerance
    }

    return (
        <div className="presets">
            {PRESETS.map(({ freq, label }) => (
                <button
                    key={freq}
                    className={`preset-btn ${isActive(freq) ? 'active' : ''}`}
                    onClick={() => onFrequencySelect(freq)}
                >
                    {label}
                </button>
            ))}
        </div>
    )
}

export default Presets
