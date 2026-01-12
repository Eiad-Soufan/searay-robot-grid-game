export default function Controls({ onCommand, onReset }) {
    const btn = {
        padding: "8px 10px",
        margin: 4,
        cursor: "pointer",
    };

    return (
        <div style={{ marginTop: 16 }}>
            <div style={{ textAlign: "center" }}>
                <button style={btn} onClick={() => onCommand({ type: "MOVE", direction: "UP" })}>
                    ↑
                </button>
            </div>

            <div style={{ display: "flex", justifyContent: "center" }}>
                <button style={btn} onClick={() => onCommand({ type: "MOVE", direction: "LEFT" })}>
                    ←
                </button>
                <button style={btn} onClick={() => onCommand({ type: "MOVE", direction: "DOWN" })}>
                    ↓
                </button>
                <button style={btn} onClick={() => onCommand({ type: "MOVE", direction: "RIGHT" })}>
                    →
                </button>
            </div>

            <div style={{ display: "flex", justifyContent: "center", marginTop: 10 }}>
                <button style={btn} onClick={() => onCommand({ type: "PICK" })}>
                    Pick
                </button>
                <button style={btn} onClick={() => onCommand({ type: "DROP" })}>
                    Drop
                </button>
                <button style={btn} onClick={onReset}>
                    Reset
                </button>
            </div>
        </div>
    );
}
