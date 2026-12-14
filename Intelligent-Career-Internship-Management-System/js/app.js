/* ============================================================
   CareerBridge - application controller
   Static front-end demo; all user data stays in localStorage.
   ============================================================ */
(() => {
  "use strict";

  const STORAGE = {
    tasks: "cb_tasks_v1",
    saved: "cb_saved_opportunities_v1",
    applications: "cb_applications_v1",
    goals: "cb_goals_v1",
    profile: "cb_profile_v1",
    resume: "cb_resume_v1",
    messages: "cb_messages_v1"
  };

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  function readStore(key, fallback = []) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch (error) {
      console.warn("Could not read local data:", key, error);
      return fallback;
    }
  }

  function writeStore(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error("Could not save local data:", error);
      showToast("Browser storage is unavailable. Your changes may not persist.");
      return false;
    }
  }

  function escapeHTML(value = "") {
    return String(value).replace(/[&<>"']/g, character => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
    })[character]);
  }

  function showToast(message) {
    let toast = $("#appToast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "appToast";
      toast.className = "app-toast";
      toast.setAttribute("role", "status");
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("visible");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.remove("visible"), 2800);
  }

  function setYear() {
    const year = $("#year");
    if (year) year.textContent = new Date().getFullYear();
  }

  function setupNavigation() {
    const button = $("#mobileMenu");
    const nav = $("#mainNav");
    if (button && nav) {
      button.addEventListener("click", () => {
        nav.classList.toggle("nav-open");
        button.setAttribute("aria-expanded", nav.classList.contains("nav-open"));
      });
    }
    const current = location.pathname.split("/").pop() || "index.html";
    $$(".main-nav a").forEach(link => {
      if (link.getAttribute("href") === current) link.classList.add("active");
    });
  }

  function getOpportunities() {
    return window.CareerBridgeData?.opportunities || [];
  }

  function getSaved() {
    return readStore(STORAGE.saved, []);
  }

  function getApplications() {
    return readStore(STORAGE.applications, []);
  }

  function saveOpportunity(id) {
    const saved = getSaved();
    const numericId = Number(id);
    const exists = saved.includes(numericId);
    const updated = exists ? saved.filter(item => item !== numericId) : [...saved, numericId];
    writeStore(STORAGE.saved, updated);
    showToast(exists ? "Opportunity removed from saved list." : "Opportunity saved.");
    renderJobs();
    renderDashboard();
  }

  function addApplication(opportunity) {
    const applications = getApplications();
    if (applications.some(item => item.opportunityId === opportunity.id)) {
      showToast("This opportunity is already in your application tracker.");
      return;
    }
    applications.unshift({
      id: Date.now(),
      opportunityId: opportunity.id,
      role: opportunity.role,
      company: opportunity.company,
      status: "Interested",
      updatedAt: new Date().toISOString()
    });
    writeStore(STORAGE.applications, applications);
    showToast("Added to your application tracker.");
    renderDashboard();
  }

  function updateApplicationStatus(id, status) {
    const updated = getApplications().map(item =>
      item.id === Number(id) ? {...item, status, updatedAt: new Date().toISOString()} : item
    );
    writeStore(STORAGE.applications, updated);
    renderDashboard();
  }

  function renderJobs() {
    const grid = $("#jobGrid");
    if (!grid) return;
    const query = ($("#jobSearch")?.value || "").trim().toLowerCase();
    const category = $("#categoryFilter")?.value || "all";
    const type = $("#typeFilter")?.value || "all";
    const saved = getSaved();
    const jobs = getOpportunities().filter(job => {
      const searchable = [job.role, job.company, job.category, job.description, ...job.skills].join(" ").toLowerCase();
      return (!query || searchable.includes(query))
        && (category === "all" || job.category === category)
        && (type === "all" || job.type === type);
    });
    const count = $("#resultCount");
    if (count) count.textContent = `${jobs.length} ${jobs.length === 1 ? "opportunity" : "opportunities"}`;
    if (!jobs.length) {
      grid.innerHTML = `<div class="empty-state"><span>⌕</span><h3>No matching opportunities</h3><p>Try a different keyword or clear your filters.</p></div>`;
      return;
    }
    grid.innerHTML = jobs.map(job => {
      const isSaved = saved.includes(job.id);
      return `<article class="job-card">
        <div class="job-card-top"><span class="job-logo">${escapeHTML(job.company.slice(0,1))}</span><span class="job-tag">${escapeHTML(job.tag)}</span></div>
        <span class="card-kicker">${escapeHTML(job.category)} · ${escapeHTML(job.type)}</span>
        <h3>${escapeHTML(job.role)}</h3><p class="job-company">${escapeHTML(job.company)}</p>
        <p class="job-description">${escapeHTML(job.description)}</p>
        <div class="job-meta"><span>⌖ ${escapeHTML(job.mode)}</span><span>◷ ${escapeHTML(job.duration)}</span></div>
        <div class="skill-tags">${job.skills.map(skill => `<span>${escapeHTML(skill)}</span>`).join("")}</div>
        <div class="job-footer"><span class="stipend">${escapeHTML(job.stipend)}</span><div><button class="icon-button ${isSaved ? "is-saved" : ""}" data-save="${job.id}" aria-label="Save ${escapeHTML(job.role)}">${isSaved ? "♥" : "♡"}</button><button class="btn btn-primary btn-small" data-apply="${job.id}">Track</button></div></div>
      </article>`;
    }).join("");
  }

  function setupJobFilters() {
    ["jobSearch", "categoryFilter", "typeFilter"].forEach(id => {
      const field = $("#" + id);
      if (field) field.addEventListener(id === "jobSearch" ? "input" : "change", renderJobs);
    });
    $("#clearFilters")?.addEventListener("click", () => {
      $("#jobSearch").value = "";
      $("#categoryFilter").value = "all";
      $("#typeFilter").value = "all";
      renderJobs();
    });
    $("#jobGrid")?.addEventListener("click", event => {
      const saveButton = event.target.closest("[data-save]");
      const applyButton = event.target.closest("[data-apply]");
      if (saveButton) saveOpportunity(saveButton.dataset.save);
      if (applyButton) {
        const job = getOpportunities().find(item => item.id === Number(applyButton.dataset.apply));
        if (job) addApplication(job);
      }
    });
  }

  function getTasks() {
    return readStore(STORAGE.tasks, [
      {id:301, text:"Review one core programming topic", done:false},
      {id:302, text:"Update a project README", done:false},
      {id:303, text:"Practice explaining one project", done:true}
    ]);
  }

  function renderTasks() {
    const list = $("#taskList");
    if (!list) return;
    const tasks = getTasks();
    if (!tasks.length) {
      list.innerHTML = `<div class="empty-inline">No tasks yet. Add one small action above.</div>`;
      return;
    }
    list.innerHTML = tasks.map(task => `<div class="task-row ${task.done ? "task-done" : ""}">
      <label class="task-check"><input type="checkbox" data-task-toggle="${task.id}" ${task.done ? "checked" : ""}><span></span></label>
      <span class="task-text">${escapeHTML(task.text)}</span>
      <button class="remove-button" data-task-remove="${task.id}" aria-label="Remove task">×</button>
    </div>`).join("");
  }

  function setupTasks() {
    $("#taskForm")?.addEventListener("submit", event => {
      event.preventDefault();
      const input = $("#taskInput");
      const text = input.value.trim();
      if (!text) return;
      const tasks = getTasks();
      tasks.unshift({id: Date.now(), text, done:false});
      writeStore(STORAGE.tasks, tasks);
      input.value = "";
      renderTasks();
      renderDashboard();
      showToast("Task added to your checklist.");
    });
    $("#taskList")?.addEventListener("change", event => {
      const id = event.target.dataset.taskToggle;
      if (!id) return;
      const tasks = getTasks().map(task => task.id === Number(id) ? {...task, done:event.target.checked} : task);
      writeStore(STORAGE.tasks, tasks);
      renderTasks();
      renderDashboard();
    });
    $("#taskList")?.addEventListener("click", event => {
      const button = event.target.closest("[data-task-remove]");
      if (!button) return;
      writeStore(STORAGE.tasks, getTasks().filter(task => task.id !== Number(button.dataset.taskRemove)));
      renderTasks();
      renderDashboard();
    });
    $("#quickTaskBtn")?.addEventListener("click", () => {
      $("#taskInput")?.focus();
      $("#taskInput")?.scrollIntoView({behavior:"smooth", block:"center"});
    });
  }

  function getGoals() {
    return readStore(STORAGE.goals, window.CareerBridgeData?.starterGoals || []);
  }

  function renderGoals() {
    const list = $("#goalList");
    const dashboardList = $("#dashboardGoals");
    const goals = getGoals();
    const markup = goals.length ? goals.map(goal => `<article class="goal-item ${goal.done ? "goal-complete" : ""}">
      <label class="goal-toggle"><input type="checkbox" data-goal-toggle="${goal.id}" ${goal.done ? "checked" : ""}><span></span></label>
      <div class="goal-content"><h4>${escapeHTML(goal.title)}</h4><p>${escapeHTML(goal.reason || "Keep taking small steps toward this goal.")}</p>${goal.date ? `<small>Target: ${escapeHTML(goal.date)}</small>` : ""}</div>
      <button class="remove-button" data-goal-remove="${goal.id}" aria-label="Delete goal">×</button>
    </article>`).join("") : `<div class="empty-state compact-empty"><span>◎</span><h3>No goals yet</h3><p>Create your first career goal.</p></div>`;
    if (list) list.innerHTML = markup;
    if (dashboardList) dashboardList.innerHTML = goals.slice(0,3).map(goal => `<div class="goal-preview"><span class="${goal.done ? "goal-check-done" : ""}">${goal.done ? "✓" : "○"}</span><div><b>${escapeHTML(goal.title)}</b><small>${goal.done ? "Completed" : "In progress"}</small></div></div>`).join("") || `<p class="muted-copy">Create a goal in Career Planner.</p>`;
  }

  function setupGoals() {
    $("#goalForm")?.addEventListener("submit", event => {
      event.preventDefault();
      const title = $("#goalTitle").value.trim();
      if (!title) return;
      const goals = getGoals();
      goals.unshift({
        id: Date.now(),
        title,
        date: $("#goalDate").value,
        reason: $("#goalReason").value.trim(),
        done:false
      });
      writeStore(STORAGE.goals, goals);
      event.target.reset();
      renderGoals();
      renderDashboard();
      showToast("Career goal created.");
    });
    $("#goalList")?.addEventListener("change", event => {
      const id = event.target.dataset.goalToggle;
      if (!id) return;
      const goals = getGoals().map(goal => goal.id === Number(id) ? {...goal, done:event.target.checked} : goal);
      writeStore(STORAGE.goals, goals);
      renderGoals();
      renderDashboard();
    });
    $("#goalList")?.addEventListener("click", event => {
      const button = event.target.closest("[data-goal-remove]");
      if (!button) return;
      writeStore(STORAGE.goals, getGoals().filter(goal => goal.id !== Number(button.dataset.goalRemove)));
      renderGoals();
      renderDashboard();
    });
  }

  function renderDashboard() {
    const savedCount = $("#savedCount");
    if (!savedCount) return;
    const applications = getApplications();
    const tasks = getTasks();
    const goals = getGoals();
    savedCount.textContent = getSaved().length;
    $("#applicationCount").textContent = applications.length;
    $("#goalCount").textContent = goals.filter(goal => !goal.done).length;
    $("#taskCount").textContent = tasks.filter(task => task.done).length;
    renderTasks();
    renderGoals();
    const recent = $("#recentApplications");
    if (recent) {
      recent.innerHTML = applications.length ? applications.slice(0,5).map(item => `<div class="application-row">
        <span class="company-avatar">${escapeHTML(item.company.slice(0,1))}</span><div class="application-info"><b>${escapeHTML(item.role)}</b><small>${escapeHTML(item.company)}</small></div>
        <select data-status="${item.id}" aria-label="Application status"><option ${item.status==="Interested"?"selected":""}>Interested</option><option ${item.status==="Applied"?"selected":""}>Applied</option><option ${item.status==="Interview"?"selected":""}>Interview</option><option ${item.status==="Offer"?"selected":""}>Offer</option><option ${item.status==="Closed"?"selected":""}>Closed</option></select>
      </div>`).join("") : `<div class="empty-state compact-empty"><span>↗</span><h3>No applications tracked</h3><p>Open Opportunity Hub and track a sample listing.</p></div>`;
    }
  }

  function setupApplicationStatuses() {
    $("#recentApplications")?.addEventListener("change", event => {
      const id = event.target.dataset.status;
      if (id) updateApplicationStatus(id, event.target.value);
    });
  }

  function getProfile() {
    return readStore(STORAGE.profile, {});
  }

  function setupProfile() {
    const form = $("#profileForm");
    if (!form) return;
    const profile = getProfile();
    $("#profileName").value = profile.name || "";
    $("#profileEducation").value = profile.education || "";
    $("#profileTarget").value = profile.target || "";
    $("#profileSkills").value = profile.skills || "";
    $("#profileAbout").value = profile.about || "";
    $("#profileDisplayName").textContent = profile.name || "Your profile";
    form.addEventListener("submit", event => {
      event.preventDefault();
      const updated = {
        name: $("#profileName").value.trim(),
        education: $("#profileEducation").value.trim(),
        target: $("#profileTarget").value.trim(),
        skills: $("#profileSkills").value.trim(),
        about: $("#profileAbout").value.trim()
      };
      writeStore(STORAGE.profile, updated);
      $("#profileDisplayName").textContent = updated.name || "Your profile";
      showToast("Profile saved in this browser.");
    });
  }

  function getResume() {
    return readStore(STORAGE.resume, {});
  }

  function renderResume(data) {
    const fields = {
      previewName: data.name || "Your Name",
      previewHeadline: data.headline || "Student / Aspiring Professional",
      previewContact: [data.email, data.phone, data.location].filter(Boolean).join(" • ") || "Email • Phone • Location",
      previewSummary: data.summary || "Your career summary will appear here.",
      previewEducation: data.education || "Add your education details using the form.",
      previewSkills: data.skills || "Add your relevant skills.",
      previewProjects: data.projects || "Add your academic or personal projects."
    };
    Object.entries(fields).forEach(([id, value]) => {
      const element = $("#" + id);
      if (element) element.textContent = value;
    });
  }

  function setupResume() {
    const form = $("#resumeForm");
    if (!form) return;
    const fields = ["name","headline","email","phone","location","summary","education","skills","projects"];
    const saved = getResume();
    fields.forEach(field => {
      const input = $("#resume" + field[0].toUpperCase() + field.slice(1));
      if (input) input.value = saved[field] || "";
    });
    renderResume(saved);
    form.addEventListener("submit", event => {
      event.preventDefault();
      const data = {};
      fields.forEach(field => {
        data[field] = $("#resume" + field[0].toUpperCase() + field.slice(1)).value.trim();
      });
      writeStore(STORAGE.resume, data);
      renderResume(data);
      showToast("Resume preview updated.");
    });
    $("#printResume")?.addEventListener("click", () => window.print());
  }

  function setupContact() {
    $("#contactForm")?.addEventListener("submit", event => {
      event.preventDefault();
      const message = {
        id: Date.now(),
        name: $("#contactName").value.trim(),
        email: $("#contactEmail").value.trim(),
        subject: $("#contactSubject").value.trim(),
        message: $("#contactMessage").value.trim(),
        createdAt: new Date().toISOString()
      };
      const messages = readStore(STORAGE.messages, []);
      messages.unshift(message);
      writeStore(STORAGE.messages, messages);
      $("#contactFeedback").textContent = "Your demo message has been saved in this browser. No email was sent.";
      event.target.reset();
      showToast("Demo message saved.");
    });
  }

  function initialize() {
    setYear();
    setupNavigation();
    setupJobFilters();
    setupTasks();
    setupGoals();
    setupApplicationStatuses();
    setupProfile();
    setupResume();
    setupContact();
    renderJobs();
    renderDashboard();
    renderGoals();
  }

  document.addEventListener("DOMContentLoaded", initialize);
})();
