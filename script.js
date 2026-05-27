const sampleResume = `Ananya Rao
Email: ananya.rao@example.com
Phone: +91 98765 43210
LinkedIn: linkedin.com/in/ananyarao
Location: Hyderabad, India

Professional Summary:
AI intern with experience building NLP and machine learning tools for recruitment workflows.

Skills:
Python, Machine Learning, SQL, NLP, React, Pandas, Data Visualization, Git

Education:
B.Tech in Computer Science, JNTU Hyderabad, 2025

Experience:
AI Intern at GreenTech Labs, Jan 2025 - May 2025
- Built a resume screening dashboard using Python and NLP.
- Improved candidate shortlisting speed by 40%.

Projects:
Resume Parser, Sentiment Analysis, Student Performance Predictor

Certifications:
Machine Learning Foundations, SQL for Data Analysis`;

const skillBank = [
  "python",
  "java",
  "javascript",
  "typescript",
  "sql",
  "react",
  "node",
  "html",
  "css",
  "machine learning",
  "deep learning",
  "nlp",
  "data visualization",
  "excel",
  "tensorflow",
  "pandas",
  "numpy",
  "git",
  "power bi",
  "tableau",
  "flask",
  "django",
  "api",
  "statistics",
];

const resumeFile = document.getElementById("resumeFile");
const resumeText = document.getElementById("resumeText");
const jobSkills = document.getElementById("jobSkills");
const results = document.getElementById("results");
const scoreCard = document.getElementById("scoreCard");
const strengths = document.getElementById("strengths");
const gaps = document.getElementById("gaps");
const summaryText = document.getElementById("summaryText");
const downloadJson = document.getElementById("downloadJson");
const skillChips = document.getElementById("skillChips");
const wordCount = document.getElementById("wordCount");
const copySummary = document.getElementById("copySummary");

let latestProfile = null;

document.getElementById("loadSample").addEventListener("click", () => {
  resumeText.value = sampleResume;
  updateWordCount();
});

resumeFile.addEventListener("change", async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  resumeText.value = await file.text();
  updateWordCount();
});

resumeText.addEventListener("input", updateWordCount);

document.getElementById("clearResume").addEventListener("click", () => {
  resumeText.value = "";
  resumeFile.value = "";
  updateWordCount();
  showEmptyState("Paste or upload a resume before parsing.");
});

document.getElementById("parseResume").addEventListener("click", () => {
  const rawText = resumeText.value.trim();

  if (!rawText) {
    showEmptyState("Paste or upload a resume before parsing.");
    return;
  }

  latestProfile = parseResume(rawText, parseRequiredSkills(jobSkills.value));
  renderProfile(latestProfile);
  downloadJson.disabled = false;
  copySummary.disabled = false;
});

copySummary.addEventListener("click", async () => {
  if (!latestProfile) return;
  const text = `${latestProfile.name}: ${latestProfile.recommendation}`;
  await navigator.clipboard.writeText(text);
  copySummary.textContent = "Copied";
  setTimeout(() => {
    copySummary.textContent = "Copy";
  }, 1400);
});

downloadJson.addEventListener("click", () => {
  if (!latestProfile) return;
  const blob = new Blob([JSON.stringify(latestProfile, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${slugify(latestProfile.name || "candidate")}-resume-profile.json`;
  link.click();
  URL.revokeObjectURL(url);
});

function parseResume(text, requiredSkills) {
  const lines = cleanLines(text);
  const lowerText = text.toLowerCase();
  const skills = skillBank.filter((skill) => lowerText.includes(skill));
  const matchedRequiredSkills = requiredSkills.filter((skill) => lowerText.includes(skill.toLowerCase()));
  const missingSkills = requiredSkills.filter(
    (skill) => !matchedRequiredSkills.some((matched) => matched.toLowerCase() === skill.toLowerCase()),
  );
  const experienceLines = findSectionLines(lines, ["experience", "work history", "employment"], [
    "projects",
    "education",
    "skills",
    "certifications",
  ]);
  const projectLines = findSectionLines(lines, ["projects"], ["education", "experience", "skills", "certifications"]);

  return {
    name: extractName(lines),
    email: matchOne(text, /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i),
    phone: matchOne(text, /(?:\+?\d[\d\s-]{8,}\d)/),
    linkedIn: matchOne(text, /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/[^\s]+/i),
    location: extractLocation(lines),
    education: extractEducation(lines),
    experience: summarizeLines(experienceLines),
    projects: summarizeLines(projectLines),
    skills: titleCaseList(skills),
    requiredSkills: requiredSkills,
    matchedRequiredSkills: titleCaseList(matchedRequiredSkills),
    missingSkills: titleCaseList(missingSkills),
    matchScore: calculateScore(skills, matchedRequiredSkills, requiredSkills, text),
    decision: getDecision(calculateScore(skills, matchedRequiredSkills, requiredSkills, text)),
    recommendation: buildRecommendation(matchedRequiredSkills, missingSkills, text),
  };
}

function renderProfile(profile) {
  const fields = [
    ["Name", profile.name],
    ["Email", profile.email],
    ["Phone", profile.phone],
    ["LinkedIn", profile.linkedIn],
    ["Location", profile.location],
    ["Education", profile.education],
    ["Experience", profile.experience],
    ["Projects", profile.projects],
    ["Detected Skills", profile.skills.join(", ") || "Not found"],
    ["Matched Job Skills", profile.matchedRequiredSkills.join(", ") || "None"],
  ];

  results.innerHTML = fields
    .map(([label, value]) => {
      return `<article class="result-card"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value || "Not found")}</strong></article>`;
    })
    .join("");

  scoreCard.innerHTML = `
    <div class="decision-row">
      <span>Candidate Match</span>
      <b class="decision-pill ${getDecisionClass(profile.decision)}">${profile.decision}</b>
    </div>
    <strong>${profile.matchScore}%</strong>
    <div class="score-track"><i style="width: ${profile.matchScore}%"></i></div>
    <small>${profile.matchedRequiredSkills.length} of ${profile.requiredSkills.length} target skills matched.</small>
  `;

  renderSkillChips(profile.matchedRequiredSkills);
  renderList(strengths, buildStrengths(profile));
  renderList(gaps, profile.missingSkills.length ? profile.missingSkills : ["No major target skill gaps found."]);
  summaryText.textContent = profile.recommendation;
}

function buildStrengths(profile) {
  const items = [];
  if (profile.skills.length) items.push(`Detected ${profile.skills.length} relevant technical skills.`);
  if (profile.experience !== "Not found") items.push("Has resume evidence of practical work experience.");
  if (profile.projects !== "Not found") items.push("Includes project work that can support interview discussion.");
  if (profile.email !== "Not found" && profile.phone !== "Not found") items.push("Contact details are complete.");
  return items.length ? items : ["Resume has limited structured information."];
}

function buildRecommendation(matchedSkills, missingSkills, text) {
  const hasExperience = /intern|developer|engineer|built|worked|experience/i.test(text);
  const ratio = matchedSkills.length / Math.max(matchedSkills.length + missingSkills.length, 1);

  if (ratio >= 0.75 && hasExperience) {
    return "Strong candidate for shortlisting. The resume matches most target skills and includes practical project or work evidence.";
  }

  if (ratio >= 0.45) {
    return "Potential candidate. The profile matches some target skills, but HR should verify missing skills during screening.";
  }

  return "Needs further review. The resume has limited overlap with the current target skills.";
}

function calculateScore(skills, matchedRequiredSkills, requiredSkills, text) {
  const requirementScore = requiredSkills.length
    ? (matchedRequiredSkills.length / requiredSkills.length) * 70
    : Math.min(skills.length * 8, 70);
  const experienceScore = /intern|developer|engineer|built|worked|experience/i.test(text) ? 15 : 0;
  const projectScore = /project|dashboard|model|application|parser|analysis/i.test(text) ? 10 : 0;
  const contactScore = /@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(text) ? 5 : 0;
  return Math.min(100, Math.round(requirementScore + experienceScore + projectScore + contactScore));
}

function getDecision(score) {
  if (score >= 80) return "Shortlist";
  if (score >= 55) return "Review";
  return "Hold";
}

function getDecisionClass(decision) {
  if (decision === "Shortlist") return "shortlist";
  if (decision === "Review") return "review";
  return "hold";
}

function parseRequiredSkills(value) {
  return value
    .split(",")
    .map((skill) => skill.trim())
    .filter(Boolean);
}

function cleanLines(text) {
  return text
    .split(/\n+/)
    .map((line) => line.replace(/^[-*]\s*/, "").trim())
    .filter(Boolean);
}

function extractName(lines) {
  const firstUsefulLine = lines.find((line) => {
    return !/email|phone|linkedin|github|skills|education|experience/i.test(line);
  });
  return firstUsefulLine || "Not found";
}

function extractLocation(lines) {
  const explicit = lines.find((line) => /^location\s*:/i.test(line));
  if (explicit) return explicit.replace(/^location\s*:/i, "").trim();
  const likelyLocation = lines.find((line) => /india|hyderabad|bangalore|bengaluru|chennai|mumbai|delhi|pune/i.test(line));
  return likelyLocation || "Not found";
}

function extractEducation(lines) {
  const educationLines = findSectionLines(lines, ["education"], ["experience", "skills", "projects", "certifications"]);
  if (educationLines.length) return summarizeLines(educationLines);
  const fallback = lines.find((line) => /b\.?tech|m\.?tech|degree|university|college|computer science|engineering/i.test(line));
  return fallback || "Not found";
}

function findSectionLines(lines, headings, stopHeadings) {
  const start = lines.findIndex((line) => headings.some((heading) => line.toLowerCase().startsWith(heading)));
  if (start === -1) return [];

  const collected = [];
  for (let index = start + 1; index < lines.length; index += 1) {
    const line = lines[index];
    const isStop = stopHeadings.some((heading) => line.toLowerCase().startsWith(heading));
    if (isStop) break;
    collected.push(line);
  }

  return collected;
}

function summarizeLines(lines) {
  if (!lines.length) return "Not found";
  return lines.slice(0, 3).join(" | ");
}

function matchOne(text, pattern) {
  return text.match(pattern)?.[0] || "Not found";
}

function titleCaseList(values) {
  return values.map((value) => value.replace(/\b\w/g, (letter) => letter.toUpperCase()));
}

function renderList(target, items) {
  target.innerHTML = items.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
}

function renderSkillChips(skills) {
  if (!skills.length) {
    skillChips.innerHTML = `<span class="chip muted-chip">No matched target skills</span>`;
    return;
  }

  skillChips.innerHTML = skills.map((skill) => `<span class="chip">${escapeHtml(skill)}</span>`).join("");
}

function showEmptyState(message) {
  results.innerHTML = `<div class="empty-state">${escapeHtml(message)}</div>`;
  scoreCard.innerHTML = `
    <div class="decision-row">
      <span>Candidate Match</span>
      <b class="decision-pill">Waiting</b>
    </div>
    <strong>--%</strong>
    <div class="score-track"><i style="width: 0%"></i></div>
    <small>Parse a resume to calculate fit.</small>
  `;
  skillChips.innerHTML = `<span class="chip muted-chip">No skills parsed yet</span>`;
  renderList(strengths, ["No resume parsed yet."]);
  renderList(gaps, ["No resume parsed yet."]);
  summaryText.textContent = "Run the parser to generate a short screening recommendation.";
  latestProfile = null;
  downloadJson.disabled = true;
  copySummary.disabled = true;
}

function updateWordCount() {
  const count = resumeText.value.trim().split(/\s+/).filter(Boolean).length;
  wordCount.textContent = `${count} ${count === 1 ? "word" : "words"}`;
}

function slugify(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
