const isPhoneLike = (value, number) => {
	const s = String(value || '').trim()
	if (!s) return true
	const digits = s.replace(/\D/g, '')
	if (digits && number && digits === String(number).replace(/\D/g, '')) return true
	return /^\+?[\d\s\-()]{5,}$/.test(s)
}

const resolveName = async (conn, jid, number) => {
	const contact = (conn.contacts && conn.contacts[jid]) || {}
	const candidates = [contact.name, contact.notify, contact.verifiedName]
	try {
		candidates.push(await (conn.getName && conn.getName(jid)))
	} catch {}
	candidates.push(global.db && global.db.data && global.db.data.users && global.db.data.users[jid] && global.db.data.users[jid].name)
	for (const candidate of candidates) {
		if (candidate && !isPhoneLike(candidate, number)) return String(candidate)
	}
	return null
}

const handler = async (m, { conn, text, usedPrefix, command }) => {
	let jid = null
	let username = null

	const mentioned = (Array.isArray(m.mentionedJid) && m.mentionedJid[0]) || m.quoted?.sender || null

	if (mentioned) {
		jid = mentioned
	} else {
		const arg = String(text || '').trim().replace(/^@/, '')
		if (!arg) {
			return conn.sendMessage(
				m.chat,
				{
					text: `الاستخدام:\n• ${usedPrefix}${command} @ali000\n• ${usedPrefix}${command} @منشن\n• ${usedPrefix}${command} 966500000000`
				},
				{ quoted: m }
			)
		}

		const digits = arg.replace(/[\s\-()+]/g, '')
		if (/^\d{5,}$/.test(digits)) {
			jid = `${digits}@s.whatsapp.net`
		} else {
			username = arg
		}
	}

	await conn.sendMessage(m.chat, { react: { text: '🔍', key: m.key } }).catch(() => {})

	try {
		if (username) {
			const found = await conn.findUserByUsername(username)
			if (!found?.jid) {
				await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => {})
				return conn.sendMessage(m.chat, { text: `ما لقيت حد بيوزر *${username}*` }, { quoted: m })
			}
			jid = found.jid
		}

		let number = String(jid).split('@')[0]
		if (String(jid).endsWith('@lid')) {
			const pn = await conn.signalRepository?.lidMapping?.getPNForLID(jid).catch(() => null)
			if (pn) {
				jid = pn
				number = pn.split('@')[0]
			}
		}

		if (!username) {
			try {
				const list = await conn.fetchContactUsernames(jid)
				username = list?.[0]?.username || null
			} catch {}
		}

		const name = await resolveName(conn, jid, number)

		let about = null
		try {
			const st = await conn.fetchStatus(jid)
			about = st?.[0]?.status?.status || null
		} catch {}

		let pp = null
		try {
			pp = await conn.profilePictureUrl(jid, 'image')
		} catch {}

		const caption = [
			'*🔎 نتيجة البحث — اليوزر*',
			'',
			`👤 *الاسم:* ${name || '—'}`,
			`🆔 *اليوزر:* ${username ? '@' + username : 'غير مُعيَّن'}`,
			`📱 *الرقم:* +${number}`,
			`📝 *النبذة:* ${about || '—'}`,
			`🔗 *رابط واتساب:* https://wa.me/${number}`
		].join('\n')

		if (pp) {
			await conn.sendMessage(m.chat, { image: { url: pp }, caption, mentions: [jid] }, { quoted: m })
		} else {
			await conn.sendMessage(m.chat, { text: caption, mentions: [jid] }, { quoted: m })
		}

		await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {})
	} catch (e) {
		console.error('USERNAME COMMAND ERROR:', e)
		await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => {})
		await conn.sendMessage(m.chat, { text: 'حصل خطأ وأنا بدور على المعلومات، جرب تاني.' }, { quoted: m })
	}
}

handler.all = async (m) => {
	try {
		if (!m.pushName || !m.sender) return
		if (!global.db?.data?.users) return
		const clean = String(m.pushName).replace(/:\d+$/, '').trim()
		if (!clean) return
		const number = String(m.sender).split('@')[0]
		if (isPhoneLike(clean, number)) return
		const users = global.db.data.users
		users[m.sender] = users[m.sender] || {}
		if (users[m.sender].name !== clean) users[m.sender].name = clean
	} catch {}
}

handler.help = ['اليوزر <@يوزر|@منشن|رقم>']
handler.tags = ['tools']
handler.command = /^(اليوزر|يوزر|username|user|whois)$/i

export default handler
