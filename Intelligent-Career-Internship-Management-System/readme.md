# CareerBridge — Intelligent Career & Internship Management System

CareerBridge is a responsive, multi-page front-end project designed to help students organize career preparation, explore sample opportunities, track applications, plan goals and prepare a resume draft.

## Project structure

```text
Intelligent-Career-Internship-Management-System/
├── assets/
│   └── images/
├── css/
│   └── style.css
├── js/
│   ├── app.js
│   └── data.js
├── index.html
├── dashboard.html
├── internships.html
├── career.html
├── resume.html
├── profile.html
├── about.html
├── contact.html
├── .gitignore
├── vercel.json
└── README.md
```

## Main modules

1. Home / Landing page
2. Dashboard with counters, task checklist and application tracker
3. Opportunity Hub with search, category/type filters, save and track actions
4. Career Planner with goals and completion status
5. Resume Studio with live preview and Print / Save PDF
6. Profile management
7. About and Contact pages

## Technologies

- HTML5
- CSS3 (responsive layout, CSS Grid, Flexbox, animations)
- Vanilla JavaScript
- Browser `localStorage` for demo persistence

## Run locally

1. Download and extract the ZIP.
2. Open the extracted project folder in Visual Studio Code.
3. Open `index.html` in a browser, or use the VS Code Live Server extension.
4. Navigate between modules using the top navigation.

No npm installation or build command is required.

## Deploy on GitHub and Vercel

### GitHub
1. Create a new repository.
2. Extract this ZIP and open the project folder.
3. Upload all files and folders while preserving the structure, or use Git:
   ```bash
   git init
   git add .
   git commit -m "Add CareerBridge career management system"
   git branch -M main
   git remote add origin YOUR_GITHUB_REPOSITORY_URL
   git push -u origin main
   ```
4. Confirm that `index.html` is at the repository root.

### Vercel
1. Sign in to Vercel and import the GitHub repository.
2. Select **Other** as the framework preset if asked.
3. Leave Build Command and Output Directory empty/default for this static project.
4. Deploy.

## Important limitations

- This is a front-end academic demonstration. It does not include a backend, real authentication, database, email delivery or live job API.
- Opportunity records in `js/data.js` are sample/demo listings, not verified vacancies. Do not treat them as real job openings.
- Tasks, goals, saved listings, profile details, resume data and demo contact messages are stored in the current browser using `localStorage`. They do not automatically sync between devices or browsers.
- Do not enter passwords or sensitive personal information.

## Customization

- Change colors in the `:root` section of `css/style.css`.
- Update sample listings in `js/data.js`.
- Update page content in the root-level HTML files.
- Main interactions and local storage logic are in `js/app.js`.

## Academic project note

Before submitting, personalize the project, understand each module, test all buttons and forms, and be prepared to explain the limitations and your own contributions.
