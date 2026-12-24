import pages from "./story.json";

const clips = import.meta.glob<string>("../assets/voice/*.mp3", { eager: true, import: "default" });
const numbers = ["one", "two", "three", "four", "five"];

function clip(name: string) {
  return clips[`../assets/voice/${name}.mp3`];
}

export function hasNarration(chapter: number) {
  return Boolean(clip("page" + chapter));
}

// A single chapter track avoids autoplay between passages on webOS.
export function createNarration(showCaption: (index: number) => void, unavailable: () => void, speaking: (active: boolean) => void) {
  const player = new Audio();
  player.onplaying = () => speaking(true);
  player.onpause = player.onended = player.onerror = () => speaking(false);
  let track = "";
  let page = pages[0]!;
  let elapsed = 0;
  let muted = false;
  let revision = 0;
  let fallback = false;
  let activePassage = -1;
  let paused = false;
  let localClip = "";
  let loading = false;

  function stop() {
    revision++;
    player.pause();
    if (localClip) URL.revokeObjectURL(localClip);
    localClip = "";
    loading = false;
    track = "";
    paused = false;
  }
  function play(name: string, start = 0) {
    stop();
    track = name;
    elapsed = start;
    const url = clip(name);
    fallback = !url && name.startsWith("page");
    if (fallback) return;
    if (!url) throw new Error("Missing audio: " + name);
    if (muted) return;
    const current = revision;
    const failed = () => {
      if (revision !== current) return;
      loading = false;
      fallback = true;
      unavailable();
    };
    if (start === 0) {
      player.src = url;
      player.play().catch(failed);
      return;
    }
    // The offline cache serves complete files without byte ranges. A local
    // object URL lets the decoder seek even when the host cannot.
    loading = true;
    fetch(url)
      .then((response) => {
        if (!response.ok) throw new Error("Missing audio: " + name);
        return response.blob();
      })
      .then((data) => {
        if (revision !== current) return;
        loading = false;
        localClip = URL.createObjectURL(data);
        player.src = localClip;
        player.currentTime = start;
        if (!paused) return player.play();
      })
      .catch(failed);
  }
  function read(chapter: number, passage = 0) {
    page = pages[chapter]!;
    activePassage = passage;
    showCaption(passage);
    play("page" + chapter, page.starts[passage]);
  }
  function progress(chapter: number, count: number) {
    const data = pages[chapter]!;
    if (!count) return;
    if (data.finish && count === data.goal) play("finish" + chapter);
    else if (chapter === 3) play("candy" + count);
    else if (chapter === 5 && count === 3) play("friend");
    else if (chapter < 2 && numbers[count - 1]) play(numbers[count - 1]!);
  }
  function tick(dt: number) {
    if (paused || loading || !track.startsWith("page")) return;
    if (muted || fallback) elapsed = Math.min(page.duration, elapsed + dt);
    else elapsed = player.currentTime;
    let index = 0;
    while (index + 1 < page.starts.length && elapsed >= page.starts[index + 1]!) index++;
    if (activePassage !== index) {
      activePassage = index;
      showCaption(index);
    }
  }
  function setMuted(value: boolean) {
    muted = value;
    if (muted) {
      revision++;
      loading = false;
      player.pause();
    }
  }
  function suspend(value: boolean) {
    if (value === paused) return;
    paused = value;
    if (paused) player.pause();
    else if (track && !loading && !muted && !player.ended && !fallback) {
      const current = revision;
      player.play().catch(() => {
        if (current !== revision) return;
        fallback = true;
        unavailable();
      });
    }
  }
  function instruct(chapter: number, count = 0) {
    const data = pages[chapter]!;
    if (count && ((chapter === 3 && count < data.goal) || (count === data.goal && data.finish))) progress(chapter, count);
    else play("hint" + chapter);
  }
  return { read, stop, setMuted, suspend, progress, tick, instruct };
}
