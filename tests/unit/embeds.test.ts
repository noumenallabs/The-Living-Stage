import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { embedSrc, formatTimecode, parseYouTubeId, posterUrl, watchUrl } from "../../src/lib/embeds/youtube.ts";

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
    assert.equal(
      embedSrc("2qD-9IRjr8I"),
      "https://www.youtube-nocookie.com/embed/2qD-9IRjr8I?autoplay=1&rel=0",
    );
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
