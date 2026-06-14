const state = {
  category: "all",
  priority: "all",
  search: ""
};

const data = window.SPRINT_DATA;
const cardsEl = document.querySelector("#cards");
const resultCountEl = document.querySelector("#resultCount");
const jobCountEl = document.querySelector("#jobCount");
const searchInput = document.querySelector("#searchInput");
const toast = document.querySelector("#toast");

function textMatch(job, query) {
  if (!query) return true;
  const haystack = [
    job.title,
    job.category,
    job.budget,
    job.signal,
    job.applyIf.join(" "),
    job.coverLetter
  ].join(" ").toLowerCase();
  return haystack.includes(query.toLowerCase());
}

function filteredJobs() {
  return data.opportunities.filter((job) => {
    const categoryOk = state.category === "all" || job.category === state.category;
    const priorityOk = state.priority === "all" || String(job.tier) === state.priority;
    return categoryOk && priorityOk && textMatch(job, state.search);
  });
}

function renderList(items) {
  return items.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
}

function renderCards() {
  const jobs = filteredJobs();
  resultCountEl.textContent = jobs.length;
  jobCountEl.textContent = data.opportunities.length;

  if (!jobs.length) {
    cardsEl.innerHTML = `
      <article class="empty-state">
        <h2>No matching opportunities</h2>
        <p>Clear the filters or try a broader search term.</p>
      </article>
    `;
    return;
  }

  cardsEl.innerHTML = jobs.map((job) => `
    <article class="job-card" id="${job.id}">
      <div class="job-head">
        <span class="rank">#${job.rank}</span>
        <div>
          <p class="job-meta">${escapeHtml(job.category)} · ${escapeHtml(job.budget)}</p>
          <h2>${escapeHtml(job.title)}</h2>
        </div>
      </div>

      <p class="signal">${escapeHtml(job.signal)}</p>

      <div class="card-columns">
        <section>
          <h3>Apply If</h3>
          <ul>${renderList(job.applyIf)}</ul>
        </section>
        <section>
          <h3>Terms</h3>
          <ul>${renderList(job.terms)}</ul>
        </section>
      </div>

      <section class="proposal">
        <div class="proposal-head">
          <h3>Cover Letter</h3>
          <button class="copy-button" type="button" data-copy="${job.id}">Copy</button>
        </div>
        <pre id="letter-${job.id}">${escapeHtml(job.coverLetter)}</pre>
      </section>

      <div class="card-actions">
        <a class="apply-link" href="${job.url}" target="_blank" rel="noopener noreferrer">Open Upwork job</a>
        <span class="tier ${job.tier === 1 ? "top" : "backup"}">${job.tier === 1 ? "Top priority" : "Backup"}</span>
      </div>
    </article>
  `).join("");
}

function renderSidePanel() {
  document.querySelector("#defaults").innerHTML = renderList(data.defaults);
  document.querySelector("#hardStops").innerHTML = renderList(data.hardStops);
  document.querySelector("#replyText").textContent = data.replyText;
  document.querySelector("#sources").innerHTML = renderList(data.sources);
}

async function copyText(text, label) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(`${label} copied`);
  } catch {
    showToast("Copy failed. Select the text manually.");
  }
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  window.setTimeout(() => toast.classList.remove("visible"), 1800);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function setActiveButton(button) {
  const filter = button.dataset.filter;
  document.querySelectorAll(`[data-filter="${filter}"]`).forEach((item) => {
    item.classList.toggle("active", item === button);
  });
}

document.addEventListener("click", (event) => {
  const filterButton = event.target.closest("[data-filter]");
  if (filterButton) {
    state[filterButton.dataset.filter] = filterButton.dataset.value;
    setActiveButton(filterButton);
    renderCards();
    return;
  }

  const copyButton = event.target.closest("[data-copy]");
  if (copyButton) {
    const job = data.opportunities.find((item) => item.id === copyButton.dataset.copy);
    if (job) copyText(job.coverLetter, "Cover letter");
    return;
  }

  const copyTarget = event.target.closest("[data-copy-target]");
  if (copyTarget) {
    const target = document.querySelector(`#${copyTarget.dataset.copyTarget}`);
    if (target) copyText(target.textContent, "Reply");
  }
});

searchInput.addEventListener("input", (event) => {
  state.search = event.target.value.trim();
  renderCards();
});

renderSidePanel();
renderCards();
