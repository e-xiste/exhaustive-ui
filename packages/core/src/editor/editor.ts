import { CommonModule, isPlatformServer } from '@angular/common';
import { afterNextRender, ChangeDetectionStrategy, Component, computed, effect, forwardRef, inject, InjectionToken, input, NgModule, signal, TemplateRef, untracked, ViewEncapsulation, contentChild, contentChildren, output } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { findSingle } from '@exhaustive-ui/utils';
import { Header, PrimeTemplate, SharedModule } from '@exhaustive-ui/core/api';
import { PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { BaseEditableHolder } from '@exhaustive-ui/core/baseeditableholder';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import { Nullable } from '@exhaustive-ui/core/ts-helpers';
import { EditorBlurEvent, EditorChangeEvent, EditorFocusEvent, EditorInitEvent, EditorPassThrough, EditorSelectionChangeEvent, EditorTextChangeEvent } from '@exhaustive-ui/core/types/editor';
import { EditorStyle } from './style/editorstyle';

const EDITOR_INSTANCE = new InjectionToken<Editor>('EDITOR_INSTANCE');

/**
 * English names of the default toolbar controls, used when the aria translation lacks a key.
 */
const EDITOR_ARIA_DEFAULTS = {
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
    removeStyles: 'Remove Styles'
} as const;

export type EditorAriaKey = keyof typeof EDITOR_ARIA_DEFAULTS;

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
                        <option value="1" [pBind]="ptm('option')">Heading</option>
                        <option value="2" [pBind]="ptm('option')">Subheading</option>
                        <option selected [pBind]="ptm('option')">Normal</option>
                    </select>
                    <select class="ql-font" [attr.aria-label]="ariaText('font')" [pBind]="ptm('select')">
                        <option selected [pBind]="ptm('option')">Sans Serif</option>
                        <option value="serif" [pBind]="ptm('option')">Serif</option>
                        <option value="monospace" [pBind]="ptm('option')">Monospace</option>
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
                        <option value="center" [pBind]="ptm('option')">center</option>
                        <option value="right" [pBind]="ptm('option')">right</option>
                        <option value="justify" [pBind]="ptm('option')">justify</option>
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
     * Name of a default toolbar control, from the aria translation with an English fallback.
     */
    ariaText(key: EditorAriaKey): string {
        return (this.config.translation.aria as Record<string, string | undefined> | undefined)?.[key] ?? EDITOR_ARIA_DEFAULTS[key];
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
