// Drag and Drop Logic
const dropZone = document.getElementById("drop-zone");
const fileInput = document.getElementById("resume");
const fileInfo = document.getElementById("file-info");

['dragenter', 'dragover'].forEach(eventName => {
    dropZone.addEventListener(eventName, (e) => { e.preventDefault(); dropZone.classList.add('dragover'); }, false);
});

['dragleave', 'drop'].forEach(eventName => {
    dropZone.addEventListener(eventName, (e) => { e.preventDefault(); dropZone.classList.remove('dragover'); }, false);
});

dropZone.addEventListener('drop', (e) => {
    const dt = e.dataTransfer;
    const files = dt.files;
    if(files.length > 0 && files[0].type === "application/pdf") {
        fileInput.files = files;
        fileInfo.innerText = files[0].name;
        fileInfo.style.color = "#00f2fe";
    } else {
        alert("System limitation: Please process PDF files only.");
    }
});

dropZone.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', () => {
    if(fileInput.files.length > 0) {
        fileInfo.innerText = fileInput.files[0].name;
        fileInfo.style.color = "#00f2fe";
    }
});

// Tab Switching
function openTab(evt, tabName) {
    const tabContents = document.getElementsByClassName("tab-content");
    for (let i = 0; i < tabContents.length; i++) tabContents[i].classList.remove("active");
    
    const tabBtns = document.getElementsByClassName("tab-btn");
    for (let i = 0; i < tabBtns.length; i++) tabBtns[i].classList.remove("active");
    
    document.getElementById(tabName).classList.add("active");
    if(evt) evt.currentTarget.classList.add("active");
}

// Form Submission & Parsing
document.getElementById("analyzer-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    
    const form = e.target;
    const formData = new FormData(form);
    const submitBtn = document.getElementById("submit-btn");
    const scanner = document.getElementById("scanner-container");
    const errorDiv = document.getElementById("error-message");
    const resultsContainer = document.getElementById("results-container");

    // VFX Initialization
    submitBtn.disabled = true;
    scanner.classList.remove("hidden");
    errorDiv.classList.add("hidden");
    resultsContainer.classList.add("hidden");

    try {
        const response = await fetch("/api/analyze", {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        if (data.error) throw new Error(data.error);

        // Render Data
        document.getElementById("ats-score").innerText = `${data.ats_score}%`;
        document.getElementById("skill-gap").innerHTML = marked.parse(data.skill_gap || "No structural variations found.");
        document.getElementById("suggestions").innerHTML = marked.parse(data.suggestions || "No adjustments suggested.");
        document.getElementById("cover-letter-text").value = data.cover_letter || "";

        // DYNAMIC CLUTTER REDUCTION: Hide or Show Interview Prep Tab
        const interviewTabBtn = document.getElementById("tab-btn-interview");
        const interviewTabContent = document.getElementById("interview");

        if (data.interview_prep) {
            interviewTabBtn.style.display = "inline-block";
            document.getElementById("interview-prep").innerHTML = marked.parse(data.interview_prep);
        } else {
            // Hide the tab entirely
            interviewTabBtn.style.display = "none";
            // If the user had the interview tab open previously, switch them back to the ATS tab automatically
            if (interviewTabContent.classList.contains("active")) {
                openTab(null, 'ats');
                document.querySelector('.tab-btn').classList.add('active'); // set first tab as active
            }
        }

        // Animate SVG Radial Progress Gauge 
        const progressCircle = document.getElementById("gauge-progress");
        const radius = progressCircle.r.baseVal.value;
        const circumference = 2 * Math.PI * radius; 
        const offset = circumference - (data.ats_score / 100) * circumference;
        
        progressCircle.style.strokeDasharray = `${circumference}`;
        setTimeout(() => { progressCircle.style.strokeDashoffset = offset; }, 150);

        if(data.ats_score >= 80) progressCircle.style.stroke = "#39ff14";
        else if(data.ats_score >= 50) progressCircle.style.stroke = "#00f2fe";
        else progressCircle.style.stroke = "#ff007f";

        // Build Keyword Badges
        buildBadges("matched-keywords", data.matched_keywords);
        buildBadges("missing-keywords", data.missing_keywords);

        // Build Structural Review Cards
        const reviewContainer = document.getElementById("line-review");
        reviewContainer.innerHTML = "";

        if (data.line_by_line_review && data.line_by_line_review.length > 0) {
            data.line_by_line_review.forEach(item => {
                const icon = item.impact === "Positive" ? "✅" : item.impact === "Negative" ? "❌" : "➖";
                let rewritesHTML = "";
                
                if (item.suggested_rewrites && item.suggested_rewrites.length > 0) {
                    rewritesHTML = `
                        <div class="rewrites">
                            <strong>✨ Optimization Alternatives:</strong>
                            <ol>
                                ${item.suggested_rewrites.map(rw => `<li>${rw}</li>`).join("")}
                            </ol>
                        </div>
                    `;
                }

                const card = document.createElement("div");
                card.className = "review-card";
                card.innerHTML = `
                    <h4 style="margin:0 0 8px 0; color:#00f2fe; font-size:0.95rem; font-weight: 800;">[SECTION: ${item.section.toUpperCase()}]</h4>
                    <blockquote style="font-style: italic; color: var(--text-muted); border-left: 2px solid var(--neon-cyan); padding-left: 10px; margin: 8px 0 12px 0;">"${item.excerpt}"</blockquote>
                    <p style="margin:5px 0; font-size:0.9rem;"><strong>Impact:</strong> ${icon} <span class="impact-${item.impact}">${item.impact.toUpperCase()}</span></p>
                    <p style="margin:5px 0 0 0; font-size:0.95rem; color:var(--text-bright);"><strong>Diagnostic:</strong> ${item.feedback}</p>
                    ${rewritesHTML}
                `;
                reviewContainer.appendChild(card);
            });
        } else {
            reviewContainer.innerHTML = "<p>No syntax elements targeted for modification.</p>";
        }

        // Display Operational Dashboard Panel Smoothly
        resultsContainer.classList.remove("hidden");
        setTimeout(() => {
            resultsContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);

    } catch (err) {
        errorDiv.innerText = `SYSTEM FAULT DIAGNOSTIC: ${err.message}`;
        errorDiv.classList.remove("hidden");
    } finally {
        submitBtn.disabled = false;
        scanner.classList.add("hidden");
    }
});

function buildBadges(containerId, list) {
    const container = document.getElementById(containerId);
    container.innerHTML = "";
    if (list && list.length > 0) {
        list.forEach(item => {
            const badge = document.createElement("span");
            badge.className = "badge";
            badge.innerText = item; // Removed .toUpperCase() for better readability
            container.appendChild(badge);
        });
    } else {
        container.innerHTML = "<span style='font-size:0.85rem; color:var(--text-muted);'>NONE ISOLATED</span>";
    }
}