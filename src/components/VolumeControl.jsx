import { useState, useEffect } from 'react'

function VolumeControl({ volume, onVolumeChange }) {
    const [showWarning, setShowWarning] = useState(false)

    useEffect(() => {
        setShowWarning(volume > 0.7)
    }, [volume])

    const getVolumeIcon = () => {
        if (volume === 0) return '🔇'
        if (volume < 0.3) return '🔈'
        if (volume < 0.7) return '🔉'
        return '🔊'
    }

    return (
        <div className="volume-control">
            <span className="volume-icon">{getVolumeIcon()}</span>
            <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={volume}
                onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                className="volume-slider"
            />
            <span className="volume-value">{Math.round(volume * 100)}%</span>
            {showWarning && (
                <span className="volume-warning" title="High volume may be uncomfortable">⚠️</span>
            )}
        </div>
    )
}

export default VolumeControl
