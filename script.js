// Function to generate the Trend Analysis
function updateTrendVisualization() {
    const trendContainer = document.getElementById('timeline-viz');
    if (!trendContainer) return;

    const dataPoints = academicData.map(sem => calculateSemGPA(sem));
    
    // Create a mini-sparkline visualization
    trendContainer.innerHTML = dataPoints.map((gpa, i) => `
        <div class="trend-pillar" style="height: ${(gpa/4)*100}%">
            <span class="tooltip">${academicData[i].name}: ${gpa.toFixed(2)}</span>
        </div>
    `).join('');
}

// Logic for "What-If" Analysis
function calculateWhatIf() {
    const currentGPA = parseFloat(document.getElementById('gpa-display').innerText);
    const target = parseFloat(document.getElementById('target-gpa').value);
    
    if (target > 0) {
        const remainingCredits = 30; // Assuming a standard year left
        const currentCredits = getTotalCredits();
        const neededGrade = ((target * (currentCredits + remainingCredits)) - (currentGPA * currentCredits)) / remainingCredits;
        
        const adviceEl = document.getElementById('goal-advice');
        if (neededGrade > 4.0) {
            adviceEl.innerText = "Target too high for current credit load.";
            adviceEl.className = "hint warning";
        } else {
            adviceEl.innerText = `To hit your goal, aim for a ${neededGrade.toFixed(2)} average in your next 30 credits.`;
            adviceEl.className = "hint success";
        }
    }
}