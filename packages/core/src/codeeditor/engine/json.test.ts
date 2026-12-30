import { codeEditorJsonDiagnostics, formatCodeEditorJson, jsonCompletion } from './json';
import type { CodeEditorJsonSchema } from '@exhaustive-ui/core/types/codeeditor';

const problems = (text: string, schema?: CodeEditorJsonSchema) => codeEditorJsonDiagnostics(text, schema).map((problem) => `${problem.line}:${problem.column} ${problem.severity} ${problem.message}`);

const SCHEMA: CodeEditorJsonSchema = {
    type: 'object',
    required: ['name'],
    additionalProperties: false,
    properties: {
        name: { type: 'string', minLength: 2, maxLength: 5, description: 'Name of the hook' },
        url: { type: 'string', pattern: '^https://' },
        events: { type: 'array', items: { type: 'string', enum: ['paid', 'created'] } },
        enabled: { type: 'boolean' },
        level: { type: ['integer', 'null'], minimum: 1, maximum: 3 },
        retry: { type: 'object', properties: { timeoutMs: { type: 'number' }, backoff: { enum: ['fixed', 'exponential'] } } },
        headers: { type: 'object', additionalProperties: { type: 'string' } }
    }
};

describe('CodeEditor JSON', () => {
    describe('Syntax', () => {
        it('should accept valid texts and an empty text', () => {
            for (const text of ['', '  \n', '{}', '[]', '1', '"a"', 'null', '{"a": [1, -2.5e3, true, null, {"b": "\\u00e9\\n"}]}', '[[], {}, ""]']) {
                expect(problems(text)).toEqual([]);
            }
        });

        it('should agree with JSON.parse on what is valid', () => {
            const samples = [
                '{',
                '}',
                '[1,]',
                '{"a":1,}',
                '{"a" 1}',
                '{a:1}',
                "{'a':1}",
                '01',
                '1.',
                '+1',
                '.5',
                '"a',
                '"\\x"',
                '"\t"',
                '[1 2]',
                '{"a":}',
                '{"a":1}}',
                '[1]]',
                '{]',
                '[}',
                'tru',
                '{"a":1 "b":2}',
                '[,1]',
                '{,}',
                '{"a"}',
                ':',
                ',',
                '1 2',
                '{"a":[1}',
                '[{"a":1]',
                '/* c */ 1',
                'NaN',
                '-'
            ];
            for (const text of samples) {
                expect(() => JSON.parse(text), text).toThrow();
                expect(problems(text).length, text).toBeGreaterThan(0);
            }
        });

        it('should report a missing comma once, at the next member', () => {
            expect(problems('{\n  "enabled": true\n  "retry": {\n    "a": 5\n  }\n}')).toEqual(['3:3 error A comma is missing here']);
            expect(problems('[1 2]')).toEqual(['1:4 error A comma is missing here']);
        });

        it('should go on after an error', () => {
            expect(problems('{\n"a" 1,\n"b":,\n"c": tru,\n"d": 1,\n}')).toEqual(['2:5 error A colon is missing after the property name', '3:5 error A value is expected', '4:6 error A value is expected', '5:7 error This comma is not needed']);
        });

        it('should report the opening of what is not closed', () => {
            expect(problems('{\n  "a": [1, 2\n}')).toEqual(['2:8 error "[" is not closed']);
            expect(problems('{"a": 1')).toEqual(['1:1 error "{" is not closed']);
            expect(problems('{"a": "b\n}')).toEqual(['1:7 error """ is not closed']);
        });

        it('should report keys without quotation marks, texts after the end and invalid characters', () => {
            expect(problems('{a: 1}')).toEqual(['1:2 error A property name in double quotes is expected']);
            expect(problems('{} x')).toEqual(['1:4 error Unexpected text after the end']);
            expect(problems('"\\x"')).toEqual(['1:1 error This text contains an invalid character']);
        });

        it('should warn about a property defined twice', () => {
            expect(problems('{"a": 1, "a": 2}')).toEqual(['1:10 warning The property "a" is defined twice']);
        });

        it('should accept valid values nested very deep, and still report a bracket that is missing there', () => {
            const deep = (levels: number) => '[{"a":'.repeat(levels) + '1' + '}]'.repeat(levels);
            expect(problems(deep(300))).toEqual([]);
            expect(problems(deep(5000))).toEqual([]);
            expect(problems(`[${'['.repeat(600)}${']'.repeat(600)}, 1 2]`)).toEqual([expect.stringContaining('A comma is missing here')]);
            expect(problems('['.repeat(600) + ']'.repeat(599))[0]).toContain('"[" is not closed');
            expect(problems('['.repeat(600) + '}' + ']'.repeat(600))).toEqual([expect.stringContaining('not expected here')]);
        });

        it('should format a text with many empty lines at once', () => {
            const start = performance.now();
            expect(formatCodeEditorJson(`{"a":1${'\n'.repeat(200000)}}`)).toBe('{\n  "a": 1\n}');
            expect(performance.now() - start).toBeLessThan(1000);
            expect(formatCodeEditorJson('[]\n  ')).toBe('[]\n');
            expect(formatCodeEditorJson('\n[]')).toBe('[]');
        });

        it('should survive a very deep text', () => {
            expect(() => problems('['.repeat(100000))).not.toThrow();
        });

        it('should use the given texts', () => {
            expect(codeEditorJsonDiagnostics('[1 2]', null, { labels: { jsonComma: 'Il manque une virgule' } })[0].message).toBe('Il manque une virgule');
        });
    });

    describe('Schema', () => {
        it('should accept a valid value', () => {
            expect(problems('{"name": "hook", "url": "https://a.b", "events": ["paid"], "enabled": true, "level": null, "retry": {"timeoutMs": 1.5, "other": 1}, "headers": {"X": "1"}}', SCHEMA)).toEqual([]);
        });

        it('should check the types', () => {
            expect(problems('{"name": 12, "level": 1.5, "retry": {"timeoutMs": "3000"}, "headers": {"X": 1}}', SCHEMA)).toEqual([
                '1:10 warning "name" must be text',
                '1:23 warning "level" must have one of these types: integer, null',
                '1:51 warning "timeoutMs" must be a number',
                '1:77 warning "X" must be text'
            ]);
            expect(problems('[]', SCHEMA)).toEqual(['1:1 warning "JSON" must be an object']);
            const one = (type: any, text: string) => problems(text, { type })[0];
            expect(one('integer', '1.5')).toContain('whole number');
            expect(one('boolean', '1')).toContain('true or false');
            expect(one('array', '1')).toContain('a list');
            expect(one('null', '1')).toContain('null');
            expect(one('integer', '2.0')).toBeUndefined();
        });

        it('should check required, additional and enumerated values', () => {
            expect(problems('{"other": 1, "events": ["paid", "sent"]}', SCHEMA)).toEqual([
                '1:1 warning The property "name" is missing',
                '1:2 warning The property "other" is not allowed',
                '1:33 warning "events[1]" must be one of these values: "paid", "created"'
            ]);
            expect(problems('{"b": 2, "a": 1}', { enum: [{ a: 1, b: 2 }] })).toEqual([]);
        });

        it('should check the limits of numbers and texts', () => {
            expect(problems('{"name": "a", "level": 0}', SCHEMA)).toEqual(['1:10 warning "name" must have at least 2 characters', '1:24 warning "level" must be at least 1']);
            expect(problems('{"name": "abcdef", "level": 4, "url": "http://a"}', SCHEMA)).toEqual([
                '1:10 warning "name" must have at most 5 characters',
                '1:29 warning "level" must be at most 3',
                '1:39 warning "url" does not have the expected format'
            ]);
            // an emoji is one character
            expect(problems('"👍"', { maxLength: 1 })).toEqual([]);
        });

        it('should ignore the other keywords and an invalid pattern', () => {
            expect(problems('5', { oneOf: [{ type: 'string' }], const: 4, exclusiveMinimum: 9 })).toEqual([]);
            expect(problems('"a"', { pattern: '(' })).toEqual([]);
        });

        it('should not take the members of Object for properties of the schema', () => {
            expect(problems('{"constructor": 1, "toString": 2}', { properties: {} })).toEqual([]);
        });
    });

    describe('Format', () => {
        it('should indent and keep the values as they are written', () => {
            expect(formatCodeEditorJson('{"b":1.0,"a":[1,{}],"n":12345678901234567890,"e":[],"s":"\\u00e9 , : {"}')).toBe('{\n  "b": 1.0,\n  "a": [\n    1,\n    {}\n  ],\n  "n": 12345678901234567890,\n  "e": [],\n  "s": "\\u00e9 , : {"\n}');
            expect(formatCodeEditorJson('[1]\n', 4)).toBe('[\n    1\n]\n');
        });

        it('should be stable, and give up on an invalid text', () => {
            const formatted = formatCodeEditorJson('{"a":[{"b":1}]}')!;
            expect(formatCodeEditorJson(formatted)).toBe(formatted);
            expect(formatted).toBe(JSON.stringify({ a: [{ b: 1 }] }, null, 2));
            expect(formatCodeEditorJson('{"a" 1}')).toBeNull();
            expect(formatCodeEditorJson('')).toBeNull();
        });
    });

    describe('Completion', () => {
        /** Completes at the | of the text. */
        const complete = (text: string) => {
            const position = text.indexOf('|');
            const result = jsonCompletion(text.replaceAll('|', ''), position, SCHEMA);
            return result && { ...result, labels: result.options.map((option) => option.label) };
        };

        it('should propose the properties that are not there yet', () => {
            const result = complete('{ "name": "a", "e|", "url": "" }')!;
            expect(result.labels).toEqual(['"events"', '"enabled"', '"level"', '"retry"', '"headers"']);
            expect(result).toMatchObject({ from: 15, to: 18 });
            expect(result.options[0]).toMatchObject({ detail: 'string[]', insert: '"events": ' });
            expect(complete('{ | }')!.options[0]).toMatchObject({ label: '"name"', detail: 'string', info: 'Name of the hook', boost: 1 });
        });

        it('should not add a colon that is already there', () => {
            expect(complete('{ "ev|": [] }')!.options.find((option) => option.label === '"events"')!.insert).toBe('"events"');
        });

        it('should replace only what is before the caret in an unclosed text', () => {
            expect(complete('{ "ev| }')).toMatchObject({ from: 2, to: 5 });
            expect(complete('{ ev| }')).toMatchObject({ from: 2, to: 4 });
        });

        it('should propose the properties of a nested object and the allowed values', () => {
            expect(complete('{ "retry": { "| } }')!.labels).toEqual(['"timeoutMs"', '"backoff"']);
            expect(complete('{ "retry": { "backoff": | } }')!.labels).toEqual(['"fixed"', '"exponential"']);
            expect(complete('{ "events": ["paid", "|"] }')!.labels).toEqual(['"paid"', '"created"']);
            expect(complete('{ "enabled": t| }')!.labels).toEqual(['true', 'false']);
            expect(complete('{ "level": | }')!.labels).toEqual(['null']);
        });

        it('should propose nothing elsewhere', () => {
            for (const text of ['|', '{ "name" | }', '{ "name": "a" | }', '{ "name": "|" }', '{ "headers": { "| } }', '{ "unknown": { "| } }', '{} |']) {
                expect(complete(text), text).toBeNull();
            }
            expect(jsonCompletion('{ }', 2, null)).toBeNull();
        });
    });
});
