# MARY BAILEYS

Extended WhatsApp Web API library based on toxic-baileys, with selected interactive-message and rich-response additions from @itsliaaa/baileys.

## Maintainer
- Developer: **Mohamed**
- WhatsApp: https://wa.me/MD.Ali000
- Channel: https://whatsapp.com/channel/0029Vb7qybQAYlUTRja9CH0b

## Base and attribution
Derivative work retaining upstream implementation and notices from:
- WhiskeySockets Baileys: https://github.com/WhiskeySockets/Baileys
- toxic-baileys by xhclintohn: https://github.com/xhclintohn/Baileys
- @itsliaaa/baileys by Lia Wynn: https://github.com/itsliaaa/baileys

Original MIT license and notice files are retained, including `LICENSE-ITSLIAAA` and `NOTICE-ITSLIAAA.md`. Original authors retain ownership and attribution for their contributions.

## MARY 2.0.0 additions
- Rich response generation: code blocks, tables, structured sections, and rich content.
- Carousel messages with image/video cards and native-flow buttons.
- Public exports for rich-response helpers and rich-message enums.
- Maintainer metadata and project documentation.

## Buttons with a map/image header
Reply buttons (side by side) with an image shown as a map attachment — a `buttonsMessage` whose header is a `locationMessage` carrying a `jpegThumbnail`. `relayMessage` attaches the `<biz>` node WhatsApp requires for button messages automatically.

```js
import { generateWAMessageFromContent } from '@mary-network/mary-baileys'

const contentMsg = {
    locationMessage: {                 // image as a map attachment
        degreesLatitude: 0,
        degreesLongitude: 0,
        name: 'mary',
        address: 'https://wa.me/MD.Ali000',
        jpegThumbnail: thumb           // resized JPEG buffer
    },
    contentText: 'Hello\n\n> menu text',
    footerText: '© mary',
    buttons: [                         // reply buttons, side by side
        { buttonId: '.a', buttonText: { displayText: 'A' }, type: 1 },
        { buttonId: '.b', buttonText: { displayText: 'B' }, type: 1 }
    ],
    headerType: 6
}

const waMsg = generateWAMessageFromContent(jid, { buttonsMessage: contentMsg }, { quoted: m })
await conn.relayMessage(jid, waMsg.message, { messageId: waMsg.key.id })
```

The `ButtonV2` builder produces the same message — `new ButtonV2(conn)` with `setLocation(thumbnail, name, address)` (map header), `setImage(path)` (real image header) or `setThumbnail(path)`, then `addButton(text, id)` and `send(jid)`. The convenience API also accepts `{ location, buttons }` / `{ image, caption, buttons }` on `sendMessage`. See `Example/buttons-map.ts`.

## Voice calls (VoIP)

This package ships an integrated WhatsApp VoIP module (vendored `baileys-caller`, MIT — see `NOTICE-VOIP.md`) that lets a bot **place and join voice/video calls and stream audio into them** — including group calls and lightweight voice chats, with a queue/playlist for music playback.

```js
import { makeVoipClient } from '@mary-network/mary-baileys/voip'

const voip = await makeVoipClient(sock)            // attach to an existing socket
const call = await voip.callGroup('120363xxx@g.us', {
  audioSource: './song.mp3',                        // or playlist: [...] with endWhenQueueEmpty
  isLightWeight: true                               // voice chat without ringing everyone
})
call.enqueue('./next.mp3')                          // queue the next track
call.skip(); call.nowPlaying(); call.end()
```

Also available: `voip.call(number, opts)` for 1:1 calls, `voip.joinGroupCall(invite, opts)` to join an ongoing group call, and `ActiveCall.mute()`. Requires Node 20+, `ffmpeg` on PATH (or pass `ffmpegPath`), and outbound UDP to WhatsApp relays. The optional `@roamhq/wrtc` dependency provides the media relay transport.

## Install
```bash
npm install @mary-network/mary-baileys
```
```js
import makeWASocket from '@mary-network/mary-baileys'
```
Node.js 20 or newer. WhatsApp client support can vary; test on a non-critical account before production use. This package has not yet been validated in a live WhatsApp session.
