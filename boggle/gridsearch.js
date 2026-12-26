onmessage = function (msg) {
    const { boggleString, dictionary } = msg.data;
    const matches = gridSearch(boggleString.toLowerCase(), dictionary);
    postMessage({ matches });
}



function gridSearch(boggleString, dictionary) {

    // Absolute neighbour indexes for each position in the 4x4 grid (0-15).
    const neighbourIndexes = [
        [1, 4, 5], // 0
        [0, 2, 4, 5, 6], // 1
        [1, 3, 5, 6, 7], // 2
        [2, 6, 7], // 3
        [0, 1, 5, 8, 9], // 4
        [0, 1, 2, 4, 6, 8, 9, 10], // 5
        [1, 2, 3, 5, 7, 9, 10, 11], // 6
        [2, 3, 6, 10, 11], // 7
        [4, 5, 9, 12, 13], // 8
        [4, 5, 6, 8, 10, 12, 13, 14], // 9
        [5, 6, 7, 9, 11, 13, 14, 15], // 10
        [6, 7, 10, 14, 15], // 11
        [8, 9, 13], // 12
        [8, 9, 10, 12, 14], // 13
        [9, 10, 11, 13, 15], // 14
        [10, 11, 14] // 15
    ];

    let foundWords = [];

    // launch recursive loop for each start letter
    for (let index = 0; index < boggleString.length; index++) {
        let used = Array(16).fill(false);
        used[index] = true;
        gridSearch(boggleString[index], used, index, dictionary);
    }

    // recursive loop
    function gridSearch(_string, _used, index, _dictionary) {
        for (let j = 0; j < neighbourIndexes[index].length; j++) {
            let neighbour = neighbourIndexes[index][j];
            let string = _string.slice();
            let dictionary = _dictionary.slice();
            let used = _used.slice();

            if (used[neighbour]) continue;

            string += boggleString[neighbour];
            dictionary = getWordsBeginningWith(string, dictionary);
            if (dictionary.length === 0) continue; // no words match

            if (string.length >= 3 && dictionary.includes(string)) {
                foundWords.push(string);
            }

            used[neighbour] = true;
            gridSearch(string, used, neighbour, dictionary);
        }
    }

    function getWordsBeginningWith(search, dictionary) {
        let matches = [];

        for (let i = 0; i < dictionary.length; i++) {
            const word = dictionary[i].trim().toLowerCase();
            if (word.startsWith(search)) {
                matches.push(word);
            }
        }
        matches.sort((a, b) => a.length - b.length);

        return matches;
    }

    return foundWords;

}