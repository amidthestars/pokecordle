let pokemonDB = [];
let secret = null;
let unlimitedMode = true; // toggle
let genFilter = false;

function loadPokemon() {
    pokemonDB = POKEMON_DATA;
    chooseSecret();
    setupAutocomplete();
}

function setupAutocomplete() {
    const input = document.getElementById("guessInput");
    const autocomplete = document.getElementById("autocomplete");
    let timeout;

    input.addEventListener("input", () => {
        clearTimeout(timeout);
        timeout = setTimeout(() => {
            const text = input.value.toLowerCase();
            autocomplete.innerHTML = "";

            if (text.length < 2) return;

            const matches = pokemonDB
                .filter(p => p.name.toLowerCase().startsWith(text))
                .slice(0, 8);

            matches.forEach(p => {
                const div = document.createElement("div");
                div.className = "autocomplete-item";
                div.textContent = p.name;
                div.onclick = () => {
                    input.value = p.name;
                    autocomplete.innerHTML = "";
                };
                autocomplete.appendChild(div);
            });
        }, 100);
    });

    input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            handleGuess();
        }
    });

    document.addEventListener("click", (e) => {
        if (!e.target.closest(".autocomplete-container")) {
            autocomplete.innerHTML = "";
        }
    });
}




function chooseSecret() {
    if (unlimitedMode) {
        secret = pokemonDB[Math.floor(Math.random() * pokemonDB.length)];
    } else {
        // daily mode → deterministic based on date
        const today = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
        secret = pokemonDB[today % pokemonDB.length];
    }

    if (genFilter) {
        let gen = getGeneration(secret.id);
        let sameGen = pokemonDB.filter(p => getGeneration(p.id) === gen);
        secret = sameGen[Math.floor(Math.random() * sameGen.length)];
    }

    // Update generation display if needed
    if (typeof updateGenerationDisplay === 'function') {
        updateGenerationDisplay();
    }

    console.log("Secret:", secret.name);
}

function getGeneration(id) {
    if (id <= 151) return 1;
    if (id <= 251) return 2;
    if (id <= 386) return 3;
    if (id <= 493) return 4;
    if (id <= 649) return 5;
    if (id <= 721) return 6;
    if (id <= 809) return 7;
    if (id <= 905) return 8;
    return 9;
}

function compareAttributes(guess, answer) {
    function cmp(a, b) {
        if (a === b) return "green";
        return "red";
    }

    function cmpNumber(a, b) {
        if (a === b) return { color: "green", arrow: "" };
        if (a < b) return { color: "yellow", arrow: " ↑" };
        return { color: "yellow", arrow: " ↓" };
    }

    return {
        type1: cmp(guess.type1, answer.type1),
        type2: cmp(guess.type2, answer.type2),
        color: cmp(guess.color, answer.color),
        evolution_stage: cmpNumber(guess.evolution_stage, answer.evolution_stage),
        height: cmpNumber(guess.height, answer.height),
        weight: cmpNumber(guess.weight, answer.weight),
        generation: cmpNumber(getGeneration(guess.id), getGeneration(answer.id)),
    };
}

function handleGuess() {
    const name = document.getElementById("guessInput").value.trim().toLowerCase();
    const guess = pokemonDB.find(p => p.name.toLowerCase() === name.toLowerCase());

    if (!guess) return;

    const cmp = compareAttributes(guess, secret);

    renderResultRow(guess, cmp);

    if (guess.id === secret.id) {
        alert(`You got it! ${secret.name.toUpperCase()}!`);
        chooseSecret();
    }

    document.getElementById("guessInput").value = "";
}

function renderResultRow(p, cmp) {
    const row = document.createElement("div");
    row.className = "result-row";

    function cell(text, colorClass) {
        const c = document.createElement("div");
        c.className = `result-cell ${colorClass}`;
        c.textContent = text;
        row.appendChild(c);
    }

    cell(p.name, p.id === secret.id ? "green" : "red");
    cell(p.type1, cmp.type1);
    cell(p.type2 || "-", cmp.type2);
    cell(p.color, cmp.color);
    cell(p.evolution_stage + (cmp.evolution_stage.arrow || ""), cmp.evolution_stage.color || cmp.evolution_stage);
    cell(p.height + (cmp.height.arrow || ""), cmp.height.color || cmp.height);
    cell(p.weight + (cmp.weight.arrow || ""), cmp.weight.color || cmp.weight);
    
    // Always add generation cell, but hide it if genFilter is on
    const genCell = document.createElement("div");
    genCell.className = `result-cell ${cmp.generation.color || cmp.generation}`;
    genCell.textContent = getGeneration(p.id) + (cmp.generation.arrow || "");
    if (genFilter) genCell.style.display = "none";
    row.appendChild(genCell);

    document.getElementById("results").prepend(row);
}

// ----------------------------
// Event listeners
// ----------------------------

document.getElementById("guessBtn").onclick = handleGuess;

document.getElementById("modeToggle").onclick = () => {
    unlimitedMode = !unlimitedMode;
    document.getElementById("modeToggle").textContent =
        `Mode: ${unlimitedMode ? "Unlimited" : "Daily"}`;
    
    // Lock generation filter to ON in daily mode
    if (!unlimitedMode) {
        genFilter = true;
        document.getElementById("genToggle").textContent = "Generation Filter: On";
        document.getElementById("genToggle").disabled = true;
    } else {
        document.getElementById("genToggle").disabled = false;
    }
    
    updateGenerationDisplay();
    chooseSecret();
};

document.getElementById("genToggle").onclick = () => {
    genFilter = !genFilter;
    document.getElementById("genToggle").textContent =
        `Generation Filter: ${genFilter ? "On" : "Off"}`;
    
    // Update UI to show/hide generation info
    updateGenerationDisplay();
    chooseSecret();
};

function updateGenerationDisplay() {
    const header = document.getElementById("header");
    const results = document.getElementById("results");
    
    if (genFilter) {
        // Show generation info, hide generation column
        document.getElementById("genInfo").style.display = "block";
        document.getElementById("genInfo").textContent = `Generation ${getGeneration(secret.id)}`;
        
        // Hide generation header and cells
        header.children[7].style.display = "none";
        Array.from(results.children).forEach(row => {
            if (row.children[7]) row.children[7].style.display = "none";
        });
    } else {
        // Hide generation info, show generation column
        document.getElementById("genInfo").style.display = "none";
        
        // Show generation header and cells
        header.children[7].style.display = "block";
        Array.from(results.children).forEach(row => {
            if (row.children[7]) row.children[7].style.display = "block";
        });
    }
}

loadPokemon();
