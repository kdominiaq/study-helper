"use strict";

const $ = id => document.getElementById(id);
const token = document.querySelector('meta[name="study-token"]').content;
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
  }
};
const storageKey = document.body.dataset.demo ? "study-helper-demo-language" : "study-helper-language";
let savedLanguage;
try { savedLanguage = localStorage.getItem(storageKey); } catch { savedLanguage = null; }
let locale = Object.hasOwn(copy, savedLanguage) ? savedLanguage : "pl";
const t = key => copy[locale][key];
const conversations = new Map();
const sending = new Set();
const openBranches = new Map();
const fileNotices = new Map();
const uploading = new Set();
const generatingCards = new Set();
const cardErrors = new Map();
const cardPositions = new Map();
const sections = ["materials", "notes", "learn"];
let section = "materials";
let pickerCourse = null;
let state = null;
let selected = null;
let activeDocument = null;
let documentRequest = 0;
let configured = false;

function translate() {
  document.documentElement.lang = locale;
  document.querySelectorAll("[data-i18n]").forEach(node => {
    node.textContent = t(node.dataset.i18n);
  });
  $("language-button").textContent = locale === "pl" ? "Polski" : "English";
  $("language-button").setAttribute("aria-label", t("uiLanguage") + ": " + $("language-button").textContent);
  $("message").setAttribute("aria-label", t("question"));
  $("message").placeholder = t("ask");
  $("course-sections").setAttribute("aria-label", t("sections"));
  if (state) render();
  renderChat();
}

async function api(path, body, raw = false) {
  const options = {headers: {"X-Study-Token": token}};
  if (body !== undefined) {
    options.method = "POST";
    if (!raw) options.headers["Content-Type"] = "application/json";
    options.body = raw ? body : JSON.stringify(body);
  }
  const response = await fetch(path, options);
  const data = await response.json();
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
      const [details] = branch(label, "course-folder:" + prefix, selected?.startsWith(prefix));
      details.append(courseTree(children, prefix));
      item.append(details);
      list.append(item);
    }
    for (const {id, name, documents, media} of sources) {
      if (id.slice(parent.length).includes("/")) continue;
      const item = element("li");
      const [details, summary] = branch(name, "course:" + id, id === selected);
      summary.dataset.course = id;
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

const statusKey = {"Ready":"ready", "Waiting":"waiting", "Processing":"working", "Needs attention":"attention"};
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
  "The file is empty.":"Wybrany plik jest pusty.",
  "A file with this name already exists.":"W tym przedmiocie jest już plik o tej nazwie.",
  "The upload was interrupted.":"Dodawanie pliku zostało przerwane.",
  "Preparing notes and quiz…":"Tworzenie notatek i quizu…",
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
  $("breadcrumb").textContent = course ? t("root") + " / " + courseId(course).split("/").join(" / ") : t("root");
  $("breadcrumb").title = state.root;
  $("welcome").hidden = Boolean(course);
  $("workspace").hidden = !course;
  $("intro").textContent = state.root ? t("addCourse") : t("chooseRoot");
  if (!course) return;
  $("course-title").textContent = course.name;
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
  $("retry").hidden = !jobs.some(job => job.status === "Needs attention");
  $("imports-empty").hidden = Boolean(jobs.length);
  $("imports-empty").textContent = t("noImports");
  const key = JSON.stringify([locale, jobs]);
  if ($("imports").dataset.jobs === key) return;
  $("imports").dataset.jobs = key;
  $("imports").replaceChildren(...jobs.map(job => {
    const row = element("li", job.files.join(" + "));
    row.append(element("div", ""));
    const info = row.lastElementChild;
    const status = job.flagged ? "review" : statusKey[job.status];
    info.append(element("span", status ? t(status) : job.status,
      "job-status" + (job.flagged ? " flag" : job.status === "Ready" ? " ready" : "")));
    if (job.review) {
      const button = element("button", t("readReview"), "doc");
      button.dataset.path = job.review;
      info.append(button);
    }
    if (job.message) row.append(element("p", messageText(job.message), "job-message"));
    return row;
  }));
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
    const job = state.jobs.find(entry => entry.subject === courseId(course) &&
      entry.review?.replace(/review\.md$/, "") === path.slice(0, path.lastIndexOf("/") + 1));
    const label = job ? job.files.map(file => file.split("/").pop()).join(" + ") : path;
    const title = path.endsWith("/review.md") ? t("readReview") + " · " + label : label;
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

async function openDocument(course, path) {
  if (!path) return;
  selectCourse(course);
  selectSection(documentSection(path, course));
  const request = ++documentRequest;
  try {
    const result = await api("/api/document?" + new URLSearchParams({course, path}));
    if (documentRequest !== request || selected !== course) return;
    activeDocument = path;
    $("document-title").textContent = path.split("/").pop();
    $("preview").textContent = result.text;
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
  state = await api("/api/state");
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
  } catch (error) {
    $("error").textContent = messageText(error.message);
  } finally {
    window.setTimeout(poll, 2500);
  }
}

translate();
if (!savedLanguage && !document.body.dataset.demo) {
  $("language-dialog").showModal();
}
poll();
