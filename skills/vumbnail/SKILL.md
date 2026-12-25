---
name: vumbnail
description: Turn Vimeo and YouTube links into Vumbnail thumbnails, responsive galleries, click-to-play embeds and private beta animated thumbnails or GIFs. Use for unlisted Vimeo links, replacing eager players, and app, email or newsletter previews. Skip requests solely for custom poster artwork or self-hosted files.
---

# Add Vumbnail previews

Inspect the project’s framework, image policy and playback behavior. Match its conventions. For mixed requests, handle the supported videos and explain which inputs need a different tool.

## Validate each link

Use a URL parser. Accept HTTP(S) watch links only. Reject credentials, unexpected ports, lookalike domains and unsupported paths. Compare the entire lowercase hostname after removing one optional leading `www.`. Build HTTPS destinations from validated components. Never interpolate a raw pasted URL into markup.

Treat these lengths as conservative input filters. Reject raw dot segments, repeated path separators and duplicate h, v, t or start parameters before constructing destinations. Allow one trailing slash.

- Vimeo accepts `vimeo.com/ID`, `vimeo.com/ID/HASH` and `player.vimeo.com/video/ID?h=HASH`. Use 4–12 decimal digits for the ID and 6–20 ASCII letters or digits for a hash. Preserve case. Reject an invalid, empty or conflicting supplied hash instead of silently making the link public. Use `ID:HASH` as the thumbnail key and retain `?h=HASH` on the player.
- YouTube accepts `youtu.be/ID` and the paths `/watch?v=ID`, `/shorts/ID`, `/live/ID` and `/embed/ID` on youtube.com or m.youtube.com. Also accept `youtube-nocookie.com/embed/ID`. Require exactly 11 case-sensitive ASCII letters, digits, underscores or hyphens. Ignore tracking and time parameters for the image key. Convert a single seconds offset such as `?t=30` to `?start=30` on the player. Reject conflicting time parameters and unsupported formats.
- For dynamic inputs, validate at runtime. Skip invalid entries and report the skipped count. Keep unlisted links and hashes out of logs, public examples and browser history lists.

## Web stills and playback

Web JPEGs use `https://vumbnail.com/KEY.jpg` without a key. Reserve the layout, lazy-load offscreen images and omit crossorigin. Use meaningful alt text or an empty alt when the control already names the video. Check [available sizes](https://vumbnail.com/docs/) for responsive layouts.

For “load the player on click” or inline playback, use a native button per tile. Mount only the activated player in that slot. Use a watch link when the user wants navigation. Keep a single selected tile in the parent unless simultaneous playback is requested. Use stable unique keys. Move focus into the new frame and test Tab and Shift+Tab.

This React example accepts public Vimeo and short YouTube links only. Extend the adapter for the other validated forms above. Pass items with a stable key, title and url.

```jsx
import { useState } from "react";

function parse(raw) {
  const vimeo = /^https:\/\/vimeo\.com\/(\d{4,12})$/.exec(raw);
  if (vimeo) return { id: vimeo[1], src: `https://player.vimeo.com/video/${vimeo[1]}?autoplay=1` };
  const yt = /^https:\/\/youtu\.be\/([\w-]{11})(?:\?t=(\d{1,9}))?$/.exec(raw);
  if (!yt) return null;
  const src = new URL(`https://www.youtube-nocookie.com/embed/${yt[1]}`);
  src.searchParams.set("autoplay", "1");
  if (yt[2]) src.searchParams.set("start", yt[2]);
  return { id: yt[1], src: src.href };
}

function focusPlayer(node) { node?.focus(); }

export function Gallery({ items }) {
  const [selected, select] = useState(null);
  const frame = { display: "block", width: "100%", aspectRatio: "16 / 9", border: 0 };
  const videos = items.flatMap(({ key, url, title }) => {
    const video = parse(url);
    return video ? [{ key, title, ...video }] : [];
  });
  return <section aria-label="Video gallery">
    {videos.length < items.length && <p>Skipped {items.length - videos.length} invalid links.</p>}
    {videos.map(({ key, title, id, src }) => selected === key
      ? <iframe key={key} ref={focusPlayer} title={title} src={src} style={frame}
          allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
      : <button key={key} type="button" aria-label={`Play ${title}`}
          style={{ ...frame, padding: 0 }} onClick={() => select(key)}>
          <img src={`https://vumbnail.com/${id}.jpg`} alt="" loading="lazy"
            style={{ ...frame, objectFit: "cover" }} />
        </button>)}
  </section>;
}
```

## Animated previews

Animated thumbnails are in private beta. [Join waitlist](https://docs.google.com/forms/d/e/1FAIpQLSeFU6f19pAEJMI8yJYOzGIV8y8Sg5NvSnaM6tXz83VtvZeU7Q/viewform?usp=pp_url&entry.5778473=Animated+Thumbnails). Offer stills until access is confirmed. Check [animation setup and plan limits](https://animated-beta.vumbnail.com/docs) for the delivery channel.

- **Website** — Confirm site registration. Loop a muted playsinline video from `https://animated-beta.vumbnail.com/KEY.mp4`. Keep the JPEG in the same slot until playback starts and restore it on failure. Respect reduced motion, provide pause and stop offscreen loops.
- **Apps, email and servers** — Use a Vumbnail app key. If someone says “frontend key” or “API key”, confirm the credential type without asking for its value. Website registration alone does not authorize email. A key embedded in an app or URL is visible. A signing secret stays exclusively on the server. If signed links are required, generate them there using the documented scheme and check expiry against the delivery window. Never request real secrets in chat.
- **Email** — Give the image descriptive alt text and link it to the watch page. For unlisted Vimeo use `https://vimeo.com/ID/HASH` and keep `ID:HASH` in the image URL. Use `https://animated-beta.vumbnail.com/KEY.gif?s=APP_KEY&format=gif` with `&amp;` in HTML. Solo and Studio provide true GIFs. Starter returns a still. Use a meaningful first frame for clients that show only that frame. Open the image once before sending to prepare it. Recipients and image proxies can see the URL, including the app key and any unlisted hash. The watch link also exposes the hash, including in public newsletter archives. Confirm that sharing is intended.

## Verify

Check valid Vimeo and YouTube links, an unlisted hash, a malformed ID and a lookalike host. Inspect the actual picture at mobile and desktop widths because an HTTP 200 response can contain a black placeholder. For inline players, confirm no player requests before activation, then test Enter and Space on separate tiles. Verify that switching tiles removes the previous player and that Tab and Shift+Tab move focus through the gallery. For animated galleries check each visible playhead advances and a denied request leaves the still visible. For email inspect the linked destination and count the image frames without sending a message. Expect multiple GIF frames on Solo or Studio and a still on Starter.

Report what you observed and list checks you could not run. Never infer successful playback from generated code or an HTTP status.
