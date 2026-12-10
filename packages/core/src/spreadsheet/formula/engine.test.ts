import { describe, expect, it } from 'vitest';
import { fromSerialDate, toSerialDate } from './dates';
import { SpreadsheetEngine } from './engine';
import { canonicalizeFormula, formulaSyntax, localizeFormula, parseLocaleNumber, parseSpreadsheetInput } from './locale';
import { columnIndex, columnLetters, parseRangeRef } from './references';
import { shiftFormula } from './rewrite';
import { tokenizeFormula } from './tokenizer';
import { SpreadsheetError } from './values';

/** Value of a formula evaluated in A1 of a sheet whose other cells are `data`, laid out from A2. */
function calc(formula: string, data: (string | number | boolean | Date | null)[][] = []): unknown {
    const engine = new SpreadsheetEngine({ data: [[formula], ...data], now: () => ({ year: 2026, month: 12, day: 10, hour: 9, minute: 30 }) });
    return engine.getValue(0, 0);
}

const err = (code: string) => SpreadsheetError.of(code);

describe('SpreadsheetEngine', () => {
    describe('references', () => {
        it('converts column letters', () => {
            expect(columnLetters(0)).toBe('A');
            expect(columnLetters(25)).toBe('Z');
            expect(columnLetters(26)).toBe('AA');
            expect(columnLetters(16383)).toBe('XFD');
            expect(columnIndex('xfd')).toBe(16383);
            expect(columnIndex('A1')).toBe(-1);
        });

        it('reads ranges in any corner order', () => {
            expect(parseRangeRef('C4:A1')).toEqual({ top: 0, left: 0, bottom: 3, right: 2 });
            expect(parseRangeRef('B2')).toEqual({ top: 1, left: 1, bottom: 1, right: 1 });
            expect(parseRangeRef('nope')).toBeNull();
        });
    });

    describe('tokenizer', () => {
        it('keeps every character so the text can be rebuilt', () => {
            const formula = 'SUM( $A$1:B5 , "a""b" ) & LOG10(2)*1:1+A:A';
            const tokens = tokenizeFormula(formula);
            expect(tokens.map((t) => t.text).join('')).toBe(formula);
            expect(tokens.filter((t) => t.type !== 'whitespace').map((t) => t.type)).toEqual(['function', 'open', 'range', 'separator', 'string', 'close', 'operator', 'function', 'open', 'number', 'close', 'operator', 'rows', 'operator', 'columns']);
        });

        it('tells names, booleans and cells apart', () => {
            expect(tokenizeFormula('ABCD1').map((t) => t.type)).toEqual(['name']);
            expect(tokenizeFormula('true').map((t) => t.type)).toEqual(['boolean']);
            expect(tokenizeFormula('$B$3').map((t) => t.type)).toEqual(['cell']);
        });
    });

    describe('operators', () => {
        it('follows the precedence of Excel', () => {
            expect(calc('=1+2*3')).toBe(7);
            expect(calc('=(1+2)*3')).toBe(9);
            expect(calc('=2^3^2')).toBe(64);
            expect(calc('=-2^2')).toBe(4);
            expect(calc('=2*-3')).toBe(-6);
            expect(calc('=10-2-3')).toBe(5);
            expect(calc('=12/3/2')).toBe(2);
            expect(calc('=50%*4')).toBe(2);
            expect(calc('=1+2&"x"')).toBe('3x');
            expect(calc('=1+1=2')).toBe(true);
            expect(calc('="a"&1=1')).toBe(false);
            expect(calc('=2^-1')).toBe(0.5);
        });

        it('compares like Excel', () => {
            expect(calc('="abc"="ABC"')).toBe(true);
            expect(calc('="b">"a"')).toBe(true);
            expect(calc('=1<"a"')).toBe(true);
            expect(calc('="z"<TRUE')).toBe(true);
            expect(calc('=A2=0', [[null]])).toBe(true);
            expect(calc('=A2=""', [[null]])).toBe(true);
            expect(calc('=1<>2')).toBe(true);
            expect(calc('=2<=2')).toBe(true);
            expect(calc('=3>=4')).toBe(false);
        });

        it('cleans the floating point noise', () => {
            expect(calc('=0.1+0.2')).toBe(0.3);
            expect(calc('=0.1+0.2=0.3')).toBe(true);
        });

        it('converts texts and booleans', () => {
            expect(calc('="2"+3')).toBe(5);
            expect(calc('=TRUE+1')).toBe(2);
            expect(calc('="a"+1')).toBe(err('#VALUE!'));
            expect(calc('=A2', [[null]])).toBe(0);
        });
    });

    describe('errors', () => {
        it('produces every error', () => {
            expect(calc('=1/0')).toBe(err('#DIV/0!'));
            expect(calc('=XFE1')).toBe(err('#REF!'));
            expect(calc('=NOPE(1)')).toBe(err('#NAME?'));
            expect(calc('=foo')).toBe(err('#NAME?'));
            expect(calc('="x"*2')).toBe(err('#VALUE!'));
            expect(calc('=VLOOKUP(9,A2:B3,2,FALSE)', [[1, 'a']])).toBe(err('#N/A'));
            expect(calc('=SQRT(-1)')).toBe(err('#NUM!'));
            expect(calc('=1+')).toBe(err('#ERROR!'));
            expect(calc('=SUM(1')).toBe(err('#ERROR!'));
            expect(calc('=#N/A')).toBe(err('#N/A'));
        });

        it('propagates errors through operations and functions', () => {
            expect(calc('=A2+1', [['=1/0']])).toBe(err('#DIV/0!'));
            expect(calc('=SUM(A2:A3)', [[1], ['=1/0']])).toBe(err('#DIV/0!'));
            expect(calc('=A2&"x"', [['=foo']])).toBe(err('#NAME?'));
            expect(calc('=-A2', [['=SQRT(-1)']])).toBe(err('#NUM!'));
            expect(calc('=ROUND(A2,1)', [['=XFE1']])).toBe(err('#REF!'));
        });

        it('catches errors with IFERROR', () => {
            expect(calc('=IFERROR(1/0,"none")')).toBe('none');
            expect(calc('=IFERROR(A2*2,0)', [['=foo']])).toBe(0);
            expect(calc('=IFERROR(5,0)')).toBe(5);
        });

        it('counts the wrong number of arguments as #VALUE!', () => {
            expect(calc('=ABS()')).toBe(err('#VALUE!'));
            expect(calc('=ABS(1,2)')).toBe(err('#VALUE!'));
        });
    });

    describe('functions', () => {
        const nums = [[1], [2], [3], ['text'], [true], [null], [4]];

        it('aggregates numbers of ranges, skipping texts and booleans', () => {
            expect(calc('=SUM(A2:A8)', nums)).toBe(10);
            expect(calc('=SUM(A2:A8,"5",TRUE)', nums)).toBe(16);
            expect(calc('=AVERAGE(A2:A8)', nums)).toBe(2.5);
            expect(calc('=MIN(A2:A8)', nums)).toBe(1);
            expect(calc('=MAX(A2:A8)', nums)).toBe(4);
            expect(calc('=COUNT(A2:A8)', nums)).toBe(4);
            expect(calc('=COUNTA(A2:A8)', nums)).toBe(6);
            expect(calc('=PRODUCT(A2:A8)', nums)).toBe(24);
            expect(calc('=AVERAGE(A2:A3)', [['a'], [null]])).toBe(err('#DIV/0!'));
            expect(calc('=MAX(A2:A3)', [['a']])).toBe(0);
            expect(
                calc('=SUM(B:B)', [
                    [null, 5],
                    [null, 6]
                ])
            ).toBe(11);
            expect(calc('=SUM(A:A)', [[5]])).toBe(err('#CIRC!'));
            expect(calc('=SUM(2:3)', [[5, 6], [7]])).toBe(18);
        });

        it('rounds half away from zero', () => {
            expect(calc('=ROUND(2.5,0)')).toBe(3);
            expect(calc('=ROUND(-2.5,0)')).toBe(-3);
            expect(calc('=ROUND(1.005,2)')).toBe(1.01);
            expect(calc('=ROUND(1234,-2)')).toBe(1200);
            expect(calc('=ROUNDUP(1.21,1)')).toBe(1.3);
            expect(calc('=ROUNDUP(-1.21,1)')).toBe(-1.3);
            expect(calc('=ROUNDDOWN(1.29,1)')).toBe(1.2);
            expect(calc('=ROUNDDOWN(-1.29,1)')).toBe(-1.2);
        });

        it('computes the other math functions', () => {
            expect(calc('=ABS(-3)')).toBe(3);
            expect(calc('=MOD(10,3)')).toBe(1);
            expect(calc('=MOD(-3,2)')).toBe(1);
            expect(calc('=MOD(3,-2)')).toBe(-1);
            expect(calc('=MOD(1,0)')).toBe(err('#DIV/0!'));
            expect(calc('=POWER(2,10)')).toBe(1024);
            expect(calc('=POWER(0,-1)')).toBe(err('#DIV/0!'));
            expect(calc('=POWER(-8,0.5)')).toBe(err('#NUM!'));
            expect(calc('=SQRT(16)')).toBe(4);
        });

        it('aggregates with criteria', () => {
            const data = [
                ['north', 100],
                ['south', 250],
                ['North', 50],
                ['east', 300],
                ['n/a', 'x']
            ];
            expect(calc('=SUMIF(A2:A6,"north",B2:B6)', data)).toBe(150);
            expect(calc('=SUMIF(B2:B6,">100")', data)).toBe(550);
            expect(calc('=COUNTIF(B2:B6,"<=100")', data)).toBe(2);
            expect(calc('=COUNTIF(A2:A6,"n*")', data)).toBe(3);
            expect(calc('=COUNTIF(A2:A6,"?ast")', data)).toBe(1);
            expect(calc('=COUNTIF(A2:A6,"<>north")', data)).toBe(3);
            expect(calc('=COUNTIF(B2:B6,100)', data)).toBe(1);
            expect(calc('=AVERAGEIF(A2:A6,"north",B2:B6)', data)).toBe(75);
            expect(calc('=AVERAGEIF(A2:A6,"west",B2:B6)', data)).toBe(err('#DIV/0!'));
            expect(calc('=COUNTIF(A2:A8,"")', data)).toBe(2);
        });

        it('evaluates the logical functions', () => {
            expect(calc('=IF(1>2,"a","b")')).toBe('b');
            expect(calc('=IF(TRUE,"a")')).toBe('a');
            expect(calc('=IF(FALSE,"a")')).toBe(false);
            expect(calc('=IF(TRUE,1/0,1)')).toBe(err('#DIV/0!'));
            expect(calc('=IF(FALSE,1/0,1)')).toBe(1);
            expect(calc('=IF("x",1,2)')).toBe(err('#VALUE!'));
            expect(calc('=IFS(1>2,"a",2>1,"b")')).toBe('b');
            expect(calc('=IFS(1>2,"a")')).toBe(err('#N/A'));
            expect(calc('=AND(TRUE,1,A2:A3)', [[true], ['text']])).toBe(true);
            expect(calc('=AND(TRUE,0)')).toBe(false);
            expect(calc('=OR(FALSE,0,1)')).toBe(true);
            expect(calc('=OR(A2:A3)', [['a'], [null]])).toBe(err('#VALUE!'));
            expect(calc('=NOT(TRUE)')).toBe(false);
        });

        it('handles texts', () => {
            expect(calc('=CONCAT("a",A2:B2,1)', [['b', 2]])).toBe('ab21');
            expect(calc('=LEN("héllo")')).toBe(5);
            expect(calc('=LEFT("abcdef",2)')).toBe('ab');
            expect(calc('=LEFT("abc")')).toBe('a');
            expect(calc('=RIGHT("abcdef",3)')).toBe('def');
            expect(calc('=RIGHT("abc",0)')).toBe('');
            expect(calc('=MID("abcdef",2,3)')).toBe('bcd');
            expect(calc('=MID("abc",0,1)')).toBe(err('#VALUE!'));
            expect(calc('=UPPER("abc")')).toBe('ABC');
            expect(calc('=LOWER("ABC")')).toBe('abc');
            expect(calc('=TRIM("  a   b  ")')).toBe('a b');
            expect(calc('=TEXT(1234.567,"#,##0.00")')).toBe('1,234.57');
            expect(calc('=TEXT(0.256,"0.0%")')).toBe('25.6%');
            expect(calc('=TEXT(DATE(2026,3,9),"yyyy-mm-dd")')).toBe('2026-03-09');
            expect(calc('=TEXT(DATE(2026,3,9)+0.5,"dd/mm/yyyy hh:mm")')).toBe('09/03/2026 12:00');
        });

        it('looks up values', () => {
            const table = [
                ['apple', 1.2, 'red'],
                ['banana', 0.5, 'yellow'],
                ['cherry', 3, 'red']
            ];
            expect(calc('=VLOOKUP("banana",A2:C4,2,FALSE)', table)).toBe(0.5);
            expect(calc('=VLOOKUP("BANANA",A2:C4,3,FALSE)', table)).toBe('yellow');
            expect(calc('=VLOOKUP("b*",A2:C4,3,FALSE)', table)).toBe('yellow');
            expect(calc('=VLOOKUP("apple",A2:C4,4,FALSE)', table)).toBe(err('#REF!'));
            expect(calc('=VLOOKUP("apple",A2:C4,0,FALSE)', table)).toBe(err('#VALUE!'));
            expect(
                calc('=VLOOKUP(2,A2:B4,2)', [
                    [1, 'one'],
                    [3, 'three'],
                    [5, 'five']
                ])
            ).toBe('one');
            expect(calc('=XLOOKUP("cherry",A2:A4,B2:B4)', table)).toBe(3);
            expect(calc('=XLOOKUP("kiwi",A2:A4,B2:B4,"none")', table)).toBe('none');
            expect(calc('=XLOOKUP("kiwi",A2:A4,B2:B4)', table)).toBe(err('#N/A'));
            expect(calc('=XLOOKUP("red",C2:C4,A2:A4,,0,-1)', table)).toBe('cherry');
            expect(calc('=XLOOKUP(2,B2:B4,A2:A4,,-1)', table)).toBe('apple');
            expect(calc('=XLOOKUP(2,B2:B4,A2:A4,,1)', table)).toBe('cherry');
            expect(calc('=INDEX(A2:C4,2,3)', table)).toBe('yellow');
            expect(calc('=INDEX(A2:C2,3)', table)).toBe('red');
            expect(calc('=INDEX(A2:C4,4,1)', table)).toBe(err('#REF!'));
            expect(calc('=MATCH("cherry",A2:A4,0)', table)).toBe(3);
            expect(calc('=MATCH(2,B2:B4,0)', table)).toBe(err('#N/A'));
            expect(calc('=MATCH(4,A2:A4,1)', [[1], [3], [5]])).toBe(2);
            expect(calc('=MATCH(4,A2:A4,-1)', [[5], [3], [1]])).toBe(1);
            expect(calc('=INDEX(B2:B4,MATCH("banana",A2:A4,0))', table)).toBe(0.5);
        });

        it('counts the 29 February 1900 and the day 0 as Excel does', () => {
            expect(calc('=DATE(1900,2,29)')).toBe(60);
            expect(calc('=DATE(1900,3,0)')).toBe(60);
            expect(calc('=DATE(1900,3,1)')).toBe(61);
            expect(calc('=DATE(1900,2,28)')).toBe(59);
            expect(calc('=DATE(1900,1,1)')).toBe(1);
            expect(calc('=DATE(1900,1,0)')).toBe(0);
            expect(calc('=YEAR(0)')).toBe(1900);
            expect(calc('=MONTH(0)')).toBe(1);
            expect(calc('=DAY(0)')).toBe(0);
            expect(calc('=DAY(60)')).toBe(29);
            expect(toSerialDate(fromSerialDate(0))).toBe(0);
        });

        it('computes dates as serial numbers', () => {
            expect(calc('=DATE(2026,12,10)')).toBe(46366);
            expect(calc('=DATE(2026,14,1)')).toBe(calc('=DATE(2027,2,1)'));
            expect(calc('=DATE(126,1,1)')).toBe(calc('=DATE(2026,1,1)'));
            expect(calc('=YEAR(46366)')).toBe(2026);
            expect(calc('=MONTH(46366)')).toBe(12);
            expect(calc('=DAY(46366)')).toBe(10);
            expect(calc('=DAY("2026-02-03")')).toBe(3);
            expect(calc('=DAYS(DATE(2026,12,25),DATE(2026,12,10))')).toBe(15);
            expect(calc('=TODAY()')).toBe(46366);
            expect(calc('=NOW()')).toBeCloseTo(46366 + 9.5 / 24, 8);
            expect(calc('=YEAR(A2)', [[new Date(2024, 1, 29)]])).toBe(2024);
            expect(calc('=A2+1', [[new Date(2024, 1, 29)]])).toBe(toSerialDate({ year: 2024, month: 3, day: 1 }));
        });

        it('keeps the 1900 leap year bug of Excel', () => {
            expect(toSerialDate({ year: 1900, month: 1, day: 1 })).toBe(1);
            expect(toSerialDate({ year: 1900, month: 2, day: 28 })).toBe(59);
            expect(toSerialDate({ year: 1900, month: 3, day: 1 })).toBe(61);
            expect(fromSerialDate(60)).toMatchObject({ year: 1900, month: 2, day: 29 });
            expect(fromSerialDate(61)).toMatchObject({ year: 1900, month: 3, day: 1 });
            expect(fromSerialDate(46366.75)).toMatchObject({ year: 2026, month: 12, day: 10, hour: 18, minute: 0 });
            for (let serial = 1; serial < 80000; serial += 997) {
                const parts = fromSerialDate(serial);
                if (serial !== 60) expect(toSerialDate(parts)).toBe(serial);
            }
        });

        it('calls custom functions with values and ranges', () => {
            const engine = new SpreadsheetEngine({
                data: [[1, 2, 3, '=TOTAL(A1:C1,10)', '=tax(100)', '=BAD()', '=DAY(WHEN())', '=FAIL()', '=TAX(1/0)']],
                functions: {
                    TOTAL: { evaluate: (range, extra) => (range as number[][]).flat().reduce((a, b) => a + b, 0) + (extra as number), params: ['range', 'extra'] },
                    Tax: { evaluate: (amount) => (amount as number) * 0.2, minArgs: 1, maxArgs: 1, description: 'Tax' },
                    BAD: { evaluate: () => ({}) as never },
                    WHEN: { evaluate: () => new Date(2026, 0, 5), resultType: 'date' },
                    FAIL: { evaluate: () => SpreadsheetError.NA }
                }
            });
            expect(engine.getValue('D1')).toBe(16);
            expect(engine.getValue('E1')).toBe(20);
            expect(engine.getValue('F1')).toBe(err('#VALUE!'));
            expect(engine.getValue('G1')).toBe(5);
            expect(engine.getValue('H1')).toBe(err('#N/A'));
            expect(engine.getValue('I1')).toBe(err('#DIV/0!'));
            expect(engine.getFunctions().find((f) => f.name === 'TAX')?.description).toBe('Tax');
            expect(engine.hasFunction('total')).toBe(true);
        });
    });

    describe('recalculation', () => {
        it('recalculates the dependents of a change only', () => {
            let calls = 0;
            const engine = new SpreadsheetEngine({
                data: [
                    [1, '=A1*2', '=B1+1'],
                    [5, '=COUNTCALL(A2)']
                ],
                functions: { COUNTCALL: { evaluate: (v) => (calls++, v as number) } }
            });
            expect(calls).toBe(1);
            engine.setCell('A1', 10);
            expect(engine.getValue('C1')).toBe(21);
            expect(calls).toBe(1);
            engine.setCell('A2', 7);
            expect(engine.getValue('B2')).toBe(7);
            expect(calls).toBe(2);
        });

        it('follows ranges, whole columns and new formulas', () => {
            const engine = new SpreadsheetEngine({
                data: [
                    ['=SUM(B:B)', 1],
                    [null, 2]
                ]
            });
            expect(engine.getValue('A1')).toBe(3);
            engine.setCell('B10', 7);
            expect(engine.getValue('A1')).toBe(10);
            engine.setCell('C1', '=A1*2');
            expect(engine.getValue('C1')).toBe(20);
            engine.setCell('B1', '=5');
            expect(engine.getValue('C1')).toBe(28);
            engine.setCell('A1', null);
            expect(engine.getValue('C1')).toBe(0);
        });

        it('marks every cell of a cycle #CIRC! and recovers when it is broken', () => {
            const engine = new SpreadsheetEngine({ data: [['=B1+1', '=C1+1', '=A1+1', '=A1*2'], ['=A2']] });
            expect(engine.getValue('A1')).toBe(err('#CIRC!'));
            expect(engine.getValue('B1')).toBe(err('#CIRC!'));
            expect(engine.getValue('C1')).toBe(err('#CIRC!'));
            expect(engine.getValue('D1')).toBe(err('#CIRC!'));
            expect(engine.getValue('A2')).toBe(err('#CIRC!'));
            engine.setCell('C1', 1);
            expect(engine.getValue('A1')).toBe(3);
            expect(engine.getValue('D1')).toBe(6);
            engine.setCell('A2', '=SUM(A1:A3)');
            expect(engine.getValue('A2')).toBe(err('#CIRC!'));
        });

        it('recalculates a 100,000 long chain without overflowing the stack', () => {
            const data: (number | string)[][] = [[1]];
            for (let row = 1; row < 100000; row++) data.push([`=A${row}+1`]);
            const engine = new SpreadsheetEngine({ data });
            expect(engine.getValue(99999, 0)).toBe(100000);
            engine.setCell('A1', 2);
            expect(engine.getValue(99999, 0)).toBe(100001);
        });

        it('detects a 100,000 long cycle', () => {
            const data: string[][] = [['=A100000']];
            for (let row = 1; row < 100000; row++) data.push([`=A${row}+1`]);
            const engine = new SpreadsheetEngine({ data });
            expect(engine.getValue(50000, 0)).toBe(err('#CIRC!'));
        });

        it('recalculates 10,000 dependents of a cell within the budget', () => {
            const data: (number | string)[][] = [[1]];
            for (let row = 1; row <= 10000; row++) data.push([`=$A$1*${row}`, `=A${row + 1}+SUM($A$1:$A$3)`]);
            const engine = new SpreadsheetEngine({ data });
            const start = performance.now();
            engine.setCell('A1', 2);
            const elapsed = performance.now() - start;
            expect(engine.getValue(10000, 1)).toBe(20000 + 2 + 2 + 4);
            // A few tens of milliseconds on a developer machine; the bound leaves room for shared CI runners.
            expect(elapsed).toBeLessThan(300);
        });

        it('loads 100,000 x 50 cells quickly and reads them lazily', () => {
            const data: (number | string)[][] = Array.from({ length: 100000 }, (_, r) => Array.from({ length: 50 }, (_, c) => r * 50 + c));
            data[99999][49] = '=A1+B1';
            const start = performance.now();
            const engine = new SpreadsheetEngine({ data });
            expect(performance.now() - start).toBeLessThan(150);
            expect(engine.getValue(99999, 49)).toBe(1);
            expect(engine.rowCount).toBe(100000);
            expect(engine.columnCount).toBe(50);
        });

        it('recalculates volatile functions at every change', () => {
            let hour = 9;
            const engine = new SpreadsheetEngine({ data: [['=HOUR()']], functions: { HOUR: { evaluate: () => hour, volatile: true } } });
            expect(engine.getValue('A1')).toBe(9);
            hour = 10;
            engine.setCell('B1', 1);
            expect(engine.getValue('A1')).toBe(10);
        });

        it('never changes the given data and shares unchanged rows', () => {
            const data = [[1, 2], [3]];
            const engine = new SpreadsheetEngine({ data });
            engine.setCell('A1', 9);
            expect(data[0][0]).toBe(1);
            expect(engine.data).not.toBe(data);
            expect(engine.data[1]).toBe(data[1]);
            expect(engine.data[0]).toEqual([9, 2]);
            engine.setCell('C4', 'x');
            expect(engine.data[3]).toEqual([null, null, 'x']);
            expect(engine.version).toBeGreaterThan(1);
        });
    });

    describe('rewriting', () => {
        it('shifts relative references when copying', () => {
            expect(shiftFormula('=A1+$B$2+C$3+$D4', 1, 1)).toBe('=B2+$B$2+D$3+$D5');
            expect(shiftFormula('=SUM(A1:B2)*A:A+1:1', 2, 1)).toBe('=SUM(B3:C4)*B:B+3:3');
            expect(shiftFormula('=A1', -1, 0)).toBe('=#REF!');
            expect(shiftFormula('="A1"&A1', 1, 0)).toBe('="A1"&A2');
        });

        it('rewrites references when rows are inserted and deleted', () => {
            const engine = new SpreadsheetEngine({ data: [[1], [2], [3], ['=SUM(A1:A3)', '=A2*10', '=$A$3']] });
            engine.insertRows(1, 2);
            expect(engine.getCell('A6')).toBe('=SUM(A1:A5)');
            expect(engine.getCell('B6')).toBe('=A4*10');
            expect(engine.getCell('C6')).toBe('=$A$5');
            expect(engine.getValue('A6')).toBe(6);
            engine.deleteRows(3, 1);
            expect(engine.getCell('B5')).toBe('=#REF!*10');
            expect(engine.getValue('B5')).toBe(err('#REF!'));
            expect(engine.getCell('A5')).toBe('=SUM(A1:A4)');
            expect(engine.getValue('A5')).toBe(4);
            engine.deleteRows(0, 4);
            expect(engine.getCell('A1')).toBe('=SUM(#REF!)');
        });

        it('rewrites references when columns are inserted and deleted', () => {
            const engine = new SpreadsheetEngine({ data: [[1, 2, 3, '=SUM(A1:C1)', '=B1', '=SUM(1:1)']] });
            engine.insertColumns(1, 1);
            expect(engine.getCell('E1')).toBe('=SUM(A1:D1)');
            expect(engine.getCell('F1')).toBe('=C1');
            expect(engine.getCell('B1')).toBeNull();
            engine.deleteColumns(2, 1);
            expect(engine.getCell('E1')).toBe('=#REF!');
            expect(engine.getCell('D1')).toBe('=SUM(A1:C1)');
            expect(engine.getValue('D1')).toBe(4);
        });

        it('moves cells and the references to them, like cut and paste', () => {
            const engine = new SpreadsheetEngine({ data: [[1, '=A1*2'], [5, '=A2'], ['=SUM(A1:A2)']] });
            engine.moveRange({ top: 0, left: 0, bottom: 1, right: 0 }, 0, 3);
            expect(engine.getCell('A1')).toBeNull();
            expect(engine.getCell('D1')).toBe(1);
            expect(engine.getCell('B1')).toBe('=D1*2');
            expect(engine.getCell('A3')).toBe('=SUM(D1:D2)');
            expect(engine.getValue('A3')).toBe(6);
            engine.moveRange({ top: 0, left: 1, bottom: 0, right: 1 }, 1, 1);
            expect(engine.getCell('B2')).toBe('=D1*2');
            expect(engine.getCell('B1')).toBeNull();
        });

        it('makes references to overwritten cells #REF! when moving', () => {
            const engine = new SpreadsheetEngine({ data: [[1, 2, '=B1']] });
            engine.moveRange({ top: 0, left: 0, bottom: 0, right: 0 }, 0, 1);
            expect(engine.getCell('C1')).toBe('=#REF!');
            expect(engine.getCell('B1')).toBe(1);
        });
    });

    describe('locale', () => {
        it('picks the separators of the locale', () => {
            expect(formulaSyntax('en-US')).toEqual({ argumentSeparator: ',', decimalSeparator: '.' });
            expect(formulaSyntax('fr-FR')).toEqual({ argumentSeparator: ';', decimalSeparator: ',' });
            expect(formulaSyntax('fr-FR', ',')).toEqual({ argumentSeparator: ',', decimalSeparator: '.' });
            expect(formulaSyntax('en-US', ';')).toEqual({ argumentSeparator: ';', decimalSeparator: '.' });
        });

        it('localizes formulas and reads them back', () => {
            const fr = formulaSyntax('fr-FR');
            expect(localizeFormula('=ROUND(A1*1.5,2)&"1,5"', fr)).toBe('=ROUND(A1*1,5;2)&"1,5"');
            expect(canonicalizeFormula('=round(a1*1,5;2)&"1;5"', fr)).toBe('=ROUND(A1*1.5,2)&"1;5"');
            expect(canonicalizeFormula('=sum(b2:c3)+true')).toBe('=SUM(B2:C3)+TRUE');
        });

        it('reads numbers of the locale', () => {
            expect(parseLocaleNumber('1 234,5', 'fr-FR')).toBe(1234.5);
            expect(parseLocaleNumber('1\u202f234,5', 'fr-FR')).toBe(1234.5);
            expect(parseLocaleNumber('1,234.5', 'en-US')).toBe(1234.5);
            expect(parseLocaleNumber('1.234,5', 'de-DE')).toBe(1234.5);
            expect(parseLocaleNumber('1,5', 'en-US')).toBeUndefined();
            expect(parseLocaleNumber('-,5', 'fr-FR')).toBe(-0.5);
            expect(parseLocaleNumber('\u0661\u0662\u0663', 'ar')).toBe(123);
            expect(parseLocaleNumber('abc', 'en-US')).toBeUndefined();
        });

        it('reads typed input', () => {
            expect(parseSpreadsheetInput('12%', 'en-US')).toEqual({ value: 0.12, format: 'percent' });
            expect(parseSpreadsheetInput('12,5 %', 'fr-FR')).toEqual({ value: 0.125, format: 'percent' });
            expect(parseSpreadsheetInput('1 234,5', 'fr-FR')).toEqual({ value: 1234.5 });
            expect(parseSpreadsheetInput('true', 'en-US')).toEqual({ value: true });
            expect(parseSpreadsheetInput("'123", 'en-US')).toEqual({ value: '123' });
            expect(parseSpreadsheetInput('', 'en-US')).toEqual({ value: null });
            expect(parseSpreadsheetInput('hello', 'en-US')).toEqual({ value: 'hello' });
            expect(parseSpreadsheetInput('=somme(a1;2)', 'fr-FR', formulaSyntax('fr-FR'))).toEqual({ value: '=SOMME(A1,2)' });
            expect(parseSpreadsheetInput('2026-12-10', 'en-US')).toMatchObject({ date: { year: 2026, month: 12, day: 10 }, format: 'date' });
            expect(parseSpreadsheetInput('10/12/2026', 'fr-FR')).toMatchObject({ date: { year: 2026, month: 12, day: 10 }, format: 'date' });
            expect(parseSpreadsheetInput('12/10/2026', 'en-US')).toMatchObject({ date: { year: 2026, month: 12, day: 10 } });
            expect(parseSpreadsheetInput('10.12.26 14:30', 'de-DE')).toMatchObject({ date: { year: 2026, month: 12, day: 10, hour: 14, minute: 30 }, format: 'datetime' });
            expect(parseSpreadsheetInput('31/02/2026', 'fr-FR')).toEqual({ value: '31/02/2026' });
        });

        it('keeps the apostrophe of a text that would be read as a formula', () => {
            expect(parseSpreadsheetInput("'=1+1", 'en-US')).toEqual({ value: "'=1+1" });
            expect(parseSpreadsheetInput("''x", 'en-US')).toEqual({ value: "''x" });
            expect(parseSpreadsheetInput("'x", 'en-US')).toEqual({ value: 'x' });
            const engine = new SpreadsheetEngine({ data: [["'=1+1", "''x", "'s-Hertogenbosch", '=A1&"!"', '=LEN(A1)']] });
            expect(engine.getValue('A1')).toBe('=1+1');
            expect(engine.getValue('B1')).toBe("'x");
            expect(engine.getValue('C1')).toBe("'s-Hertogenbosch");
            expect(engine.getValue('D1')).toBe('=1+1!');
            expect(engine.getValue('E1')).toBe(4);
        });
    });

    describe('property check', () => {
        it('matches hand-computed sums, products and averages of random sheets', () => {
            let seed = 42;
            const random = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
            for (let round = 0; round < 25; round++) {
                const rows = 2 + Math.floor(random() * 20);
                const cols = 1 + Math.floor(random() * 6);
                const data: (number | string | null)[][] = [];
                let sum = 0;
                let count = 0;
                let max = -Infinity;
                for (let r = 0; r < rows; r++) {
                    const line: (number | string | null)[] = [];
                    for (let c = 0; c < cols; c++) {
                        const kind = random();
                        if (kind < 0.7) {
                            const value = Math.round((random() * 200 - 100) * 100) / 100;
                            line.push(value);
                            sum += value;
                            count++;
                            max = Math.max(max, value);
                        } else line.push(kind < 0.85 ? 'text' : null);
                    }
                    data.push(line);
                }
                const last = `${columnLetters(cols - 1)}${rows}`;
                data.push([`=SUM(A1:${last})`, `=COUNT(A1:${last})`, `=MAX(A1:${last})`, `=ROUND(AVERAGE(A1:${last}),6)`, `=SUM(A1:${last})*2-SUM(A1:${last})`]);
                const engine = new SpreadsheetEngine({ data });
                expect(engine.getValue(rows, 0)).toBeCloseTo(sum, 6);
                expect(engine.getValue(rows, 1)).toBe(count);
                if (count) {
                    expect(engine.getValue(rows, 2)).toBe(max);
                    expect(engine.getValue(rows, 3)).toBeCloseTo(sum / count, 5);
                }
                expect(engine.getValue(rows, 4)).toBeCloseTo(sum, 6);
            }
        });
    });
});
