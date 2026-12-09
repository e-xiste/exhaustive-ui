import { CommonModule, isPlatformServer } from '@angular/common';
import {
    afterNextRender,
    ChangeDetectionStrategy,
    Component,
    computed,
    effect,
    forwardRef,
    inject,
    InjectionToken,
    input,
    NgModule,
    signal,
    TemplateRef,
    untracked,
    ViewEncapsulation,
    contentChild,
    contentChildren,
    output,
    RendererStyleFlags2
} from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { findSingle } from '@exhaustive-ui/utils';
import { Header, PrimeTemplate, SharedModule } from '@exhaustive-ui/core/api';
import { PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { BaseEditableHolder } from '@exhaustive-ui/core/baseeditableholder';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import { formatMessage, injectLabels, injectTranslation } from '@exhaustive-ui/core/config';
import { Nullable } from '@exhaustive-ui/core/ts-helpers';
import { EditorBlurEvent, EditorChangeEvent, EditorFocusEvent, EditorInitEvent, EditorLabels, EditorPassThrough, EditorSelectionChangeEvent, EditorTextChangeEvent } from '@exhaustive-ui/core/types/editor';
import { EditorStyle } from './style/editorstyle';

const EDITOR_INSTANCE = new InjectionToken<Editor>('EDITOR_INSTANCE');

/**
 * Default texts of Editor: the names and options of its default toolbar.
 * @group Constants
 */
export const EDITOR_DEFAULT_LABELS: EditorLabels = {
    bold: 'Bold',
    italic: 'Italic',
    underline: 'Underline',
    heading: 'Heading',
    font: 'Font',
    textColor: 'Text Color',
    backgroundColor: 'Background Color',
    textAlign: 'Text Alignment',
    orderedList: 'Ordered List',
    unorderedList: 'Unordered List',
    insertLink: 'Insert Link',
    insertImage: 'Insert Image',
    insertCodeBlock: 'Insert Code Block',
    removeStyles: 'Remove Styles',
    heading1: 'Heading',
    heading2: 'Subheading',
    normal: 'Normal',
    sansSerif: 'Sans Serif',
    serif: 'Serif',
    monospace: 'Monospace',
    alignLeft: 'Left',
    alignCenter: 'Center',
    alignRight: 'Right',
    alignJustify: 'Justify',
    headingLevel: 'Heading {level}',
    small: 'Small',
    large: 'Large',
    huge: 'Huge',
    visitUrl: 'Visit URL:',
    edit: 'Edit',
    remove: 'Remove',
    save: 'Save',
    enterLink: 'Enter link:',
    enterFormula: 'Enter formula:',
    enterVideo: 'Enter video:'
};

/**
 * Keys of the default toolbar names that the older `aria` keys of the translation also hold.
 */
const EDITOR_ARIA_KEYS = ['bold', 'italic', 'underline', 'heading', 'font', 'textColor', 'backgroundColor', 'textAlign', 'orderedList', 'unorderedList', 'insertLink', 'insertImage', 'insertCodeBlock', 'removeStyles'] as const;

export type EditorAriaKey = (typeof EDITOR_ARIA_KEYS)[number];

/**
 * For each picker of the default toolbar: the key of its name, the keys of its options in order, and whether the options show their text.
 */
const EDITOR_PICKERS: Record<string, { name: keyof EditorLabels; options: (keyof EditorLabels)[]; shown: boolean }> = {
    header: { name: 'heading', options: ['heading1', 'heading2', 'normal'], shown: true },
    font: { name: 'font', options: ['sansSerif', 'serif', 'monospace'], shown: true },
    color: { name: 'textColor', options: [], shown: false },
    background: { name: 'backgroundColor', options: [], shown: false },
    align: { name: 'textAlign', options: ['alignLeft', 'alignCenter', 'alignRight', 'alignJustify'], shown: false }
};

/**
 * The texts that the Quill theme draws with CSS `content`: each custom property set on the host and the label it shows.
 * The editor styles read them as `var(--p-editor-text-<name>, '<English>')`.
 */
const EDITOR_CSS_TEXTS: Record<string, (labels: EditorLabels) => string> = {
    normal: (labels) => labels.normal,
    ...Object.fromEntries([1, 2, 3, 4, 5, 6].map((level) => [`heading-${level}`, (labels: EditorLabels) => formatMessage(labels.headingLevel, { level })])),
    'sans-serif': (labels) => labels.sansSerif,
    serif: (labels) => labels.serif,
    monospace: (labels) => labels.monospace,
    small: (labels) => labels.small,
    large: (labels) => labels.large,
    huge: (labels) => labels.huge,
    'visit-url': (labels) => labels.visitUrl,
    edit: (labels) => labels.edit,
    remove: (labels) => labels.remove,
    save: (labels) => labels.save,
    'enter-link': (labels) => labels.enterLink,
    'enter-formula': (labels) => labels.enterFormula,
    'enter-video': (labels) => labels.enterVideo
};

/**
 * A text as a CSS string, for the `content` property.
 */
function cssString(text: string): string {
    return `"${text.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\r?\n/g, '\\a ')}"`;
}

export const EDITOR_VALUE_ACCESSOR: any = {
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => Editor),
    multi: true
};
/**
 * Editor groups a collection of contents in tabs.
 * @group Components
 */
@Component({
    selector: 'p-editor',
    imports: [CommonModule, SharedModule, BindModule],
    template: `
        @if (toolbar() || headerTemplate() || _headerTemplate()) {
            <div [class]="cx('toolbar')" [pBind]="ptm('toolbar')">
                <ng-content select="p-header"></ng-content>
                <ng-container *ngTemplateOutlet="headerTemplate() || _headerTemplate()"></ng-container>
            </div>
        }
        @if (!toolbar() && !headerTemplate() && !_headerTemplate()) {
            <div [class]="cx('toolbar')" [pBind]="ptm('toolbar')">
                <span class="ql-formats" [pBind]="ptm('formats')">
                    <select class="ql-header" [attr.aria-label]="ariaText('heading')" [pBind]="ptm('header')">
                        <option value="1" [pBind]="ptm('option')">{{ $labels().heading1 }}</option>
                        <option value="2" [pBind]="ptm('option')">{{ $labels().heading2 }}</option>
                        <option selected [pBind]="ptm('option')">{{ $labels().normal }}</option>
                    </select>
                    <select class="ql-font" [attr.aria-label]="ariaText('font')" [pBind]="ptm('select')">
                        <option selected [pBind]="ptm('option')">{{ $labels().sansSerif }}</option>
                        <option value="serif" [pBind]="ptm('option')">{{ $labels().serif }}</option>
                        <option value="monospace" [pBind]="ptm('option')">{{ $labels().monospace }}</option>
                    </select>
                </span>
                <span class="ql-formats" [pBind]="ptm('formats')">
                    <button class="ql-bold" [attr.aria-label]="ariaText('bold')" type="button" [pBind]="ptm('bold')"></button>
                    <button class="ql-italic" [attr.aria-label]="ariaText('italic')" type="button" [pBind]="ptm('italic')"></button>
                    <button class="ql-underline" [attr.aria-label]="ariaText('underline')" type="button" [pBind]="ptm('underline')"></button>
                </span>
                <span class="ql-formats" [pBind]="ptm('formats')">
                    <select class="ql-color" [attr.aria-label]="ariaText('textColor')" [pBind]="ptm('color')"></select>
                    <select class="ql-background" [attr.aria-label]="ariaText('backgroundColor')" [pBind]="ptm('background')"></select>
                </span>
                <span class="ql-formats" [pBind]="ptm('formats')">
                    <button class="ql-list" value="ordered" [attr.aria-label]="ariaText('orderedList')" type="button" [pBind]="ptm('list')"></button>
                    <button class="ql-list" value="bullet" [attr.aria-label]="ariaText('unorderedList')" type="button" [pBind]="ptm('list')"></button>
                    <select class="ql-align" [attr.aria-label]="ariaText('textAlign')" [pBind]="ptm('select')">
                        <option selected [pBind]="ptm('option')"></option>
                        <option value="center" [pBind]="ptm('option')">{{ $labels().alignCenter }}</option>
                        <option value="right" [pBind]="ptm('option')">{{ $labels().alignRight }}</option>
                        <option value="justify" [pBind]="ptm('option')">{{ $labels().alignJustify }}</option>
                    </select>
                </span>
                <span class="ql-formats" [pBind]="ptm('formats')">
                    <button class="ql-link" [attr.aria-label]="ariaText('insertLink')" type="button" [pBind]="ptm('link')"></button>
                    <button class="ql-image" [attr.aria-label]="ariaText('insertImage')" type="button" [pBind]="ptm('image')"></button>
                    <button class="ql-code-block" [attr.aria-label]="ariaText('insertCodeBlock')" type="button" [pBind]="ptm('codeBlock')"></button>
                </span>
                <span class="ql-formats" [pBind]="ptm('formats')">
                    <button class="ql-clean" [attr.aria-label]="ariaText('removeStyles')" type="button" [pBind]="ptm('clean')"></button>
                </span>
            </div>
        }
        <div [class]="cx('content')" [ngStyle]="style()" [pBind]="ptm('content')"></div>
    `,
    providers: [EDITOR_VALUE_ACCESSOR, EditorStyle, { provide: EDITOR_INSTANCE, useExisting: Editor }, { provide: PARENT_INSTANCE, useExisting: Editor }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')"
    },
    hostDirectives: [Bind]
})
export class Editor extends BaseEditableHolder<EditorPassThrough> {
    componentName = 'Editor';

    $pcEditor: Editor | undefined = inject(EDITOR_INSTANCE, { optional: true, skipSelf: true }) ?? undefined;

    bindDirectiveInstance = inject(Bind, { self: true });

    /**
     * Inline style of the container.
     * @group Props
     */
    readonly style = input<{ [klass: string]: any } | null | undefined>();
    /**
     * Placeholder text to show when editor is empty.
     * @group Props
     */
    readonly placeholder = input<string | undefined>();
    /**
     * Texts of the default toolbar, merged with the `editor` section of the translation and the English defaults.
     * @group Props
     */
    readonly labels = input<Partial<EditorLabels> | null | undefined>();
    /**
     * Whitelist of formats to display, see [here](https://quilljs.com/docs/formats/) for available options.
     * @group Props
     */
    readonly formats = input<string[] | undefined>();
    /**
     * Modules configuration of Editor, see [here](https://quilljs.com/docs/modules/) for available options.
     * @group Props
     */
    readonly modules = input<object | undefined>();
    /**
     * DOM Element or a CSS selector for a DOM Element, within which the editor’s p elements (i.e. tooltips, etc.) should be confined. Currently, it only considers left and right boundaries.
     * @group Props
     */
    readonly bounds = input<HTMLElement | string | undefined>();
    /**
     * DOM Element or a CSS selector for a DOM Element, specifying which container has the scrollbars (i.e. overflow-y: auto), if is has been changed from the default ql-editor with custom CSS. Necessary to fix scroll jumping bugs when Quill is set to auto grow its height, and another ancestor container is responsible from the scrolling..
     * @group Props
     */
    readonly scrollingContainer = input<HTMLElement | string | undefined>();
    /**
     * Shortcut for debug. Note debug is a static method and will affect other instances of Quill editors on the page. Only warning and error messages are enabled by default.
     * @group Props
     */
    readonly debug = input<string | undefined>();
    /**
     * Whether to instantiate the editor to read-only mode.
     * @group Props
     */
    readonly readonly = input<boolean>(false);
    /**
     * Callback to invoke when the quill modules are loaded.
     * @param {EditorInitEvent} event - custom event.
     * @group Emits
     */
    readonly onEditorInit = output<EditorInitEvent>({ alias: 'onInit' });
    /**
     * Callback to invoke when text of editor changes.
     * @param {EditorTextChangeEvent} event - custom event.
     * @group Emits
     */
    readonly onTextChange = output<EditorTextChangeEvent>();
    /**
     * Callback to invoke when selection of the text changes.
     * @param {EditorSelectionChangeEvent} event - custom event.
     * @group Emits
     */
    readonly onSelectionChange = output<EditorSelectionChangeEvent>();
    /**
     * Callback to invoke when editor content changes (combines both text and selection changes).
     * @param {EditorChangeEvent} event - custom event.
     * @group Emits
     */
    readonly onEditorChange = output<EditorChangeEvent>();
    /**
     * Callback to invoke when editor receives focus.
     * @param {EditorFocusEvent} event - custom event.
     * @group Emits
     */
    readonly onFocus = output<EditorFocusEvent>();
    /**
     * Callback to invoke when editor loses focus.
     * @param {EditorBlurEvent} event - custom event.
     * @group Emits
     */
    readonly onBlur = output<EditorBlurEvent>();

    readonly toolbar = contentChild(Header);

    value = signal<Nullable<string>>(undefined);

    delayedCommand = signal<Function | null>(null);

    quill = signal<any>(undefined);

    dynamicQuill = signal<any>(undefined);

    /**
     * Custom item template.
     * @group Templates
     */
    readonly headerTemplate = contentChild<Nullable<TemplateRef<void>>>('header', { descendants: false });

    readonly templates = contentChildren(PrimeTemplate);

    readonly _headerTemplate = computed<TemplateRef<any> | undefined>(
        () =>
            this.templates()
                .filter((item) => item.getType() === 'header')
                .at(-1)?.template
    );

    private get isAttachedQuillEditorToDOM(): boolean | undefined {
        return this.quillElements()?.editorElement?.isConnected;
    }

    private quillElements = signal<{ editorElement: HTMLElement; toolbarElement: HTMLElement } | undefined>(undefined);

    private focusListener = signal<(() => void) | null>(null);

    private blurListener = signal<(() => void) | null>(null);

    _componentStyle = inject(EditorStyle);

    private readonly translation = injectTranslation();

    /**
     * Texts of the default toolbar: the labels input, then the `editor` section of the translation, then the older `aria` keys such as `aria.bold`, then English.
     */
    readonly $labels = injectLabels<EditorLabels>('editor', EDITOR_DEFAULT_LABELS, () => {
        const section = (this.translation().editor ?? {}) as Partial<EditorLabels>;
        const aria = (this.translation().aria ?? {}) as Record<string, string | undefined>;
        // The older flat keys apply only where the section leaves a text unset, and the labels input wins over both.
        const legacy = Object.fromEntries(EDITOR_ARIA_KEYS.filter((key) => section[key] === undefined && aria[key] !== undefined).map((key) => [key, aria[key]]));
        const own = Object.fromEntries(Object.entries(this.labels() ?? {}).filter(([, value]) => value !== undefined));
        return { ...legacy, ...own } as Partial<EditorLabels>;
    });

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));
        effect(() => {
            const readonly = this.readonly();
            const quill = untracked(() => this.quill());

            if (quill) {
                if (readonly) quill.disable();
                else quill.enable();
            }
        });
        /**
         * Read or write the DOM once, when initializing non-Angular (Quill) library.
         */
        afterNextRender(() => {
            this.initQuillElements();
            this.initQuillEditor();
        });
        /**
         * The Quill theme draws the texts of its pickers and of its link tooltip with CSS `content`: give it the translated texts as custom properties of the host.
         */
        effect(() => {
            const labels = this.$labels();
            const host = this.el.nativeElement as HTMLElement;
            Object.entries(EDITOR_CSS_TEXTS).forEach(([name, text]) => this.renderer.setStyle(host, `--p-editor-text-${name}`, cssString(text(labels)), RendererStyleFlags2.DashCase));
        });
        /**
         * Quill draws its pickers once from the selects of the toolbar: write a change of the texts on them.
         */
        effect(() => {
            const labels = this.$labels();
            if (this.quill()) {
                untracked(() => this.translateToolbarPickers(this.quillElements()?.toolbarElement, labels));
            }
        });
    }

    /**
     * @override
     *
     * @see {@link BaseEditableHolder.writeControlValue}
     * Writes the value to the control.
     */
    writeControlValue(value: any): void {
        this.value.set(value);

        const quill = this.quill();

        if (quill) {
            if (value) {
                const command = (): void => {
                    quill.setContents(quill.clipboard.convert(this.dynamicQuill().version.startsWith('2') ? { html: this.value() } : this.value()));
                };

                if (this.isAttachedQuillEditorToDOM) {
                    command();
                } else {
                    this.delayedCommand.set(command);
                }
            } else {
                const command = (): void => {
                    quill.setText('');
                };

                if (this.isAttachedQuillEditorToDOM) {
                    command();
                } else {
                    this.delayedCommand.set(command);
                }
            }
        }
    }

    /**
     * Runs the value written while the editor was detached from the document (e.g. the hidden content of a Dialog)
     * once it is attached.
     */
    onAfterViewChecked() {
        const command = this.delayedCommand();

        if (command && this.isAttachedQuillEditorToDOM) {
            this.delayedCommand.set(null);
            command();
        }
    }

    getQuill() {
        return this.quill();
    }

    private initQuillEditor(): void {
        if (isPlatformServer(this.platformId)) {
            return;
        }

        /**
         * Importing Quill at top level, throws `document is undefined` error during when
         * building for SSR, so this dynamically loads quill when it's in browser module.
         */
        if (!this.dynamicQuill()) {
            import('quill')
                .then((quillModule: any) => {
                    this.dynamicQuill.set(quillModule.default);
                    this.createQuillEditor();
                })
                .catch((e) => console.error(e.message));
        } else {
            this.createQuillEditor();
        }
    }

    /**
     * Name of a default toolbar control, from the labels input, the translation and the English defaults.
     */
    ariaText(key: EditorAriaKey): string {
        return this.$labels()[key];
    }

    /**
     * Writes the texts on the pickers that Quill drew for the default toolbar: the name of each picker, and the shown text and name of its options.
     */
    private translateToolbarPickers(toolbarElement: HTMLElement | null | undefined, labels: EditorLabels): void {
        if (!toolbarElement || this.toolbar() || this.headerTemplate() || this._headerTemplate()) {
            return;
        }
        Object.entries(EDITOR_PICKERS).forEach(([format, picker]) => {
            const container = toolbarElement.querySelector<HTMLElement>(`.ql-picker.ql-${format}`);
            const label = container?.querySelector<HTMLElement>('.ql-picker-label');
            if (!container || !label) {
                return;
            }
            label.setAttribute('aria-label', labels[picker.name]);
            const items = Array.from(container.querySelectorAll<HTMLElement>('.ql-picker-item'));
            picker.options.forEach((key, index) => {
                const item = items[index];
                if (item) {
                    item.setAttribute('aria-label', labels[key]);
                    if (picker.shown) {
                        item.setAttribute('data-label', labels[key]);
                    }
                }
            });
            const selected = container.querySelector<HTMLElement>('.ql-picker-item.ql-selected');
            if (picker.shown && selected?.hasAttribute('data-label')) {
                label.setAttribute('data-label', selected.getAttribute('data-label')!);
            }
        });
    }

    /**
     * Quill replaces each toolbar select with a picker whose button (role="button") has no name. The aria-label of the select,
     * which Quill copies on the picker container, names that button instead; the options of the picker are named by their label or value.
     */
    private nameToolbarPickers(toolbarElement: HTMLElement | null | undefined): void {
        toolbarElement?.querySelectorAll<HTMLElement>('.ql-picker').forEach((picker) => {
            const label = picker.querySelector<HTMLElement>('.ql-picker-label');
            const name = picker.getAttribute('aria-label');
            if (label && name) {
                !label.hasAttribute('aria-label') && label.setAttribute('aria-label', name);
                picker.removeAttribute('aria-label');
            }
            picker.querySelectorAll<HTMLElement>('.ql-picker-item').forEach((item) => {
                const itemName = item.getAttribute('data-label') || item.getAttribute('data-value');
                itemName && !item.hasAttribute('aria-label') && item.setAttribute('aria-label', itemName);
            });
        });
    }

    private createQuillEditor(): void {
        this.initQuillElements();

        const { toolbarElement, editorElement } = this.quillElements()!;
        const dynamicQuill = this.dynamicQuill();
        let defaultModule = { toolbar: toolbarElement };
        let modules = this.modules() ? { ...defaultModule, ...this.modules() } : defaultModule;
        const quill = new dynamicQuill(editorElement, {
            modules: modules,
            placeholder: this.placeholder(),
            readOnly: this.readonly(),
            theme: 'snow',
            formats: this.formats(),
            bounds: this.bounds(),
            debug: this.debug(),
            scrollingContainer: this.scrollingContainer()
        });
        this.quill.set(quill);
        this.nameToolbarPickers(toolbarElement);
        this.translateToolbarPickers(toolbarElement, this.$labels());

        const isQuill2 = dynamicQuill.version.startsWith('2');

        if (this.value()) {
            quill.setContents(quill.clipboard.convert(isQuill2 ? { html: this.value() } : this.value()));
        }

        quill.on('text-change', (delta: any, oldContents: any, source: 'user' | 'api' | 'silent') => {
            if (source === 'user') {
                let html = isQuill2 ? quill.getSemanticHTML() : findSingle(editorElement, '.ql-editor')?.innerHTML;
                let text = quill.getText().trim();
                if (html === '<p><br></p>') {
                    html = null;
                }

                this.onTextChange.emit({
                    htmlValue: html,
                    textValue: text,
                    delta: delta,
                    source: source
                });

                this.onModelChange(html);
                this.onModelTouched();
            }
        });

        quill.on('selection-change', (range: any, oldRange: any, source: 'user' | 'api' | 'silent') => {
            this.onSelectionChange.emit({
                range: range,
                oldRange: oldRange,
                source: source
            });
        });

        quill.on('editor-change', (eventName: 'text-change' | 'selection-change', ...args: any[]) => {
            this.onEditorChange.emit({
                eventName: eventName,
                args: args
            });
        });

        const editorEl = quill.root;

        const focusListener = () => {
            this.onFocus.emit({
                source: 'user'
            });
        };

        const blurListener = () => {
            this.onBlur.emit({
                source: 'user'
            });
        };

        this.focusListener.set(focusListener);
        this.blurListener.set(blurListener);

        editorEl.addEventListener('focus', focusListener);
        editorEl.addEventListener('blur', blurListener);

        this.onEditorInit.emit({
            editor: quill
        });
    }

    onDestroy(): void {
        const quill = this.quill();

        if (quill && quill.root) {
            const editorEl = quill.root;
            const focusListener = this.focusListener();
            const blurListener = this.blurListener();
            if (focusListener) {
                editorEl.removeEventListener('focus', focusListener);
                this.focusListener.set(null);
            }
            if (blurListener) {
                editorEl.removeEventListener('blur', blurListener);
                this.blurListener.set(null);
            }
        }
    }

    private initQuillElements(): void {
        if (!this.quillElements()) {
            this.quillElements.set({
                editorElement: findSingle(this.el.nativeElement, 'div[data-pc-section="content"]'),
                toolbarElement: findSingle(this.el.nativeElement, 'div[data-pc-section="toolbar"]')
            } as any);
        }
    }
}

@NgModule({
    imports: [Editor, SharedModule],
    exports: [Editor, SharedModule]
})
export class EditorModule {}
