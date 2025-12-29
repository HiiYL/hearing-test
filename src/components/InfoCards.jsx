import { useState } from 'react'

const INFO_CARDS = [
    {
        icon: '🔊',
        title: 'Volume Warning',
        description: 'Start with low volume and increase gradually. High frequencies at high volume can be uncomfortable.',
    },
    {
        icon: '👂',
        title: 'Hearing Range',
        description: 'Normal human hearing ranges from 20Hz to 20,000Hz. Higher frequencies become harder to hear with age.',
    },
    {
        icon: '🎚️',
        title: 'How to Test',
        description: 'Click "Start Hearing Test" to begin. The frequency will sweep from 20Hz to 20kHz. Click when you stop hearing the tone.',
    },
]

function InfoCards() {
    const [expandedIndex, setExpandedIndex] = useState(null)

    const toggleCard = (index) => {
        setExpandedIndex(expandedIndex === index ? null : index)
    }

    return (
        <div className="info-cards">
            {INFO_CARDS.map((card, index) => (
                <div
                    key={index}
                    className={`info-card ${expandedIndex === index ? 'expanded' : ''}`}
                    onClick={() => toggleCard(index)}
                >
                    <div className="card-header">
                        <div className="card-icon">{card.icon}</div>
                        <h3>{card.title}</h3>
                        <span className="card-toggle">{expandedIndex === index ? '−' : '+'}</span>
                    </div>
                    <p className={`card-content ${expandedIndex === index ? 'visible' : ''}`}>
                        {card.description}
                    </p>
                </div>
            ))}
        </div>
    )
}

export default InfoCards
