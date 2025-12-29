const PRESETS = [
    { freq: 20, label: '20 Hz', category: 'bass' },
    { freq: 100, label: '100 Hz', category: 'bass' },
    { freq: 440, label: '440 Hz', category: 'mid' },
    { freq: 1000, label: '1 kHz', category: 'mid' },
    { freq: 4000, label: '4 kHz', category: 'mid' },
    { freq: 8000, label: '8 kHz', category: 'treble' },
    { freq: 12000, label: '12 kHz', category: 'treble' },
    { freq: 16000, label: '16 kHz', category: 'ultra' },
    { freq: 20000, label: '20 kHz', category: 'ultra' },
]

const CATEGORY_LABELS = {
    bass: '🔈 Bass',
    mid: '🎵 Mid',
    treble: '🔊 Treble',
    ultra: '✨ Ultra'
}

function Presets({ currentFrequency, onFrequencySelect }) {
    const isActive = (freq) => {
        const tolerance = freq * 0.05
        return Math.abs(currentFrequency - freq) <= tolerance
    }

    // Group presets by category
    const groupedPresets = PRESETS.reduce((acc, preset) => {
        if (!acc[preset.category]) acc[preset.category] = []
        acc[preset.category].push(preset)
        return acc
    }, {})

    return (
        <div className="presets-container">
            {Object.entries(groupedPresets).map(([category, presets]) => (
                <div key={category} className="preset-group">
                    <span className="preset-category-label">{CATEGORY_LABELS[category]}</span>
                    <div className="preset-buttons">
                        {presets.map(({ freq, label }) => (
                            <button
                                key={freq}
                                className={`preset-btn ${isActive(freq) ? 'active' : ''}`}
                                onClick={() => onFrequencySelect(freq)}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    )
}

export default Presets
