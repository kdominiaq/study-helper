"use strict";

const $ = id => document.getElementById(id);
let token = document.querySelector('meta[name="study-token"]').content;
const copy = {
  pl: {
    demo:"Dane przykładowe", tree:"Przedmioty i pliki", settings:"Ustawienia folderu",
    welcome:"Twoje przedmioty", imports:"Importy i weryfikacja", retry:"Ponów nieudane",
    close:"Zamknij", chat:"Czat przedmiotu", send:"Wyślij", uiLanguage:"Język interfejsu",
    chooseLanguage:"Wybierz język panelu", continue:"Dalej", parent:"Folder główny",
    pick:"Wybierz folder", whisper:"Model Whisper do nagrań", outputLanguage:"Język notatek i quizów",
    languageHint:"Użyj „auto”, aby wykryć język materiału.", watch:"Obserwuj folder",
    question:"Pytanie", ask:"Zapytaj o ten przedmiot…", root:"Folder nauki",
    chooseRoot:"Wybierz folder główny z przedmiotami lub semestrami.",
    addCourse:"Dodaj podfolder dla każdego przedmiotu. Nowe przedmioty pojawią się w drzewie.",
    noImports:"Dodaj nagranie, PDF lub notatkę Markdown do folderu przedmiotu.",
    noChat:"Zapytaj o materiały i notatki z tego przedmiotu.", thinking:"Ollama przygotowuje odpowiedź…",
    you:"Ty", review:"Wymaga sprawdzenia", readReview:"Otwórz raport", ready:"Gotowe",
    waiting:"W kolejce", working:"W trakcie", attention:"Wymaga uwagi",
    failed:"Nie udało się wykonać operacji.", noReply:"Nie udało się uzyskać odpowiedzi z Ollamy.",
    addFile:"Dodaj plik", adding:"Dodawanie…", added:"Dodano plik: ", demoAdded:"Dodano do podglądu: ",
    materials:"Materiały", notes:"Notatki", learn:"Ucz się", sections:"Sekcje przedmiotu",
    quizzes:"Quizy", flashcards:"Fiszki", notesEmpty:"Opracowane notatki pojawią się po imporcie materiałów.",
    quizEmpty:"Quizy pojawią się po opracowaniu materiałów.", cardsEmpty:"Utwórz fiszki z notatek tego przedmiotu.",
    makeCards:"Utwórz fiszki", remakeCards:"Utwórz nowe fiszki", makingCards:"Tworzenie…",
    previousCard:"Poprzednia", nextCard:"Następna", revealCard:"Pokaż odpowiedź", hideAnswer:"Ukryj odpowiedź",
    parentDirectory:"Folder wyżej", homeDirectory:"Katalog domowy", useFolder:"Wybierz ten folder",
    noFolders:"Brak podfolderów.",
    queue:"Kolejka", queueEmpty:"Brak zadań do wykonania.",
    pause:"Wstrzymaj", stop:"Stop", start:"Start", paused:"Wstrzymane", stopped:"Zatrzymane",
    queuePaused:"Kolejka wstrzymana.", queuePausing:"Wstrzymywanie po bieżącym etapie…",
    queueStopping:"Zatrzymywanie po bieżącym etapie…",
    legacyQueue:"Postęp z poprzedniej sesji. Sterowanie będzie dostępne po jej zamknięciu.",
    lightTheme:"Włącz jasny motyw", darkTheme:"Włącz ciemny motyw",
    offline:"Utracono połączenie z panelem. Ponawiam połączenie…",
    requestOffline:"Panel nie odpowiedział. Gdy połączenie wróci, spróbuj ponownie.",
    openVideo:"Otwórz nagranie", partialNotes:"W trakcie opracowania", resume:"Wznów",
    openFile:"Otwórz plik",
    openInLocalPanel:"Otwieranie prezentacji działa w aktualnym panelu lokalnym.",
    chunksDone:"Gotowe {done} z {total} fragmentów",
    lastChunksRead:"Ostatni odczyt: {done} z {total} fragmentów",
    analyzingRange:"analiza {start}–{end}", eta:"szacunkowo jeszcze ok. {minutes} min",
    measuringEta:"szacunek po pierwszym fragmencie",
    overdueEta:"Brak wiarygodnego szacunku czasu",
    likelySynthesis:"Prawdopodobnie trwa generowanie notatek i quizu…",
    summaryPart:"Generowanie notatek · część {part} z {total}",
    quizPart:"Generowanie quizu · część {part} z {total}",
    savingMaterials:"Zapisywanie notatek i quizu…",
  },
  en: {
    demo:"Example data", tree:"Courses and files", settings:"Folder settings",
    welcome:"Your courses", imports:"Imports and reviews", retry:"Retry failed",
    close:"Close", chat:"Course chat", send:"Send", uiLanguage:"Interface language",
    chooseLanguage:"Choose the dashboard language", continue:"Continue", parent:"Parent folder",
    pick:"Choose folder", whisper:"Whisper model for recordings", outputLanguage:"Summary and quiz language",
    languageHint:"Use “auto” to detect the language of the material.", watch:"Watch folder",
    question:"Question", ask:"Ask about this course…", root:"Study folder",
    chooseRoot:"Choose the folder containing your courses or semesters.",
    addCourse:"Add a subfolder per course. New courses appear in the tree.",
    noImports:"Add a recording, PDF or Markdown note to this course folder.",
    noChat:"Ask about the notes and materials in this course.", thinking:"Ollama is preparing a reply…",
    you:"You", review:"Review suggested", readReview:"Open review", ready:"Ready",
    waiting:"Waiting", working:"Processing", attention:"Needs attention",
    failed:"The request failed.", noReply:"Could not get a reply from Ollama.",
    addFile:"Add file", adding:"Adding…", added:"File added: ", demoAdded:"Added to the preview: ",
    materials:"Materials", notes:"Notes", learn:"Study", sections:"Course sections",
    quizzes:"Quizzes", flashcards:"Flashcards", notesEmpty:"Study notes appear after your materials are processed.",
    quizEmpty:"Quizzes appear after your materials are processed.", cardsEmpty:"Generate flashcards from this course's notes.",
    makeCards:"Generate flashcards", remakeCards:"Generate new flashcards", makingCards:"Generating…",
    previousCard:"Previous", nextCard:"Next", revealCard:"Show answer", hideAnswer:"Hide answer",
    parentDirectory:"Parent folder", homeDirectory:"Home folder", useFolder:"Use this folder",
    noFolders:"No subfolders.",
    queue:"Queue", queueEmpty:"No tasks to process.",
    pause:"Pause", stop:"Stop", start:"Start", paused:"Paused", stopped:"Stopped",
    queuePaused:"Queue paused.", queuePausing:"Pausing after the current step…",
    queueStopping:"Stopping after the current step…",
    legacyQueue:"Progress from the previous session. Queue controls become available after it closes.",
    lightTheme:"Switch to light theme", darkTheme:"Switch to dark theme",
    offline:"Connection to the dashboard was lost. Reconnecting…",
    requestOffline:"The dashboard did not respond. Try again when the connection returns.",
    openVideo:"Open recording", partialNotes:"Draft in progress", resume:"Resume",
    openFile:"Open file",
    openInLocalPanel:"Open presentations from the current local dashboard.",
    chunksDone:"{done} of {total} segments complete",
    lastChunksRead:"Last reading: {done} of {total} segments",
    analyzingRange:"analyzing {start}–{end}", eta:"about {minutes} min remaining",
    measuringEta:"estimate after the first segment",
    overdueEta:"Time estimate unavailable",
    likelySynthesis:"Likely generating notes and quiz…",
    summaryPart:"Generating notes · part {part} of {total}",
    quizPart:"Generating quiz · part {part} of {total}",
    savingMaterials:"Saving notes and quiz…",
  }
};
const storageKey = document.body.dataset.demo ? "study-helper-demo-language" : "study-helper-language";
const themeKey = storageKey.replace(/language$/, "theme");
let savedLanguage;
let theme = "light";
try {
  savedLanguage = localStorage.getItem(storageKey);
  if (localStorage.getItem(themeKey) === "dark") theme = "dark";
} catch { savedLanguage = null; }
let locale = Object.hasOwn(copy, savedLanguage) ? savedLanguage : "pl";
const t = key => copy[locale][key];
const format = (key, values) => t(key).replace(/\{(\w+)\}/g, (_, field) => values[field]);
const conversations = new Map();
const sending = new Set();
const openBranches = new Map();
const fileNotices = new Map();
const uploading = new Set();
const generatingCards = new Set();
const cardErrors = new Map();
const cardPositions = new Map();
const legacyNotes = new Map();
const sections = ["materials", "notes", "learn"];
let section = "materials";
let pickerCourse = null;
let state = null;
let selected = null;
let activeDocument = null;
let documentVersion = null;
let documentRequest = 0;
let configured = false;
let renewingToken = null;
let queueRequest = false;

function renderTheme() {
  document.documentElement.dataset.theme = theme;
  const name = t(theme === "dark" ? "lightTheme" : "darkTheme");
  $("theme-button").textContent = theme === "dark" ? "☀️" : "🌙";
  $("theme-button").title = name;
  $("theme-button").setAttribute("aria-label", name);
}

function translate() {
  document.documentElement.lang = locale;
  document.querySelectorAll("[data-i18n]").forEach(node => {
    node.textContent = t(node.dataset.i18n);
  });
  $("language-button").textContent = locale === "pl" ? "🇵🇱 Polski" : "🇬🇧 English";
  $("language-button").setAttribute("aria-label", t("uiLanguage") + ": " + $("language-button").textContent);
  $("message").setAttribute("aria-label", t("question"));
  $("message").placeholder = t("ask");
  $("course-sections").setAttribute("aria-label", t("sections"));
  if (!$("connection").hidden) $("connection").textContent = t("offline");
  renderTheme();
  renderQueue();
  if (state) render();
  renderChat();
}

class ConnectionError extends Error {}

async function localFetch(path, options) {
  try {
    return await fetch(path, options);
  } catch {
    throw new ConnectionError(t("requestOffline"));
  }
}

function renewToken() {
  if (!renewingToken) {
    renewingToken = (async () => {
      const response = await localFetch("/", {cache:"no-store", signal:AbortSignal.timeout(6000)});
      if (!response.ok) throw new ConnectionError(t("requestOffline"));
      const page = new DOMParser().parseFromString(await response.text(), "text/html");
      const current = page.querySelector('meta[name="study-token"]')?.content;
      if (!current) throw new ConnectionError(t("requestOffline"));
      token = current;
    })().finally(() => { renewingToken = null; });
  }
  return renewingToken;
}

async function api(path, body, raw = false, retrySession = true) {
  const options = {headers: {"X-Study-Token": token}};
  if (path === "/api/state") options.signal = AbortSignal.timeout(6000);
  if (body !== undefined) {
    options.method = "POST";
    if (!raw) options.headers["Content-Type"] = "application/json";
    options.body = raw ? body : JSON.stringify(body);
  }
  const response = await localFetch(path, options);
  const data = await response.json().catch(() => { throw new ConnectionError(t("requestOffline")); });
  if (response.status === 403 && data.error === "Invalid session." && retrySession) {
    if (options.headers["X-Study-Token"] === token) await renewToken();
    return api(path, body, raw, false);
  }
  if (!response.ok) throw new Error(data.error || t("failed"));
  return data;
}

function element(tag, text = "", className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

function icon(isFile = false) {
  const node = element("span", "", isFile ? "icon file-icon" : "icon");
  node.setAttribute("aria-hidden", "true");
  return node;
}

function sourceNote(path) {
  const parts = path.split("/");
  return parts.length > 1 && ["materials", "materiały"].includes(parts[0].toLowerCase());
}

function documentSection(path, course) {
  if (sourceNote(path)) return "materials";
  if (path.startsWith("study-output/")) {
    if (path.endsWith("/quiz.md")) return "learn";
    if (path.endsWith("/review.md")) {
      const job = state?.jobs.find(entry => entry.subject === course && entry.review === path);
      return job && job.files.every(file => !isInput(file)) ? "notes" : "materials";
    }
  }
  return "notes";
}

function isInput(path) {
  return sourceNote(path) || !path.toLowerCase().endsWith(".md");
}

function isVideo(path) {
  return /\.(mp4|m4v|mov|mkv|webm)$/i.test(path);
}

function isPresentation(path) {
  return /\.pptx?$/i.test(path);
}

function isOpenable(path) {
  return isVideo(path) || isPresentation(path) || /\.pdf$/i.test(path);
}

function fileControl(course, path, title, css = "doc") {
  if (isPresentation(path)) {
    const button = element("button", title, css);
    button.type = "button";
    const notice = element("span", "", "error");
    notice.setAttribute("role", "status");
    button.addEventListener("click", async () => {
      button.insertAdjacentElement("afterend", notice);
      notice.textContent = "";
      button.disabled = true;
      try {
        if (document.body.dataset.demo || !state?.opensPresentations) {
          notice.textContent = t("openInLocalPanel");
        } else {
          await api("/api/open-presentation", {course, path});
        }
      } catch (error) {
        notice.textContent = messageText(error.message);
      } finally {
        button.disabled = false;
      }
    });
    return button;
  }
  const link = element("a", title, css);
  const url = () => "/api/file?" + new URLSearchParams({course, path, session:token});
  link.href = url();
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.addEventListener("click", event => {
    link.href = url();
    if (document.body.dataset.demo) event.preventDefault();
  });
  return link;
}

function fileTree(documents, media, stripFolder = () => false) {
  const root = {folders:new Map(), files:[]};
  const known = new Set(documents);
  for (const path of new Set([...documents, ...media])) {
    const parts = path.split("/");
    const name = parts.pop();
    if (stripFolder(path)) parts.shift();
    let node = root;
    for (const folder of parts) {
      if (!node.folders.has(folder)) node.folders.set(folder, {folders:new Map(), files:[]});
      node = node.folders.get(folder);
    }
    node.files.push({name, path, readable:known.has(path)});
  }
  return root;
}

function branch(label, key, initial = false) {
  const details = element("details");
  const summary = element("summary");
  summary.append(icon(), document.createTextNode(label));
  details.open = openBranches.get(key) ?? initial;
  details.addEventListener("toggle", () => {
    if (details.isConnected) openBranches.set(key, details.open);
  });
  details.append(summary);
  return [details, summary];
}

function treeItems(node, course, parent = "") {
  const list = element("ul");
  for (const [name, folder] of [...node.folders].sort(([a],[b]) => a.localeCompare(b, locale))) {
    const item = element("li");
    const path = parent + "/" + name;
    const [details] = branch(name, "folder:" + course + path);
    details.append(treeItems(folder, course, path));
    item.append(details);
    list.append(item);
  }
  for (const file of node.files.sort((a,b) => a.name.localeCompare(b.name, locale))) {
    const item = element("li");
    if (file.readable) {
      const button = element("button", "", "tree-file");
      button.type = "button";
      button.dataset.course = course;
      button.dataset.path = file.path;
      button.title = file.path;
      button.append(icon(true), document.createTextNode(file.name));
      item.append(button);
    } else if (isOpenable(file.path)) {
      item.append(fileControl(course, file.path, file.name, "tree-file video-link"));
    } else {
      item.append(element("div", file.name, "tree-media"));
    }
    list.append(item);
  }
  return list;
}

function courseId(course) {
  return course?.id || course?.name;
}

function spinner() {
  const node = element("span", "", "import-spinner");
  node.setAttribute("aria-hidden", "true");
  return node;
}

function addProgress(summary) {
  const marker = element("span", "", "course-progress");
  marker.title = t("working");
  marker.setAttribute("aria-label", t("working"));
  marker.append(spinner());
  summary.append(marker);
}

function courseTree(sources, parent = "") {
    const list = element("ul");
    const branches = new Map();
    for (const source of sources) {
      const {id} = source;
      const relative = id.slice(parent.length);
      const slash = relative.indexOf("/");
      if (slash !== -1) {
        const label = relative.slice(0, slash);
        if (!branches.has(label)) branches.set(label, []);
        branches.get(label).push(source);
      }
    }
    for (const [label, children] of branches) {
      const item = element("li");
      const prefix = parent + label + "/";
      const [details, summary] = branch(label, "course-folder:" + prefix, selected?.startsWith(prefix));
      if (children.some(child => child.processing)) addProgress(summary);
      details.append(courseTree(children, prefix));
      item.append(details);
      list.append(item);
    }
    for (const {id, name, documents, media, processing} of sources) {
      if (id.slice(parent.length).includes("/")) continue;
      const item = element("li");
      const [details, summary] = branch(name, "course:" + id, id === selected);
      summary.dataset.course = id;
      if (processing) addProgress(summary);
      const groups = element("ul");
      for (const group of sections) {
        const groupItem = element("li");
        const [groupBranch, groupLabel] = branch(t(group), "group:" + id + "/" + group, group === section);
        groupLabel.dataset.course = id;
        groupLabel.dataset.section = group;
        const groupDocs = documents.filter(path => documentSection(path, id) === group &&
          (group !== "materials" || sourceNote(path)));
        const inputs = group === "materials" ? media : [];
        groupBranch.append(treeItems(fileTree(groupDocs, inputs, sourceNote), id, "/" + group));
        groupItem.append(groupBranch);
        groups.append(groupItem);
      }
      details.append(groups);
      item.append(details);
      list.append(item);
    }
    return list;
}

function renderTree() {
  const tree = $("courses");
  const sources = state.courses.map(course => ({
    id: courseId(course), name: course.name, documents: course.documents,
    processing: state.jobs.some(job => job.subject === courseId(course) && job.status === "Processing"),
    media: course.materials ??
      state.jobs.filter(job => job.subject === courseId(course)).flatMap(job => job.files).filter(isInput)
  }));
  const key = JSON.stringify([locale, sources]);
  if (tree.dataset.tree !== key) {
    tree.dataset.tree = key;
    tree.replaceChildren(courseTree(sources));
  }
  for (const node of tree.querySelectorAll("[data-course]")) {
    const active = node.dataset.course === selected && (
      node.dataset.path ? node.dataset.path === activeDocument :
        node.dataset.section ? node.dataset.section === section && !activeDocument : false
    );
    if (active) node.setAttribute("aria-current", "true");
    else node.removeAttribute("aria-current");
  }
}

function renderChat() {
  const log = $("chat-log");
  const messages = conversations.get(selected) || [];
  const nodes = messages.map(message => {
    const node = element("div", "", "message " + message.role);
    node.append(element("span", message.role === "user" ? t("you") : "Ollama", "role"));
    node.append(document.createTextNode(message.content));
    return node;
  });
  if (!nodes.length) nodes.push(element("p", t("noChat"), "empty"));
  if (sending.has(selected)) nodes.push(element("p", t("thinking"), "muted"));
  log.replaceChildren(...nodes);
  log.scrollTop = log.scrollHeight;
  $("send").disabled = sending.has(selected);
}

const statusKey = {"Ready":"ready", "Waiting":"waiting", "Processing":"working",
  "Needs attention":"attention", "Paused":"paused", "Stopped":"stopped"};
const polishMessages = {
  "Transcribing lecture audio…":"Transkrypcja nagrania…",
  "Rendering slides…":"Odczytywanie slajdów…",
  "Combining transcript and video frames…":"Łączenie transkrypcji z obrazem…",
  "Checking course placement and discrepancies…":"Sprawdzanie przypisania i rozbieżności…",
  "Choose a course folder first.":"Najpierw wybierz folder nauki.",
  "The course folder does not exist.":"Folder nauki nie istnieje.",
  "The Whisper model file does not exist.":"Plik modelu Whisper nie istnieje.",
  "Set the path to a multilingual Whisper model for recordings.":"Wskaż ścieżkę do wielojęzycznego modelu Whisper.",
  "Wait for the current import to finish before changing settings.":"Poczekaj na zakończenie importu przed zmianą ustawień.",
  "Enter the full folder path to select it.":"Aby wybrać folder, wpisz jego pełną ścieżkę.",
  "This folder does not exist.":"Ten folder nie istnieje.",
  "Study Helper cannot open this folder.":"Panel nie może odczytać tego folderu.",
  "Study Helper cannot write to this folder.":"Panel nie może zapisywać w tym folderze. Wybierz folder, w którym może zapisywać.",
  "Choose a course first.":"Najpierw wybierz przedmiot.",
  "Invalid file name.":"Nieprawidłowa nazwa pliku.",
  "Choose a video, PDF or Markdown file.":"Wybierz nagranie, plik PDF lub Markdown.",
  "Choose a video, PDF, PowerPoint or Markdown file.":"Wybierz nagranie, PDF, prezentację PowerPoint lub Markdown.",
  "The file is empty.":"Wybrany plik jest pusty.",
  "A file with this name already exists.":"W tym przedmiocie jest już plik o tej nazwie.",
  "The upload was interrupted.":"Dodawanie pliku zostało przerwane.",
  "File not found.":"Plik nie jest już dostępny w folderze przedmiotu.",
  "Could not open the presentation in the default application.":"Nie udało się otworzyć prezentacji. Sprawdź domyślną aplikację dla tego typu plików.",
  "Opening presentations is available on macOS and Windows.":"Prezentacje można otwierać na macOS i Windows.",
  "Preparing notes and quiz…":"Tworzenie notatek i quizu…",
  "Preparing flashcards…":"Tworzenie fiszek…",
  "The Markdown source is empty.":"Plik źródłowy Markdown jest pusty.",
  "Add course notes before generating flashcards.":"Utwórz notatki z tego przedmiotu, zanim wygenerujesz fiszki.",
  "No flashcards could be grounded in the course notes.":"Nie udało się utworzyć fiszek na podstawie tych notatek.",
};
function messageText(message) {
  if (!message || locale === "en") return message || "";
  const source = message.startsWith("Error: ") ? message.slice(7) : message;
  if (source.startsWith("Local Ollama request failed")) return "Nie udało się połączyć z lokalnym modelem Ollama.";
  if (source.startsWith("Missing commands:")) return source.replace("Missing commands:", "Brak wymaganych programów:");
  if (source.startsWith("Choose a summary language with --language")) return "Wybierz konkretny język podsumowania w ustawieniach.";
  return polishMessages[source] || message;
}

function render() {
  const course = state.courses.find(item => courseId(item) === selected);
  renderTree();
  renderQueue();
  $("breadcrumb").textContent = course ? t("root") + " / " + courseId(course).split("/").join(" / ") : t("root");
  $("breadcrumb").title = state.root;
  $("welcome").hidden = Boolean(course);
  $("workspace").hidden = !course;
  $("intro").textContent = state.root ? t("addCourse") : t("chooseRoot");
  if (!course) return;
  $("course-title").textContent = course.name;
  const processing = state.jobs.some(job => job.subject === courseId(course) && job.status === "Processing");
  $("course-progress").hidden = !processing;
  if (processing) $("course-progress").replaceChildren(spinner(), document.createTextNode(t("working")));
  renderUpload();
  $("model").textContent = state.model;
  for (const button of $("course-sections").querySelectorAll("[data-section]")) {
    button.setAttribute("aria-pressed", String(section === button.dataset.section));
  }
  $("imports-panel").hidden = section !== "materials";
  $("notes-panel").hidden = section !== "notes";
  $("quiz-panel").hidden = $("flashcards-panel").hidden = section !== "learn";
  if (section === "notes") renderFiles(course, "notes", "notes");
  if (section === "learn") {
    renderFiles(course, "learn", "quiz");
    renderCards(course);
  }
  const jobs = state.jobs.filter(job => job.subject === courseId(course) && job.files.some(isInput));
  const imported = new Set(jobs.flatMap(job => job.files));
  const presentations = (course.materials || []).filter(path => isOpenable(path) && !imported.has(path));
  $("retry").hidden = !jobs.some(job => job.status === "Needs attention");
  $("imports-empty").hidden = Boolean(jobs.length || presentations.length);
  $("imports-empty").textContent = t("noImports");
  const key = JSON.stringify([locale, courseId(course), jobs, presentations, jobs.map(progressMessage)]);
  if ($("imports").dataset.jobs === key) return;
  $("imports").dataset.jobs = key;
  $("imports").replaceChildren(...jobs.map(job => jobRow(job)));
  $("presentation-files").hidden = !presentations.length;
  $("presentation-files").replaceChildren(...presentations.map(path => {
    const row = element("li");
    row.append(element("span", path), fileControl(courseId(course), path, fileAction(path)));
    return row;
  }));
}

const queueOrder = {"Processing":0, "Paused":1, "Waiting":2, "Stopped":3, "Needs attention":4};

function queuedJobs(jobs) {
  return jobs.filter(job => Object.hasOwn(queueOrder, job.status))
    .sort((a,b) => queueOrder[a.status] - queueOrder[b.status]);
}

function mediaTime(seconds) {
  const values = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60];
  if (!values[0]) values.shift();
  return values.map(value => String(value).padStart(2, "0")).join(":");
}

function segmentElapsed(progress) {
  return Math.max(0, Date.now() / 1000 - progress.started);
}

function overdueSegment(progress) {
  return Number.isFinite(progress?.started) &&
    segmentElapsed(progress) >= Math.max(180, 3 * (progress.average || 0));
}

function likelySynthesis(job) {
  const progress = job.progress;
  return state?.queueLegacy && job.status === "Processing" && !job.generation &&
    job.message === "Combining transcript and video frames…" && progress?.total &&
    progress.done === progress.total - 1 && overdueSegment(progress);
}

function generationProgress(job) {
  if (job.status !== "Processing") return null;
  if (job.generation) return job.generation;
  if (job.message?.startsWith("MATERIALS ")) {
    try { return JSON.parse(job.message.slice(10)); } catch {}
  }
  return null;
}

function jobMessage(job) {
  if (likelySynthesis(job)) return t("likelySynthesis");
  const generation = generationProgress(job);
  if (generation) {
    if (generation.step === "saving") return t("savingMaterials");
    return format(generation.step === "summary" ? "summaryPart" : "quizPart", generation);
  }
  return messageText(job.message);
}

function progressMessage(job) {
  const progress = job.progress;
  if (!progress?.total) return "";
  if (generationProgress(job)) return format("chunksDone", {done:progress.total, total:progress.total});
  if (likelySynthesis(job)) return format("lastChunksRead", progress) + " · " + t("overdueEta");
  const parts = [format("chunksDone", progress)];
  if (job.status === "Processing" && Number.isFinite(progress.start)) {
    parts.push(format("analyzingRange", {start:mediaTime(progress.start), end:mediaTime(progress.end)}));
    if (overdueSegment(progress)) {
      parts.push(t("overdueEta"));
    } else if (progress.average) {
      const elapsed = segmentElapsed(progress);
      const remaining = progress.average * Math.max(0, progress.total - progress.done - 1) +
        Math.max(0, progress.average - elapsed);
      parts.push(format("eta", {minutes:Math.max(1, Math.ceil(remaining / 60))}));
    } else {
      parts.push(t("measuringEta"));
    }
  }
  return parts.join(" · ");
}

function fileAction(path) {
  return t(isVideo(path) ? "openVideo" : "openFile");
}

function jobRow(job, inQueue = false) {
  const row = element("li");
  if (inQueue) {
    const course = element("button", job.subject.split("/").join(" / "), "doc queue-course");
    course.type = "button";
    course.addEventListener("click", () => {
      $("queue-dialog").close();
      selectCourse(job.subject);
      selectSection("materials");
    });
    row.append(course);
  }
  row.append(element("div", job.files.join(" + "), "queue-file"));
  const info = element("div");
  const status = job.flagged ? "review" : statusKey[job.status];
  const badge = element("span", status ? t(status) : job.status,
    "job-status" + (job.flagged || job.status === "Needs attention" ? " flag" : job.status === "Ready" ? " ready" : ""));
  if (job.status === "Processing") badge.prepend(spinner());
  info.append(badge);
  if (!inQueue && job.review) {
    const button = element("button", t("readReview"), "doc");
    button.dataset.path = job.review;
    info.append(button);
  }
  for (const path of job.files.filter(isOpenable)) {
    info.append(fileControl(job.subject, path, fileAction(path)));
  }
  if (job.status === "Needs attention") {
    const resume = element("button", t("resume"), "doc");
    resume.type = "button";
    resume.addEventListener("click", async () => {
      resume.disabled = true;
      try {
        await api("/api/retry", {course:job.subject, files:job.files});
        await refresh();
      } catch (error) {
        row.append(element("p", messageText(error.message), "error"));
      } finally {
        resume.disabled = false;
      }
    });
    info.append(resume);
  }
  if (inQueue && job.status === "Stopped") {
    const start = element("button", t("start"), "doc");
    start.type = "button";
    start.disabled = queueRequest;
    start.addEventListener("click", () => controlQueue("restart", job));
    info.append(start);
  }
  row.append(info);
  const progress = progressMessage(job);
  if (progress) row.append(element("p", progress, "progress-detail"));
  const message = jobMessage(job);
  if (message) row.append(element("p", message, "job-message"));
  return row;
}

function renderQueue() {
  const pending = queuedJobs(state?.jobs ?? []);
  const button = $("queue-button");
  button.textContent = pending.length ? t("queue") + " (" + pending.length + ")" : t("queue");
  $("queue-empty").hidden = pending.length > 0;
  const list = $("queue-list");
  const active = pending.some(job => job.status === "Processing");
  const legacy = state && (state.queueLegacy || typeof state.queuePaused !== "boolean");
  const unavailable = queueRequest || !state || Boolean(legacy);
  $("queue-pause").disabled = unavailable || !state?.root || state.queuePaused;
  $("queue-stop").disabled = unavailable || !active || state?.queueInterruption === "Stopped";
  $("queue-start").disabled = unavailable || !state?.queuePaused || Boolean(state.queueInterruption);
  const status = $("queue-status");
  status.hidden = !state?.queuePaused && !legacy;
  status.textContent = t(legacy ? "legacyQueue"
    : state?.queueInterruption === "Stopped" ? "queueStopping"
    : state?.queueInterruption === "Paused" ? "queuePausing"
    : "queuePaused");
  const key = JSON.stringify([locale, pending, pending.map(progressMessage), queueRequest]);
  if (list.dataset.queue !== key) {
    list.dataset.queue = key;
    list.replaceChildren(...pending.map(job => jobRow(job, true)));
  }
}

async function controlQueue(action, job) {
  if (queueRequest || state?.queueLegacy) return;
  queueRequest = true;
  $("queue-error").textContent = "";
  renderQueue();
  try {
    await api("/api/queue", {action, course:job?.subject, files:job?.files});
    await refresh();
  } catch (error) {
    $("queue-error").textContent = messageText(error.message);
  } finally {
    queueRequest = false;
    renderQueue();
  }
}

function renderFiles(course, group, id) {
  const files = course.documents.filter(path => documentSection(path, courseId(course)) === group);
  $(id + "-empty").hidden = files.length > 0;
  const list = $(id + "-files");
  const key = JSON.stringify([locale, courseId(course), files, state.jobs.map(job => job.review)]);
  if (list.dataset.files === key) return;
  list.dataset.files = key;
  list.replaceChildren(...files.map(path => {
    const item = element("li");
    const job = state.jobs.find(entry => entry.subject === courseId(course) && (
      entry.partial === path ||
      entry.review?.replace(/review\.md$/, "") === path.slice(0, path.lastIndexOf("/") + 1)
    ));
    const label = job ? job.files.map(file => file.split("/").pop()).join(" + ") : path;
    const title = path.endsWith("-in-progress.md") ? t("partialNotes") + " · " + label :
      path.endsWith("/review.md") ? t("readReview") + " · " + label : label;
    const button = element("button", title, "doc");
    button.dataset.path = path;
    item.append(button);
    return item;
  }));
}

function renderCards(course) {
  const cards = course.cards || [];
  const pending = generatingCards.has(courseId(course));
  const position = cardPositions.get(courseId(course)) || {index:0, revealed:false};
  const index = Math.min(position.index, cards.length - 1);
  const card = cards[index];
  $("make-cards").textContent = t(pending ? "makingCards" : cards.length ? "remakeCards" : "makeCards");
  $("make-cards").disabled = pending;
  $("cards-error").textContent = messageText(cardErrors.get(courseId(course)));
  $("cards-empty").hidden = Boolean(card);
  $("card-view").hidden = !card;
  if (!card) return;
  $("card-question").textContent = card.question;
  $("card-answer").textContent = card.answer;
  $("card-answer").hidden = !position.revealed;
  $("card-source").textContent = card.source;
  $("card-source").hidden = !position.revealed;
  $("reveal-card").textContent = t(position.revealed ? "hideAnswer" : "revealCard");
  $("previous-card").disabled = index === 0;
  $("next-card").disabled = index === cards.length - 1;
  $("card-counter").textContent = (index + 1) + " / " + cards.length;
}

function updateCard(move) {
  const course = state.courses.find(item => courseId(item) === selected);
  if (!course?.cards?.length) return;
  const position = cardPositions.get(selected) || {index:0, revealed:false};
  const index = Math.min(Math.max(position.index + move, 0), course.cards.length - 1);
  cardPositions.set(selected, {index, revealed:move === 0 && !position.revealed});
  renderCards(course);
}

function renderUpload() {
  const pending = uploading.has(selected);
  const notice = fileNotices.get(selected);
  $("add-file").disabled = pending;
  $("add-file").textContent = t(pending ? "adding" : "addFile");
  $("upload-note").textContent = notice?.error
    ? messageText(notice.error)
    : notice ? t(notice.demo ? "demoAdded" : "added") + notice.name : "";
  $("upload-note").classList.toggle("error", Boolean(notice?.error));
}

function closeReader() {
  documentRequest++;
  activeDocument = null;
  documentVersion = null;
  $("reader").hidden = true;
}

function selectCourse(name) {
  if (selected !== name) {
    selected = name;
    section = "materials";
    closeReader();
    $("chat-error").textContent = "";
    $("message").value = "";
  }
  render();
  renderChat();
}

function appendMarkdownInline(parent, text) {
  const pattern = /\\([\\\x60*_[\]()|#])|(\x60+)(.+?)\2|\*\*\*(.+?)\*\*\*|\*\*(.+?)\*\*|__(.+?)__|\*([^*\n]+)\*|(?<!\w)_([^_\n]+)_(?!\w)/g;
  let offset = 0;
  for (const match of text.matchAll(pattern)) {
    parent.append(text.slice(offset, match.index));
    if (match[1]) {
      parent.append(match[1]);
    } else if (match[2]) {
      parent.append(element("code", match[3]));
    } else {
      const node = element(match[4] || match[5] || match[6] ? "strong" : "em");
      if (match[4]) node.append(element("em", match[4]));
      else appendMarkdownInline(node, match[5] ?? match[6] ?? match[7] ?? match[8]);
      parent.append(node);
    }
    offset = match.index + match[0].length;
  }
  parent.append(text.slice(offset));
}

const markdownHeading = /^ {0,3}(#{1,6})\s+(.+)$/;
const markdownList = /^( *)([-+*]|\d{1,9}[.)])( +)(.*)$/;
const markdownRule = /^ {0,3}(?:(?:-\s*){3,}|(?:\*\s*){3,}|(?:_\s*){3,})$/;
const markdownFence = /^ {0,3}(\x60{3,}|~{3,})/;

function markdownCells(line) {
  return line.trim().replace(/^\||(?<!\\)\|$/g, "").split(/(?<!\\)\|/).map(cell => cell.trim());
}

function isMarkdownTable(lines, index) {
  if (!lines[index]?.includes("|") || !lines[index + 1]?.includes("|")) return false;
  const cells = markdownCells(lines[index]);
  const separators = markdownCells(lines[index + 1]);
  return cells.length === separators.length && separators.every(cell => /^:?-{3,}:?$/.test(cell));
}

function renderMarkdownBlocks(lines, depth = 0) {
  const fragment = document.createDocumentFragment();
  if (depth >= 12) {
    fragment.append(element("p", lines.join("\n")));
    return fragment;
  }
  for (let index = 0; index < lines.length;) {
    const line = lines[index];
    if (!line.trim()) {
      index++;
      continue;
    }
    const fence = line.match(markdownFence);
    const heading = line.match(markdownHeading);
    const item = line.match(markdownList);
    if (fence) {
      const content = [];
      const marker = fence[1];
      while (++index < lines.length) {
        const closing = lines[index].trim();
        if (closing.startsWith(marker) && [...closing].every(char => char === marker[0])) {
          index++;
          break;
        }
        content.push(lines[index]);
      }
      const code = element("pre");
      code.append(element("code", content.join("\n")));
      fragment.append(code);
    } else if (heading) {
      const title = element("h" + heading[1].length);
      appendMarkdownInline(title, heading[2].replace(/\s+#+\s*$/, ""));
      fragment.append(title);
      index++;
    } else if (markdownRule.test(line)) {
      fragment.append(element("hr"));
      index++;
    } else if (isMarkdownTable(lines, index)) {
      const wrap = element("div", "", "table-scroll");
      const table = element("table");
      const headers = markdownCells(line);
      const headerRow = table.createTHead().insertRow();
      for (const text of headers) {
        const cell = element("th");
        cell.scope = "col";
        appendMarkdownInline(cell, text);
        headerRow.append(cell);
      }
      index += 2;
      const body = table.createTBody();
      while (lines[index]?.trim() && lines[index].includes("|")) {
        const fields = markdownCells(lines[index++]);
        const row = body.insertRow();
        for (let column = 0; column < headers.length; column++) {
          appendMarkdownInline(row.insertCell(), fields[column] ?? "");
        }
      }
      wrap.append(table);
      fragment.append(wrap);
    } else if (item) {
      const indent = item[1].length;
      const ordered = /^\d/.test(item[2]);
      const list = element(ordered ? "ol" : "ul");
      if (ordered) list.start = parseInt(item[2], 10);
      while (index < lines.length) {
        const entry = lines[index].match(markdownList);
        if (!entry || entry[1].length !== indent || /^\d/.test(entry[2]) !== ordered ||
            markdownRule.test(lines[index])) break;
        const content = [entry[4]];
        const prefix = indent + entry[2].length + entry[3].length;
        index++;
        while (index < lines.length) {
          if (!lines[index].trim()) {
            content.push("");
            index++;
          } else if (lines[index].startsWith(" ".repeat(prefix))) {
            content.push(lines[index++].slice(prefix));
          } else {
            break;
          }
        }
        const li = element("li");
        li.append(renderMarkdownBlocks(content, depth + 1));
        list.append(li);
      }
      fragment.append(list);
    } else if (/^ {0,3}>/.test(line)) {
      const quoted = [];
      while (/^ {0,3}>/.test(lines[index] ?? "")) quoted.push(lines[index++].replace(/^ {0,3}> ?/, ""));
      const quote = element("blockquote");
      quote.append(renderMarkdownBlocks(quoted, depth + 1));
      fragment.append(quote);
    } else {
      const paragraph = [line.trim()];
      while (++index < lines.length && lines[index].trim() && !markdownHeading.test(lines[index]) &&
             !markdownRule.test(lines[index]) && !markdownList.test(lines[index]) &&
             !markdownFence.test(lines[index]) && !/^ {0,3}>/.test(lines[index]) &&
             !isMarkdownTable(lines, index)) {
        paragraph.push(lines[index].trim());
      }
      const node = element("p");
      appendMarkdownInline(node, paragraph.join(" "));
      fragment.append(node);
    }
  }
  return fragment;
}

function renderDocument(text) {
  $("preview").replaceChildren(renderMarkdownBlocks(text.replace(/\r\n?/g, "\n").replace(/^\t+/gm,
    tabs => "    ".repeat(tabs.length)).split("\n")));
}

async function openDocument(course, path) {
  if (!path) return;
  selectCourse(course);
  selectSection(documentSection(path, course));
  const request = ++documentRequest;
  try {
    const result = await api("/api/document?" + new URLSearchParams({course, path}));
    if (documentRequest !== request || selected !== course) return;
    activeDocument = path;
    $("document-title").textContent = path.endsWith("-in-progress.md") ? t("partialNotes") : path.split("/").pop();
    documentVersion = state.jobs.find(job => job.subject === course && job.partial === path)?.partialVersion;
    renderDocument(result.text);
    $("reader").hidden = false;
    renderTree();
    $("reader").scrollIntoView({block:"nearest"});
  } catch (error) {
    $("error").textContent = messageText(error.message);
  }
}

function selectSection(target) {
  if (!sections.includes(target)) return;
  if (section !== target) closeReader();
  section = target;
  render();
}

async function refresh() {
  const updated = await api("/api/state");
  if (!updated.documentsFiltered && !document.body.dataset.demo) {
    await hideLegacyPlaceholders(updated);
  }
  state = updated;
  if (!configured) {
    $("root").value = state.root;
    $("language").value = state.language;
    configured = true;
  }
  if (state.error) $("error").textContent = messageText(state.error);
  if (!state.courses.some(course => courseId(course) === selected)) {
    const firstWithMaterials = state.jobs[0]?.subject ?? courseId(state.courses.find(course => course.materials?.length));
    selectCourse(state.courses.some(course => courseId(course) === firstWithMaterials)
      ? firstWithMaterials : courseId(state.courses[0]) || null);
  } else {
    render();
  }
  const draft = state.jobs.find(job => job.subject === selected && job.partial === activeDocument);
  if (draft?.partialVersion && draft.partialVersion !== documentVersion) {
    const course = selected;
    const path = activeDocument;
    const result = await api("/api/document?" + new URLSearchParams({course, path}));
    if (selected === course && activeDocument === path) {
      const preview = $("preview");
      const scroll = preview.scrollTop;
      renderDocument(result.text);
      preview.scrollTop = scroll;
      documentVersion = draft.partialVersion;
    }
  }
}

async function hideLegacyPlaceholders(updated) {
  const file = "KNOWLEDGE.md";
  await Promise.all(updated.courses.filter(course => course.documents.includes(file)).map(async course => {
    const id = courseId(course);
    const key = JSON.stringify([updated.root, id]);
    let entry = legacyNotes.get(key);
    if (!entry || Date.now() >= entry.expires) {
      try {
        const document = await api("/api/document?" + new URLSearchParams({course:id, path:file}));
        const template = "# " + course.name + "\n\nAdd course conventions, scope, key concepts, and corrections here.";
        const content = document.text.trim();
        entry = {hidden:!content || content === template, expires:Date.now() + 20000};
        legacyNotes.set(key, entry);
      } catch {
        // A disappearing note should not prevent the import queue from refreshing.
      }
    }
    if (entry?.hidden) course.documents = course.documents.filter(path => path !== file);
  }));
}

$("courses").addEventListener("click", event => {
  const node = event.target.closest("[data-course]");
  if (!node) return;
  if (node.dataset.path) openDocument(node.dataset.course, node.dataset.path);
  else {
    selectCourse(node.dataset.course);
    if (node.dataset.section) selectSection(node.dataset.section);
  }
});
$("course-sections").addEventListener("click", event => {
  const target = event.target.dataset.section;
  selectSection(target);
  if (!target) return;
  for (const node of $("courses").querySelectorAll("[data-section]")) {
    if (node.dataset.course === selected && node.dataset.section === target) {
      node.parentElement.open = true;
    }
  }
});
$("imports").addEventListener("click", event => openDocument(selected, event.target.dataset.path));
for (const id of ["notes-files", "quiz-files"]) {
  $(id).addEventListener("click", event => openDocument(selected, event.target.dataset.path));
}
$("close-reader").addEventListener("click", () => { closeReader(); renderTree(); });
$("previous-card").addEventListener("click", () => updateCard(-1));
$("next-card").addEventListener("click", () => updateCard(1));
$("reveal-card").addEventListener("click", () => updateCard(0));
$("make-cards").addEventListener("click", async () => {
  const course = selected;
  if (!course || generatingCards.has(course)) return;
  generatingCards.add(course);
  cardErrors.delete(course);
  render();
  try {
    const result = await api("/api/flashcards", {course});
    const active = state.courses.find(item => courseId(item) === course);
    if (active) active.cards = result.cards;
    cardPositions.delete(course);
  } catch (error) {
    cardErrors.set(course, error.message);
  } finally {
    generatingCards.delete(course);
    render();
  }
});

$("add-file").addEventListener("click", () => {
  if (!selected || uploading.has(selected)) return;
  pickerCourse = selected;
  $("file-picker").click();
});
$("file-picker").addEventListener("change", async event => {
  const file = event.target.files[0];
  const course = pickerCourse;
  pickerCourse = null;
  event.target.value = "";
  if (!file || !course) return;
  uploading.add(course);
  fileNotices.delete(course);
  renderUpload();
  try {
    const result = await api("/api/add-file?" + new URLSearchParams({course, name:file.name}), file, true);
    fileNotices.set(course, {name:result.file, demo:result.demo});
  } catch (error) {
    fileNotices.set(course, {error:error.message});
  } finally {
    uploading.delete(course);
    renderUpload();
  }
});

$("language-button").addEventListener("click", () => {
  $("ui-language").value = locale;
  $("language-dialog").showModal();
});
$("theme-button").addEventListener("click", () => {
  theme = theme === "dark" ? "light" : "dark";
  try { localStorage.setItem(themeKey, theme); } catch { /* Still applies for this session. */ }
  renderTheme();
});
$("queue-button").addEventListener("click", () => $("queue-dialog").showModal());
$("queue-close").addEventListener("click", () => $("queue-dialog").close());
for (const action of ["pause", "stop", "start"]) {
  $("queue-" + action).addEventListener("click", () => controlQueue(action));
}
$("language-form").addEventListener("submit", () => {
  locale = $("ui-language").value;
  try { localStorage.setItem(storageKey, locale); } catch { /* Still applies for this session. */ }
  translate();
});
for (const id of ["settings-button", "welcome-settings"]) {
  $(id).addEventListener("click", () => $("settings").showModal());
}
$("close-settings").addEventListener("click", () => $("settings").close());

let folderLocation = null;
let folderRequest = 0;

async function openFolder(path) {
  const request = ++folderRequest;
  $("folder-use").disabled = true;
  $("folder-parent").disabled = true;
  $("folder-error").textContent = "";
  try {
    const result = await api("/api/pick", {path});
    if (request !== folderRequest) return;
    folderLocation = result;
    $("folder-location").textContent = result.path;
    $("folder-drives").replaceChildren(...result.drives.map(drive => {
      const button = element("button", drive);
      button.type = "button";
      button.addEventListener("click", () => openFolder(drive));
      return button;
    }));
    $("folder-drives").hidden = !result.drives.length;
    $("folder-options").replaceChildren(...result.folders.map(folder => {
      const item = element("li");
      const button = element("button", folder.name);
      button.type = "button";
      button.addEventListener("click", () => openFolder(folder.path));
      item.append(button);
      return item;
    }));
    if (!result.folders.length) {
      $("folder-options").append(element("li", t("noFolders"), "muted"));
    }
  } catch (error) {
    if (request === folderRequest) $("folder-error").textContent = messageText(error.message);
  } finally {
    if (request === folderRequest) {
      $("folder-use").disabled = !folderLocation;
      $("folder-parent").disabled = !folderLocation?.parent;
    }
  }
}

$("pick").addEventListener("click", () => {
  folderLocation = null;
  $("folder-location").textContent = "";
  $("folder-drives").hidden = true;
  $("folder-options").replaceChildren();
  $("folder-picker").showModal();
  openFolder($("root").value.trim());
});
$("folder-parent").addEventListener("click", () => {
  if (folderLocation?.parent) openFolder(folderLocation.parent);
});
$("folder-home").addEventListener("click", () => openFolder(""));
$("folder-cancel").addEventListener("click", () => $("folder-picker").close());
$("folder-use").addEventListener("click", () => {
  if (!folderLocation) return;
  $("root").value = folderLocation.path;
  $("settings-error").textContent = "";
  $("folder-picker").close();
});
$("folder-picker").addEventListener("close", () => {
  folderRequest++;
  $("pick").focus();
});

$("configure").addEventListener("submit", async event => {
  event.preventDefault();
  $("settings-error").textContent = "";
  try {
    await api("/api/configure", {
      root:$("root").value.trim(),
      language:$("language").value.trim(),
      whisper:""
    });
    conversations.clear();
    fileNotices.clear();
    cardPositions.clear();
    cardErrors.clear();
    closeReader();
    selected = null;
    $("settings").close();
    await refresh();
  } catch (error) {
    $("settings-error").textContent = messageText(error.message);
  }
});

$("retry").addEventListener("click", async () => {
  try {
    await api("/api/retry", {});
    await refresh();
  } catch (error) {
    $("error").textContent = messageText(error.message);
  }
});

$("chat").addEventListener("submit", async event => {
  event.preventDefault();
  const course = selected;
  const question = $("message").value.trim();
  if (!question || !course || sending.has(course)) return;
  const messages = conversations.get(course) || [];
  messages.push({role:"user", content:question});
  conversations.set(course, messages);
  sending.add(course);
  $("message").value = "";
  $("chat-error").textContent = "";
  renderChat();
  try {
    const result = await api("/api/chat", {course, messages:messages.slice(-8)});
    messages.push({role:"assistant", content:result.answer});
  } catch {
    messages.pop();
    if (selected === course) {
      $("message").value = question;
      $("chat-error").textContent = t("noReply");
    }
  } finally {
    sending.delete(course);
    if (selected === course) renderChat();
  }
});

async function poll() {
  try {
    await refresh();
    $("connection").hidden = true;
  } catch (error) {
    if (error instanceof ConnectionError) {
      $("connection").textContent = t("offline");
      $("connection").hidden = false;
    } else {
      $("error").textContent = messageText(error.message);
    }
  } finally {
    window.setTimeout(poll, 2500);
  }
}

translate();
if (!savedLanguage && !document.body.dataset.demo) {
  $("language-dialog").showModal();
}
poll();
