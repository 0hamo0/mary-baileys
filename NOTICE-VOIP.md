# Third-party notice: VoIP module (`voip/`)

The `voip/` directory contains a vendored and modified copy of **baileys-caller**
(https://github.com/krsna081/baileys-caller), a WhatsApp VoIP calling SDK for
Baileys maintained by Krisna Ady S. (krsna081), itself derived from the
"Elaina Baileys maintained distribution" (contributor: SheIITear).

Licensed under the MIT License — the original license text is preserved in
`voip/LICENSE`. Upstream notices are preserved in the source headers.

Modifications in this repository:

- `voip/dist/signaling.js`: fixed a `ReferenceError` (`senderDeviceJid` /
  `usableNode` out of scope) in `SignalBridge._processIncomingReceipt` that
  aborted incoming receipt processing and prevented group-call key
  distribution; the baileys module is now loaded from this package first.

The WhatsApp VoIP WASM engine under `voip/assets/wasm/` is WhatsApp Web's own
compiled calling stack, redistributed by the upstream project. It is not
affiliated with or endorsed by WhatsApp or Meta. Using unofficial clients
violates WhatsApp's Terms of Service; use at your own risk.
