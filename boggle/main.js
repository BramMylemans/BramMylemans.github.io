let dictionary = [];
const gridsearch = new Worker('gridsearch.js?version=2');
//let boggleString = '';

// fetch the dictionary
fetch('dictionary.txt')
    .then(response => response.text())
    .then(data => {
        dictionary = data.split('\n').filter(word => word.trim().length > 0);
        document.getElementById('ready').innerHTML = "Dictionary loaded. Word count: " + dictionary.length;
        const boggleString = randomizeString();
        console.log("Generated Boggle string:", boggleString);
        displayBoggleGrid(boggleString);
        searchString(boggleString)

    })
    .catch(error => {
        console.error('Error loading dictionary:', error);
    });


// generate random boggle string
function randomizeString() {
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const boggleFrequencies = [
        0.0805, // A (12/149)
        0.0067, // B (1/149)
        0.0336, // C (5/149)
        0.0403, // D (6/149)
        0.1208, // E (18/149)
        0.0268, // F (4/149)
        0.0201, // G (3/149)
        0.0336, // H (5/149)
        0.0738, // I (11/149)
        0.0067, // J (1/149)
        0.0067, // K (1/149)
        0.0336, // L (5/149)
        0.0268, // M (4/149)
        0.0738, // N (11/149)
        0.0738, // O (11/149)
        0.0268, // P (4/149)
        0.0067, // Q (1/149)
        0.0805, // R (12/149)
        0.0604, // S (9/149)
        0.0872, // T (13/149)
        0.0268, // U (4/149)
        0.0067, // V (1/149)
        0.0134, // W (2/149)
        0.0067, // X (1/149)
        0.0201, // Y (3/149)
        0.0067 // Z (1/149)
    ];

    return Array.from({
        length: 16
    }, () => {
        const random = Math.random();
        let cumulativeFrequency = 0;
        for (let i = 0; i < boggleFrequencies.length; i++) {
            cumulativeFrequency += boggleFrequencies[i];
            if (random < cumulativeFrequency) return letters[i];
        }
        return letters[letters.length - 1];
    }).join('');

}


// search word: send string to worker
function searchString(boggleString) {
    document.getElementById('boggleString').value = boggleString;
    displayBoggleGrid(boggleString);
    document.getElementById('results').innerHTML = 'Searching...';

    gridsearch.postMessage({
        boggleString: boggleString,
        dictionary
    });
}


// receive matches from the worker
gridsearch.onmessage = function (msg) {
    const foundWords = msg.data.matches;
    const boggleMatches = new Map();

    foundWords.forEach(word => {
        if (!boggleMatches.has(word.length)) {
            boggleMatches.set(word.length, new Set());
        }
        boggleMatches.get(word.length).add(word);
    });

    const lengths = Array.from(boggleMatches.keys()).sort((a, b) => b - a);
    const outputDiv = document.getElementById('results');
    outputDiv.innerHTML = "<h2>Found words:</h2>";
    lengths.forEach(length => {
        let matches = '';
        for (const word of boggleMatches.get(length)) {
            matches += word + '<br>';
        }
        outputDiv.innerHTML += '<details class="word-group"><summary>' + length + ' characters (' + boggleMatches.get(length).size + ' words)</summary><p>' + matches + '</p></details>';
    });
};


// output boggle string to a table
function displayBoggleGrid(boggleString) {
    let table = '<table class="boggle-grid" aria-label="Boggle board">';
    for (let row = 0; row < 4; row++) {
        table += '<tr>';
        for (let col = 0; col < 4; col++) {
            table += '<td class="boggle-die">' + (boggleString[row * 4 + col] === undefined ? '' : boggleString[row * 4 + col]) + '</td>';
        }
        table += '</tr>';
    }
    table += '</table>';
    document.getElementById('boggleGrid').innerHTML = table;
}
const input = document.getElementById('boggleString');


// listen to new input
input.addEventListener('input', (event) => {
    // Runs on every character typed, deleted, or pasted
    input.value = input.value.toUpperCase();
    const boggleString = input.value;

    if (boggleString.length === 16) {
        searchString(boggleString);
    } else {
        document.getElementById('results').innerHTML = 'Incomplete grid (' + boggleString.length + '/16)';
    }
});