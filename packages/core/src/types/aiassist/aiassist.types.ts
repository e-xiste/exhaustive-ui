import type { Observable } from 'rxjs';

/**
 * What a component asks the model to do: `inline` rewrites a text (InlineAIAssist, CodeEditor), `smart-paste` extracts the values of form fields from a text (SmartPasteButton), `completion` continues a text (SmartTextarea).
 * @group Types
 */
export type AIAssistTask = 'inline' | 'smart-paste' | 'completion';

/**
 * Context of an `inline` request, sent by InlineAIAssist and CodeEditor.
 * @group Interface
 */
export interface AIAssistInlineContext {
    /**
     * Identifier of the chosen action, such as `shorten`, or `prompt` for a free prompt.
     */
    action: string;
    /**
     * What the user typed in the prompt input, for a free prompt.
     */
    prompt?: string;
    /**
     * Text before the selection, up to a few hundred characters, to keep the style and the language.
     */
    before: string;
    /**
     * Text after the selection, up to a few hundred characters.
     */
    after: string;
    /**
     * Whether the whole field is rewritten, rather than a selection.
     */
    wholeField: boolean;
    /**
     * Language of the code, such as `json` or `sql`, when the text is code (CodeEditor).
     */
    language?: string;
}

/**
 * Description of a form field sent to the model by SmartPasteButton.
 * @group Interface
 */
export interface AIAssistField {
    /**
     * Name of the field, the key to use in the answer: `email`, or `address.city` in a nested group.
     */
    name: string;
    /**
     * Label of the field, as the user reads it.
     */
    label?: string;
    /**
     * Type of the value: `string`, `number`, `boolean`, `date` (an ISO 8601 date), `email`, `tel`, `url` or `array`.
     */
    type: AIAssistFieldType;
    /**
     * Extra explanation for the model, from the pSmartPasteField directive or the fields input.
     */
    description?: string;
    /**
     * Allowed values, for a select, a radio group or a select button.
     */
    options?: AIAssistFieldOption[];
    /**
     * Whether several values can be given, as an array.
     */
    multiple?: boolean;
    /**
     * Whether the field is required.
     */
    required?: boolean;
}

/**
 * Type of the value of a form field.
 * @group Types
 */
export type AIAssistFieldType = 'string' | 'number' | 'boolean' | 'date' | 'email' | 'tel' | 'url' | 'array';

/**
 * Allowed value of a form field.
 * @group Interface
 */
export interface AIAssistFieldOption {
    /**
     * Text of the option.
     */
    label: string;
    /**
     * Value written in the form.
     */
    value: unknown;
}

/**
 * Context of a `smart-paste` request, sent by SmartPasteButton.
 * @group Interface
 */
export interface AIAssistSmartPasteContext {
    /**
     * The fields to fill.
     */
    fields: AIAssistField[];
    /**
     * Today's date as YYYY-MM-DD, to resolve relative dates such as "next Monday".
     */
    today: string;
}

/**
 * Context of a `completion` request, sent by SmartTextarea.
 * @group Interface
 */
export interface AIAssistCompletionContext {
    /**
     * Who writes and why, such as "A support agent answering a customer".
     */
    role?: string;
    /**
     * Facts the text may use, such as an order number or opening hours.
     */
    context?: string;
    /**
     * Phrases the user often writes, to reuse word for word when they fit.
     */
    phrases: string[];
    /**
     * Text after the caret.
     */
    after: string;
    /**
     * Maximum number of words of the suggestion.
     */
    maxWords: number;
}

interface AIAssistRequestBase {
    /**
     * Text to work on: the selection, the pasted text, or the text before the caret.
     */
    text: string;
    /**
     * Ready-made instructions for the model, in English, built from the task and its context. A backend can send them as the system prompt and the text as the user message.
     */
    instructions: string;
    /**
     * Aborted when the user cancels, retries, keeps typing, or the component is destroyed. Pass it to fetch.
     */
    signal: AbortSignal;
}

/**
 * Request of InlineAIAssist and CodeEditor.
 * @group Interface
 */
export interface AIAssistInlineRequest extends AIAssistRequestBase {
    task: 'inline';
    context: AIAssistInlineContext;
}

/**
 * Request of SmartPasteButton. The answer is an object whose keys are field names, or its JSON text.
 * @group Interface
 */
export interface AIAssistSmartPasteRequest extends AIAssistRequestBase {
    task: 'smart-paste';
    context: AIAssistSmartPasteContext;
}

/**
 * Request of SmartTextarea. The answer is the text that follows the caret.
 * @group Interface
 */
export interface AIAssistCompletionRequest extends AIAssistRequestBase {
    task: 'completion';
    context: AIAssistCompletionContext;
}

/**
 * Request given to the complete function of an adapter. Switch on `task` to read a typed `context`.
 * @group Types
 */
export type AIAssistRequest = AIAssistInlineRequest | AIAssistSmartPasteRequest | AIAssistCompletionRequest;

/**
 * Answer of an adapter: a text, structured data (for smart-paste), a promise of one of them, or a stream of text chunks, an Observable or an AsyncIterable, each chunk appended to the previous ones.
 * @group Types
 */
export type AIAssistResponse = string | object | null | undefined | Promise<string | object | null | undefined> | Observable<string> | AsyncIterable<string>;

/**
 * Function that sends a request to a model, usually through your own backend endpoint, and returns its answer.
 * @group Types
 */
export type AIAssistCompleteFn = (request: AIAssistRequest) => AIAssistResponse;

/**
 * Connects the AI assisted components to a model. ExhaustiveUI sends no request of its own: the complete function calls your backend, which holds the API key.
 * @group Interface
 */
export interface AIAssistAdapter {
    /**
     * Sends a request and returns the answer.
     */
    complete: AIAssistCompleteFn;
}

/**
 * State of a request: `idle`, `loading` until the first chunk, `streaming` while chunks arrive, `done`, or `error`.
 * @group Types
 */
export type AIAssistStatus = 'idle' | 'loading' | 'streaming' | 'done' | 'error';

/**
 * Options of fakeAIAssistAdapter.
 * @group Interface
 */
export interface FakeAIAssistAdapterOptions {
    /**
     * Returns the canned answer of a request: a text, streamed word by word, or an object, returned at once. Throw to simulate an error.
     */
    respond: (request: AIAssistRequest) => string | object | null | undefined;
    /**
     * Delay in milliseconds before the first chunk.
     * @defaultValue 300
     */
    latency?: number;
    /**
     * Delay in milliseconds between two chunks. 0 returns the whole text at once.
     * @defaultValue 40
     */
    chunkDelay?: number;
}
