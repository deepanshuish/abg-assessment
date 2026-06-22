// App Configuration & State Management
document.addEventListener("DOMContentLoaded", () => {
    // Initialize Lucide Icons
    lucide.createIcons();

    // Application Views
    const dashboardView = document.getElementById("dashboard-view");
    const testRunnerView = document.getElementById("test-runner-view");
    const testResultsView = document.getElementById("test-results-view");

    // Navigation and Buttons
    const btnThemeToggle = document.getElementById("btn-theme-toggle");
    const sunIcon = document.getElementById("sun-icon");
    const moonIcon = document.getElementById("moon-icon");
    
    const btnStartTest = document.getElementById("btn-start-frontend-test");
    const btnQuickStart = document.getElementById("btn-quick-start");
    const btnPrevQuestion = document.getElementById("btn-prev-question");
    const btnNextQuestion = document.getElementById("btn-next-question");
    const nextIcon = btnNextQuestion.querySelector("#next-icon");
    const btnReturnDashboard = document.getElementById("btn-return-dashboard");

    // Date display
    const dateDisplay = document.getElementById("current-date");
    if (dateDisplay) {
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        dateDisplay.textContent = new Date().toLocaleDateString('en-US', options);
    }

    // ==========================================
    // 1. Theme Configuration (Dark / Light Mode)
    // ==========================================
    let currentTheme = localStorage.getItem("theme") || "dark";
    document.documentElement.setAttribute("data-theme", currentTheme);
    updateThemeIcons();

    btnThemeToggle.addEventListener("click", () => {
        currentTheme = currentTheme === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", currentTheme);
        localStorage.setItem("theme", currentTheme);
        updateThemeIcons();
    });

    function updateThemeIcons() {
        if (currentTheme === "dark") {
            sunIcon.classList.remove("hidden");
            moonIcon.classList.add("hidden");
        } else {
            sunIcon.classList.add("hidden");
            moonIcon.classList.remove("hidden");
        }
    }

    // ==========================================
    // 2. Dynamic Radar Chart Generation (SVG)
    // ==========================================
    const skillData = {
        labels: ["HTML/CSS", "JavaScript", "System Design", "UI/UX"],
        scores: [95, 84, 60, 75], // values from 0-100
        colors: ["#00F2FE", "#3B82F6", "#8B5CF6", "#F59E0B"]
    };

    function renderRadarChart() {
        const container = document.getElementById("svg-chart-container");
        if (!container) return;
        
        const size = 220;
        const center = size / 2;
        const rMax = 80; // max radius
        
        // Coordinates helper: converts angle and radius fraction to x,y coords
        const getCoordinates = (index, value) => {
            const angle = (Math.PI / 2) + (index * (Math.PI / 2)); // 4 dimensions, 90 deg steps
            const radius = rMax * (value / 100);
            const x = center + radius * Math.cos(angle);
            const y = center - radius * Math.sin(angle); // subtract because browser y is down
            return { x, y };
        };

        // Inner polygon coordinates
        const points = skillData.scores.map((score, i) => {
            const coord = getCoordinates(i, score);
            return `${coord.x},${coord.y}`;
        }).join(" ");

        let svgHtml = `
            <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="overflow: visible;">
                <!-- Definitions for Gradients -->
                <defs>
                    <linearGradient id="chartGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stop-color="#00F2FE" stop-opacity="0.4" />
                        <stop offset="100%" stop-color="#4FACFE" stop-opacity="0.1" />
                    </linearGradient>
                    <radialGradient id="glowGradiant">
                        <stop offset="70%" stop-color="#00F2FE" stop-opacity="0.2"/>
                        <stop offset="100%" stop-color="#00F2FE" stop-opacity="0"/>
                    </radialGradient>
                </defs>

                <!-- Grid circles representing 25%, 50%, 75%, 100% -->
                <circle cx="${center}" cy="${center}" r="${rMax}" fill="none" stroke="var(--border-color)" stroke-width="1" stroke-dasharray="3,3" />
                <circle cx="${center}" cy="${center}" r="${rMax * 0.75}" fill="none" stroke="var(--border-color)" stroke-width="1" stroke-dasharray="3,3" />
                <circle cx="${center}" cy="${center}" r="${rMax * 0.5}" fill="none" stroke="var(--border-color)" stroke-width="1" stroke-dasharray="3,3" />
                <circle cx="${center}" cy="${center}" r="${rMax * 0.25}" fill="none" stroke="var(--border-color)" stroke-width="1" stroke-dasharray="3,3" />

                <!-- Axes -->
                <line x1="${center}" y1="${center - rMax}" x2="${center}" y2="${center + rMax}" stroke="var(--border-color)" stroke-width="1" />
                <line x1="${center - rMax}" y1="${center}" x2="${center + rMax}" y2="${center}" stroke="var(--border-color)" stroke-width="1" />

                <!-- Solid outer labels -->
                <text x="${center}" y="${center - rMax - 12}" text-anchor="middle" font-size="11" font-weight="600" fill="var(--text-secondary)">${skillData.labels[0]}</text>
                <text x="${center + rMax + 10}" y="${center + 4}" text-anchor="start" font-size="11" font-weight="600" fill="var(--text-secondary)">${skillData.labels[1]}</text>
                <text x="${center}" y="${center + rMax + 20}" text-anchor="middle" font-size="11" font-weight="600" fill="var(--text-secondary)">${skillData.labels[2]}</text>
                <text x="${center - rMax - 10}" y="${center + 4}" text-anchor="end" font-size="11" font-weight="600" fill="var(--text-secondary)">${skillData.labels[3]}</text>

                <!-- Scoring filled polygon -->
                <polygon points="${points}" fill="url(#chartGradient)" stroke="#00F2FE" stroke-width="2.5" style="filter: drop-shadow(0 0 4px rgba(0,242,254,0.3));" />
        `;

        // Dots on points
        skillData.scores.forEach((score, i) => {
            const coord = getCoordinates(i, score);
            svgHtml += `<circle cx="${coord.x}" cy="${coord.y}" r="4.5" fill="${skillData.colors[i]}" stroke="var(--bg-card)" stroke-width="1.5" />`;
        });

        svgHtml += `</svg>`;
        container.innerHTML = svgHtml;
    }

    renderRadarChart();

    // Re-render chart on theme changes to capture correct var(--border-color) values
    btnThemeToggle.addEventListener("click", () => {
        setTimeout(renderRadarChart, 50);
    });

    // ==========================================
    // 3. Mock Questions for Assessment Engine
    // ==========================================
    const testQuestions = [
        {
            id: 1,
            category: "HTML & DOM",
            question: "Which of the following describes the difference between layout engines and semantic HTML tags?",
            options: [
                "Semantic elements define browser layout grids, while engines render colors.",
                "Semantic elements convey the meaning and structure of the document to browsers and assistive tools, whereas layout is handled entirely by CSS.",
                "Layout engines render HTML natively, while semantic elements are parsed by external JavaScript engines.",
                "Semantic elements are deprecated markup structures not recognized by modern CSS display properties."
            ],
            correctIndex: 1,
            categoryKey: "html"
        },
        {
            id: 2,
            category: "HTML & DOM",
            question: "When styling an application, why is it recommended to use a single h1 element per document?",
            options: [
                "Browsers throw rendering syntax exceptions if multiple h1 nodes are active.",
                "It enforces a strict outline hierarchy, optimizing readability, indexing structure, and SEO accessibility.",
                "CSS styles cannot be applied to secondary h1 tags in HTML5.",
                "The browser engine caches text contents faster if only one h1 exists."
            ],
            correctIndex: 1,
            categoryKey: "html"
        },
        {
            id: 3,
            category: "CSS Layout",
            question: "What is the primary operational difference between CSS Flexbox and CSS Grid?",
            options: [
                "Flexbox works in two dimensions (rows & columns) simultaneously, while Grid is strictly one-dimensional.",
                "Grid is used for typography alignment, while Flexbox is built for embedding image resources.",
                "Flexbox is designed for one-dimensional layouts (either a column or a row), while Grid is designed for two-dimensional layouts (both columns and rows).",
                "Grid requires heavy JavaScript polyfills, whereas Flexbox runs natively in the layout engine."
            ],
            correctIndex: 2,
            categoryKey: "html"
        },
        {
            id: 4,
            category: "CSS Layout",
            question: "How does the 'backdrop-filter: blur()' property differ from 'filter: blur()' in styling modern UI?",
            options: [
                "backdrop-filter applies the blur effect to the background area behind the element, while filter applies it to the element itself and all its children.",
                "filter works on vector SVGs, whereas backdrop-filter only supports image containers.",
                "backdrop-filter degrades performance on iOS devices and should be avoided.",
                "filter is a layout utility, while backdrop-filter is a standard text modifier."
            ],
            correctIndex: 0,
            categoryKey: "ui"
        },
        {
            id: 5,
            category: "JavaScript ES6+",
            question: "Which code segment illustrates a closure that maintains private state in ES6?",
            options: [
                "let counter = 0; const add = () => counter += 1;",
                "const add = () => { let counter = 0; return () => { counter += 1; return counter; } };",
                "function add() { var counter = 0; } add(); console.log(counter);",
                "const add = (counter) => counter + 1;"
            ],
            correctIndex: 1,
            categoryKey: "js"
        },
        {
            id: 6,
            category: "JavaScript ES6+",
            question: "What is the key advantage of using Async/Await over native ES6 Promises?",
            options: [
                "Async/Await runs code completely synchronously, blocking the main thread from other operations.",
                "It provides a much cleaner, synchronous-looking syntax for writing asynchronous code, making error handling with try/catch simpler.",
                "Async/Await removes the need for microtask queues in the V8 engine loop.",
                "Promises are not supported in modern browsers and require transpilators."
            ],
            correctIndex: 1,
            categoryKey: "js"
        },
        {
            id: 7,
            category: "JavaScript ES6+",
            question: "What does the 'DOMContentLoaded' event indicate in a browser lifecycle?",
            options: [
                "The page's HTML structure is fully parsed and DOM is constructed, without waiting for stylesheets, images, and subframes to finish loading.",
                "All media files, images, CSS scripts, and external subframes have loaded successfully.",
                "The V8 engine has successfully optimized all JavaScript variables.",
                "The user has initiated their first click or cursor interaction with the viewport."
            ],
            correctIndex: 0,
            categoryKey: "js"
        },
        {
            id: 8,
            category: "UI & UX Design",
            question: "Why are micro-animations and smooth transition effects considered essential in premium web layouts?",
            options: [
                "They increase the load time, allowing servers to process background metrics.",
                "They draw screen contrast, providing interactive feedback, guiding user attention, and establishing a polished feel.",
                "They prevent security script injections on layout forms.",
                "They are required for responsive layout scaling across mobile browsers."
            ],
            correctIndex: 1,
            categoryKey: "ui"
        },
        {
            id: 9,
            category: "UI & UX Design",
            question: "Which strategy represents optimal accessibility (a11y) design for form inputs?",
            options: [
                "Relying solely on visual placeholder values to replace standard label tags.",
                "Ensuring all interactive inputs have unique IDs, explicit descriptive label tags, and proper focus ring outline styling.",
                "Disabling keyboard tabs so mouse users navigate forms faster.",
                "Hiding form validation warnings from screen readers to prevent noise."
            ],
            correctIndex: 1,
            categoryKey: "ui"
        },
        {
            id: 10,
            category: "JavaScript ES6+",
            question: "What is the purpose of the 'options' map in standard Web API fetch requests?",
            options: [
                "To define cache limits, HTTP methods, headers, request payload data, and security credentials.",
                "To select CSS selectors for automatic UI data-binding operations.",
                "To specify the layout grid columns where the API response will load.",
                "To check standard internet connection speed before sending packages."
            ],
            correctIndex: 0,
            categoryKey: "js"
        }
    ];

    // ==========================================
    // 4. Assessment Engine Logic
    // ==========================================
    let currentQuestionIndex = 0;
    let selectedAnswers = Array(testQuestions.length).fill(null);
    let timerInterval = null;
    let timeLeft = 45 * 60; // 45 minutes in seconds

    // Elements inside test runner
    const testRunnerTitle = document.getElementById("test-runner-title");
    const testProgressText = document.getElementById("test-progress-text");
    const testProgressBar = document.getElementById("test-progress-bar");
    const timerText = document.getElementById("timer-text");
    const testTimerDisplay = document.getElementById("test-timer");
    
    const questionCategory = document.getElementById("question-category");
    const questionTitle = document.getElementById("question-title");
    const optionsContainer = document.getElementById("options-container");

    // Event listeners to start test
    const startActions = [btnStartTest, btnQuickStart];
    startActions.forEach(btn => {
        if (btn) {
            btn.addEventListener("click", startAssessment);
        }
    });

    function startAssessment() {
        // Reset state
        currentQuestionIndex = 0;
        selectedAnswers = Array(testQuestions.length).fill(null);
        timeLeft = 45 * 60;
        
        // Show test runner, hide others
        dashboardView.classList.add("hidden");
        testRunnerView.classList.remove("hidden");
        testResultsView.classList.add("hidden");
        
        // Render first question
        renderQuestion();
        
        // Start Timer
        startTimer();
    }

    function renderQuestion() {
        const question = testQuestions[currentQuestionIndex];
        
        // Update header info
        testProgressText.textContent = `Question ${currentQuestionIndex + 1} of ${testQuestions.length}`;
        const progressPercentage = ((currentQuestionIndex + 1) / testQuestions.length) * 100;
        testProgressBar.style.width = `${progressPercentage}%`;
        
        // Update category and title
        questionCategory.textContent = question.category;
        questionTitle.textContent = question.question;
        
        // Render Options
        optionsContainer.innerHTML = "";
        question.options.forEach((optionText, index) => {
            const optionCard = document.createElement("div");
            optionCard.className = "option-card";
            if (selectedAnswers[currentQuestionIndex] === index) {
                optionCard.classList.add("selected");
            }
            
            optionCard.innerHTML = `
                <div class="option-radio"></div>
                <div class="option-text">${escapeHtml(optionText)}</div>
            `;
            
            optionCard.addEventListener("click", () => selectOption(index));
            optionsContainer.appendChild(optionCard);
        });

        // Configure Nav Buttons
        btnPrevQuestion.disabled = currentQuestionIndex === 0;
        
        if (currentQuestionIndex === testQuestions.length - 1) {
            btnNextQuestion.querySelector("span").textContent = "Submit Test";
            if (nextIcon) {
                nextIcon.setAttribute("data-lucide", "check-square");
                lucide.createIcons();
            }
        } else {
            btnNextQuestion.querySelector("span").textContent = "Next Question";
            if (nextIcon) {
                nextIcon.setAttribute("data-lucide", "chevron-right");
                lucide.createIcons();
            }
        }
    }

    function selectOption(index) {
        selectedAnswers[currentQuestionIndex] = index;
        
        // Rerender option selections visually
        const optionCards = optionsContainer.querySelectorAll(".option-card");
        optionCards.forEach((card, idx) => {
            if (idx === index) {
                card.classList.add("selected");
            } else {
                card.classList.remove("selected");
            }
        });
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.innerText = text;
        return div.innerHTML;
    }

    // Previous and Next Nav Controls
    btnPrevQuestion.addEventListener("click", () => {
        if (currentQuestionIndex > 0) {
            currentQuestionIndex--;
            renderQuestion();
        }
    });

    btnNextQuestion.addEventListener("click", () => {
        // Enforce picking an option before progressing (optional, but good UX)
        if (selectedAnswers[currentQuestionIndex] === null) {
            alert("Please select an option before proceeding.");
            return;
        }

        if (currentQuestionIndex < testQuestions.length - 1) {
            currentQuestionIndex++;
            renderQuestion();
        } else {
            // Last question, submit the test!
            submitAssessment();
        }
    });

    // ==========================================
    // 5. Timer System
    // ==========================================
    function startTimer() {
        if (timerInterval) clearInterval(timerInterval);
        
        updateTimerDisplay();
        
        timerInterval = setInterval(() => {
            timeLeft--;
            updateTimerDisplay();
            
            if (timeLeft <= 0) {
                clearInterval(timerInterval);
                alert("Time is up! Your assessment will be submitted automatically.");
                submitAssessment();
            }
        }, 1000);
    }

    function updateTimerDisplay() {
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        const formattedMinutes = minutes.toString().padStart(2, '0');
        const formattedSeconds = seconds.toString().padStart(2, '0');
        timerText.textContent = `${formattedMinutes}:${formattedSeconds}`;
        
        // Warning triggers when time is less than 2 minutes (120 seconds)
        if (timeLeft < 120) {
            testTimerDisplay.classList.add("warning");
        } else {
            testTimerDisplay.classList.remove("warning");
        }
    }

    // ==========================================
    // 6. Test Scoring & Results Screen
    // ==========================================
    function submitAssessment() {
        // Clear background timer
        clearInterval(timerInterval);

        // Compute results
        let correctCount = 0;
        const categoryMetrics = {
            html: { correct: 0, total: 0 },
            js: { correct: 0, total: 0 },
            ui: { correct: 0, total: 0 }
        };

        testQuestions.forEach((q, index) => {
            const selected = selectedAnswers[index];
            const isCorrect = selected === q.correctIndex;
            
            const cat = q.categoryKey;
            categoryMetrics[cat].total++;
            
            if (isCorrect) {
                correctCount++;
                categoryMetrics[cat].correct++;
            }
        });

        const totalPercentage = Math.round((correctCount / testQuestions.length) * 100);

        // Display scores on elements
        document.getElementById("results-percentage").textContent = `${totalPercentage}%`;
        document.getElementById("results-score-fraction").textContent = `${correctCount} of ${testQuestions.length}`;

        // Animate circular progress ring
        // Circumference is 2 * Math.PI * r = 2 * 3.14159 * 50 = 314
        const circleFill = document.getElementById("results-circle-fill");
        if (circleFill) {
            const offset = 314 - (314 * totalPercentage) / 100;
            // Delay slightly to trigger transition animation
            setTimeout(() => {
                circleFill.style.strokeDashoffset = offset;
            }, 100);
        }

        // Render Category Progress Bars
        updateCategoryBar("bar-html", "val-html", categoryMetrics.html);
        updateCategoryBar("bar-js", "val-js", categoryMetrics.js);
        updateCategoryBar("bar-ui", "val-ui", categoryMetrics.ui);

        // Set Dynamic Feedback Message
        const feedbackTextEl = document.getElementById("results-feedback-text");
        if (feedbackTextEl) {
            if (totalPercentage >= 80) {
                feedbackTextEl.textContent = "Excellent engineering foundations! Highly skilled in semantic layouts, styling workflows, and ES6 logic structure. Recommended for immediate backend/frontend review panels.";
            } else if (totalPercentage >= 50) {
                feedbackTextEl.textContent = "Moderate competency demonstrated. Good grasp of basic layout concepts, but requires some brush-up on advanced closures, flex/grid properties, and form inputs logic.";
            } else {
                feedbackTextEl.textContent = "Foundational gaps detected in layout systems or programming syntax. Recommend self-paced study or sandbox projects before scheduling another technical test.";
            }
        }

        // Show Results View, Hide Runner
        testRunnerView.classList.add("hidden");
        testResultsView.classList.remove("hidden");
    }

    function updateCategoryBar(barId, valId, metric) {
        const bar = document.getElementById(barId);
        const text = document.getElementById(valId);
        if (!bar || !text) return;

        const percent = metric.total > 0 ? Math.round((metric.correct / metric.total) * 100) : 0;
        text.textContent = `${percent}%`;
        bar.style.width = `0%`; // reset
        
        setTimeout(() => {
            bar.style.width = `${percent}%`;
        }, 150);
    }

    // Return back to dashboard action
    btnReturnDashboard.addEventListener("click", () => {
        // Toggle view
        testResultsView.classList.add("hidden");
        dashboardView.classList.remove("hidden");
        
        // Update original stats card with new candidate score metrics!
        // We can dynamically update the "Average Score" or "Completed Tests" metrics on the main dashboard.
        const completedTestsValue = document.querySelector(".stats-grid .stat-card:nth-child(2) h3.stat-value");
        const completedTestsChange = document.querySelector(".stats-grid .stat-card:nth-child(2) span.stat-change");
        
        if (completedTestsValue && completedTestsChange) {
            completedTestsValue.textContent = "5 / 5";
            completedTestsChange.textContent = "0 remaining";
            completedTestsChange.className = "stat-change positive";
        }
        
        // Add visual indicator that the Frontend Assessment card is now completed
        const activeCard = document.querySelector(".assessment-card.active-card");
        if (activeCard) {
            activeCard.className = "assessment-card completed-card";
            const cardStatus = activeCard.querySelector(".card-status");
            if (cardStatus) {
                cardStatus.className = "card-status completed";
                cardStatus.innerHTML = `<i data-lucide="check"></i> Completed`;
            }
            
            const cardFooter = activeCard.querySelector(".card-footer");
            if (cardFooter) {
                // Get correct score
                const finalPercentage = document.getElementById("results-percentage").textContent;
                cardFooter.innerHTML = `
                    <div class="score-display">
                        <span>Score:</span>
                        <strong>${finalPercentage}</strong>
                    </div>
                `;
            }
            lucide.createIcons();
        }
        
        // Also unlock the third "System Architecture" test card!
        const lockedCard = document.querySelector(".assessment-card.locked-card");
        if (lockedCard) {
            lockedCard.className = "assessment-card active-card";
            lockedCard.style.opacity = "1";
            
            const cardStatus = lockedCard.querySelector(".card-status");
            if (cardStatus) {
                cardStatus.className = "card-status active";
                cardStatus.innerHTML = "Pending";
            }
            
            const cardFooter = lockedCard.querySelector(".card-footer");
            if (cardFooter) {
                cardFooter.innerHTML = `<button class="btn btn-primary btn-full" id="btn-start-sys-test">Start Assessment</button>`;
                
                // Add event listener to new active test
                document.getElementById("btn-start-sys-test").addEventListener("click", () => {
                    // Let's load the frontend test questions but label it as System Architecture for demo purposes!
                    testQuestions.forEach(q => {
                        if (q.categoryKey === "html") {
                            q.category = "System Design";
                        }
                    });
                    document.getElementById("test-runner-title").textContent = "System Architecture & Design";
                    startAssessment();
                });
            }
            lucide.createIcons();
        }
    });
});
