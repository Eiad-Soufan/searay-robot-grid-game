export default function StatusBar({ solved, error, holding }) {
    return (
        <div style={{ marginTop: 8, marginBottom: 8 }}>
            {solved && (
                <div style={{ padding: 10, background: "#eaffea", border: "1px solid #9ad39a" }}>
                    Solved ✔
                </div>
            )}

            {error && (
                <div style={{ padding: 10, background: "#ffecec", border: "1px solid #f0a3a3", marginTop: 8 }}>
                    {error}
                </div>
            )}

            <div style={{ marginTop: 8, fontSize: 14 }}>
                Holding:{" "}
                <b>
                    {holding ? `${holding.id} (${holding.color})` : "None"}
                </b>
            </div>
        </div>
    );
}
