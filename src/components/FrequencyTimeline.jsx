import { useState } from 'react'

// Age-based hearing data (approximate upper frequency limits)
const AGE_RANGES = [
    { age: '<20', maxFreq: 20000, color: '#10b981', description: 'Excellent', emoji: '🟢' },
    { age: '20s', maxFreq: 17000, color: '#22d3ee', description: 'Great', emoji: '🔵' },
    { age: '30s', maxFreq: 16000, color: '#a855f7', description: 'Good', emoji: '🟣' },
    { age: '40s', maxFreq: 15000, color: '#f59e0b', description: 'Normal', emoji: '🟡' },
    { age: '50s', maxFreq: 12000, color: '#f97316', description: 'Expected', emoji: '🟠' },
    { age: '60+', maxFreq: 8000, color: '#ef4444', description: 'Typical', emoji: '🔴' },
]

const MIN_FREQ = 20
const MAX_FREQ = 20000

function FrequencyTimeline({ currentFrequency, maxHeard }) {
    const [copied, setCopied] = useState(false)

    // Calculate position on timeline (logarithmic scale)
    const freqToPercent = (freq) => {
        const logMin = Math.log10(MIN_FREQ)
        const logMax = Math.log10(MAX_FREQ)
        const logFreq = Math.log10(freq)
        return ((logFreq - logMin) / (logMax - logMin)) * 100
    }

    const formatFreq = (freq) => {
        if (freq >= 1000) {
            return (freq / 1000).toFixed(freq >= 10000 ? 0 : 1).replace(/\.0$/, '') + 'k'
        }
        return freq + ''
    }

    const currentPosition = freqToPercent(currentFrequency)
    const maxHeardPosition = maxHeard ? freqToPercent(maxHeard) : null

    // Determine which age range the current/max heard frequency falls into
    const getAgeEstimate = (freq) => {
        for (let i = AGE_RANGES.length - 1; i >= 0; i--) {
            if (freq <= AGE_RANGES[i].maxFreq) {
                return AGE_RANGES[i]
            }
        }
        return AGE_RANGES[0]
    }

    const shareResult = async () => {
        if (!maxHeard) return

        const ageEstimate = getAgeEstimate(maxHeard)
        const text = `🎧 My hearing test result: ${formatFreq(maxHeard)} Hz (${ageEstimate.description} - typical for age ${ageEstimate.age})`

        try {
            await navigator.clipboard.writeText(text)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        } catch (err) {
            // Fallback for older browsers
            console.log('Copy failed:', err)
        }
    }

    return (
        <div className="frequency-timeline">
            <h3 className="timeline-title">
                📊 Hearing Range by Age
            </h3>

            <div className="timeline-container">
                {/* Timeline bar */}
                <div className="timeline-bar">
                    {/* Age range segments */}
                    {AGE_RANGES.map((range, index) => {
                        const startFreq = index === AGE_RANGES.length - 1
                            ? MIN_FREQ
                            : AGE_RANGES[index + 1].maxFreq
                        const startPercent = freqToPercent(startFreq)
                        const endPercent = freqToPercent(range.maxFreq)
                        const width = endPercent - startPercent

                        return (
                            <div
                                key={range.age}
                                className="timeline-segment"
                                style={{
                                    left: `${startPercent}%`,
                                    width: `${width}%`,
                                    backgroundColor: range.color,
                                }}
                                title={`${range.age}: up to ${formatFreq(range.maxFreq)} Hz`}
                            />
                        )
                    })}

                    {/* Current frequency indicator */}
                    <div
                        className="timeline-indicator current"
                        style={{ left: `${currentPosition}%` }}
                    >
                        <div className="indicator-line"></div>
                        <div className="indicator-label">Now</div>
                    </div>

                    {/* Max heard indicator */}
                    {maxHeardPosition && (
                        <div
                            className="timeline-indicator max-heard"
                            style={{ left: `${maxHeardPosition}%` }}
                        >
                            <div className="indicator-line"></div>
                            <div className="indicator-label">Your Max</div>
                        </div>
                    )}
                </div>

                {/* Frequency markers */}
                <div className="timeline-markers">
                    {[20, 100, 1000, 8000, 12000, 16000, 20000].map(freq => (
                        <span
                            key={freq}
                            className="timeline-marker"
                            style={{ left: `${freqToPercent(freq)}%` }}
                        >
                            {formatFreq(freq)}
                        </span>
                    ))}
                </div>
            </div>

            {/* Age range legend */}
            <div className="age-legend">
                {AGE_RANGES.map(range => (
                    <div key={range.age} className="legend-item">
                        <span
                            className="legend-color"
                            style={{ backgroundColor: range.color }}
                        />
                        <span className="legend-age">{range.age}</span>
                        <span className="legend-freq">≤{formatFreq(range.maxFreq)}</span>
                    </div>
                ))}
            </div>

            {/* Result interpretation */}
            {maxHeard && (
                <div className="hearing-result">
                    <div className="result-card">
                        <div className="result-icon">🎯</div>
                        <div className="result-content">
                            <div className="result-title">Your Result</div>
                            <div className="result-value">{formatFreq(maxHeard)} Hz</div>
                            <div className="result-interpretation">
                                <span className="result-emoji">{getAgeEstimate(maxHeard).emoji}</span>
                                Typical for age <strong>{getAgeEstimate(maxHeard).age}</strong>
                                <span
                                    className="result-badge"
                                    style={{ backgroundColor: getAgeEstimate(maxHeard).color }}
                                >
                                    {getAgeEstimate(maxHeard).description}
                                </span>
                            </div>
                        </div>
                        <button className="btn-share" onClick={shareResult} title="Copy result to clipboard">
                            {copied ? '✓ Copied!' : '📋 Share'}
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}

export default FrequencyTimeline
