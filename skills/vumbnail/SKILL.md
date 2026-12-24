---
name: vumbnail
description: Add Vimeo and YouTube thumbnail URLs, galleries, or inline animated previews with Vumbnail in web projects. Use when turning video links into lightweight images or replacing eager player embeds.
---

# Add a Vumbnail thumbnail

Inspect the existing component, link formats and image policy first. Keep the project’s framework, sizing conventions and playback behavior.

1. Parse links with URL. Accept only known video hosts and supported paths. Read a numeric Vimeo ID from vimeo.com/ID or player.vimeo.com/video/ID. Preserve an unlisted hash from /ID/HASH or the player’s h parameter as ID:HASH. For YouTube use the v query value or the ID in youtu.be/ID, /shorts/ID or /embed/ID. Keep case and validate the 11 characters against [A-Za-z0-9_-]. Ignore tracking and time parameters. Reject malformed inputs.
2. Use https://vumbnail.com/KEY.jpg for the web JPEG. Web JPEGs need no API key. Keep private links and hashes out of logs and public examples. Check [the docs](https://vumbnail.com/docs/) before choosing additional sizes.
3. Reserve the layout and use meaningful alt text, or empty alt text if a nearby accessible label already names the video. Link to the original trusted watch URL or mount the player on activation. Lazy-load offscreen images. Omit crossorigin.

## React example

```jsx
<a href="https://vimeo.com/466491">
  <img src="https://vumbnail.com/466491.jpg" width={640} height={360}
    style={{width: "100%", height: "auto", aspectRatio: "16/9", objectFit: "cover"}}
    alt="Watch the jellyfish video" />
</a>
```

## Animated previews

Check [animation setup](https://animated-beta.vumbnail.com/docs) and confirm site registration before enabling animation. Apps, email and servers require a key. Keep secrets server-side. Retain a JPEG fallback in the same slot. For web playback use a muted looping playsinline video with https://animated-beta.vumbnail.com/KEY.mp4. Reveal it only after playback starts. Respect reduced motion, offer a pause control and stop offscreen loops. Handle each gallery item independently.

## Verify

Test a Vimeo link, a YouTube link and an invalid link at phone and desktop widths. Check the actual image, since a missing video can return a black placeholder with HTTP 200. Confirm the intended video opens by keyboard. For animation verify playback time advances for every visible preview and a denied request leaves its still visible.
