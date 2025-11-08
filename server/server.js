// 1. Imports and dependencies
const express = require('express');
const axios = require('axios');
const cors = require('cors');

// 2. Basic server setup
const app = express();
const PORT = 3000;
const POKEAPI_BASE_URL = 'https://pokeapi.co/api/v2/pokemon/';

// 3. Middleware
app.use(cors()); // Allows the front-end to communicate with this server
app.use(express.json()); // Allows Express to read JSON in the request body

// 4. Rarity calculation function (many factors considered)
const calculateRarity = (statsSum, numTypes, name) => {
    let rarity = 'COMUM';

    // Factor 1: stats sum
    if (statsSum >= 600) rarity = 'MITOLÓGICO';
    else if (statsSum >= 550) rarity = 'LENDÁRIO';
    else if (statsSum >= 460) rarity = 'ÉPICO';
    else if (statsSum >= 360) rarity = 'RARO';
    
    // Factor 2: number of types
    if (numTypes === 2) {
        if (rarity === 'COMUM') {
            rarity = 'RARO';
        } else if (rarity === 'RARO') {
            rarity = 'ÉPICO';
        }
    }

    // Factor 3: Specific popular names
    const iconNames = ['pikachu', 'eevee', 'charizard', 'mew', 'lucario'];
    if (iconNames.includes(name) && statsSum < 550) {
        // Allows to upgrade known iconic Pokémon
        if (rarity === 'RARO' || rarity === 'COMUM') {
            rarity = 'ÍCONE ÉPICO';
        }
    }

    // Factor 4: Specific names (Legendary Max)
    const legendaryNames = ['mewtwo', 'lugia', 'ho-oh', 'rayquaza', 'kyogre', 'groudon', 'dialga', 'palkia'];
    if (legendaryNames.includes(name)) {
        rarity = 'LENDÁRIO-MÁXIMO';
    }

    return rarity;
};

// 5. Search and process Pokémon data
app.post('/api/pokemon', async (req, res) => {
    const pokemonName = req.body.name ? req.body.name.toLowerCase() : '';

    if (!pokemonName) {
        return res.status(400).json({ message: 'O nome do Pokémon é obrigatório.' });
    }

    try {
        // PokeAPI request
        const apiResponse = await axios.get(`${POKEAPI_BASE_URL}${pokemonName}`);
        const data = apiResponse.data;

        // Calculating rarity
        const totalBaseStats = data.stats.reduce((sum, stat) => sum + stat.base_stat, 0);
        const numTypes = data.types.length;
        
        const rarity = calculateRarity(totalBaseStats, numTypes, pokemonName);

        // Preparing data to send to front-end
        const processedData = {
            name: data.name,
            id: data.id,
            image: data.sprites.front_default, 
            types: data.types.map(typeInfo => typeInfo.type.name),
            stats: data.stats.map(statInfo => ({
                name: statInfo.stat.name,
                value: statInfo.base_stat
            })),
            totalBaseStats: totalBaseStats,
            rarity_calculated: rarity
        };

        // Sending processed data to front-end
        res.json(processedData);

    } catch (error) {
        // Error treatment
        if (error.response && error.response.status === 404) {
            return res.status(404).json({ message: `Pokémon "${pokemonName}" não encontrado na base de dados. Tente novamente.` });
        }
        console.error('Erro na requisição à PokeAPI:', error.message);
        res.status(500).json({ message: 'Erro interno do servidor ao buscar dados.' });
    }
});


// 6. Server start
app.listen(PORT, () => {
    console.log(`🚀 Servidor Node.js rodando na porta ${PORT}`);
});