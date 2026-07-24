// 👇 YOUR ACTIVE API KEY 👇
const GEMINI_API_KEY = "AQ.Ab8RN6ImgNUK6bNC32eq-_7ApUnyNW1qB9WLks8SkIkgChD6dQ"; 

// Configure PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js';

// Drag and drop UI logic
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
    const files = e.dataTransfer.files;
    if(files.length > 0 && files[0].type === "application/pdf") {
        fileInput.files = files;
        fileInfo.innerText = files[0].name;
    } else {
        alert("Please upload a PDF file.");
    }
});
dropZone.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', () => {
    if(fileInput.files.length > 0) fileInfo.innerText = fileInput.files[0].name;
});

function openTab(evt, tabName) {
    document.querySelectorAll(".tab-content").forEach(tc => tc.classList.remove("active"));
    document.querySelectorAll(".tab-btn").forEach(tb => tb.classList.remove("active"));
    document.getElementById(tabName).classList.add("active");
    if(evt) evt.currentTarget.classList.add("active");
}

// Function to extract text from PDF in the browser
async function extractTextFromPDF(file) {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let fullText = "";
    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map(item => item.str).join(" ");
        fullText += pageText + " ";
    }
    return fullText;
}

// Main Form Submission
document.getElementById("analyzer-form").addEventListener("submit", async (e) => {
    e.preventDefault();

    const file = fileInput.files[0];
    const jdText = document.getElementById("jd_text").value;
    const companyName = document.getElementById("company_name").value || "Not provided";
    
    const submitBtn = document.getElementById("submit-btn");
    const scanner = document.getElementById("scanner-container");
    const errorDiv = document.getElementById("error-message");
    const resultsContainer = document.getElementById("results-container");

    submitBtn.disabled = true;
    scanner.classList.remove("hidden");
    errorDiv.classList.add("hidden");
    resultsContainer.classList.add("hidden");

    try {
        // 1. Extract PDF Text Locally
        const resumeText = await extractTextFromPDF(file);
        if (!resumeText.trim()) throw new Error("Could not read text from the PDF. It might be an image.");

        // 2. Build the Prompt
        const prompt = `
        You are a friendly, expert Career Coach. Use simple, everyday language. No jargon.
        
        Task 1: Check if the text is a resume/CV. 
        Task 2: If it IS a resume, analyze it against the job description.
        
        Resume Text: ${resumeText}
        Job Description: ${jdText}
        Target Company: ${companyName}
        
        You MUST respond with a valid JSON object containing EXACTLY these keys:
        {
            "is_resume": (boolean, true if resume, false if random document),
            "verification_message": (string, explain gently why it's not a resume, or "Valid Resume"),
            "ats_score": (integer 0-100),
            "matched_keywords": ["keyword1", "keyword2"],
            "missing_keywords": ["keyword1", "keyword2"],
            "skill_gap": (string, simple bullet list of missing skills),
            "suggestions": (string, simple bullet list on general improvements),
            "cover_letter": (string, a highly attractive, ready-to-use cover letter in simple language.),
            "interview_prep": (string or null. If Company is provided, generate a multi-round guide: Aptitude/PPT, Technical, and HR rounds. Give simple questions AND answers. If Company is 'Not provided', return null.),
            "line_by_line_review": [
                {
                    "section": (string, e.g. "Photo/Header", "Experience"),
                    "what_is_right": (string, simple praise),
                    "what_is_wrong": (string, simple explanation of the issue),
                    "formal_rewrite": (string, professional traditional rewrite),
                    "professional_rewrite": (string, modern high-impact rewrite)
                }
            ]
        }
        Return ONLY the raw JSON string. Do not include \`\`\`json wrappers.
        `;

        // 3. Call Gemini API Directly from Browser using gemini-3.1-flash-lite
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent?key=${GEMINI_API_KEY}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: { responseMimeType: "application/json" }
            })
        });

        const result = await response.json();
        if (result.error) throw new Error(result.error.message);

        const rawJsonText = result.candidates[0].content.parts[0].text;
        const data = JSON.parse(rawJsonText);

        // 4. Verification Check
        if (data.is_resume === false) {
            throw new Error(`Document Check Failed: ${data.verification_message}`);
        }

        // 5. Populate UI
        document.getElementById("ats-score").innerText = `${data.ats_score}%`;
        const circle = document.querySelector('.score-circle');
        circle.style.background = `conic-gradient(var(--accent-green) ${data.ats_score}%, rgba(255,255,255,0.1) 0%)`;

        document.getElementById("skill-gap").innerHTML = marked.parse(data.skill_gap || "Everything looks good here.");
        document.getElementById("suggestions").innerHTML = marked.parse(data.suggestions || "No major suggestions.");
        document.getElementById("cover-letter-text").innerHTML = marked.parse(data.cover_letter || "Could not generate cover letter.");

        // Interview Tab Logic
        const interviewTabBtn = document.getElementById("tab-btn-interview");
        if (data.interview_prep) {
            interviewTabBtn.style.display = "inline-block";
            document.getElementById("interview-prep").innerHTML = marked.parse(data.interview_prep);
            document.getElementById("more-questions-container").innerHTML = ""; 
        } else {
            interviewTabBtn.style.display = "none";
            if (document.getElementById("interview").classList.contains("active")) openTab(null, 'ats');
        }

        buildBadges("matched-keywords", data.matched_keywords);
        buildBadges("missing-keywords", data.missing_keywords);

        // Section Fixes Logic
        const reviewContainer = document.getElementById("line-review");
        reviewContainer.innerHTML = "";
        if (data.line_by_line_review && data.line_by_line_review.length > 0) {
            data.line_by_line_review.forEach(item => {
                const card = document.createElement("div");
                card.className = "review-card";
                card.innerHTML = `
                    <h4>${item.section}</h4>
                    <p class="good-text">✅ <strong>What works well:</strong> ${item.what_is_right}</p>
                    <p class="bad-text">❌ <strong>What needs fixing:</strong> ${item.what_is_wrong}</p>
                    <div class="suggestion-box">
                        <strong>Formal Rewrite Option:</strong> ${item.formal_rewrite}
                    </div>
                    <div class="suggestion-box" style="margin-top: 10px;">
                        <strong>Modern Professional Option:</strong> ${item.professional_rewrite}
                    </div>
                `;
                reviewContainer.appendChild(card);
            });
        }

        resultsContainer.classList.remove("hidden");
        resultsContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });

    } catch (err) {
        errorDiv.innerText = err.message;
        errorDiv.classList.remove("hidden");
    } finally {
        submitBtn.disabled = false;
        scanner.classList.add("hidden");
    }
});

// Load More Questions Logic
document.getElementById("more-questions-btn").addEventListener("click", async () => {
    const btn = document.getElementById("more-questions-btn");
    const loading = document.getElementById("more-questions-loading");
    const container = document.getElementById("more-questions-container");
    
    const jdText = document.getElementById("jd_text").value;
    const companyName = document.getElementById("company_name").value;

    btn.disabled = true;
    loading.classList.remove("hidden");

    try {
        const prompt = `
        The user needs MORE interview questions for this job.
        Job: ${jdText}
        Company: ${companyName}
        
        Give 4 BRAND NEW questions (Mix of Aptitude, Technical, HR). 
        Include simple answers for each. Use beautiful Markdown formatting.
        `;

        // Using gemini-3.1-flash-lite here as well
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent?key=${GEMINI_API_KEY}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        });

        const result = await response.json();
        if (result.error) throw new Error(result.error.message);

        const newMarkdown = result.candidates[0].content.parts[0].text;
        
        const newDiv = document.createElement("div");
        newDiv.innerHTML = marked.parse("--- \n\n### Extra Questions Generated \n" + newMarkdown);
        container.appendChild(newDiv);

    } catch (err) {
        alert("Failed to load more questions: " + err.message);
    } finally {
        btn.disabled = false;
        loading.classList.add("hidden");
    }
});

function buildBadges(containerId, list) {
    const container = document.getElementById(containerId);
    container.innerHTML = "";
    if (list && list.length > 0) {
        list.forEach(item => {
            const badge = document.createElement("span");
            badge.className = "badge";
            badge.innerText = item;
            container.appendChild(badge);
        });
    } else {
        container.innerHTML = "<span style='font-size:0.9rem; color:var(--text-muted);'>None found</span>";
    }
}