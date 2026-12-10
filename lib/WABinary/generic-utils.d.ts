import { proto } from '../../WAProto/index.js';
import { type BinaryNode } from './types.js';
export declare const getBinaryNodeChildren: (node: BinaryNode | undefined, childTag: string) => BinaryNode[];
export declare const getBinaryNodeChild: (node: BinaryNode | undefined, childTag: string) => BinaryNode | undefined;
export declare const getAllBinaryNodeChildren: ({ content }: BinaryNode) => BinaryNode[];
export declare const getBinaryNodeChildBuffer: (node: BinaryNode | undefined, childTag: string) => Uint8Array<ArrayBufferLike> | Buffer<ArrayBufferLike> | undefined;
export declare const getBinaryNodeChildString: (node: BinaryNode | undefined, childTag: string) => string | undefined;
export declare const getBinaryNodeChildUInt: (node: BinaryNode, childTag: string, length: number) => number | undefined;
export declare const assertNodeErrorFree: (node: BinaryNode) => void;
export declare const reduceBinaryNodeToDictionary: (node: BinaryNode, tag: string) => {
    [_: string]: string;
};
export declare const getBinaryNodeMessages: ({ content }: BinaryNode) => proto.WebMessageInfo[];
export declare function binaryNodeToString(node: BinaryNode | BinaryNode['content'], i?: number): string;
/**
 * Builds the `<biz>` binary node WhatsApp requires for interactive payloads
 * (`buttonsMessage`, `templateMessage`, `listMessage`, `interactiveMessage`).
 *
 * Without this node on the stanza the server silently drops button messages,
 * so a bot can react to a command yet never deliver the menu itself.
 * Behaviour and node shapes are ported from @itsliaaa/baileys
 * (Lia@Changes 30-01-26 — "Add Biz Binary Node to support button messages").
 *
 * @param message normalized message content (after `normalizeMessageContent`)
 * @returns a `<biz>` node to append to the message stanza
 */
export declare const getBizBinaryNode: (message: proto.IMessage) => BinaryNode;
//# sourceMappingURL=generic-utils.d.ts.map