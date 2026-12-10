import { proto } from '../../../WAProto/index.js'
import { getBizBinaryNode } from '../../WABinary/generic-utils'
import {
	generateWAMessageContent,
	generateWAMessageFromContent,
	shouldIncludeBizBinaryNode
} from '../../Utils/messages'

const logger = {
	info() {},
	warn() {},
	error() {},
	debug() {},
	trace() {},
	child() {
		return this
	}
} as any

const upload = async () =>
	({
		directPath: '/test',
		url: 'https://mmg.whatsapp.net/test',
		mediaKey: Buffer.alloc(32),
		fileEncSha256: Buffer.alloc(32),
		fileSha256: Buffer.alloc(32)
	}) as any

const genOptions = { logger, userJid: 'bot@s.whatsapp.net', upload } as any

const twoButtons = [
	{ buttonId: '.تنصيب', buttonText: { displayText: 'تنصيب' }, type: 1 },
	{ buttonId: '.المطور', buttonText: { displayText: 'المطور' }, type: 1 }
]

describe('buttonsMessage with map (location) header', () => {
	it('builds side-by-side reply buttons from the convenience API', async () => {
		const content = await generateWAMessageContent(
			{ text: 'menu', footer: '© mary', buttons: twoButtons },
			genOptions
		)
		const bm = content.buttonsMessage!
		expect(bm.headerType).toBe(proto.Message.ButtonsMessage.HeaderType.EMPTY)
		expect(bm.contentText).toBe('menu')
		expect(bm.footerText).toBe('© mary')
		expect(bm.buttons).toHaveLength(2)
		expect(bm.buttons![0]!.type).toBe(proto.Message.ButtonsMessage.Button.Type.RESPONSE)
		expect(bm.buttons![1]!.buttonText!.displayText).toBe('المطور')
	})

	it('builds an image-as-map header (locationMessage + jpegThumbnail)', async () => {
		const jpegThumbnail = Buffer.from('jpeg-bytes')
		const content = await generateWAMessageContent(
			{
				location: {
					degreesLatitude: 0,
					degreesLongitude: 0,
					name: 'mary',
					address: 'https://wa.me/MD.Ali000',
					jpegThumbnail
				},
				buttons: twoButtons
			},
			genOptions
		)
		const bm = content.buttonsMessage!
		expect(bm.headerType).toBe(proto.Message.ButtonsMessage.HeaderType.LOCATION)
		expect(bm.locationMessage).toBeTruthy()
		expect(bm.locationMessage!.name).toBe('mary')
		expect(bm.locationMessage!.address).toBe('https://wa.me/MD.Ali000')
		expect(Buffer.from(bm.locationMessage!.jpegThumbnail!)).toEqual(jpegThumbnail)
		expect(bm.buttons).toHaveLength(2)
	})

	it('round-trips the raw generateWAMessageFromContent menu payload', () => {
		const contentMsg = {
			locationMessage: {
				degreesLatitude: 0,
				degreesLongitude: 0,
				name: 'mary',
				address: 'https://wa.me/MD.Ali000',
				jpegThumbnail: Buffer.from('thumb')
			},
			contentText: 'Hello\n\n> menu',
			footerText: '© mary',
			buttons: twoButtons,
			headerType: 6
		}

		const waMsg = generateWAMessageFromContent('123@g.us', { buttonsMessage: contentMsg } as any, {
			quoted: {
				key: { id: 'ABC', remoteJid: '123@g.us', fromMe: false, participant: '201@s.whatsapp.net' },
				message: { conversation: '.اوامر' }
			} as any
		} as any)

		const bytes = proto.Message.encode(proto.Message.create(waMsg.message!)).finish()
		const decoded = proto.Message.decode(bytes)
		const bm = decoded.buttonsMessage!
		expect(bm.headerType).toBe(proto.Message.ButtonsMessage.HeaderType.LOCATION)
		expect(bm.buttons).toHaveLength(2)
		expect(bm.locationMessage!.jpegThumbnail).toBeTruthy()
	})
})

describe('biz node for button messages', () => {
	it('flags buttons/template/list/native-flow messages as needing a biz node', () => {
		expect(shouldIncludeBizBinaryNode({ buttonsMessage: {} } as any)).toBe(true)
		expect(shouldIncludeBizBinaryNode({ templateMessage: {} } as any)).toBe(true)
		expect(shouldIncludeBizBinaryNode({ listMessage: {} } as any)).toBe(true)
		expect(
			shouldIncludeBizBinaryNode({ interactiveMessage: { nativeFlowMessage: { buttons: [] } } } as any)
		).toBe(true)
		expect(shouldIncludeBizBinaryNode({ conversation: 'hi' } as any)).toBe(false)
		expect(shouldIncludeBizBinaryNode(undefined)).toBe(false)
	})

	it('builds the mixed native-flow biz node for a buttonsMessage', () => {
		const node = getBizBinaryNode({ buttonsMessage: {} } as any)
		const children = node.content as any[]
		expect(node.tag).toBe('biz')
		expect(node.attrs).toMatchObject({ actual_actors: '2', host_storage: '2' })
		const interactive = children.find((c: any) => c.tag === 'interactive') as any
		expect(interactive.attrs).toEqual({ type: 'native_flow', v: '1' })
		expect(interactive.content[0].attrs).toEqual({ v: '9', name: 'mixed' })
		const quality = children.find((c: any) => c.tag === 'quality_control') as any
		expect(quality).toBeTruthy()
		expect(quality.attrs.source_type).toBe('third_party')
	})

	it('builds the product-list biz node for a listMessage', () => {
		const node = getBizBinaryNode({ listMessage: {} } as any)
		const list = (node.content as any[]).find((c: any) => c.tag === 'list') as any
		expect(list.attrs).toEqual({ v: '2', type: 'product_list' })
	})
})
