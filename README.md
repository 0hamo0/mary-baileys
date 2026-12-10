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

## Install
```bash
npm install mary-baileys
```
```js
import makeWASocket from 'mary-baileys'
```
Node.js 20 or newer. WhatsApp client support can vary; test on a non-critical account before production use. This package has not yet been validated in a live WhatsApp session.
