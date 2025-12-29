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
        description: 'Drag the dial to adjust frequency. Press play to hear the tone. Note the highest frequency you can hear.',
    },
]

function InfoCards() {
    return (
        <div className="info-cards">
            {INFO_CARDS.map((card, index) => (
                <div key={index} className="info-card">
                    <div className="card-icon">{card.icon}</div>
                    <h3>{card.title}</h3>
                    <p>{card.description}</p>
                </div>
            ))}
        </div>
    )
}

export default InfoCards
