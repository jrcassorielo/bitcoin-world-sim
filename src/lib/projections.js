export const calculateTrend = (history) => {
    if (!history || history.length < 5) return null;

    // Analyze last 10 cycles (or fewer if not available)
    const recentHistory = history.slice(0, 10);

    // Calculate average Bitcoin variation
    const avgVariation = recentHistory.reduce((acc, entry) => acc + parseFloat(entry.variation), 0) / recentHistory.length;

    // Determine trend direction
    let trend = "STABLE";
    if (avgVariation > 0.5) trend = "BULLISH";
    if (avgVariation < -0.5) trend = "BEARISH";
    if (avgVariation > 2.0) trend = "HYPER-GROWTH";
    if (avgVariation < -2.0) trend = "CRASH";

    // Project next year (12 cycles)
    // This is a simplified projection for UI purposes
    const projection = {
        trend,
        avgVariation: avgVariation.toFixed(2),
        outlook: "",
        riskLevel: "LOW"
    };

    if (trend === "BULLISH" || trend === "HYPER-GROWTH") {
        projection.outlook = "Crescimento acelerado de tecnologia e riqueza.";
        projection.riskLevel = "LOW";
    } else if (trend === "BEARISH") {
        projection.outlook = "Estagnação econômica e risco de escassez.";
        projection.riskLevel = "MEDIUM";
    } else if (trend === "CRASH") {
        projection.outlook = "Colapso iminente. Prepare-se para crises.";
        projection.riskLevel = "HIGH";
    } else {
        projection.outlook = "Estabilidade. Crescimento populacional constante.";
        projection.riskLevel = "LOW";
    }

    return projection;
};
