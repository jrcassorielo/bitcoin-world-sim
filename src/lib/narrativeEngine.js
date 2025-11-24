// Data Banks
const ACTORS = {
    GOVERNMENTS: [
        "O Governo de Nova Tóquio", "A União Europeia", "O Senado dos EUA", "A República Popular da China",
        "O Reino Unido", "A Federação Russa", "O Bloco Sul-Americano", "A Aliança Africana",
        "O Conselho de Singapura", "A Federação de Marte (Colônia)"
    ],
    CORPORATIONS: [
        "A MegaCorp Tesla-X", "O Banco Mundial", "A Amazon-Google Alliance", "A Petrobras Renováveis",
        "A Neuralink Systems", "O Fundo BlackRock", "A Saudi Aramco", "A Cyberdyne Tech"
    ],
    GROUPS: [
        "Um grupo de hackers", "Investidores de varejo", "Cientistas do MIT", "Agricultores globais",
        "Mineiros de Bitcoin", "Ativistas climáticos", "A Elite de Davos", "A Classe Trabalhadora"
    ]
};

const ACTIONS = {
    POSITIVE: [
        "anuncia investimento bilionário em", "descobre nova tecnologia para", "aprova lei favorável a",
        "inaugura mega-projeto de", "consegue acordo de paz em", "zera impostos sobre",
        "lança satélite para melhorar", "distribui lucros recordes com"
    ],
    NEGATIVE: [
        "declara estado de emergência por", "impõe sanções severas contra", "sofre ataque cibernético em",
        "cancela projetos de", "alerta para escassez de", "aumenta tarifas sobre",
        "enfrenta protestos massivos por", "perde controle de"
    ]
};

const TOPICS = {
    TECH: ["Inteligência Artificial", "Computação Quântica", "Energia de Fusão", "Exploração Espacial", "Automação Industrial"],
    ECONOMY: ["Criptomoedas", "Dívida Pública", "Inflação Global", "Comércio Internacional", "Bancos Centrais"],
    SOCIETY: ["Saúde Pública", "Educação Digital", "Segurança Urbana", "Imigração", "Direitos Trabalhistas"],
    RESOURCES: ["Água Potável", "Petróleo", "Lítio", "Terras Raras", "Produção de Grãos"]
};

// Templates
const TEMPLATES = [
    (actor, action, topic) => `${actor} ${action} ${topic}.`,
    (actor, action, topic) => `URGENTE: ${actor} ${action} ${topic} após movimentação do mercado.`,
    (actor, action, topic) => `Analistas surpresos: ${actor} ${action} ${topic}.`,
    (actor, action, topic) => `Impacto Global: ${actor} ${action} ${topic} e muda cenário mundial.`
];

const getRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

export const generateStory = (intensity, type) => {
    // Determine Actor Type based on intensity
    let actorPool = ACTORS.GROUPS;
    if (intensity === 'MODERATE' || intensity === 'SIGNIFICANT') actorPool = ACTORS.CORPORATIONS;
    if (intensity === 'LARGE' || intensity === 'EPIC') actorPool = ACTORS.GOVERNMENTS;

    const actor = getRandom(actorPool);
    const action = getRandom(type === 'POSITIVE' ? ACTIONS.POSITIVE : ACTIONS.NEGATIVE);

    // Pick a topic relevant to the simulation state (random for now, could be context-aware)
    const allTopics = [...TOPICS.TECH, ...TOPICS.ECONOMY, ...TOPICS.SOCIETY, ...TOPICS.RESOURCES];
    const topic = getRandom(allTopics);

    const template = getRandom(TEMPLATES);

    return template(actor, action, topic);
};
