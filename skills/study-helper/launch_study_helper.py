#!/usr/bin/env python3
"""Set up missing Study Helper dependencies and start the local dashboard."""

import argparse
import hashlib
import json
import os
from pathlib import Path
import platform
import shutil
import stat
import subprocess
import sys
import tarfile
import tempfile
import time
from urllib.request import Request, urlopen
from urllib.error import HTTPError
import zipfile


APP = Path(__file__).resolve().parent
DEFAULT_MODEL = "qwen3.5:4b"
OLLAMA = "http://127.0.0.1:11434"
WHISPER_MODEL = (
    "https://huggingface.co/ggerganov/whisper.cpp/resolve/"
    "fb5ed9369c26eaf08392504d8446da431e0fffb9/ggml-base.bin"
)
WHISPER_HASH = "60ed5bc3dd14eea856493d334349b405782ddcaf0028d4b5df4088345fba2efe"
WHISPER_RELEASE = "https://github.com/ggml-org/whisper.cpp/releases/download/b5907/"
WHISPER_SOURCE = "https://codeload.github.com/ggml-org/whisper.cpp/tar.gz/refs/tags/v1.9.6"
WHISPER_SOURCE_HASH = "7ab15dc88022d2425ad94dcffd8abbf1b6d7018089b4e48d6b40780738e0b445"
WINDOWS_WHISPER = {
    "amd64": ("whisper-bin-x64.zip", "ecca07b277d943e9b9f4712856a144b857271a6b333104e511e1988e80db582b"),
    "arm64": ("whisper-bin-win-cpu-arm64.zip", "4e522946827dcbc517d3cd7ee8d6cfe760e8143076924ac8513622694aa3ccfd"),
}
COMMANDS = ("ollama", "ffmpeg", "ffprobe", "pdftoppm", "whisper-cli")
BREW_PACKAGES = {"ffmpeg":"ffmpeg", "ffprobe":"ffmpeg",
                 "pdftoppm":"poppler", "whisper-cli":"whisper.cpp"}


def progress(message):
    print(message, flush=True)


def prepend_path(folder):
    paths = os.environ.get("PATH", "").split(os.pathsep)
    if str(folder) not in paths:
        os.environ["PATH"] = os.pathsep.join([str(folder), *paths])


def mac_ollama_app():
    return next((path for path in (Path("/Applications/Ollama.app"),
                                   Path.home() / "Applications" / "Ollama.app")
                 if path.is_dir()), None)


def configure_path(data):
    if sys.platform == "darwin":
        for folder in ("/usr/local/bin", "/opt/homebrew/bin"):
            prepend_path(folder)
        ollama_app = mac_ollama_app()
        if ollama_app:
            prepend_path(ollama_app / "Contents" / "Resources")
        if (data / "tools" / "whisper" / "whisper-cli").is_file():
            prepend_path(data / "tools" / "whisper")
    if os.name == "nt" and os.environ.get("LOCALAPPDATA"):
        local = Path(os.environ["LOCALAPPDATA"])
        for folder in (local / "Microsoft" / "WinGet" / "Links",
                       local / "Programs" / "Ollama", local / "Microsoft" / "WindowsApps"):
            prepend_path(folder)
    for name in ("ffmpeg", "poppler", "whisper"):
        folder = data / "tools" / name
        if folder.is_dir():
            for executable in sorted(folder.rglob("*.exe")):
                if executable.stem in COMMANDS:
                    prepend_path(executable.parent)


def digest(path):
    checksum = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            checksum.update(chunk)
    return checksum.hexdigest()


def read_json(url):
    request = Request(url, headers={"User-Agent":"Study-Helper-Setup"})
    with urlopen(request, timeout=8) as response:
        return json.load(response)


def download(url, target, checksum):
    if target.is_file() and digest(target) == checksum:
        return
    target.parent.mkdir(parents=True, exist_ok=True)
    progress(f"Downloading {target.name}…")
    with tempfile.TemporaryDirectory(prefix=".download-", dir=target.parent) as work:
        staging = Path(work) / target.name
        request = Request(url, headers={"User-Agent":"Study-Helper-Setup"})
        with urlopen(request, timeout=45) as response, staging.open("wb") as stream:
            shutil.copyfileobj(response, stream)
        if digest(staging) != checksum:
            raise RuntimeError(f"Checksum mismatch for {target.name}.")
        staging.replace(target)


def github_zip(repo, suffix):
    release = read_json(f"https://api.github.com/repos/{repo}/releases/latest")
    matches = [
        asset for asset in release["assets"]
        if asset["name"].endswith(suffix) and (asset.get("digest") or "").startswith("sha256:")
    ]
    if len(matches) != 1:
        raise RuntimeError(f"No uniquely verified Windows ZIP found for {repo}.")
    asset, = matches
    url = asset["browser_download_url"]
    if not url.startswith(f"https://github.com/{repo}/releases/download/"):
        raise RuntimeError(f"Unexpected download URL for {repo}.")
    return url, asset["digest"].removeprefix("sha256:")


def install_zip(data, name, url, checksum, executable):
    target = data / "tools" / name
    archive = data / "downloads" / Path(url).name
    download(url, archive, checksum)
    target.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix=".unpack-", dir=target.parent) as work:
        staging = Path(work) / "files"
        staging.mkdir()
        with zipfile.ZipFile(archive) as package:
            for info in package.infolist():
                path = (staging / info.filename).resolve()
                if not path.is_relative_to(staging) or stat.S_ISLNK(info.external_attr >> 16):
                    raise RuntimeError("The ZIP contains a file outside its destination.")
            package.extractall(staging)
        matches = list(staging.rglob(executable))
        if not matches:
            raise RuntimeError(f"{executable} is missing from {archive.name}.")
        relative = matches[0].parent.relative_to(staging)
        if not target.exists():
            staging.rename(target)
        if not (target / relative / executable).is_file():
            raise RuntimeError(f"The existing {name} installation is incomplete: {target}")
        prepend_path(target / relative)


def run(command):
    subprocess.run(command, check=True)


def build_mac_whisper(data):
    cmake = shutil.which("cmake")
    if not cmake:
        sdk = Path.home() / "Library" / "Android" / "sdk" / "cmake"
        cmake = next((str(path) for path in sorted(sdk.glob("*/bin/cmake"), reverse=True)
                      if os.access(path, os.X_OK)), None)
    if not cmake:
        raise RuntimeError("Building whisper.cpp requires CMake and the Xcode command-line tools.")
    archive = data / "downloads" / "whisper-v1.9.6.tar.gz"
    download(WHISPER_SOURCE, archive, WHISPER_SOURCE_HASH)
    tools = data / "tools"
    tools.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix=".whisper-build-", dir=tools) as work:
        root = Path(work)
        with tarfile.open(archive, "r:gz") as package:
            for entry in package.getmembers():
                if not (entry.isfile() or entry.isdir()) or not (root / entry.name).resolve().is_relative_to(root):
                    raise RuntimeError("The whisper.cpp archive contains an unsupported file.")
            package.extractall(root)
        source = next(path for path in root.iterdir() if (path / "CMakeLists.txt").is_file())
        build = root / "build"
        run([cmake, "-S", str(source), "-B", str(build), "-DCMAKE_BUILD_TYPE=Release",
             "-DGGML_METAL=OFF", "-DGGML_OPENMP=OFF", "-DWHISPER_BUILD_TESTS=OFF", "-DBUILD_SHARED_LIBS=OFF"])
        run([cmake, "--build", str(build), "--target", "whisper-cli", "--parallel", "4"])
        target = tools / "whisper"
        target.mkdir(exist_ok=True)
        shutil.copy2(build / "bin" / "whisper-cli", root / "whisper-cli")
        (root / "whisper-cli").replace(target / "whisper-cli")
        prepend_path(target)


def mac_tools(data, missing):
    if not missing:
        return []
    brew = shutil.which("brew")
    packages = list(dict.fromkeys(BREW_PACKAGES[command] for command in missing if command in BREW_PACKAGES))
    failures = []
    if brew:
        if "ollama" in missing and not mac_ollama_app():
            try:
                run([brew, "install", "--cask", "ollama-app"])
            except (OSError, subprocess.SubprocessError) as error:
                failures.append(f"Homebrew could not install the Ollama app: {error}")
        if packages:
            try:
                run([brew, "install", *packages])
            except (OSError, subprocess.SubprocessError) as error:
                failures.append(f"Homebrew could not install {', '.join(packages)}: {error}")
    else:
        failures.append("Homebrew is required to install missing macOS packages.")
    if "whisper-cli" in missing and not shutil.which("whisper-cli"):
        try:
            build_mac_whisper(data)
        except (OSError, RuntimeError, subprocess.SubprocessError, tarfile.TarError) as error:
            failures.append(f"The local whisper.cpp build failed: {error}")
    return failures if any(not shutil.which(command) for command in missing) else []


def windows_tools(data, missing):
    failures = []
    if "ollama" in missing:
        winget = shutil.which("winget")
        if not winget:
            failures.append("Windows App Installer (winget) is required to install Ollama.")
        else:
            try:
                run([winget, "install", "--exact", "--id", "Ollama.Ollama", "--source", "winget"])
            except (OSError, subprocess.SubprocessError) as error:
                failures.append(f"Ollama installation failed: {error}")
    for cmds, name, repo, suffix, exe in (
        ({"ffmpeg", "ffprobe"}, "ffmpeg", "GyanD/codexffmpeg", "-essentials_build.zip", "ffmpeg.exe"),
        ({"pdftoppm"}, "poppler", "oschwartz10612/poppler-windows", ".zip", "pdftoppm.exe"),
        ({"whisper-cli"}, "whisper", None, None, "whisper-cli.exe"),
    ):
        if not cmds.intersection(missing):
            continue
        try:
            if repo:
                url, checksum = github_zip(repo, suffix)
            else:
                machine = platform.machine().lower().replace("x86_64", "amd64").replace("aarch64", "arm64")
                if machine not in WINDOWS_WHISPER:
                    raise RuntimeError(f"Unsupported Windows architecture: {machine}.")
                archive, checksum = WINDOWS_WHISPER[machine]
                url = WHISPER_RELEASE + archive
            install_zip(data, name, url, checksum, exe)
        except (OSError, RuntimeError, ValueError, zipfile.BadZipFile) as error:
            failures.append(f"{name} setup failed: {error}")
    return failures


def installed_models():
    try:
        return {model["name"] for model in read_json(OLLAMA + "/api/tags")["models"]}
    except (OSError, ValueError, KeyError):
        return None


def wait_for_ollama(process=None):
    deadline = time.monotonic() + 20
    while time.monotonic() < deadline:
        models = installed_models()
        if models is not None:
            return models
        if process and process.poll() is not None:
            break
        time.sleep(.25)
    return None


def verify_ollama_model(model):
    request = Request(
        OLLAMA + "/api/generate",
        data=json.dumps({
            "model": model, "prompt": "Reply only with the word OK.", "stream": False,
            "think": False, "options": {"num_ctx": 2048, "num_predict": 16},
        }).encode(),
        headers={"Content-Type": "application/json"},
    )
    try:
        with urlopen(request, timeout=60) as response:
            result = json.load(response)
        if not result.get("response", "").strip():
            return f"Ollama returned no answer from {model}."
    except HTTPError as error:
        detail = error.read(2048).decode(errors="replace")
        if "metal" in detail.casefold():
            return f"{model} cannot access Metal. Start the native Ollama app and rerun setup."
        return f"Ollama could not run {model} (HTTP {error.code})."
    except (OSError, ValueError) as error:
        return f"Ollama did not complete the model check: {error}"
    return None


def prepare_ollama(data, model):
    models = installed_models()
    process = None
    if models is None:
        app = mac_ollama_app() if sys.platform == "darwin" else None
        if app:
            try:
                run(["/usr/bin/open", "-g", str(app)])
            except (OSError, subprocess.SubprocessError) as error:
                return None, f"Could not open the native Ollama app: {error}"
            models = wait_for_ollama()
            if models is None:
                return None, "The Ollama app opened but its local server did not start."
        else:
            ollama = shutil.which("ollama")
            if not ollama:
                return None, "Ollama is unavailable."
            log = data / "ollama.log"
            with log.open("ab") as output:
                process = subprocess.Popen(
                    [ollama, "serve"], stdin=subprocess.DEVNULL, stdout=output, stderr=subprocess.STDOUT,
                    env={**os.environ, "OLLAMA_HOST":"127.0.0.1:11434", "OLLAMA_NO_CLOUD":"1"},
                )
            models = wait_for_ollama(process)
            if models is None:
                return process, f"Ollama did not start. See {log}."
    if model not in models:
        ollama = shutil.which("ollama")
        if not ollama:
            return process, f"Ollama is running, but its CLI is needed to download {model}."
        progress(f"Downloading the Ollama model {model}…")
        try:
            run([ollama, "pull", model])
        except (OSError, subprocess.SubprocessError) as error:
            return process, f"Ollama could not download {model}: {error}"
        if model not in (installed_models() or set()):
            return process, f"Ollama does not report {model} as installed."
    progress(f"Checking that {model} can answer…")
    return process, verify_ollama_model(model)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--data-dir", type=Path, default=APP / ".study-helper")
    parser.add_argument("--model", default=DEFAULT_MODEL)
    parser.add_argument("--port", type=int, default=8765)
    parser.add_argument("--root", type=Path)
    parser.add_argument("--no-browser", action="store_true")
    parser.add_argument("--check", action="store_true", help="Report missing dependencies without installing")
    parser.add_argument("--setup-only", action="store_true", help="Prepare dependencies without starting the dashboard")
    args = parser.parse_args()
    data = args.data_dir.expanduser().resolve()
    configure_path(data)
    whisper = data / "models" / "ggml-base.bin"
    whisper_ready = whisper.is_file() and digest(whisper) == WHISPER_HASH
    missing = [command for command in COMMANDS if not shutil.which(command)]
    if args.check:
        progress("Missing tools: " + (", ".join(missing) or "none"))
        progress("Whisper model: " + ("ready" if whisper_ready else "missing"))
        progress("Ollama model: " + ("ready" if args.model in (installed_models() or set()) else "unavailable"))
        return 0
    data.mkdir(parents=True, exist_ok=True)
    if sys.platform == "darwin":
        failures = mac_tools(data, missing)
    elif os.name == "nt":
        failures = windows_tools(data, missing)
    else:
        failures = ["Install missing tools for this platform: " + ", ".join(missing)] if missing else []
    configure_path(data)
    missing = [command for command in COMMANDS if not shutil.which(command)]
    if missing:
        failures.append("Still missing: " + ", ".join(missing))
    if not whisper_ready and shutil.which("whisper-cli"):
        try:
            download(WHISPER_MODEL, whisper, WHISPER_HASH)
            whisper_ready = True
        except (OSError, RuntimeError) as error:
            failures.append(f"Whisper model download failed: {error}")

    process = None
    try:
        process, problem = prepare_ollama(data, args.model)
        if problem:
            failures.append(problem)
        if not whisper_ready:
            failures.append("Lecture transcription is unavailable until the Whisper model is ready.")
        for failure in failures:
            progress("Setup warning: " + failure)
        if args.setup_only:
            return int(bool(failures))
        command = [
            sys.executable, "-B", "-u", str(APP / "study_dashboard.py"),
            "--model", args.model, "--data-dir", str(data), "--port", str(args.port),
        ]
        if whisper_ready:
            command.extend(["--whisper-model", str(whisper)])
        if args.root:
            command.extend(["--root", str(args.root)])
        if args.no_browser:
            command.append("--no-browser")
        return subprocess.call(command)
    finally:
        if process and process.poll() is None:
            process.terminate()
            try:
                process.wait(timeout=5)
            except subprocess.TimeoutExpired:
                process.kill()
                process.wait()


if __name__ == "__main__":
    try:
        sys.exit(main())
    except KeyboardInterrupt:
        sys.exit(130)
    except (OSError, RuntimeError, ValueError) as error:
        sys.exit(f"Setup failed: {error}")
