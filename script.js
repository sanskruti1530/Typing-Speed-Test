document.addEventListener('DOMContentLoaded', () => {
    const quoteDisplay = document.getElementById('quote-display');
    const quoteInput = document.getElementById('quote-input');
    const startButton = document.getElementById('start-button');
    const timerDisplay = document.getElementById('timer');
    const resultsPanel = document.getElementById('results');
    const wpmDisplay = document.getElementById('wpm');
    const accuracyDisplay = document.getElementById('accuracy');
    const sourceSelect = document.getElementById('source-select'); // NEW ELEMENT
    const speedLabel = document.getElementById('speed-label');       // NEW ELEMENT

    // NEW: Categorized Array of Typing Passages
    const QUOTE_SOURCES = {
        easy: [
            "A quick run can help you calm down and feel refreshed.",
            "Please turn off the light before you leave the room.",
            "The sun is yellow, and the sky is often blue and wide."
        ],
        medium: [
            "Programming is the art of telling another human being what one wants the computer to do.",
            "The essential joy of being with horses is that it brings us in contact with the rare elements of grace, beauty, and patience.",
            "Always code as if the guy who ends up maintaining your code will be a violent psychopath who knows where you live."
        ],
        hard: [
            "He concluded, 'The implementation of algorithm X-7.2 requires precise hexadecimal calculations (0x5A), exceeding the capacity of legacy systems.'",
            "The quantum entanglement phenomenon, governed by complex differential equations, fundamentally limits prediction accuracy beyond 99.9999999% reliability.",
            "She asserted, \"A critical examination of the pre-Socratic philosophical tenets indicates a proto-scientific, yet intuitive, cosmological approach.\""
        ],
        code: [
            "function calculateWPM(chars, time) { return Math.round((chars / 5) / (time / 60)); }",
            "const data = { id: 1, type: 'snippet', status: true }; if (data.status === true) console.log('Ready!');",
            "document.getElementById('start-button').addEventListener('click', () => { if (!isRunning) resetGame(); });"
        ]
    };

    let currentQuote = "";
    let startTime = 0;
    let timerInterval = null;
    let isRunning = false;
    let totalCharacters = 0;
    let correctCharacters = 0;
    
    // --- Initialization and Setup ---

    function getNewQuote() {
        const sourceKey = sourceSelect.value;
        const quotes = QUOTE_SOURCES[sourceKey];
        const randomIndex = Math.floor(Math.random() * quotes.length);
        currentQuote = quotes[randomIndex];
        totalCharacters = currentQuote.length;
        
        quoteDisplay.innerHTML = "";
        
        // Split the quote into individual characters and wrap them in spans for styling
        currentQuote.split('').forEach(char => {
            const charSpan = document.createElement('span');
            charSpan.textContent = char;
            quoteDisplay.appendChild(charSpan);
        });

        // Set the speed label based on the source
        speedLabel.textContent = (sourceKey === 'code' ? 'CPM' : 'WPM');

        // Highlight the very first character
        if (quoteDisplay.firstChild) {
             quoteDisplay.firstChild.classList.add('current');
        }
    }
    
    function resetGame() {
        clearInterval(timerInterval);
        isRunning = false;
        startTime = 0;
        correctCharacters = 0;

        quoteInput.value = "";
        // Enable or disable input based on game state
        quoteInput.setAttribute('disabled', 'true');
        quoteInput.classList.add('disabled');
        
        timerDisplay.textContent = "Time: 0s";
        startButton.textContent = "START";
        startButton.classList.remove('disabled');

        resultsPanel.classList.add('hidden');
        getNewQuote();
    }
    
    // --- Timer Functions ---

    function startTimer() {
        startTime = new Date().getTime();
        timerInterval = setInterval(() => {
            const elapsed = Math.floor((new Date().getTime() - startTime) / 1000);
            timerDisplay.textContent = `Time: ${elapsed}s`;
        }, 1000);
    }
    
    function stopTimer() {
        clearInterval(timerInterval);
        return Math.floor((new Date().getTime() - startTime) / 1000);
    }

    // --- Core Logic ---

    function handleInput() {
        if (!isRunning) return;

        const typedText = quoteInput.value;
        const quoteChars = quoteDisplay.querySelectorAll('span');
        correctCharacters = 0;

        // Iterate through the typed text and provide character-by-character feedback
        quoteChars.forEach((charSpan, index) => {
            const char = charSpan.textContent;
            const typedChar = typedText[index];

            charSpan.classList.remove('correct', 'incorrect', 'current');

            if (typedChar == null) {
                // Untyped character
            } else if (typedChar === char) {
                // Correct character
                charSpan.classList.add('correct');
                correctCharacters++;
            } else {
                // Incorrect character
                charSpan.classList.add('incorrect');
            }
        });

        // Highlight the next character to be typed
        const nextCharIndex = typedText.length;
        if (nextCharIndex < quoteChars.length) {
            quoteChars[nextCharIndex].classList.add('current');
        }

        // Check for test completion
        if (typedText.length === totalCharacters) {
            finishTest();
        }
    }

    function finishTest() {
        if (!isRunning) return;

        const totalTime = stopTimer(); // in seconds
        isRunning = false;
        const sourceKey = sourceSelect.value;

        // Disable input
        quoteInput.setAttribute('disabled', 'true');
        quoteInput.classList.add('disabled');
        startButton.textContent = "RESTART";
        
        // --- NEW: Dynamic Calculation Logic ---
        const minutes = totalTime / 60;
        let speedScore = 0;

        if (sourceKey === 'code') {
            // CPM Calculation: Total Correct Characters / Time in Minutes
            speedScore = correctCharacters / minutes;
        } else {
            // WPM Calculation: (Total Correct Characters / 5) / Time in Minutes
            speedScore = (correctCharacters / 5) / minutes; 
        }
        
        // Calculate Accuracy
        const accuracy = (correctCharacters / totalCharacters) * 100;

        // Display results
        wpmDisplay.textContent = Math.round(speedScore);
        accuracyDisplay.textContent = Math.round(accuracy);
        resultsPanel.classList.remove('hidden');
    }

    // --- Event Handlers ---

    startButton.addEventListener('click', () => {
        if (!isRunning) {
            // Start the test
            isRunning = true;
            startButton.textContent = "FINISH"; // Changed to indicate active test
            quoteInput.removeAttribute('disabled');
            quoteInput.classList.remove('disabled');
            quoteInput.focus();
            
            startTimer();
        } else {
            // Treat the button as RESTART if running
            finishTest(); // Or resetGame() if you want a hard reset
        }
    });
    
    // NEW: Reset game whenever the source selection changes
    sourceSelect.addEventListener('change', resetGame); 

    quoteInput.addEventListener('input', handleInput);

    // Initial setup
    resetGame();
});