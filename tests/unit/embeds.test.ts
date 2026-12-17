import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { embedSrc, formatTimecode, parseYouTubeId, posterUrl, watchUrl } from "../../src/lib/embeds/youtube.ts";
import { SoundscapeEngine } from "../../src/lib/audio/soundscape.ts";

describe("YouTube embed helpers (spec v11 §4.2)", () => {
  it("reads the video id from watch, short, embed and shorts URLs", () => {
    assert.equal(parseYouTubeId("https://www.youtube.com/watch?v=2qD-9IRjr8I"), "2qD-9IRjr8I");
    assert.equal(parseYouTubeId("https://youtube.com/watch?feature=share&v=CVF0IGxsSAM"), "CVF0IGxsSAM");
    assert.equal(parseYouTubeId("https://youtu.be/fNqIVz-5hvA"), "fNqIVz-5hvA");
    assert.equal(parseYouTubeId("https://www.youtube.com/embed/zlAdXqncsos"), "zlAdXqncsos");
    assert.equal(parseYouTubeId("https://www.youtube.com/shorts/RpjNQV73FnY"), "RpjNQV73FnY");
  });

  it("returns null for URLs without a valid video id", () => {
    assert.equal(parseYouTubeId("https://www.youtube.com/@vempatti"), null);
    assert.equal(parseYouTubeId("https://www.youtube.com/watch?v=short"), null);
    assert.equal(parseYouTubeId("https://www.youtube.com/watch"), null);
    assert.equal(parseYouTubeId("not a url"), null);
    assert.equal(parseYouTubeId("https://vimeo.com/123456789"), null);
  });

  it("builds the poster and the privacy-enhanced player address", () => {
    assert.equal(posterUrl("2qD-9IRjr8I"), "https://i.ytimg.com/vi/2qD-9IRjr8I/hqdefault.jpg");
    assert.equal(embedSrc("2qD-9IRjr8I"), "https://www.youtube-nocookie.com/embed/2qD-9IRjr8I?autoplay=1&rel=0");
    assert.equal(
      embedSrc("2qD-9IRjr8I", 83),
      "https://www.youtube-nocookie.com/embed/2qD-9IRjr8I?autoplay=1&rel=0&start=83",
    );
    assert.equal(watchUrl("2qD-9IRjr8I"), "https://www.youtube.com/watch?v=2qD-9IRjr8I");
    assert.equal(watchUrl("2qD-9IRjr8I", null), "https://www.youtube.com/watch?v=2qD-9IRjr8I");
    assert.equal(watchUrl("2qD-9IRjr8I", 0), "https://www.youtube.com/watch?v=2qD-9IRjr8I");
    assert.equal(watchUrl("2qD-9IRjr8I", -5), "https://www.youtube.com/watch?v=2qD-9IRjr8I");
    assert.equal(watchUrl("2qD-9IRjr8I", 83.9), "https://www.youtube.com/watch?v=2qD-9IRjr8I&t=83s");
  });

  it("formats watch-for timestamps as m:ss", () => {
    assert.equal(formatTimecode(0), "0:00");
    assert.equal(formatTimecode(9), "0:09");
    assert.equal(formatTimecode(83.7), "1:23");
    assert.equal(formatTimecode(3725), "1:02:05");
  });
});

interface FakeAudioParam {
  value: number;
  cancelScheduledValues: (t: number) => void;
  setValueAtTime: (v: number, t: number) => void;
  linearRampToValueAtTime: (v: number, t: number) => void;
  exponentialRampToValueAtTime: (v: number, t: number) => void;
}

function makeFakeAudioParam(initial = 0): FakeAudioParam {
  return {
    value: initial,
    cancelScheduledValues: () => {},
    setValueAtTime: (v) => {
      void v;
    },
    linearRampToValueAtTime: () => {},
    exponentialRampToValueAtTime: () => {},
  };
}

function makeFakeNode() {
  return {
    connect(dest: unknown) {
      return dest;
    },
    disconnect: () => {},
  };
}

class FakeAudioContext {
  currentTime = 0;
  sampleRate = 44100;
  state = "running";
  destination = makeFakeNode();

  resume(): Promise<void> {
    return Promise.resolve();
  }

  createGain() {
    return { ...makeFakeNode(), gain: makeFakeAudioParam(1) };
  }

  createDynamicsCompressor() {
    return {
      ...makeFakeNode(),
      threshold: makeFakeAudioParam(),
      ratio: makeFakeAudioParam(),
      knee: makeFakeAudioParam(),
    };
  }

  createBiquadFilter() {
    return {
      ...makeFakeNode(),
      type: "lowpass",
      frequency: makeFakeAudioParam(),
      Q: makeFakeAudioParam(),
      gain: makeFakeAudioParam(),
    };
  }

  createOscillator() {
    return {
      ...makeFakeNode(),
      type: "sine",
      frequency: makeFakeAudioParam(),
      detune: makeFakeAudioParam(),
      start: () => {},
      stop: () => {},
    };
  }

  createBuffer(channels: number, length: number) {
    const data = Array.from({ length: channels }, () => new Float32Array(length));
    return {
      length,
      getChannelData: (c: number) => data[c]!,
    };
  }

  createConvolver() {
    return { ...makeFakeNode(), buffer: null };
  }
}

describe("EmbedFacade and SoundscapeEngine ls:video-play decoupling", () => {
  it("EmbedFacade does not import soundscape or audio buffers and dispatches ls:video-play", () => {
    const facadePath = path.join(process.cwd(), "src/components/islands/EmbedFacade.tsx");
    const source = fs.readFileSync(facadePath, "utf8");
    assert.ok(
      !/lib\/audio\/soundscape/.test(source),
      "EmbedFacade.tsx must not statically or dynamically import src/lib/audio/soundscape",
    );
    assert.ok(
      !/lib\/audio\/buffers/.test(source),
      "EmbedFacade.tsx must not statically or dynamically import src/lib/audio/buffers",
    );
    assert.ok(
      source.includes('new CustomEvent("ls:video-play")'),
      "EmbedFacade.tsx must dispatch the ls:video-play window event",
    );
  });

  it("stops an active tanpura drone on ls:video-play, notifies subscribers, and attaches once", () => {
    const target = new EventTarget();
    let addListenerCalls = 0;
    const origWindowDescriptor = Object.getOwnPropertyDescriptor(globalThis, "window");

    const fakeWindow = {
      AudioContext: FakeAudioContext,
      addEventListener: (type: string, listener: EventListenerOrEventListenerObject) => {
        if (type === "ls:video-play") addListenerCalls += 1;
        target.addEventListener(type, listener);
      },
      removeEventListener: (type: string, listener: EventListenerOrEventListenerObject) => {
        target.removeEventListener(type, listener);
      },
      dispatchEvent: (event: Event) => target.dispatchEvent(event),
      setInterval: () => 1,
      clearInterval: () => {},
      setTimeout: () => 1,
    };

    Object.defineProperty(globalThis, "window", {
      value: fakeWindow,
      configurable: true,
      writable: true,
    });

    try {
      const engine = new SoundscapeEngine();
      assert.equal(addListenerCalls, 1, "listener should attach once on initialization");

      let notifications = 0;
      const unsubscribe = engine.subscribeDrone(() => {
        notifications += 1;
      });

      // Dispatching while inactive should be a no-op
      fakeWindow.dispatchEvent(new CustomEvent("ls:video-play"));
      assert.equal(engine.isDroneActive(), false);
      assert.equal(notifications, 0);

      // Start tanpura and verify ls:video-play stops it and notifies subscribers
      assert.equal(engine.toggleTanpura(), true);
      assert.equal(engine.isDroneActive(), true);
      assert.equal(notifications, 1);

      fakeWindow.dispatchEvent(new CustomEvent("ls:video-play"));
      assert.equal(engine.isDroneActive(), false);
      assert.equal(notifications, 2);

      // Repeated toggles must not attach duplicate listeners
      assert.equal(engine.toggleTanpura(), true);
      assert.equal(engine.toggleTanpura(), false);
      assert.equal(engine.toggleTanpura(), true);
      assert.equal(addListenerCalls, 1, "repeated toggles must not leak ls:video-play listeners");

      fakeWindow.dispatchEvent(new CustomEvent("ls:video-play"));
      assert.equal(engine.isDroneActive(), false);

      unsubscribe();
    } finally {
      if (origWindowDescriptor) {
        Object.defineProperty(globalThis, "window", origWindowDescriptor);
      } else {
        delete (globalThis as Record<string, unknown>).window;
      }
    }
  });
});
