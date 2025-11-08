// DOM Elements
const input = document.getElementById('pokemon-name-input');
const button = document.getElementById('search-button');
const cardContainer = document.getElementById('card-container');
const initialMessage = document.getElementById('initial-message');
const toastMessage = document.getElementById('toast-message');

// Event Listeners (search button click)
button.addEventListener('click', handleSearch);

// Event Listener (Enter key press)
input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        handleSearch();
    }
});

// Main function to handle the search
async function handleSearch() {
    const pokemonName = input.value.trim().toLowerCase();   // Normalize input
    
    // Basic input validation
    if (!pokemonName) {
        displayError("Por favor, digite o nome de um Pokémon.");
        return;
    }

    // 1. Clear previous results
    clearDisplay();
    
    const backendUrl = 'http://localhost:3000/api/pokemon'; 

    try {
        const response = await fetch(backendUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ name: pokemonName })
        });

        const data = await response.json();

        // Check for errors in the response
        if (!response.ok) {
            displayError(data.message || `Erro ao buscar Pokémon. Status: ${response.status}`);
            return;
        }

        renderPokemonCard(data);

    } catch (error) {
        console.error('Erro na comunicação com o servidor:', error);
        displayError("Erro de conexão. Certifique-se que o Back-end (Node.js) está rodando na porta 3000.");
    }
}

// Function to clear previous results and hide messages
function clearDisplay() {
    cardContainer.innerHTML = '';
    toastMessage.classList.remove('visible'); 
    toastMessage.classList.add('hidden');
    if (initialMessage) {
        initialMessage.style.display = 'none';
    }
}

// Function to display error messages in a toast
function displayError(message) {
    // 1. Clean up any existing cards
    cardContainer.innerHTML = ''; 
    
    // 2. Set the error message
    toastMessage.textContent = message;

    // 3. Show the Toast
    toastMessage.classList.remove('hidden');
    toastMessage.classList.add('visible');

    // 4. Hide the Toast after 4 seconds
    setTimeout(() => {
        toastMessage.classList.remove('visible');
        toastMessage.classList.add('hidden');
    }, 4000);
}

/**
 * Renders the Pokémon card in the DOM based on the provided data.
 * @param {Object} pokemonData - The data of the Pokémon to display received from the server.
 */
function renderPokemonCard(pokemonData) {
    // Define the main type for styling
    const mainType = pokemonData.types[0]; 
    
    // Build the stats HTML
    const statsHtml = pokemonData.stats.map(stat => `
        <div class="stat-item">
            <span class="stat-name">${stat.name.toUpperCase().replace('-', ' ')}</span>
            <span class="stat-value">${stat.value}</span>
        </div>
    `).join(''); 

    // Build the types HTML
    const typesHtml = pokemonData.types.map(type => 
        `<span class="type-badge ${type}">${type.toUpperCase()}</span>`
    ).join(' ');

    // 1. Create the card HTML structure
    const cardHTML = `
        <div class="pokemon-card ${mainType}">
            
            <img src="${pokemonData.image}" alt="${pokemonData.name}" class="pokemon-image">
            
            <h2>${pokemonData.name.toUpperCase()} (#${pokemonData.id})</h2>

            <div class="rarity-badge">
                <p>NÍVEL DE RARIDADE CALCULADO:</p>
                <h3>${pokemonData.rarity_calculated}</h3>
            </div>
            
            <div class="card-types">
                <h4>Tipos:</h4>
                ${typesHtml}
            </div>

            <div class="card-details">
                <h4>Base Stats:</h4>
                <div class="stats-grid">
                    ${statsHtml}
                </div>
                <p class="total-stats">Soma Total dos Stats: <strong>${pokemonData.totalBaseStats}</strong></p>
            </div>
            
        </div>
    `;
    
    // 2. Insert the card into the container
    cardContainer.innerHTML = cardHTML;
}