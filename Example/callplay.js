import axios from 'axios'
import yts from 'yt-search'
import fs from 'fs'
import os from 'os'
import path from 'path'

const API = 'https://api.qorvex.deves.eu.cc/api'
const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

const searchVideo = async query => {
	for (let i = 0; i < 3; i++) {
		try {
			const search = await yts(query)
			const video = search.videos?.[0]
			if (video?.url) return video
		} catch {}
		await new Promise(r => setTimeout(r, 1500))
	}
	throw new Error('لم يتم العثور على نتائج البحث.')
}

const getAudioFile = async url => {
	const { data } = await axios.get(`${API}/download/ytmp`, {
		params: { url, quality: 720, engine: 'auto' },
		timeout: 120000,
		headers: {
			'User-Agent': USER_AGENT,
			Accept: 'application/json'
		}
	})

	if (!data?.status || !data?.result) {
		throw new Error(data?.message || 'فشل استخراج بيانات التحميل.')
	}

	const files = Array.isArray(data.result.audio) ? data.result.audio : []
	if (!files.length) throw new Error('لا يوجد ملف صوت متاح.')

	const selected = [...files].sort((a, b) => {
		const qa = parseInt(a.quality || a.label || 0, 10) || 0
		const qb = parseInt(b.quality || b.label || 0, 10) || 0
		return qb - qa
	})[0]

	if (!selected?.url) throw new Error('رابط التحميل غير متاح.')

	return { result: data.result, file: selected }
}

const downloadToFile = async (url, ext) => {
	const response = await fetch(url, {
		headers: {
			'User-Agent': USER_AGENT,
			'Referer': 'https://ytdownloader.tech/',
			'Accept': '*/*'
		},
		signal: AbortSignal.timeout(240000)
	})

	if (!response.ok) throw new Error(`AUDIO DOWNLOAD HTTP ${response.status}`)

	const buffer = Buffer.from(await response.arrayBuffer())
	if (!buffer.length) throw new Error('ملف الصوت فارغ.')

	const file = path.join(os.tmpdir(), `mary-callplay-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`)
	fs.writeFileSync(file, buffer)
	return file
}

const loadVoipModule = async () => {
	try {
		return await import('@whiskeysockets/baileys/voip')
	} catch {}
	try {
		return await import('@mary-network/mary-baileys/voip')
	} catch {}
	try {
		return await import('baileys-caller')
	} catch {}
	throw new Error('وحدة VoIP مش متاحة — حديث المكتبة لـ @mary-network/mary-baileys@^2.1.0')
}

const getVoip = async conn => {
	if (conn.__voip) return conn.__voip
	conn.__voip = (async () => {
		const mod = await loadVoipModule()
		let ffmpegPath
		try {
			const fmod = await import('ffmpeg-static')
			const p = fmod.default ?? fmod
			if (typeof p === 'string' && p) ffmpegPath = p
		} catch {}
		console.log('[CALLPLAY] ffmpeg:', ffmpegPath || 'system PATH')
		const client = await mod.makeVoipClient(conn, {
			ffmpegPath,
			logger: (...args) => console.log('[CALLPLAY]', ...args)
		})
		conn.__voipInvites = conn.__voipInvites || new Map()
		conn.ev.on('call', calls => {
			for (const c of calls || []) {
				const g = c.groupJid || (c.isGroup ? c.chatId : null)
				if (!g) continue
				if (c.status === 'offer') {
					conn.__voipInvites.set(g, {
						callId: c.id,
						callCreatorJid: c.from,
						groupJid: g,
						initialPeerJid: c.from
					})
				} else if (['terminate', 'timeout', 'reject'].includes(c.status)) {
					conn.__voipInvites.delete(g)
				}
			}
		})
		return client
	})()
	try {
		return await conn.__voip
	} catch (e) {
		conn.__voip = null
		throw e
	}
}

const handler = async (m, { conn, text, usedPrefix, command }) => {
	const calls = conn.__voipCalls || (conn.__voipCalls = new Map())
	const meta = conn.__voipMeta || (conn.__voipMeta = new Map())

	if (/^(كول-ستوب|كول_ستوب|callstop)$/i.test(command)) {
		const call = calls.get(m.chat)
		if (!call) return m.reply('🛑 مفيش كول شغال في الجروب ده.')
		try { call.end() } catch {}
		calls.delete(m.chat)
		meta.delete(m.chat)
		return m.reply('🛑 تم إيقاف الكول.')
	}

	if (/^(كول-سكيب|كول_سكيب|callskip)$/i.test(command)) {
		const call = calls.get(m.chat)
		if (!call) return m.reply('⏭️ مفيش كول شغال في الجروب ده.')
		const info = meta.get(m.chat)
		if (!call.skip()) return m.reply('⏭️ مفيش أغنية تانية في القائمة.')
		if (info) info.now = info.queue.shift() || null
		return m.reply(`⏭️ تم التخطي${info?.now ? ` — دلوقتي: *${info.now}*` : ''}`)
	}

	let query = String(text || '').trim()

	if (/^كول$/i.test(command)) {
		if (!/^بلاي\b/i.test(query)) {
			return m.reply(
				`الاستخدام:\n• ${usedPrefix}كول بلاي <اسم الأغنية>\n• ${usedPrefix}كولبلاي <اسم الأغنية>\n• ${usedPrefix}كول-سكيب\n• ${usedPrefix}كول-ستوب`
			)
		}
		query = query.replace(/^بلاي\s*/i, '').trim()
	}

	if (!query) {
		return m.reply(`🌹 اكتب اسم الأغنية.\nمثال: ${usedPrefix}كول بلاي despacito`)
	}

	if (!m.chat.endsWith('@g.us')) {
		return m.reply('🌹 الأمر ده للمجموعات بس — البوت بينضم لكول الجروب.')
	}

	await conn.sendMessage(m.chat, { react: { text: '🔎', key: m.key } }).catch(() => {})

	try {
		let url = query
		let title = query

		if (!/(?:youtube\.com|youtu\.be)/i.test(query)) {
			const video = await searchVideo(query)
			url = video.url
			title = video.title || query
		}

		const { result, file } = await getAudioFile(url)
		title = result.title || title

		const ext = String(file.format || 'm4a').replace(/[^a-z0-9]/gi, '').toLowerCase() || 'm4a'
		const localFile = await downloadToFile(file.url, ext)

		await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => {})

		const voip = await getVoip(conn)
		let call = calls.get(m.chat)

		if (call) {
			try {
				call.enqueue(localFile)
				const info = meta.get(m.chat) || { now: title, queue: [] }
				info.queue.push(title)
				meta.set(m.chat, info)
				const total = call.queued()
				await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {})
				return m.reply(`🎵 تمت إضافة *${title}* للقائمة (${total || info.queue.length})`)
			} catch {
				calls.delete(m.chat)
				meta.delete(m.chat)
				call = null
			}
		}

		if (!call) {
			const invite = conn.__voipInvites?.get(m.chat)
			if (invite) {
				try {
					call = await voip.joinGroupCall(invite, { playlist: [localFile], endWhenQueueEmpty: true })
				} catch {
					call = null
				}
			}
			if (!call) {
				call = await voip.callGroup(m.chat, { audioSource: localFile, isLightWeight: true, endWhenQueueEmpty: true })
			}
			calls.set(m.chat, call)
			meta.set(m.chat, { now: title, queue: [] })
			call.waitForEnd().then(() => {
				calls.delete(m.chat)
				meta.delete(m.chat)
			}).catch(() => {})
			await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {})
			return m.reply(`🎶 البوت دخل الكول وبيشغل: *${title}*\n\n⏭️ ${usedPrefix}كول-سكيب — تخطي\n🛑 ${usedPrefix}كول-ستوب — إيقاف`)
		}
	} catch (e) {
		console.error('CALLPLAY ERROR:', e)
		await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => {})
		await m.reply(`🌹 حصل خطأ: ${String(e.message || e).slice(0, 300)}`)
	}
}

handler.help = ['كول بلاي <اسم الأغنية>']
handler.tags = ['group']
handler.command = /^(كولبلاي|callplay|playcall|كول|كول-ستوب|كول_ستوب|callstop|كول-سكيب|كول_سكيب|callskip)$/i

export default handler
