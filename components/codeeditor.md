# Angular Code Editor Component

CodeEditor edits JSON, SQL, TypeScript, HTML, CSS, Markdown or a language of your own in a form: syntax colors, completion from your data, a SQL or a JSON schema, problems listed under the code, search and replace, formatting, and an AI assistant whose proposals are reviewed line by line before they are applied. It is built on CodeMirror 6, loaded only when an editor is shown.

## Basic

The value is a string, bound with [(value)] or with a form directive, and language is json by default. JSON is checked while you type: remove a comma to see the error in the margin, under the code and in the list of problems, where a click goes to it. The Tab key indents. To leave the editor with the keyboard, press Escape , then Tab : the status bar says so. Set tabBehavior to focus when Tab should move to the next control instead.

```typescript
import { Component, signal } from '@angular/core';
import { CodeEditorModule } from '@exhaustive-ui/core/codeeditor';

@Component({
    template: `
        <div class="card">
            <p-code-editor [(value)]="code" ariaLabel="Webhook settings" />
        </div>
    `,
    standalone: true,
    imports: [CodeEditorModule]
})
export class CodeeditorBasicDemo {
    code = signal(`{
  "name": "Order webhook",
  "url": "https://api.example.com/hooks/orders",
  "events": ["order.created", "order.paid"],
  "enabled": true,
  "retry": { "attempts": 3, "timeoutMs": 5000 }
}`);
}
```

## Form Field and Validation

CodeEditor is a form control: it works with ngModel , reactive forms and Signal Forms, and in a FormField , which gives it its label, hint and error message. The problems shown in the editor do not make the control invalid by themselves, so that the form keeps the last word: codeEditorJsonDiagnostics runs the same JSON checks in a validator, with the same schema if you give one.

```typescript
import { Component, inject } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { MessageService } from '@exhaustive-ui/core/api';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { CodeEditorModule, codeEditorJsonDiagnostics } from '@exhaustive-ui/core/codeeditor';
import { FormFieldModule } from '@exhaustive-ui/core/formfield';
import { ToastModule } from '@exhaustive-ui/core/toast';

/** A validator of the form with the same checks as the editor. */
function json(control: AbstractControl<string>): ValidationErrors | null {
    return codeEditorJsonDiagnostics(control.value).length ? { json: true } : null;
}

@Component({
    template: `
        <p-toast />
        <div class="card">
            <form [formGroup]="form" (ngSubmit)="save()" class="flex flex-col gap-4">
                <p-form-field label="Default filters" hint="A JSON object, applied when the page opens." [errorMessages]="{ required: 'The filters are required.', json: 'Fix the errors of the JSON first.' }" class="w-full">
                    <p-code-editor formControlName="filters" [toolbar]="['format', 'copy']" />
                </p-form-field>
                <button pButton type="submit" severity="secondary" class="self-start"><span pButtonLabel>Save</span></button>
            </form>
        </div>
    `,
    standalone: true,
    imports: [ReactiveFormsModule, CodeEditorModule, FormFieldModule, ButtonModule, ToastModule],
    providers: [MessageService]
})
export class CodeeditorFormDemo {
    private messageService = inject(MessageService);

    form = new FormGroup({
        filters: new FormControl('{\n  "status": "open",\n  "assignee": null\n}', { nonNullable: true, validators: [Validators.required, json] })
    });

    save() {
        this.form.markAllAsTouched();
        if (this.form.valid) {
            this.messageService.add({ severity: 'success', summary: 'Saved', detail: 'The filters are saved', life: 3000 });
        }
    }
}
```

## Languages

The built-in languages are json , sql , typescript , javascript , html , css , markdown and text . Give several to languages to offer them in the toolbar, and bind [(language)] to follow the choice. Each language is loaded when it is first shown. An entry of languages can also be a language of your own, with a name , a label and a load function that returns any CodeMirror language: a package such as @codemirror/lang-python , or a few lines like the email template here.

```typescript
import { Component, signal } from '@angular/core';
import { CodeEditorLanguage, CodeEditorModule } from '@exhaustive-ui/core/codeeditor';

/** A small language of our own: texts with {{ variables }} and {{# comments }}. */
const TEMPLATE: CodeEditorLanguage = {
    name: 'template',
    label: 'Email template',
    load: () =>
        import('@codemirror/language').then(({ StreamLanguage }) =>
            StreamLanguage.define({
                token(stream) {
                    if (stream.match(/^\{\{#.*?\}\}/)) {
                        return 'comment';
                    }
                    if (stream.match(/^\{\{.*?\}\}/)) {
                        return 'keyword';
                    }
                    stream.next();
                    return null;
                }
            })
        )
};

const SAMPLES: Record<string, string> = {
    json: '{\n  "theme": "dark",\n  "density": 2\n}',
    sql: "SELECT id, email\nFROM customers\nWHERE country = 'FR'\nORDER BY created_at DESC;",
    typescript: 'export function total(lines: Line[]): number {\n  // Taxes are included\n  return lines.reduce((sum, line) => sum + line.price * line.quantity, 0);\n}',
    html: '<article class="card">\n  <h2>Order 1042</h2>\n  <p>Thank you!</p>\n</article>',
    css: '.card {\n  padding: 1rem;\n  border-radius: 12px;\n}',
    markdown: '# Release notes\n\n- **Orders:** export to Excel\n- Faster search',
    template: 'Hello {{ customer.firstName }},\n\nYour order {{ order.number }} is on its way.\n{{# The carrier adds the tracking link }}\nThe team',
    text: 'Any text, without colors.'
};

@Component({
    template: `
        <div class="card">
            <p-code-editor [(language)]="language" [languages]="languages" [value]="samples[language()]" (onChange)="samples[language()] = $event.value" minHeight="11rem" ariaLabel="Sample" />
        </div>
    `,
    standalone: true,
    imports: [CodeEditorModule]
})
export class CodeeditorLanguagesDemo {
    languages = ['json', 'sql', 'typescript', 'html', 'css', 'markdown', TEMPLATE, 'text'];

    language = signal('typescript');

    samples = SAMPLES;
}
```

## Completion

completions adds entries to those of the language: a list, or a function called while the user types and with Ctrl+Space . The function receives the text before the caret, the word being typed, and an AbortSignal to pass to fetch ; it can return a Promise. An entry has a label , and optionally a detail shown at its end, a longer info , and the text to insert . Type cus or order. in this expression.

```typescript
import { Component, signal } from '@angular/core';
import { CodeEditorCompletionContext, CodeEditorModule } from '@exhaustive-ui/core/codeeditor';

const FIELDS: Record<string, string[]> = {
    customer: ['firstName', 'lastName', 'email', 'country'],
    order: ['number', 'total', 'currency', 'createdAt']
};

@Component({
    template: `
        <div class="card">
            <p-code-editor [(value)]="code" language="javascript" [completions]="completions" ariaLabel="Discount rule" minHeight="8rem" />
        </div>
    `,
    standalone: true,
    imports: [CodeEditorModule]
})
export class CodeeditorCompletionDemo {
    code = signal('// A discount for the large orders\nif (order.total > 500) {\n  applyDiscount(10);\n}\n');

    completions = async ({ before }: CodeEditorCompletionContext) => {
        // here from memory; a real function can call a server with the signal of the context
        const [, object] = /(\w+)\.\w*$/.exec(before) ?? [];
        if (object) {
            return (FIELDS[object] ?? []).map((label) => ({ label, detail: object, type: 'property' as const }));
        }
        return [
            ...Object.keys(FIELDS).map((label) => ({ label, detail: 'object', info: `The ${label} of the rule` })),
            { label: 'applyDiscount', detail: 'percent', insert: 'applyDiscount(10)', info: 'Lowers the total of the order by a percentage.' }
        ];
    };
}
```

## SQL Schema

sqlSchema describes the tables and their columns, by name or with a type and a description. The editor completes the tables, the columns after a table name and a dot, also through an alias, and the keywords. Add a line and type AND o. to see the columns of the orders.

```typescript
import { Component, signal } from '@angular/core';
import { CodeEditorModule, CodeEditorSqlSchema } from '@exhaustive-ui/core/codeeditor';

@Component({
    template: `
        <div class="card">
            <p-code-editor [(value)]="query" language="sql" [sqlSchema]="schema" ariaLabel="Query" minHeight="10rem" />
        </div>
    `,
    standalone: true,
    imports: [CodeEditorModule]
})
export class CodeeditorSqlDemo {
    query = signal(`SELECT c.name, SUM(o.total) AS revenue
FROM orders o
JOIN customers c ON c.id = o.customer_id
WHERE o.status = 'paid'
GROUP BY c.name
ORDER BY revenue DESC
LIMIT 10;`);

    schema: CodeEditorSqlSchema = {
        customers: ['id', 'name', 'email', { name: 'country', type: 'char(2)', description: 'ISO code of the country' }],
        orders: ['id', 'customer_id', { name: 'status', type: 'text', description: 'draft, paid or cancelled' }, { name: 'total', type: 'numeric' }, { name: 'created_at', type: 'timestamp' }]
    };
}
```

## JSON Schema

With jsonSchema , the editor completes the names and the values of the properties, with their type and description, and shows what does not follow the schema as warnings. Here timeoutMs is too small and mode is not one of its values; press Ctrl+Space inside the quotes of the mode, or a quote on a new line, to see the choices. The keywords read are type , required , enum , properties , items , additionalProperties , minimum , maximum , minLength , maxLength , pattern and, in the completion list, description . The others are ignored, in particular $ref , oneOf , anyOf , allOf , not , const , format , patternProperties , exclusiveMinimum , exclusiveMaximum , multipleOf , minItems , maxItems and uniqueItems : for a schema that needs them, run a full validator in validator . pattern is run as a JavaScript regular expression on what the user types, without a time limit: some expressions, such as ^(a+)+$ , can block the page. Use schemas that you wrote or trust, not ones sent by other users.

```typescript
import { Component, signal } from '@angular/core';
import { CodeEditorJsonSchema, CodeEditorModule } from '@exhaustive-ui/core/codeeditor';

@Component({
    template: `
        <div class="card">
            <p-code-editor [(value)]="code" [jsonSchema]="schema" ariaLabel="Payment settings" />
        </div>
    `,
    standalone: true,
    imports: [CodeEditorModule]
})
export class CodeeditorJsonschemaDemo {
    code = signal(`{
  "mode": "sandbox",
  "currency": "EUR",
  "retry": {
    "timeoutMs": 50
  }
}`);

    schema: CodeEditorJsonSchema = {
        type: 'object',
        required: ['mode', 'currency'],
        additionalProperties: false,
        properties: {
            mode: { type: 'string', enum: ['test', 'live'], description: 'Environment of the payments' },
            currency: { type: 'string', pattern: '^[A-Z]{3}$', description: 'ISO code, such as EUR' },
            methods: { type: 'array', items: { type: 'string', enum: ['card', 'transfer', 'wallet'] }, description: 'Accepted payment methods' },
            retry: {
                type: 'object',
                description: 'What happens when the bank does not answer',
                properties: {
                    attempts: { type: 'integer', minimum: 0, maximum: 5 },
                    timeoutMs: { type: 'integer', minimum: 100, maximum: 30000 }
                }
            }
        }
    };
}
```

## Problems and Validator

validator checks the code after a pause in typing and returns its problems, at once or in a Promise: a rule of your own, a linter, or the parser of your server. The place of a problem is a line and a column , or offsets with from and to . When the code changes during a check, the signal is aborted and the late answer is dropped. diagnostics shows a list you already have, such as the errors of the last run. F8 and Shift+F8 move to the next and the previous problem and read it to screen readers. onDiagnosticsChange gives all the problems, from every source.

```typescript
import { Component, signal } from '@angular/core';
import { CodeEditorDiagnostic, CodeEditorModule, CodeEditorProblem, CodeEditorValidatorContext } from '@exhaustive-ui/core/codeeditor';

@Component({
    template: `
        <div class="card">
            <p-code-editor [(value)]="query" language="sql" [validator]="validate" (onDiagnosticsChange)="problems.set($event)" ariaLabel="Report query" />
            <p class="mt-3 mb-0">The report {{ errors() ? 'cannot run yet' : 'is ready to run' }}.</p>
        </div>
    `,
    standalone: true,
    imports: [CodeEditorModule]
})
export class CodeeditorDiagnosticsDemo {
    query = signal(`SELECT *
FROM invoices
WHERE amount > 100;

DELETE FROM invoices;`);

    problems = signal<CodeEditorProblem[]>([]);

    errors() {
        return this.problems().some((problem) => problem.severity === 'error');
    }

    /** Stands for a call to the server: fetch('/api/check', { method: 'POST', body: code, signal }). */
    validate = async (code: string, { signal }: CodeEditorValidatorContext): Promise<CodeEditorDiagnostic[]> => {
        await new Promise((resolve) => setTimeout(resolve, 300));
        if (signal.aborted) {
            return [];
        }
        const problems: CodeEditorDiagnostic[] = [];
        for (const match of code.matchAll(/\b(delete|update|drop|insert)\b/gi)) {
            problems.push({ from: match.index, to: match.index + match[0].length, message: 'A report can only read the data', source: 'reports' });
        }
        for (const match of code.matchAll(/select\s+(\*)/gi)) {
            const from = match.index + match[0].length - 1;
            problems.push({ from, to: from + 1, severity: 'warning', message: 'Name the columns: the report breaks when the table changes', source: 'reports' });
        }
        return problems;
    };
}
```

## Formatting

Format , or Shift+Alt+F , indents JSON with tabSize spaces, as a single step of the undo history. JSON with an error is left as it is, and the status bar says why. For another language, give a formatter function, which can be asynchronous and load a formatter such as Prettier on demand; without one, the button is not shown.

```typescript
import { Component, signal } from '@angular/core';
import { CodeEditorModule } from '@exhaustive-ui/core/codeeditor';

@Component({
    template: `
        <div class="card flex flex-col gap-4">
            <p-code-editor [(value)]="json" [tabSize]="4" ariaLabel="JSON to format" />
            <p-code-editor [(value)]="css" language="css" [formatter]="formatCss" ariaLabel="CSS to format" />
        </div>
    `,
    standalone: true,
    imports: [CodeEditorModule]
})
export class CodeeditorFormattingDemo {
    json = signal('{"id":1042,"customer":{"name":"Ada","tags":["vip","eu"]},"paid":true}');

    css = signal('.card{padding:1rem;color:navy}\n.card h2{margin:0}');

    /** A short formatter for the demo: one declaration per line. */
    formatCss = (code: string, { tabSize }: { tabSize: number }) =>
        code
            .replace(/\s+/g, ' ')
            .replace(/\s*\{\s*/g, ' {\n')
            .replace(/\s*;\s*/g, ';\n')
            .replace(/;?\s*\}\s*/g, ';\n}\n')
            .split('\n')
            .map((line) => (/[{}]/.test(line) || !line ? line : ' '.repeat(tabSize) + line.replace(/:\s*/, ': ')))
            .join('\n')
            .trimEnd();
}
```

## AI Assistant

Ask AI sends the selected code, or the whole code when nothing is selected, with the language and what the user asks for. The answer never changes the code by itself: it is shown as removed and added lines, the code cannot be edited meanwhile, and only Apply writes it, as a single step that Ctrl+Z undoes. Stop cancels a request, and Discard or Escape drops the proposal. onAIApply and onAIDiscard tell what was decided. When the control is disabled, becomes read-only or receives another value meanwhile, the request is dropped or the proposal discarded. Answer with the new code only. A single Markdown fence around it is removed, with the sentences before and after it, except in Markdown, where fences are part of the text. An empty text is a proposal to delete the code, reviewed like any other; when the model has nothing to propose, return null , an observable without a value, or the code as it was, and the bar says that no change is suggested. ExhaustiveUI calls no model: give an adapter to aiAssist , or one for the whole application with provideAIAssist , as in InlineAIAssist . Without an adapter the button is not shown. This demo answers offline: whatever you ask, it handles the missing customer.

```typescript
import { Component, signal } from '@angular/core';
import { fakeAIAssistAdapter } from '@exhaustive-ui/core/aiassist';
import { CodeEditorModule } from '@exhaustive-ui/core/codeeditor';

@Component({
    template: `
        <div class="card">
            <p-code-editor [(value)]="code" language="typescript" [aiAssist]="adapter" ariaLabel="Greeting function" />
        </div>
    `,
    standalone: true,
    imports: [CodeEditorModule]
})
export class CodeeditorAiDemo {
    code = signal(`import { findCustomer } from './customers';

export async function greeting(id: number) {
  const customer = await findCustomer(id);
  return 'Hello ' + customer.name;
}
`);

    adapter = fakeAIAssistAdapter({
        respond: ({ text }) => text.replace('greeting(id: number)', 'greeting(id: number): Promise<string>').replace("  return 'Hello ' + customer.name;", "  if (!customer) {\n    return 'Hello';\n  }\n  return `Hello ${customer.name}`;")
    });
}
```

## Search and Methods

Find , or Ctrl+F ( ⌘F on a Mac), opens the search bar with the selected text. Enter and Shift+Enter go through the matches, which are counted, with options for the case, whole words and regular expressions; the second line replaces one match or all of them. Escape returns to the code. Line breaks in the selected text are shown as \\n in the field. Regular expressions run in the page, a moment after the typing stops: one with nested repetitions, such as (a+)+$ , can block the tab of the person who typed it on a long line. The component has methods for your own buttons: openSearch , goTo , insertText , getSelection , format , undo , redo and focus .

```typescript
import { Component, signal, viewChild } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { CodeEditor, CodeEditorModule } from '@exhaustive-ui/core/codeeditor';

@Component({
    template: `
        <div class="card flex flex-col gap-3">
            <div class="flex flex-wrap gap-2">
                <button pButton severity="secondary" size="small" (click)="editor().openSearch()"><span pButtonLabel>Find</span></button>
                <button pButton severity="secondary" size="small" (click)="editor().goTo(5, 3)"><span pButtonLabel>Go to line 5</span></button>
                <button pButton severity="secondary" size="small" (click)="editor().insertText('/* checked */ ')"><span pButtonLabel>Insert a comment</span></button>
            </div>
            <p-code-editor [(value)]="code" language="css" ariaLabel="Style sheet" />
        </div>
    `,
    standalone: true,
    imports: [CodeEditorModule, ButtonModule]
})
export class CodeeditorSearchDemo {
    editor = viewChild.required(CodeEditor);

    code = signal(`.invoice {
  color: #1e293b;
  border: 1px solid #e2e8f0;
}
.invoice-title {
  color: #1e293b;
  font-weight: 600;
}
.invoice-total {
  color: #0f172a;
}`);
}
```

## Readonly and Disabled

With readonly , the code can be selected, searched, folded and copied but not changed; the controls that change it are hidden, and Tab moves to the next control. With disabled , the editor cannot receive the focus either.

```typescript
import { Component } from '@angular/core';
import { CodeEditorModule } from '@exhaustive-ui/core/codeeditor';

@Component({
    template: `
        <div class="card flex flex-col gap-4">
            <p-code-editor [value]="code" readonly language="html" ariaLabel="Snippet to copy" />
            <p-code-editor [value]="code" disabled language="html" ariaLabel="Disabled snippet" />
        </div>
    `,
    standalone: true,
    imports: [CodeEditorModule]
})
export class CodeeditorReadonlyDemo {
    code = '<script src="https://cdn.example.com/widget.js" defer></script>\n<div data-widget="booking" data-lang="en"></div>';
}
```

## Wrapping and Size

The editor takes the width of its container and grows with the code. minHeight and maxHeight bound the area of the code, which scrolls beyond; height sets the height of the whole component. The long lines scroll sideways, or wrap with [(wrap)] , which the toolbar toggles. size is small or large , variant is filled or outlined , and lineNumbers , foldable , highlightActiveLine , showToolbar , showStatusBar and showProblems turn off what a short field does not need.

```typescript
import { Component, signal } from '@angular/core';
import { CodeEditorModule } from '@exhaustive-ui/core/codeeditor';

@Component({
    template: `
        <div class="card flex flex-col gap-4">
            <p-code-editor [(value)]="prompt" language="markdown" [(wrap)]="wrap" maxHeight="10rem" ariaLabel="System prompt" />
            <p-code-editor
                [(value)]="expression"
                language="javascript"
                size="small"
                variant="filled"
                [showToolbar]="false"
                [showStatusBar]="false"
                [lineNumbers]="false"
                [foldable]="false"
                [highlightActiveLine]="false"
                minHeight="0"
                ariaLabel="Formula"
            />
            <p-code-editor [(value)]="expression" language="javascript" size="large" [toolbar]="['copy']" minHeight="0" ariaLabel="Large formula" />
        </div>
    `,
    standalone: true,
    imports: [CodeEditorModule]
})
export class CodeeditorSizeDemo {
    wrap = signal(true);

    prompt = signal(`# Role

You are the assistant of the support team. Answer the questions of the customers about their orders, in their language, in three sentences at most.

# Rules

- Never promise a delivery date: give the date of the carrier.
- When the customer asks for a refund, collect the order number and the reason, then hand over to a person of the team.
- If you do not know, say so.`);

    expression = signal('order.total * (1 + order.taxRate)');
}
```

## Toolbar

toolbar lists the controls to keep among language , format , find , wrap , ai and copy , and [showToolbar]="false" removes the bar. The toolbarStart and toolbarEnd templates add your own content; they receive the code, and locked , true while it cannot be changed. The class p-codeeditor-button gives a button the look of the others.

```typescript
import { Component, signal } from '@angular/core';
import { CodeEditorModule } from '@exhaustive-ui/core/codeeditor';

@Component({
    template: `
        <div class="card">
            <p-code-editor #editor [(value)]="code" language="sql" [toolbar]="['find', 'copy']" ariaLabel="Saved query" (onChange)="result.set('')">
                <ng-template #toolbarStart>
                    <span class="font-medium px-2">Active customers</span>
                </ng-template>
                <ng-template #toolbarEnd let-code let-locked="locked">
                    <button type="button" class="p-codeeditor-button p-codeeditor-button-primary" [disabled]="locked || !code.trim()" (click)="run(code)">Run</button>
                </ng-template>
            </p-code-editor>
            <p class="mt-3 mb-0" role="status">{{ result() }}</p>
        </div>
    `,
    standalone: true,
    imports: [CodeEditorModule]
})
export class CodeeditorToolbarDemo {
    code = signal('SELECT id, name\nFROM customers\nWHERE active = true;');

    result = signal('');

    run(code: string) {
        this.result.set(`The query of ${code.split('\n').length} lines returned 42 customers.`);
    }
}
```

## Right to Left

In a right-to-left page the toolbar, the bars, the problems and the status bar follow the page, and the arrow keys of the toolbar swap. The code itself always runs from left to right, with its line numbers on the left. The texts come from the Arabic translation of @exhaustive-ui/locale , here given to labels .

```typescript
import { Component, signal } from '@angular/core';
import { CodeEditorLabels, CodeEditorModule } from '@exhaustive-ui/core/codeeditor';
import { FormFieldModule } from '@exhaustive-ui/core/formfield';

@Component({
    template: `
        <div class="card" dir="rtl" lang="ar">
            <p-form-field label="إعدادات الإشعارات" hint="كائن JSON" class="w-full">
                <p-code-editor [(value)]="code" [languages]="['json', 'text']" locale="ar" [labels]="labels()" />
            </p-form-field>
        </div>
    `,
    standalone: true,
    imports: [CodeEditorModule, FormFieldModule]
})
export class CodeeditorRtlDemo {
    /** The Arabic texts of the editor, loaded with the page; an application usually sets the whole translation with provideExhaustive. */
    labels = signal<Partial<CodeEditorLabels> | undefined>(undefined);

    code = signal('{\n  "title": "طلب جديد",\n  "channels": ["email", "sms"]\n  "sound": false\n}');

    constructor() {
        import('@exhaustive-ui/locale/ar.json').then((file) => this.labels.set(file.default.ar.codeEditor as Partial<CodeEditorLabels>));
    }
}
```

## Theming

Every color comes from the design tokens of the component, in light and dark: those of the code are in syntax , the margin in gutter , the selection, the matches and the lines of an AI proposal in selection , search , added and removed . Change them for the whole application in your preset, or for one editor with dt , as here. In the four presets, every syntax color has a contrast of at least 4.5:1 on the background of the editor, on the active line and on the added and removed lines: keep that in your own palette. CodeMirror writes its styles with the nonce of the csp option of provideExhaustive . The extensions input takes any other CodeMirror extension.

```typescript
import { Component, signal } from '@angular/core';
import { CodeEditorModule } from '@exhaustive-ui/core/codeeditor';

@Component({
    template: `
        <div class="card">
            <p-code-editor [(value)]="code" language="typescript" [dt]="tokens" ariaLabel="Themed editor" />
        </div>
    `,
    standalone: true,
    imports: [CodeEditorModule]
})
export class CodeeditorThemingDemo {
    code = signal(`// The price of a line, taxes included
interface Line { label: string; price: number }

export const withTax = (line: Line, rate = 0.2) =>
  \`\${line.label}: \${(line.price * (1 + rate)).toFixed(2)}\`;`);

    tokens = {
        code: { fontSize: '0.875rem' },
        colorScheme: {
            light: { syntax: { keywordColor: '{orange.800}', stringColor: '{teal.800}', propertyColor: '{slate.700}', functionColor: '{blue.800}', typeColor: '{violet.800}' } },
            dark: { syntax: { keywordColor: '{orange.300}', stringColor: '{teal.300}', propertyColor: '{slate.200}', functionColor: '{blue.300}', typeColor: '{violet.300}' } }
        }
    };
}
```

## Accessibility

Screen Reader The code is a multiline textbox , named by its FormField, ariaLabel or ariaLabelledBy , with aria-required , aria-invalid and aria-readonly when they apply. Its description says how to leave it with the keyboard, also when the status bar is hidden. The toolbar has the toolbar role and is a single stop of the Tab key. Find and Ask AI have aria-expanded , Wrap lines has aria-pressed . The problems are a list of buttons that name their severity in words, not by color alone. The completion list is a listbox followed with aria-activedescendant . A polite live region announces the number of problems once the typing stops, the problem reached with F8, the number of matches, and that the code was formatted or copied, or a proposal is ready, applied or discarded. The lines of a proposal are del and ins elements with a minus or a plus sign in the margin. The caret does not blink when the user asks for reduced motion, and the marks remain visible in forced colors mode. Every text comes from the labels, or for the whole application from the codeEditor section of the translation .

## Pass Through Options

| Name | Type | Description |
|------|------|-------------|
| host | PassThroughOption<HTMLElement, I> | Used to pass attributes to the host's DOM element. |
| root | PassThroughOption<HTMLElement, I> | Used to pass attributes to the root's DOM element. |
| toolbar | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the toolbar. |
| languageSelect | PassThroughOption<HTMLSelectElement, I> | Used to pass attributes to the language select. |
| separator | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the separator that follows the language select. |
| button | PassThroughOption<HTMLButtonElement, I> | Used to pass attributes to the buttons of the toolbar, of the search bar, of the AI bar and of the status bar. |
| buttonIcon | PassThroughOption<SVGElement, I> | Used to pass attributes to the icons of the buttons. |
| searchBar | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the search and replace bar. |
| input | PassThroughOption<HTMLInputElement, I> | Used to pass attributes to the text fields of the search bar and of the AI bar. |
| matchCount | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the number of matches. |
| aiBar | PassThroughOption<HTMLElement, I> | Used to pass attributes to the AI bar. |
| aiPreview | PassThroughOption<HTMLPreElement, I> | Used to pass attributes to the code received so far while an AI proposal is being written. |
| editor | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the area that holds the code. It always reads from left to right. |
| plainText | PassThroughOption<HTMLElement, I> | Used to pass attributes to the plain text shown on the server and until the editor is loaded. |
| textarea | PassThroughOption<HTMLTextAreaElement, I> | Used to pass attributes to the textarea that replaces the editor when CodeMirror cannot be loaded. |
| loadError | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the message shown when CodeMirror cannot be loaded. |
| problems | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the problems panel. |
| problem | PassThroughOption<HTMLButtonElement, I> | Used to pass attributes to a problem. |
| problemIcon | PassThroughOption<SVGElement, I> | Used to pass attributes to the icon of a problem. |
| statusBar | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the status bar. |
| position | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the line and column of the caret. |
| status | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the last action of the status bar. |
| help | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the help about the Tab key. |

## Theming

### CSS Classes

| Class | Description |
|-------|-------------|
| p-codeeditor | Class name of the root element |
| p-codeeditor-toolbar | Class name of the toolbar element |
| p-codeeditor-select | Class name of the language select |
| p-codeeditor-separator | Class name of the separator element |
| p-codeeditor-button | Class name of a button |
| p-codeeditor-button-icon | Class name of the icon of a button |
| p-codeeditor-search | Class name of the search bar |
| p-codeeditor-ai | Class name of the AI bar |
| p-codeeditor-input | Class name of a text field |
| p-codeeditor-match-count | Class name of the number of matches |
| p-codeeditor-ai-preview | Class name of the code received while a proposal is being written |
| p-codeeditor-editor | Class name of the area that holds the code |
| p-codeeditor-plain | Class name of the plain text shown until the editor is loaded |
| p-codeeditor-textarea | Class name of the textarea that replaces the editor when it cannot be loaded |
| p-codeeditor-load-error | Class name of the message shown when the editor cannot be loaded |
| p-codeeditor-problems | Class name of the problems panel |
| p-codeeditor-problem | Class name of a problem |
| p-codeeditor-problem-icon | Class name of the icon of a problem |
| p-codeeditor-status-bar | Class name of the status bar |
| p-codeeditor-position | Class name of the line and column of the caret |
| p-codeeditor-status | Class name of the last action of the status bar |
| p-codeeditor-help | Class name of the help about the Tab key |

### Design Tokens

| Token | CSS Variable | Description |
|-------|--------------|-------------|
| codeeditor.background | --p-codeeditor-background | Background |
| codeeditor.disabled.background | --p-codeeditor-disabled-background | Background in disabled state |
| codeeditor.filled.background | --p-codeeditor-filled-background | Background of the filled variant |
| codeeditor.color | --p-codeeditor-color | Text color of the code without a syntax color, and of the interface |
| codeeditor.border.color | --p-codeeditor-border-color | Border color |
| codeeditor.hover.border.color | --p-codeeditor-hover-border-color | Hover border color |
| codeeditor.focus.border.color | --p-codeeditor-focus-border-color | Border color while the code or a text field has the focus |
| codeeditor.invalid.border.color | --p-codeeditor-invalid-border-color | Border color in invalid state |
| codeeditor.border.radius | --p-codeeditor-border-radius | Border radius |
| codeeditor.shadow | --p-codeeditor-shadow | Shadow |
| codeeditor.transition.duration | --p-codeeditor-transition-duration | Transition duration |
| codeeditor.focus.ring.width | --p-codeeditor-focus-ring-width | Focus ring of the component while the code has the focus, width |
| codeeditor.focus.ring.style | --p-codeeditor-focus-ring-style | Focus ring of the component while the code has the focus, style |
| codeeditor.focus.ring.color | --p-codeeditor-focus-ring-color | Focus ring of the component while the code has the focus, color |
| codeeditor.focus.ring.offset | --p-codeeditor-focus-ring-offset | Focus ring of the component while the code has the focus, offset |
| codeeditor.focus.ring.shadow | --p-codeeditor-focus-ring-shadow | Focus ring of the component while the code has the focus, shadow |
| codeeditor.toolbar.background | --p-codeeditor-toolbar-background | Background of the toolbar |
| codeeditor.toolbar.padding | --p-codeeditor-toolbar-padding | Padding of the toolbar and of the bars under it |
| codeeditor.toolbar.gap | --p-codeeditor-toolbar-gap | Gap between the controls of the bars |
| codeeditor.panel.background | --p-codeeditor-panel-background | Background of the search bar, the AI bar and the problems panel |
| codeeditor.panel.muted.color | --p-codeeditor-panel-muted-color | Color of the secondary texts of the bars and of the problems panel |
| codeeditor.button.height | --p-codeeditor-button-height | Height of the buttons and of the text fields |
| codeeditor.button.padding.x | --p-codeeditor-button-padding-x | Horizontal padding of the buttons and of the text fields |
| codeeditor.button.border.radius | --p-codeeditor-button-border-radius | Border radius of the buttons and of the text fields |
| codeeditor.button.color | --p-codeeditor-button-color | Text color of a button |
| codeeditor.button.hover.background | --p-codeeditor-button-hover-background | Hover background of a button |
| codeeditor.button.active.background | --p-codeeditor-button-active-background | Background of a pressed button |
| codeeditor.button.active.color | --p-codeeditor-button-active-color | Text color of a pressed button |
| codeeditor.button.disabled.color | --p-codeeditor-button-disabled-color | Text color of a disabled button |
| codeeditor.button.font.size | --p-codeeditor-button-font-size | Font size of the buttons and of the bars |
| codeeditor.button.icon.size | --p-codeeditor-button-icon-size | Icon size of a button |
| codeeditor.button.primary.background | --p-codeeditor-button-primary-background | Background of the main button of the AI bar |
| codeeditor.button.primary.hover.background | --p-codeeditor-button-primary-hover-background | Hover background of the main button of the AI bar |
| codeeditor.button.primary.color | --p-codeeditor-button-primary-color | Text color of the main button of the AI bar |
| codeeditor.button.focus.ring.width | --p-codeeditor-button-focus-ring-width | Focus ring of a button, width |
| codeeditor.button.focus.ring.style | --p-codeeditor-button-focus-ring-style | Focus ring of a button, style |
| codeeditor.button.focus.ring.color | --p-codeeditor-button-focus-ring-color | Focus ring of a button, color |
| codeeditor.button.focus.ring.offset | --p-codeeditor-button-focus-ring-offset | Focus ring of a button, offset |
| codeeditor.button.focus.ring.shadow | --p-codeeditor-button-focus-ring-shadow | Focus ring of a button, shadow |
| codeeditor.input.background | --p-codeeditor-input-background | Background of the text fields of the bars |
| codeeditor.input.color | --p-codeeditor-input-color | Text color of the text fields of the bars |
| codeeditor.input.border.color | --p-codeeditor-input-border-color | Border color of the text fields of the bars |
| codeeditor.input.placeholder.color | --p-codeeditor-input-placeholder-color | Placeholder color of the text fields of the bars |
| codeeditor.code.font.family | --p-codeeditor-code-font-family | Font family of the code |
| codeeditor.code.font.size | --p-codeeditor-code-font-size | Font size of the code |
| codeeditor.code.line.height | --p-codeeditor-code-line-height | Line height of the code, without a unit |
| codeeditor.code.padding.x | --p-codeeditor-code-padding-x | Padding at the end of a line |
| codeeditor.code.padding.y | --p-codeeditor-code-padding-y | Padding above and below the code |
| codeeditor.code.min.height | --p-codeeditor-code-min-height | Minimum height of the code area |
| codeeditor.code.cursor.color | --p-codeeditor-code-cursor-color | Color of the caret |
| codeeditor.code.placeholder.color | --p-codeeditor-code-placeholder-color | Placeholder color of the code |
| codeeditor.code.sm.font.size | --p-codeeditor-code-sm-font-size | Font size of the code in small size |
| codeeditor.code.lg.font.size | --p-codeeditor-code-lg-font-size | Font size of the code in large size |
| codeeditor.gutter.color | --p-codeeditor-gutter-color | Color of the line numbers |
| codeeditor.gutter.active.color | --p-codeeditor-gutter-active-color | Color of the number of the active line |
| codeeditor.active.line.background | --p-codeeditor-active-line-background | Background of the active line |
| codeeditor.selection.background | --p-codeeditor-selection-background | Background of the selection |
| codeeditor.selection.match.background | --p-codeeditor-selection-match-background | Background of the texts equal to the selection |
| codeeditor.bracket.background | --p-codeeditor-bracket-background | Background of the pair of the bracket next to the caret |
| codeeditor.bracket.border.color | --p-codeeditor-bracket-border-color | Border color of the pair of the bracket next to the caret |
| codeeditor.search.match.background | --p-codeeditor-search-match-background | Background of a match of the search |
| codeeditor.search.match.color | --p-codeeditor-search-match-color | Text color of a match of the search |
| codeeditor.added.background | --p-codeeditor-added-background | Background of a line added by a proposal |
| codeeditor.added.color | --p-codeeditor-added-color | Color of the sign of a line added by a proposal |
| codeeditor.removed.background | --p-codeeditor-removed-background | Background of a line removed by a proposal |
| codeeditor.removed.color | --p-codeeditor-removed-color | Color of the sign of a line removed by a proposal |
| codeeditor.overlay.background | --p-codeeditor-overlay-background | Background of the completion list and of the tooltips |
| codeeditor.overlay.color | --p-codeeditor-overlay-color | Text color of the completion list and of the tooltips |
| codeeditor.overlay.border.color | --p-codeeditor-overlay-border-color | Border color of the completion list and of the tooltips |
| codeeditor.overlay.border.radius | --p-codeeditor-overlay-border-radius | Border radius of the completion list and of the tooltips |
| codeeditor.overlay.shadow | --p-codeeditor-overlay-shadow | Shadow of the completion list and of the tooltips |
| codeeditor.overlay.selected.background | --p-codeeditor-overlay-selected-background | Background of the selected entry of the completion list |
| codeeditor.overlay.selected.color | --p-codeeditor-overlay-selected-color | Text color of the selected entry of the completion list |
| codeeditor.overlay.detail.color | --p-codeeditor-overlay-detail-color | Color of the detail of an entry of the completion list |
| codeeditor.problem.error.color | --p-codeeditor-problem-error-color | Color of an error |
| codeeditor.problem.warning.color | --p-codeeditor-problem-warning-color | Color of a warning |
| codeeditor.problem.info.color | --p-codeeditor-problem-info-color | Color of an information |
| codeeditor.problem.panel.max.height | --p-codeeditor-problem-panel-max-height | Maximum height of the problems panel |
| codeeditor.status.bar.gap | --p-codeeditor-status-bar-gap | Gap between the texts of the status bar |
| codeeditor.status.bar.padding | --p-codeeditor-status-bar-padding | Padding of the status bar |
| codeeditor.status.bar.color | --p-codeeditor-status-bar-color | Text color of the status bar |
| codeeditor.status.bar.font.size | --p-codeeditor-status-bar-font-size | Font size of the status bar |
| codeeditor.syntax.keyword.color | --p-codeeditor-syntax-keyword-color | Color of keywords, tags and constants |
| codeeditor.syntax.string.color | --p-codeeditor-syntax-string-color | Color of texts |
| codeeditor.syntax.number.color | --p-codeeditor-syntax-number-color | Color of numbers |
| codeeditor.syntax.comment.color | --p-codeeditor-syntax-comment-color | Color of comments |
| codeeditor.syntax.property.color | --p-codeeditor-syntax-property-color | Color of properties and attributes |
| codeeditor.syntax.function.color | --p-codeeditor-syntax-function-color | Color of functions and links |
| codeeditor.syntax.type.color | --p-codeeditor-syntax-type-color | Color of types |

