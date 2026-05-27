# Resume Parser AI Prototype

This project is the first AI internship task: **Resume Parser**.

## What It Does

- Accepts resume text by upload or paste.
- Extracts candidate details such as name, email, phone, LinkedIn, location, education, experience, projects, and skills.
- Compares detected skills with target job skills.
- Calculates a candidate match score.
- Shows strengths, skill gaps, and an HR screening recommendation.
- Exports the parsed result as a JSON file.

## How To Run

Open `index.html` in a browser, or use the local server URL:

```text
http://127.0.0.1:5173/
```

## How To Test

1. Click **Load Sample**.
2. Click **Parse Resume**.
3. Check the extracted candidate profile, match score, strengths, skill gaps, and recommendation.
4. Click **Export JSON** to download the structured output.

## Files

- `index.html` - main page structure
- `styles.css` - responsive UI styling
- `script.js` - resume parsing and scoring logic
