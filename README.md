# Study Helper

Create Markdown study notes and quizzes from lecture video, PDF slides, or both. Processing runs locally without a paid API or a ChatGPT subscription. The optional Codex skill starts at [SKILL.md](skills/study-helper/SKILL.md).


## Install in Codex

Ask Codex to install the skill from its GitHub directory:

```text
$skill-installer install https://github.com/kdominiaq/study-helper/tree/main/skills/study-helper
```

Restart Codex if the skill does not appear. Invoke `$study-helper` and ask Codex to set up and launch the dashboard. The first run downloads the required tools and local models.

For standalone use, clone or download this repository and open a terminal in `skills/study-helper`. Run the following commands from that folder.

## Setup

Install Python 3.9 or newer. Automatic setup uses Homebrew on macOS and Windows App Installer (`winget`) for Ollama on Windows. If those tools are already installed, the launcher reuses them.

The launcher prepares FFmpeg, Poppler, whisper.cpp and the multilingual Whisper base model. It also installs or starts Ollama when needed, opens the native Ollama app on macOS, downloads the local vision model `qwen3.5:4b` if missing, and checks that the model answers. Downloads may take several minutes. Use `--model` to select a different Ollama vision model, `--check` to inspect dependencies without installing, or `--setup-only` to install dependencies without launching the dashboard.

## Course dashboard

```sh
python3 launch_study_helper.py
```

On Windows, run `py -3 launch_study_helper.py`. The built-in folder browser works on macOS and Windows and shows the available drives on Windows.

On first launch, choose Polish (the default) or English for the interface. In folder settings, browse to a parent folder and select **Use this folder**, then start watching it. You can also enter the full path directly or pass `--root /path/to/Studies` at startup. If the selected folder is read-only, notes, uploaded copies and study results are kept in the app workspace under `.study-helper/workspaces`.

```text
Studies/
  Databases/
    KNOWLEDGE.md
    week-01.mp4
    week-01.pdf
    study-output/
  Statistics/
    formula-notes.md
```

- Put course folders directly under the study folder or organize them by semester and activity, for example `Semestr I/Wykłady/Ekonomia`. The left sidebar preserves that hierarchy. Select a course to browse its files and select a Markdown file to read it. Study Helper creates a `KNOWLEDGE.md` starter if needed. The course chat also reads your own Markdown notes and generated summaries.
- **Materials** lists recorded lectures, PDF slides and source Markdown. **Add file** copies a source into the course's `materials` folder, or an existing `Materiały` folder. Choose a different name if that file already exists.
- **Notes** lists summaries, authored notes and course knowledge. **Study** lists generated quizzes and can generate a saved set of flashcards from the course notes. Reveal each answer and navigate with the previous and next buttons.
- The watcher scans every five seconds by default while the dashboard is running. It queues existing and new material, waits for files to stabilize, and rechecks changes. A video and PDF with the same filename stem in the same folder are processed together. Unpaired sources are processed separately. Generated files are skipped on future scans.
- The watcher writes `summary.md`, `quiz.md` and `review.md` under the course's `study-output` folder. Markdown in the materials folder generates notes and a quiz. Authored Markdown outside it receives a review. Reports flag possible contradictions or misplaced material with supporting sources. Original files stay in place.
- Open **Course chat** to ask the local Ollama model about the selected course. The chat cites relevant Markdown excerpts from that course. Conversation history stays in the current browser session.
- Choose `auto` or a specific language for background summaries and quizzes. If automatic detection cannot identify a language, choose one in settings and retry. The interface language is a separate setting that the browser remembers. Course chat answers in the language of your question by default.

## Command line

```sh
python3 study_helper.py --video lecture.mp4 --slides lecture.pdf \
  --whisper-model /path/to/ggml-base.bin --output notes/week-01
```

The program writes `summary.md` and `quiz.md`. It processes timestamped speech and samples the video every 30 seconds. Short visual changes between samples may be missed. PDF references use page order as slide numbers. Export PowerPoint decks to PDF for the command-line workflow.

The default `--language auto` uses the language detected in speech, or in the first few slides when speech is unavailable. If detection supplies no language, the program asks in an interactive terminal. Use `--language ask` to confirm or override the detected language every time, or set it directly with `--language English` or `--language Polish`. The language setting applies to both the summary and the quiz. The command-line interface stays in English.

For slides alone:

```sh
python3 study_helper.py --slides lecture.pdf --language ask
```

Choose a new output directory for each run. Keep course recordings, slide decks, models and generated notes local.
