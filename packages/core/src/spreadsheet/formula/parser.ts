import { SpreadsheetError, textToNumber } from './values';
import { CANONICAL_SYNTAX, FormulaSyntax, FormulaToken, parseRefToken, ParsedRef, tokenizeFormula } from './tokenizer';

/** A node of the syntax tree of a formula. */
export type FormulaNode =
    | { kind: 'number'; value: number }
    | { kind: 'string'; value: string }
    | { kind: 'boolean'; value: boolean }
    | { kind: 'error'; value: SpreadsheetError }
    | { kind: 'missing' }
    | { kind: 'ref'; ref: ParsedRef }
    | { kind: 'name'; name: string }
    | { kind: 'unary'; op: '-' | '+'; operand: FormulaNode }
    | { kind: 'percent'; operand: FormulaNode }
    | { kind: 'binary'; op: string; left: FormulaNode; right: FormulaNode }
    | { kind: 'call'; name: string; args: FormulaNode[] };

/** Thrown when a formula can not be read. */
export class FormulaSyntaxError extends Error {
    constructor(
        message: string,
        readonly position: number
    ) {
        super(message);
    }
}

/** Binding power of the binary operators, as in Excel: comparisons, then `&`, then `+ -`, then `* /`, then `^`. */
const BINARY_POWER: Record<string, number> = {
    '=': 1,
    '<>': 1,
    '<': 1,
    '>': 1,
    '<=': 1,
    '>=': 1,
    '&': 2,
    '+': 3,
    '-': 3,
    '*': 4,
    '/': 4,
    '^': 5
};

/**
 * Reads a formula, without its leading `=`, into a syntax tree.
 * @throws FormulaSyntaxError when the formula can not be read.
 */
export function parseFormula(formula: string, syntax: FormulaSyntax = CANONICAL_SYNTAX): FormulaNode {
    const tokens = tokenizeFormula(formula, syntax).filter((token) => token.type !== 'whitespace');
    return parseTokens(tokens, formula.length);
}

export function parseTokens(tokens: FormulaToken[], length: number): FormulaNode {
    let position = 0;
    const peek = (): FormulaToken | undefined => tokens[position];
    const error = (message: string): never => {
        throw new FormulaSyntaxError(message, peek()?.start ?? length);
    };
    const isOperator = (token: FormulaToken | undefined, text: string) => token?.type === 'operator' && token.text === text;

    const parseExpression = (minPower: number): FormulaNode => {
        let left = parseUnary();
        for (;;) {
            const token = peek();
            if (token?.type !== 'operator') break;
            const power = BINARY_POWER[token.text];
            if (power === undefined || power < minPower) break;
            position++;
            // all the binary operators of Excel are left associative, including ^
            const right = power === 5 ? parseUnary() : parseExpression(power + 1);
            left = { kind: 'binary', op: token.text, left, right };
        }
        return left;
    };

    // unary minus binds tighter than ^ in Excel: -2^2 is 4
    const parseUnary = (): FormulaNode => {
        const token = peek();
        if (isOperator(token, '-') || isOperator(token, '+')) {
            position++;
            return { kind: 'unary', op: token!.text as '-' | '+', operand: parseUnary() };
        }
        let node = parsePrimary();
        while (isOperator(peek(), '%')) {
            position++;
            node = { kind: 'percent', operand: node };
        }
        return node;
    };

    const parseArguments = (): FormulaNode[] => {
        const args: FormulaNode[] = [];
        if (peek()?.type === 'close') {
            position++;
            return args;
        }
        for (;;) {
            const token = peek();
            if (token?.type === 'separator' || token?.type === 'close') {
                args.push({ kind: 'missing' });
            } else {
                args.push(parseExpression(1));
            }
            const next = peek();
            if (next?.type === 'separator') {
                position++;
                continue;
            }
            if (next?.type === 'close') {
                position++;
                return args;
            }
            return error('Expected a separator or a closing parenthesis');
        }
    };

    const parsePrimary = (): FormulaNode => {
        const token = peek();
        if (!token) return error('Unexpected end of the formula');
        position++;
        switch (token.type) {
            case 'number': {
                const value = textToNumber(token.text.replace(',', '.'));
                return value === undefined ? error('Invalid number') : { kind: 'number', value };
            }
            case 'string':
                return { kind: 'string', value: token.text.slice(1, -1).replace(/""/g, '"') };
            case 'boolean':
                return { kind: 'boolean', value: token.text.toUpperCase() === 'TRUE' };
            case 'error':
                return { kind: 'error', value: SpreadsheetError.of(token.text)! };
            case 'cell':
            case 'range':
            case 'columns':
            case 'rows': {
                const ref = parseRefToken(token);
                return ref ? { kind: 'ref', ref } : { kind: 'error', value: SpreadsheetError.REF };
            }
            case 'name':
                return { kind: 'name', name: token.text.toUpperCase() };
            case 'function': {
                if (peek()?.type !== 'open') return error('Expected an opening parenthesis');
                position++;
                return { kind: 'call', name: token.text.toUpperCase(), args: parseArguments() };
            }
            case 'open': {
                const inner = parseExpression(1);
                if (peek()?.type !== 'close') return error('Expected a closing parenthesis');
                position++;
                return inner;
            }
        }
        position--;
        return error(`Unexpected ${token.text}`);
    };

    if (!tokens.length) error('Empty formula');
    const node = parseExpression(1);
    if (position < tokens.length) error(`Unexpected ${tokens[position].text}`);
    return node;
}
