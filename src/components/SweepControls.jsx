function SweepControls({
    isSweeping,
    isPlaying,
    sweepSpeed,
    sweepProgress,
    currentFrequency,
    onSpeedChange,
    onStartSweep,
    onStopSweep,
    onMarkHeard,
    onReset
}) {
    const formatFreq = (freq) => {
        if (freq >= 1000) {
            return (freq / 1000).toFixed(1).replace(/\.0$/, '') + 'k'
        }
        return freq + ''
    }

    return (
        <div className="sweep-controls" data-sweeping={isSweeping}>
            <div className="sweep-header">
                <h3>
                    {isSweeping ? '🔊 Sweep in Progress' : '🎧 Test Your Hearing'}
                </h3>
                <p>
                    {isSweeping
                        ? 'Press the button when you stop hearing the tone'
                        : 'Frequency sweeps from bass to treble — mark when you can\'t hear it anymore'}
                </p>
            </div>

            {/* Progress bar during sweep */}
            {isSweeping && (
                <div className="sweep-progress-container">
                    <div className="sweep-progress-bar">
                        <div
                            className="sweep-progress-fill"
                            style={{ width: `${sweepProgress}%` }}
                        />
                        <div
                            className="sweep-progress-indicator"
                            style={{ left: `${sweepProgress}%` }}
                        />
                    </div>
                    <div className="sweep-freq-display">
                        <span className="sweep-current-freq">{formatFreq(currentFrequency)} Hz</span>
                    </div>
                </div>
            )}

            <div className="sweep-actions">
                {!isSweeping ? (
                    <button className="btn btn-sweep" onClick={onStartSweep}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <polygon points="5 3 19 12 5 21 5 3" />
                        </svg>
                        Start Hearing Test
                    </button>
                ) : (
                    <>
                        <button className="btn btn-mark" onClick={onMarkHeard}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M20 6L9 17l-5-5" />
                            </svg>
                            I Can't Hear It!
                        </button>
                        <button className="btn btn-stop-sweep" onClick={onStopSweep}>
                            <svg viewBox="0 0 24 24" fill="currentColor">
                                <rect x="6" y="6" width="12" height="12" rx="2" />
                            </svg>
                        </button>
                    </>
                )}
            </div>

            <div className="speed-control">
                <label>Speed:</label>
                <div className="speed-buttons">
                    <button
                        className={`speed-btn ${sweepSpeed === 0.5 ? 'active' : ''}`}
                        onClick={() => onSpeedChange(0.5)}
                    >
                        Slow
                    </button>
                    <button
                        className={`speed-btn ${sweepSpeed === 1 ? 'active' : ''}`}
                        onClick={() => onSpeedChange(1)}
                    >
                        Normal
                    </button>
                    <button
                        className={`speed-btn ${sweepSpeed === 2 ? 'active' : ''}`}
                        onClick={() => onSpeedChange(2)}
                    >
                        Fast
                    </button>
                </div>
            </div>

            {isSweeping && (
                <div className="sweep-tip">
                    <span>💡</span>
                    <span>Press <kbd>Space</kbd> or click the button when the tone disappears!</span>
                </div>
            )}
        </div>
    )
}

export default SweepControls
