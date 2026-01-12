function colorToCss(color) {
    // color comes as "RED" | "GREEN" | "BLUE"
    return color.toLowerCase();
}

export default function Grid({ state }) {
    const { grid, robot } = state;

    return (
        <div style={{ display: "inline-block", margin: "20px 0" }}>
            {grid.map((row, r) => (
                <div key={r} style={{ display: "flex" }}>
                    {row.map((cell, c) => {
                        const isRobotHere = robot.row === r && robot.col === c;

                        return (
                            <div
                                key={c}
                                style={{
                                    width: 84,
                                    height: 84,
                                    border: "1px solid #333",
                                    position: "relative",
                                    background: isRobotHere ? "#eef" : "#fff",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                }}
                            >
                                {/* robot marker */}
                                {isRobotHere && (
                                    <div
                                        title="Robot"
                                        style={{
                                            position: "absolute",
                                            top: 4,
                                            left: 4,
                                            fontSize: 12,
                                            background: "#fff",
                                            border: "1px solid #999",
                                            padding: "1px 4px",
                                            borderRadius: 6,
                                        }}
                                    >
                                        🤖
                                    </div>
                                )}

                                {/* stack bottom->top */}
                                {cell.map((circle, i) => (
                                    <div
                                        key={circle.id}
                                        title={`${circle.id} (${circle.color})`}
                                        style={{
                                            width: 30,
                                            height: 30,
                                            borderRadius: "50%",
                                            background: colorToCss(circle.color),
                                            position: "absolute",
                                            bottom: 6 + i * 8,
                                            left: 27,
                                            border: "1px solid #000",
                                            boxShadow: "0 1px 1px rgba(0,0,0,0.15)",
                                        }}
                                    />
                                ))}
                            </div>
                        );
                    })}
                </div>
            ))}
        </div>
    );
}
