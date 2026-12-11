const GRADES = [
  "All",
  "Grade 1",
  "Grade 2",
  "Grade 3",
  "Grade 4",
  "Grade 5",
  "Grade 6",
  "Form 1"
];

const DEFAULT_LESSONS = [
  {
    id: "1",
    title: "Living and Non-Living Things",
    grade: "Grade 1",
    topic: "General Science",
    teacher: "Ms. Perera",
    url: ""
  },
  {
    id: "2",
    title: "States of Matter: Solid, Liquid, Gas",
    grade: "Grade 4",
    topic: "Matter",
    teacher: "Mr. Fernando",
    url: ""
  },
  {
    id: "3",
    title: "Introduction to Cells and Microscopes",
    grade: "Form 1",
    topic: "Biology",
    teacher: "Mrs. Jayawardena",
    url: ""
  }
];

const STORAGE_KEY = "science_video_hub_lessons_v1";

let selectedGrade = "All";
let searchQuery = "";
let lessons = loadLessons();

function loadLessons() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (err) {
    console.error("Could not load saved lessons:", err);
  }
  return [...DEFAULT_LESSONS];
}

function saveLessons() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(lessons));
}

function getYouTubeEmbedUrl(url) {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtu.be")) {
      const id = parsed.pathname.replace("/", "");
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (parsed.hostname.includes("youtube.com")) {
      const id = parsed.searchParams.get("v");
      if (id) return `https://www.youtube.com/embed/${id}`;
      if (parsed.pathname.startsWith("/embed/")) return url;
    }
  } catch {
    return null;
  }
  return null;
}

function renderPlayer(url) {
  if (!url) {
    return `<div class="player-box"></div>`;
  }
  const ytEmbed = getYouTubeEmbedUrl(url);
  if (ytEmbed) {
    return `
      <div class="player-box">
        <iframe
          src="${escapeAttr(ytEmbed)}"
          title="Science video lesson"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen
        ></iframe>
      </div>
    `;
  }
  return `
    <div class="player-box">
      <video controls preload="metadata" src="${escapeAttr(url)}"></video>
    </div>
  `;
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function escapeAttr(str) {
  return escapeHtml(str).replaceAll("'", "&#39;");
}

function renderGradeFilters() {
  const container = document.getElementById("grade-filters");
  container.innerHTML = GRADES.map((grade) => {
    const activeClass = grade === selectedGrade ? "filter-btn active" : "filter-btn";
    return `<button type="button" class="${activeClass}" data-grade="${escapeAttr(grade)}">${escapeHtml(grade)}</button>`;
  }).join("");

  container.querySelectorAll("button").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedGrade = btn.dataset.grade;
      renderGradeFilters();
      renderVideos();
    });
  });
}

function renderVideos() {
  const grid = document.getElementById("video-grid");
  const q = searchQuery.trim().toLowerCase();

  const filtered = lessons.filter((item) => {
    const matchesGrade = selectedGrade === "All" || item.grade === selectedGrade;
    const matchesSearch =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.topic.toLowerCase().includes(q) ||
      item.teacher.toLowerCase().includes(q) ||
      item.grade.toLowerCase().includes(q);
    return matchesGrade && matchesSearch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `<p>No science videos match your current filter.</p>`;
    return;
  }

  grid.innerHTML = filtered
    .map(
      (lesson) => `
      <article class="card">
        ${renderPlayer(lesson.url)}
        <div class="card-body">
          <span class="badge">${escapeHtml(lesson.grade)}</span>
          <h3>${escapeHtml(lesson.title)}</h3>
          <p class="meta"><strong>Topic:</strong> ${escapeHtml(lesson.topic)}</p>
          <p class="meta"><strong>Teacher:</strong> ${escapeHtml(lesson.teacher)}</p>
        </div>
      </article>
    `
    )
    .join("");
}

document.getElementById("search-input").addEventListener("input", (e) => {
  searchQuery = e.target.value;
  renderVideos();
});

document.getElementById("lesson-form").addEventListener("submit", (e) => {
  e.preventDefault();

  const title = document.getElementById("lesson-title").value.trim();
  const grade = document.getElementById("lesson-grade").value;
  const topic = document.getElementById("lesson-topic").value.trim();
  const teacher = document.getElementById("lesson-teacher").value.trim();
  const url = document.getElementById("lesson-url").value.trim();

  lessons.unshift({
    id: String(Date.now()),
    title,
    grade,
    topic,
    teacher,
    url
  });

  saveLessons();
  renderVideos();
  e.target.reset();
});

renderGradeFilters();
renderVideos();
