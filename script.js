// --- Core Data & Setup ---
let academicData = JSON.parse(localStorage.getItem('academic_career')) || [
    { id: Date.now(), name: 'Semester 1', courses: [{ name: '', grade: 4.0, credits: 3 }] }
];

const gradeScale = { "A": 4.0, "A-": 3.7, "B+": 3.3, "B": 3.0, "B-": 2.7, "C+": 2.3, "C": 2.0, "C-": 1.7, "D+": 1.3, "D": 1.0, "F": 0.0 };

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    renderSemesters();
    document.getElementById('add-semester').onclick = addSemester;
    document.getElementById('target-gpa').oninput = calculateWhatIf;
});

// --- Semester Management ---
function renderSemesters() {
    const container = document.getElementById('semesters-container');
    container.innerHTML = '';

    academicData.forEach((sem, semIndex) => {
        const semEl = document.createElement('div');
        semEl.className = 'glass-card semester-card';
        semEl.innerHTML = `
            <div class="sem-header" style="display:flex; justify-content:space-between; margin-bottom:15px;">
                <input type="text" value="${sem.name}" onchange="updateSemName(${semIndex}, this.value)" style="font-weight:bold; font-size:1.2rem;">
                <button onclick="removeSemester(${semIndex})" style="background:none; border:none; cursor:pointer;">🗑️</button>
            </div>
            <div id="courses-${semIndex}">
                ${sem.courses.map((c, cIndex) => `
                    <div class="course-row" style="display:grid; grid-template-columns: 2fr 1fr 1fr 40px; gap:10px; margin-bottom:10px;">
                        <input type="text" placeholder="Course Name" value="${c.name}" oninput="updateCourse(${semIndex}, ${cIndex}, 'name', this.value)">
                        <select onchange="updateCourse(${semIndex}, ${cIndex}, 'grade', this.value)">
                            ${Object.keys(gradeScale).map(g => `<option value="${gradeScale[g]}" ${gradeScale[g] == c.grade ? 'selected' : ''}>${g}</option>`).join('')}
                        </select>
                        <input type="number" value="${c.credits}" min="0" oninput="updateCourse(${semIndex}, ${cIndex}, 'credits', this.value)">
                        <button onclick="removeCourse(${semIndex}, ${cIndex})" style="border:none; background:none; color:red; cursor:pointer;">×</button>
                    </div>
                `).join('')}
            </div>
            <button class="btn-outline" onclick="addCourseToSem(${semIndex})" style="margin-top:10px; cursor:pointer;">+ Add Course</button>
        `;
        container.appendChild(semEl);
    });
    updateGlobalStats();
}

// --- Logic Functions ---
function addSemester() {
    academicData.push({ id: Date.now(), name: `Semester ${academicData.length + 1}`, courses: [{ name: '', grade: 4.0, credits: 3 }] });
    renderSemesters();
}

function addCourseToSem(semIndex) {
    academicData[semIndex].courses.push({ name: '', grade: 4.0, credits: 3 });
    renderSemesters();
}

function updateCourse(semIndex, cIndex, field, value) {
    academicData[semIndex].courses[cIndex][field] = field === 'name' ? value : parseFloat(value);
    updateGlobalStats();
}

function updateGlobalStats() {
    let totalPoints = 0, totalCredits = 0;
    
    academicData.forEach(sem => {
        sem.courses.forEach(c => {
            totalPoints += (c.grade * c.credits);
            totalCredits += c.credits;
        });
    });

    const gpa = totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : "0.00";
    document.getElementById('gpa-display').innerText = gpa;
    document.getElementById('gpa-bar-fill').style.width = `${(gpa / 4) * 100}%`;
    
    localStorage.setItem('academic_career', JSON.stringify(academicData));
    calculateWhatIf(); // Update target advice automatically
}

// --- Advanced Features (The ones you already had) ---
function calculateWhatIf() {
    const currentGPA = parseFloat(document.getElementById('gpa-display').innerText);
    const target = parseFloat(document.getElementById('target-gpa').value);
    const adviceEl = document.getElementById('goal-advice');
    
    if (target > 0) {
        let totalCredits = 0;
        academicData.forEach(sem => sem.courses.forEach(c => totalCredits += (c.credits || 0)));
        
        const remainingCredits = 15; 
        const neededGrade = ((target * (totalCredits + remainingCredits)) - (currentGPA * totalCredits)) / remainingCredits;
        
        if (neededGrade > 4.0) {
            adviceEl.innerText = "Target too high for this many credits.";
            adviceEl.style.color = "var(--danger)";
        } else {
            adviceEl.innerText = `Need ${neededGrade.toFixed(2)} in next 15 credits.`;
            adviceEl.style.color = "var(--success)";
        }
    }
}