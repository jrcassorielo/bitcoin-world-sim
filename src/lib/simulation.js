import axios from 'axios';
import { generateStory } from './narrativeEngine';

export const INITIAL_STATE = {
    population: 8000000000, // 8 Billion
    resources: {
        food: 100, // 0-100 scale for simplicity
        money: 100,
        energy: 100,
    },
    happiness: 70,
    technology: 10,
    bitcoinPrice: 27000,
    month: 1,
    history: [],
    lastUpdated: Date.now(),
    createdAt: Date.now(), // Track when the world was born
};

export const fetchBitcoinPrice = async () => {
    try {
        const response = await axios.get(
            'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd'
        );
        return response.data.bitcoin.usd;
    } catch (error) {
        console.error('Error fetching Bitcoin price:', error);
        return null; // Handle error gracefully
    }
};

export const calculateVariation = (current, previous) => {
    if (!previous) return 0;
    return ((current - previous) / previous) * 100;
};

const getEventIntensity = (variation) => {
    const absVar = Math.abs(variation);
    if (absVar < 0.05) return 'NEUTRAL';
    if (absVar < 0.15) return 'LIGHT';
    if (absVar < 0.3) return 'MODERATE';
    if (absVar < 0.7) return 'SIGNIFICANT';
    if (absVar < 1.5) return 'LARGE';
    return 'EPIC';
};

export const generateEvent = (variation) => {
    const intensity = getEventIntensity(variation);
    const type = variation >= 0 ? 'POSITIVE' : 'NEGATIVE';

    // Use the new Narrative Engine
    const description = generateStory(intensity, type);

    return {
        type,
        intensity,
        description,
        variation,
    };
};

export const updateWorld = (currentState, currentPrice) => {
    const variation = calculateVariation(currentPrice, currentState.bitcoinPrice);
    const event = generateEvent(variation);

    let newState = { ...currentState };

    // --- ERA SYSTEM ---
    // Define Eras based on Technology level
    let currentEra = "MODERN";
    if (newState.technology >= 50) currentEra = "CYBER";
    if (newState.technology >= 80) currentEra = "STELLAR";

    // Era Modifiers
    const eraModifiers = {
        MODERN: { resilience: 1, consumption: 1 },
        CYBER: { resilience: 0.8, consumption: 1.2 }, // Better resilience, higher energy cost
        STELLAR: { resilience: 0.5, consumption: 1.5 } // High resilience, high cost
    };

    const modifiers = eraModifiers[currentEra];

    // 1. Apply Event Impact with Dynamic Resilience
    // Higher tech = less impact from negative events
    let resilienceFactor = 1;
    if (event.type === 'NEGATIVE') {
        // Tech 10 = 1.0 (No protection)
        // Tech 100 = 0.1 (90% protection)
        resilienceFactor = Math.max(0.1, 1 - (newState.technology / 110));
    }

    const impactMultiplier = {
        NEUTRAL: 0.1,
        LIGHT: 0.5,
        MODERATE: 2,
        SIGNIFICANT: 5,
        LARGE: 10,
        EPIC: 20,
    }[event.intensity];

    const direction = event.type === 'POSITIVE' ? 1 : -1;
    const finalImpact = impactMultiplier * resilienceFactor;

    // Impact on Resources & Happiness
    newState.resources.money += direction * finalImpact * 0.5;
    newState.resources.food += direction * finalImpact * 0.2;
    newState.happiness += direction * finalImpact * 0.5;

    // Tech grows faster in positive events, slower in negative
    newState.technology += (event.type === 'POSITIVE' ? finalImpact * 0.1 : 0);

    // 2. Fixed Evolution Rules (Rebalanced)
    // Population growth 0.05% (slower, more realistic monthly)
    newState.population = Math.floor(newState.population * 1.0005);

    // Food consumption
    // Reduced base consumption: 0.2 per month instead of 0.5
    // Adjusted by Era consumption rate
    newState.resources.food -= 0.2 * modifiers.consumption;

    // Energy consumption (New mechanic for Eras)
    newState.resources.energy -= 0.1 * modifiers.consumption;

    // Tech natural growth
    newState.technology += 0.02;

    // 3. Feedback Loops
    // Low food -> Happiness drop
    if (newState.resources.food < 20) {
        newState.happiness -= 2; // Reduced penalty
        event.description += " (Escassez alimentar)";
    } else if (newState.resources.food > 80) {
        newState.happiness += 0.5;
    }

    // Crisis check
    if (newState.happiness < 30) {
        event.description += " [ALERTA DE CRISE]";
        newState.population -= Math.floor(newState.population * 0.005); // 0.5% death/migration
    }

    // Clamp values
    newState.resources.food = Math.max(0, Math.min(100, newState.resources.food));
    newState.resources.money = Math.max(0, Math.min(200, newState.resources.money));
    newState.resources.energy = Math.max(0, Math.min(100, newState.resources.energy));
    newState.happiness = Math.max(0, Math.min(100, newState.happiness));
    newState.technology = Math.max(0, Math.min(100, newState.technology));

    // Update Meta
    newState.bitcoinPrice = currentPrice;
    newState.month += 1;
    newState.lastUpdated = Date.now();
    newState.era = currentEra; // Save current Era

    // Add to history (keep last 50)
    const historyEntry = {
        month: newState.month,
        price: currentPrice,
        variation: variation.toFixed(2),
        event: event.description,
        intensity: event.intensity,
        era: currentEra
    };

    newState.history = [historyEntry, ...newState.history].slice(0, 50);

    return newState;
};

export const processCatchUp = (currentState, currentPrice, missedCycles) => {
    if (missedCycles <= 0) return currentState;

    let newState = { ...currentState };

    // 1. Calculate Cumulative Changes
    // Population grows compoundly: P = P0 * (1.001)^n
    newState.population = Math.floor(newState.population * Math.pow(1.001, missedCycles));

    // Resources consume linearly (simplified)
    const totalFoodConsumption = 0.5 * missedCycles;
    newState.resources.food -= totalFoodConsumption;

    // Tech grows linearly
    newState.technology += 0.05 * missedCycles;

    // 2. Bitcoin Impact for the *entire period* (simplified as one big jump)
    const variation = calculateVariation(currentPrice, currentState.bitcoinPrice);
    const intensity = getEventIntensity(variation); // Use the magnitude of the change over the whole period

    // Adjust happiness/money based on the final price difference
    const direction = variation >= 0 ? 1 : -1;
    const impactMultiplier = Math.min(50, Math.abs(variation)); // Cap impact

    newState.resources.money += direction * impactMultiplier * 0.5;
    newState.happiness += direction * impactMultiplier * 0.2;

    // 3. Clamp & Safety Checks
    if (newState.resources.food < 0) {
        newState.resources.food = 0;
        newState.happiness -= 10; // Penalty for running out of food offline
    }

    newState.resources.food = Math.max(0, Math.min(100, newState.resources.food));
    newState.resources.money = Math.max(0, Math.min(200, newState.resources.money));
    newState.happiness = Math.max(0, Math.min(100, newState.happiness));

    // 4. Update Meta
    newState.month += missedCycles;
    newState.bitcoinPrice = currentPrice;
    newState.lastUpdated = Date.now();

    // 5. Generate Summary Event
    const summaryEvent = {
        month: newState.month,
        price: currentPrice,
        variation: variation.toFixed(2),
        event: `[RESUMO OFFLINE] O mundo avançou ${missedCycles} meses. População cresceu. Variação acumulada do BTC: ${variation.toFixed(2)}%.`,
        intensity: intensity === 'EPIC' ? 'EPIC' : 'NEUTRAL', // Highlight only if massive change
    };

    newState.history = [summaryEvent, ...newState.history].slice(0, 50);

    return { newState, summaryEvent };
};

export const applyIntervention = (currentState, actionType) => {
    let newState = { ...currentState };
    let eventDescription = "";

    switch (actionType) {
        case 'STIMULUS':
            if (newState.resources.money >= 20) {
                newState.resources.money -= 20;
                newState.happiness += 10;
                eventDescription = "Governo libera Auxílio Emergencial. Felicidade aumenta.";
            }
            break;
        case 'RATIONING':
            if (newState.happiness >= 15) {
                newState.happiness -= 15;
                newState.resources.food += 25;
                eventDescription = "Racionamento decretado. Estoques de comida sobem, povo insatisfeito.";
            }
            break;
        case 'MINING':
            if (newState.resources.energy >= 30) {
                newState.resources.energy -= 30;
                newState.resources.money += 15;
                eventDescription = "Mineração Estatal intensificada. Energia gasta para gerar caixa.";
            }
            break;
        case 'TECH_SUMMIT':
            if (newState.resources.money >= 50 && newState.resources.energy >= 20) {
                newState.resources.money -= 50;
                newState.resources.energy -= 20;
                newState.technology += 5;
                eventDescription = "Cúpula Tecnológica Global acelera o progresso.";
            }
            break;
        default:
            return newState;
    }

    // Clamp values
    newState.resources.food = Math.max(0, Math.min(100, newState.resources.food));
    newState.resources.money = Math.max(0, Math.min(200, newState.resources.money));
    newState.resources.energy = Math.max(0, Math.min(100, newState.resources.energy));
    newState.happiness = Math.max(0, Math.min(100, newState.happiness));
    newState.technology = Math.max(0, Math.min(100, newState.technology));

    // Add intervention event to history
    if (eventDescription) {
        const interventionEvent = {
            month: newState.month,
            price: newState.bitcoinPrice,
            variation: "0.00",
            event: `[INTERVENÇÃO] ${eventDescription}`,
            intensity: 'MODERATE',
            era: newState.era
        };
        newState.history = [interventionEvent, ...newState.history].slice(0, 50);
        newState.lastUpdated = Date.now(); // Update timestamp so it persists
    }

    return newState;
};
