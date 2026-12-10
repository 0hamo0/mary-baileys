const make = (words) => new Set(words.split(/\s+/).filter(Boolean));
export const LANGUAGE_KEYWORDS = {
    javascript: make('const let var function return async await import export default class extends new this super if else switch case break continue for while do try catch finally throw typeof instanceof in of delete void yield static get set true false null undefined NaN'),
    typescript: make('const let var function return async await import export default class extends new this super if else switch case break continue for while do try catch finally throw typeof instanceof in of delete void yield static get set interface type enum namespace declare readonly public private protected implements abstract true false null undefined'),
    python: make('and as assert async await break class continue def del elif else except False finally for from global if import in is lambda nonlocal not or pass raise return True try while with yield None'),
    java: make('abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for if implements import instanceof int interface long native new package private protected public return short static strictfp super switch synchronized this throw throws transient try void volatile while true false null'),
    json: make('true false null')
};
//# sourceMappingURL=mary-rich.js.map