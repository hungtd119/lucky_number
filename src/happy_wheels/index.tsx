import { useEffect, useState } from 'react';
import { fetchEntries, type SheetEntry } from '../api';
import './styles.css';

export default function HappyWheel() {
    const [entries, setEntries] = useState<SheetEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [spinning, setSpinning] = useState(false);
    const [winner, setWinner] = useState<SheetEntry | null>(null);
    const [rotation, setRotation] = useState(0);

    useEffect(() => {
        loadEntries();
    }, []);

    const loadEntries = async () => {
        setLoading(true);
        const res = await fetchEntries();
        setLoading(false);
        if (res.ok) {
            setEntries(res.data);
        }
    };

    const spinWheel = () => {
        if (spinning || entries.length === 0) return;

        setSpinning(true);
        setWinner(null);

        // Select random winner
        const randomIndex = Math.floor(Math.random() * entries.length);
        const selectedWinner = entries[randomIndex];

        // Calculate rotation
        // WE MUST USE INTEGERS for the spins, otherwise the fractional part will offset the alignment
        const baseRotations = 5 + Math.floor(Math.random() * 3); // 5-7 FULL rotations
        const segmentAngle = 360 / entries.length;

        // In the SVG, segments start at -90 degrees (top of circle)
        // Segment 0: -90° to -90°+segmentAngle, center at -90°+segmentAngle/2
        // Segment i: -90°+i*segmentAngle to -90°+(i+1)*segmentAngle, center at -90°+i*segmentAngle+segmentAngle/2

        // The pointer is at the top, which is -90° in SVG coordinates
        // We want the winner segment's center to align with -90°
        const winnerSegmentCenterInSVG = -90 + randomIndex * segmentAngle + segmentAngle / 2;

        // To align the winner with the pointer at -90°, we need to rotate by:
        // rotation = -90° - winnerSegmentCenterInSVG
        // But we also want multiple full spins, so:
        const targetRotation = -90 - winnerSegmentCenterInSVG;
        const totalRotation = baseRotations * 360 + targetRotation;

        setRotation(totalRotation);

        // After 15 seconds, show winner
        setTimeout(() => {
            setSpinning(false);
            setWinner(selectedWinner);
        }, 15000);
    };

    const resetWheel = () => {
        setRotation(0);
        setWinner(null);
    };

    if (loading) {
        return (
            <div className="wheel-container">
                <div className="loading-wheel">Đang tải dữ liệu...</div>
            </div>
        );
    }

    if (entries.length === 0) {
        return (
            <div className="wheel-container">
                <div className="no-entries">
                    <h2>Chưa có người tham gia</h2>
                    <p>Vui lòng thêm người chơi trước khi quay số</p>
                </div>
            </div>
        );
    }

    return (
        <div className="wheel-container">
            <div className="wheel-header">
                <h1>🎡 Vòng Quay May Mắn</h1>
                <p>{entries.length} người tham gia</p>
            </div>

            <div className="wheel-wrapper">
                {/* Pointer/Arrow */}
                <div className="wheel-pointer"></div>

                {/* The Wheel */}
                <div
                    className="wheel"
                    style={{
                        transform: `rotate(${rotation}deg)`,
                        transition: spinning ? 'transform 15s cubic-bezier(0.17, 0.67, 0.12, 0.99)' : 'none'
                    }}
                >
                    <svg viewBox="0 0 200 200" className="wheel-svg">
                        {entries.map((entry, index) => {
                            const segmentAngle = 360 / entries.length;
                            const startAngle = index * segmentAngle - 90; // -90 to start from top
                            const endAngle = startAngle + segmentAngle;

                            const colors = [
                                '#17a2b8', '#ffc107', '#ff6b35', '#8b7bd8',
                                '#e83e8c', '#20c997', '#6f42c1', '#fd7e14',
                            ];

                            // Convert angles to radians
                            const startRad = (startAngle * Math.PI) / 180;
                            const endRad = (endAngle * Math.PI) / 180;

                            // Calculate path for pie slice
                            const x1 = 100 + 100 * Math.cos(startRad);
                            const y1 = 100 + 100 * Math.sin(startRad);
                            const x2 = 100 + 100 * Math.cos(endRad);
                            const y2 = 100 + 100 * Math.sin(endRad);

                            const largeArc = segmentAngle > 180 ? 1 : 0;
                            const pathData = `M 100 100 L ${x1} ${y1} A 100 100 0 ${largeArc} 1 ${x2} ${y2} Z`;

                            // Calculate text position (middle of segment)
                            const midAngle = startAngle + segmentAngle / 2;
                            const midRad = (midAngle * Math.PI) / 180;
                            const textX = 100 + 60 * Math.cos(midRad);
                            const textY = 100 + 60 * Math.sin(midRad);

                            return (
                                <g key={`${entry.name}-${entry.number}`}>
                                    <path
                                        d={pathData}
                                        fill={colors[index % colors.length]}
                                        stroke="white"
                                        strokeWidth="2"
                                    />
                                    <circle
                                        cx={textX}
                                        cy={textY}
                                        r="5"
                                        fill="rgba(255, 255, 255, 0.5)"
                                    />
                                    <text
                                        x={textX}
                                        y={textY}
                                        textAnchor="middle"
                                        dominantBaseline="middle"
                                        fill="white"
                                        fontSize="8"
                                        fontWeight="700"
                                        transform={`rotate(${midAngle + 90}, ${textX}, ${textY})`}
                                        style={{ textShadow: '0 2px 4px rgba(0, 0, 0, 0.3)' }}
                                    >
                                        {entry.number}
                                    </text>
                                </g>
                            );
                        })}
                    </svg>

                    {/* Center circle */}
                    <div className="wheel-center">
                        <img src="/mrdaoooo.png" alt="Center" className="wheel-center-image" />
                    </div>
                </div>
            </div>

            {/* Controls */}
            <div className="wheel-controls">
                {!spinning && !winner && (
                    <button className="btn-spin" onClick={spinWheel}>
                        🎰 QUAY NGAY!
                    </button>
                )}

                {spinning && (
                    <div className="spinning-text">
                        <div className="spinner-icon">🎡</div>
                        <p>Đang quay...</p>
                    </div>
                )}
            </div>

            {/* Winner Display */}
            {winner && (
                <div className="winner-modal">
                    <div className="winner-content">
                        <div className="winner-confetti">🎉</div>
                        <h2>CHÚC MỪNG!</h2>
                        <div className="winner-info">
                            <div className="winner-name">{winner.name}</div>
                            <div className="winner-number">Số may mắn: {winner.number}</div>
                            {winner.team && <div className="winner-team">Team: {winner.team}</div>}
                        </div>
                        <button className="btn-reset" onClick={resetWheel}>
                            Quay lại
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
