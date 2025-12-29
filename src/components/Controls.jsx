function Controls({ isPlaying, onToggle, isSweeping }) {
    if (isSweeping) return null

    return (
        <div className="controls">
            <button
                className={`btn btn-primary ${isPlaying ? 'playing' : ''}`}
                onClick={onToggle}
            >
                {isPlaying ? (
                    <svg viewBox="0 0 24 24" fill="currentColor">
                        <rect x="6" y="6" width="12" height="12" rx="2" />
                    </svg>
                ) : (
                    <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M8 5v14l11-7z" />
                    </svg>
                )}
                <span>{isPlaying ? 'Stop Tone' : 'Play Tone'}</span>
            </button>
        </div>
    )
}

export default Controls
