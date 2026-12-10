/**
 * MARY BAILEYS — buttons with an image-as-map header
 *
 * Shows how to send a menu like:
 *   • an image displayed as a map attachment (locationMessage + jpegThumbnail)
 *   • reply buttons side by side (classic buttonsMessage)
 *
 * WhatsApp only delivers a buttonsMessage when the stanza carries a <biz> node.
 * `relayMessage` attaches it automatically (see getBizBinaryNode), so the raw
 * `generateWAMessageFromContent` pattern below works out of the box.
 */
import makeWASocket, {
	fetchLatestBaileysVersion,
	generateWAMessageFromContent,
	useMultiFileAuthState,
	type WASocket,
	type WAMessage
} from '../src'

const BOT_NAME = 'mary'
const MENU_IMAGE = 'https://files.catbox.moe/noyt0l.png'
const DEVELOPER_URL = 'https://wa.me/MD.Ali000'

/** Resize helper for the map thumbnail (sharp when available). */
const resizeImage = async (buffer: Buffer): Promise<Buffer | null> => {
	try {
		const mod = (await import('sharp')) as any
		const sharp = mod.default ?? mod
		return await sharp(buffer).resize(300).jpeg({ quality: 70 }).toBuffer()
	} catch {}

	return buffer.length <= 60000 ? buffer : null
}

/** Send a text menu with a map-image header and two buttons side by side. */
export const sendMenuButtons = async (conn: WASocket, jid: string, text: string, quoted?: WAMessage) => {
	let thumbnail: Buffer | null = null
	try {
		const res = await fetch(MENU_IMAGE)
		thumbnail = await resizeImage(Buffer.from(await res.arrayBuffer()))
	} catch {}

	const contentMsg = {
		// image as a map attachment (headerType 6)
		...(thumbnail
			? {
					locationMessage: {
						degreesLatitude: 0,
						degreesLongitude: 0,
						name: BOT_NAME,
						address: DEVELOPER_URL,
						jpegThumbnail: thumbnail
					}
				}
			: {}),
		contentText: text,
		footerText: `© ${BOT_NAME}`,
		// reply buttons render side by side
		buttons: [
			{ buttonId: '.تنصيب', buttonText: { displayText: 'تنصيب' }, type: 1 },
			{ buttonId: '.المطور', buttonText: { displayText: 'المطور' }, type: 1 }
		],
		headerType: 6
	}

	const waMsg = generateWAMessageFromContent(jid, { buttonsMessage: contentMsg } as any, { quoted } as any)
	await conn.relayMessage(jid, waMsg.message!, { messageId: waMsg.key.id! })
	return waMsg
}

// ---------------------------------------------------------------------------
// The same message via the ButtonV2 builder:
//
//   const b = new ButtonV2(conn)
//   await b.setLocation(MENU_IMAGE, BOT_NAME, DEVELOPER_URL) // image-as-map header
//   // or: await b.setImage(MENU_IMAGE)                      // real image header
//   b.setBody('Hello\n\n> menu text')
//   b.setFooter(`© ${BOT_NAME}`)
//   b.addButton('تنصيب', '.تنصيب')
//   b.addButton('المطور', '.المطور')
//   await b.send(jid)
//
// ---------------------------------------------------------------------------

const startSock = async () => {
	const { state, saveCreds } = await useMultiFileAuthState('baileys_auth_info')
	const { version } = await fetchLatestBaileysVersion()

	const conn = makeWASocket({
		version,
		auth: state
	})

	conn.ev.on('creds.update', saveCreds)

	conn.ev.on('messages.upsert', async ({ messages }) => {
		const m = messages[0]
		if (!m?.message || m.key.fromMe) return

		const text = m.message.conversation || m.message.extendedTextMessage?.text || ''
		if (text.trim() === '.اوامر') {
			await conn.sendMessage(m.key.remoteJid!, { react: { text: '🌹', key: m.key } })
			await sendMenuButtons(conn, m.key.remoteJid!, '*Hello*\n\n> menu text here', m)
		}
	})
}

startSock()
