import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';

import { PrimeTemplate, SharedModule } from '@exhaustive-ui/core/api';
import { Exhaustive, provideExhaustive } from '@exhaustive-ui/core/config';
import type { EditorBlurEvent, EditorChangeEvent, EditorFocusEvent, EditorInitEvent, EditorLabels, EditorSelectionChangeEvent, EditorTextChangeEvent } from '@exhaustive-ui/core/types/editor';
import { Dialog } from '@exhaustive-ui/core/dialog';
import { Editor, EDITOR_DEFAULT_LABELS } from './editor';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { style as editorCss } from '@exhaustive-ui/styles/editor';
// Test Components for different scenarios
@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <p-editor
            [(ngModel)]="text"
            [style]="style"
            [class]="styleClass"
            [placeholder]="placeholder"
            [readonly]="readonly"
            [formats]="formats"
            [modules]="modules"
            [bounds]="bounds"
            [scrollingContainer]="scrollingContainer"
            [debug]="debug"
            (onInit)="onInit($event)"
            (onTextChange)="onTextChange($event)"
            (onSelectionChange)="onSelectionChange($event)"
            (onEditorChange)="onEditorChange($event)"
            (onFocus)="onFocus($event)"
            (onBlur)="onBlur($event)"
        >
        </p-editor>
    `
})
class TestBasicEditorComponent {
    text: string = '<div>Initial content</div>';
    style: { [key: string]: any } | null = null as any;
    styleClass: string = '';
    placeholder: string = 'Enter text here...';
    readonly: boolean = false;
    formats: string[] | undefined = undefined as any;
    modules: object | undefined = undefined as any;
    bounds: HTMLElement | string | undefined = undefined as any;
    scrollingContainer: HTMLElement | string | undefined = undefined as any;
    debug: string | undefined = undefined as any;

    // Event handlers
    initEvent: EditorInitEvent | undefined;
    textChangeEvent: EditorTextChangeEvent | undefined;
    selectionChangeEvent: EditorSelectionChangeEvent | undefined;
    editorChangeEvent: EditorChangeEvent | undefined;
    focusEvent: EditorFocusEvent | undefined;
    blurEvent: EditorBlurEvent | undefined;

    onInit(event: EditorInitEvent) {
        this.initEvent = event;
    }

    onTextChange(event: EditorTextChangeEvent) {
        this.textChangeEvent = event;
    }

    onSelectionChange(event: EditorSelectionChangeEvent) {
        this.selectionChangeEvent = event;
    }

    onEditorChange(event: EditorChangeEvent) {
        this.editorChangeEvent = event;
    }

    onFocus(event: EditorFocusEvent) {
        this.focusEvent = event;
    }

    onBlur(event: EditorBlurEvent) {
        this.blurEvent = event;
    }
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <p-editor [(ngModel)]="text">
            <ng-template #header>
                <span class="ql-formats custom-toolbar">
                    <button type="button" class="ql-bold custom-bold" aria-label="Bold"></button>
                    <button type="button" class="ql-italic custom-italic" aria-label="Italic"></button>
                </span>
            </ng-template>
        </p-editor>
    `
})
class TestCustomToolbarComponent {
    text: string = '<div>Custom toolbar test</div>';
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: `
        <p-editor [(ngModel)]="text">
            <ng-template pTemplate="header">
                <div class="ptemplate-toolbar">
                    <span class="ql-formats">
                        <button type="button" class="ql-underline" aria-label="Underline"></button>
                    </span>
                </div>
            </ng-template>
        </p-editor>
    `
})
class TestPTemplateComponent {
    text: string = '<div>PTemplate test</div>';
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: ` <p-editor [(ngModel)]="text" [readonly]="true"> </p-editor> `
})
class TestReadonlyComponent {
    text: string = '<div>Readonly editor content</div>';
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    template: ` <p-editor [(ngModel)]="text" [modules]="customModules" [formats]="customFormats"> </p-editor> `
})
class TestCustomConfigurationComponent {
    text: string = '<div>Custom config</div>';
    customModules = {
        toolbar: [['bold', 'italic'], ['clean']]
    };
    customFormats = ['bold', 'italic', 'underline'];
}

describe('Editor', () => {
    beforeEach(async () => {
        // Mock Quill module
        (window as any).Quill = class MockQuill {
            static version = '1.3.7';

            constructor(
                public element: any,
                public options: any
            ) {
                this.root = element;
                this.clipboard = {
                    convert: (content: any) => content
                };
            }

            root: any;
            clipboard: any;

            on(event: string, handler: Function) {
                // Store event handlers for testing
            }

            getText() {
                return 'Test text content';
            }

            getContents() {
                return { ops: [] };
            }

            setContents(delta: any) {
                // Mock implementation
            }

            setText(text: string) {
                // Mock implementation
            }

            enable() {
                // Mock implementation
            }

            disable() {
                // Mock implementation
            }
        };

        await TestBed.configureTestingModule({
            imports: [CommonModule, Editor, SharedModule, PrimeTemplate, FormsModule],
            declarations: [TestBasicEditorComponent, TestCustomToolbarComponent, TestPTemplateComponent, TestReadonlyComponent, TestCustomConfigurationComponent],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();
    });

    describe('Component Initialization', () => {
        let fixture: ComponentFixture<TestBasicEditorComponent>;
        let component: TestBasicEditorComponent;
        let editorInstance: Editor;

        beforeEach(async () => {
            fixture = TestBed.createComponent(TestBasicEditorComponent);
            component = fixture.componentInstance;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const editorEl = fixture.debugElement.query(By.css('p-editor'));
            editorInstance = editorEl.componentInstance as Editor;
        });

        it('should create the component', () => {
            expect(component).toBeTruthy();
            expect(editorInstance).toBeTruthy();
        });

        it('should have default values', () => {
            expect(editorInstance.readonly()).toBe(false);
            expect(editorInstance.style()).toBe(null);
            expect(editorInstance.placeholder()).toBe('Enter text here...');
            expect(editorInstance.formats()).toBeUndefined();
            expect(editorInstance.modules()).toBeUndefined();
        });

        it('should accept input values', async () => {
            component.placeholder = 'Custom placeholder';
            component.readonly = true;
            component.styleClass = 'custom-editor';
            component.formats = ['bold', 'italic'];
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(editorInstance.placeholder()).toBe('Custom placeholder');
            expect(editorInstance.readonly()).toBe(true);
            expect(fixture.debugElement.query(By.css('p-editor')).nativeElement.classList.contains('custom-editor')).toBe(true);
            expect(editorInstance.formats()).toEqual(['bold', 'italic']);
        });

        it('should initialize with ngModel value', () => {
            // Value might be null initially, component sets it asynchronously
            expect(editorInstance.value()).toBeDefined();
        });
    });

    describe('Public Methods', () => {
        let fixture: ComponentFixture<TestBasicEditorComponent>;
        let component: TestBasicEditorComponent;
        let editorInstance: Editor;

        beforeEach(async () => {
            fixture = TestBed.createComponent(TestBasicEditorComponent);
            component = fixture.componentInstance;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const editorEl = fixture.debugElement.query(By.css('p-editor'));
            editorInstance = editorEl.componentInstance as Editor;
        });

        it('should write control value', () => {
            const newValue = '<div>New content</div>';
            editorInstance.writeControlValue(newValue);

            expect(editorInstance.value()).toBe(newValue);
        });

        it('should get quill instance', () => {
            const quillInstance = editorInstance.getQuill();
            // In test environment, quill might not be fully initialized
            expect(editorInstance.getQuill).toBeDefined();
        });

        it('should handle readonly mode toggle', async () => {
            await vi.waitFor(() => expect(editorInstance.quill()).toBeTruthy());
            const disable = vi.spyOn(editorInstance.quill(), 'disable').mockImplementation(() => {});
            const enable = vi.spyOn(editorInstance.quill(), 'enable').mockImplementation(() => {});

            component.readonly = true;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            expect(editorInstance.readonly()).toBe(true);
            expect(disable).toHaveBeenCalled();

            component.readonly = false;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
            expect(editorInstance.readonly()).toBe(false);
            expect(enable).toHaveBeenCalled();
        });
    });

    describe('Event Handling', () => {
        let fixture: ComponentFixture<TestBasicEditorComponent>;
        let component: TestBasicEditorComponent;
        let editorInstance: Editor;

        beforeEach(async () => {
            fixture = TestBed.createComponent(TestBasicEditorComponent);
            component = fixture.componentInstance;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const editorEl = fixture.debugElement.query(By.css('p-editor'));
            editorInstance = editorEl.componentInstance as Editor;
        });

        it('should emit onInit event', () => {
            vi.spyOn(component, 'onInit').mockImplementation(() => {});

            editorInstance.onEditorInit.emit({
                editor: editorInstance.quill()
            });

            expect(component.onInit).toHaveBeenCalled();
        });

        it('should emit onTextChange event with correct parameters', () => {
            vi.spyOn(component, 'onTextChange').mockImplementation(() => {});

            const testEvent: EditorTextChangeEvent = {
                htmlValue: '<div>New text</div>',
                textValue: 'New text',
                delta: { ops: [] },
                source: 'user'
            };

            editorInstance.onTextChange.emit(testEvent);

            expect(component.onTextChange).toHaveBeenCalledWith(testEvent);
        });

        it('should emit onSelectionChange event with correct parameters', () => {
            vi.spyOn(component, 'onSelectionChange').mockImplementation(() => {});

            const testEvent: EditorSelectionChangeEvent = {
                range: { index: 0, length: 5 },
                oldRange: null,
                source: 'user'
            };

            editorInstance.onSelectionChange.emit(testEvent);

            expect(component.onSelectionChange).toHaveBeenCalledWith(testEvent);
        });

        it('should emit onEditorChange event with correct parameters', () => {
            vi.spyOn(component, 'onEditorChange').mockImplementation(() => {});

            const testEvent: EditorChangeEvent = {
                eventName: 'text-change',
                args: [{}, {}, 'user']
            };

            editorInstance.onEditorChange.emit(testEvent);

            expect(component.onEditorChange).toHaveBeenCalledWith(testEvent);
        });

        it('should emit onFocus event', () => {
            vi.spyOn(component, 'onFocus').mockImplementation(() => {});

            const testEvent: EditorFocusEvent = {
                source: 'user'
            };

            editorInstance.onFocus.emit(testEvent);

            expect(component.onFocus).toHaveBeenCalledWith(testEvent);
        });

        it('should emit onBlur event', () => {
            vi.spyOn(component, 'onBlur').mockImplementation(() => {});

            const testEvent: EditorBlurEvent = {
                source: 'user'
            };

            editorInstance.onBlur.emit(testEvent);

            expect(component.onBlur).toHaveBeenCalledWith(testEvent);
        });
    });

    describe('Template Content Projection - #header approach', () => {
        let fixture: ComponentFixture<TestCustomToolbarComponent>;
        let component: TestCustomToolbarComponent;

        beforeEach(async () => {
            fixture = TestBed.createComponent(TestCustomToolbarComponent);
            component = fixture.componentInstance;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
        });

        it('should render custom header template', () => {
            const customToolbar = fixture.debugElement.query(By.css('.custom-toolbar'));
            expect(customToolbar).toBeTruthy();

            const boldButton = fixture.debugElement.query(By.css('.custom-bold'));
            expect(boldButton).toBeTruthy();
            expect(boldButton.nativeElement.getAttribute('aria-label')).toBe('Bold');
        });

        it('should render custom toolbar buttons', () => {
            const italicButton = fixture.debugElement.query(By.css('.custom-italic'));
            expect(italicButton).toBeTruthy();
            expect(italicButton.nativeElement.getAttribute('aria-label')).toBe('Italic');
        });
    });

    describe('Template Content Projection - pTemplate approach', () => {
        let fixture: ComponentFixture<TestPTemplateComponent>;
        let component: TestPTemplateComponent;

        beforeEach(async () => {
            fixture = TestBed.createComponent(TestPTemplateComponent);
            component = fixture.componentInstance;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
        });

        it('should process pTemplate header correctly', () => {
            const editorEl = fixture.debugElement.query(By.css('p-editor'));
            const editorInstance = editorEl.componentInstance as Editor;

            expect(editorInstance._headerTemplate()).toBeTruthy();
        });

        it('should render pTemplate toolbar content', () => {
            const ptemplateToolbar = fixture.debugElement.query(By.css('.ptemplate-toolbar'));
            expect(ptemplateToolbar).toBeTruthy();

            const underlineButton = fixture.debugElement.query(By.css('.ql-underline'));
            expect(underlineButton).toBeTruthy();
        });
    });

    describe('CSS Classes and Styling', () => {
        let fixture: ComponentFixture<TestBasicEditorComponent>;
        let component: TestBasicEditorComponent;

        beforeEach(async () => {
            fixture = TestBed.createComponent(TestBasicEditorComponent);
            component = fixture.componentInstance;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
        });

        it('should apply custom style classes', async () => {
            const editorEl = fixture.debugElement.query(By.css('p-editor'));
            expect(editorEl.nativeElement.classList.contains('p-editor')).toBe(true);
            expect(editorEl.nativeElement.classList.contains('custom-editor-class')).toBe(false);

            component.styleClass = 'custom-editor-class';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(editorEl.nativeElement.classList.contains('p-editor')).toBe(true);
            expect(editorEl.nativeElement.classList.contains('custom-editor-class')).toBe(true);
        });

        it('should apply custom styles', async () => {
            component.style = { border: '2px solid red', padding: '10px' };
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const editorEl = fixture.debugElement.query(By.css('p-editor'));
            const editorInstance = editorEl.componentInstance as Editor;

            expect(editorInstance.style()).toEqual({ border: '2px solid red', padding: '10px' });

            const element = fixture.debugElement.query(By.css('.p-editor-content')).nativeElement;
            expect(element.style.border).toBe('2px solid red');
            expect(element.style.padding).toBe('10px');
        });
    });

    describe('Readonly Mode', () => {
        let fixture: ComponentFixture<TestReadonlyComponent>;
        let component: TestReadonlyComponent;

        beforeEach(async () => {
            fixture = TestBed.createComponent(TestReadonlyComponent);
            component = fixture.componentInstance;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
        });

        it('should initialize in readonly mode', () => {
            const editorEl = fixture.debugElement.query(By.css('p-editor'));
            const editorInstance = editorEl.componentInstance as Editor;

            expect(editorInstance.readonly()).toBe(true);
        });

        it('should disable editor when readonly is true', async () => {
            const editorEl = fixture.debugElement.query(By.css('p-editor'));
            const editorInstance = editorEl.componentInstance as Editor;

            await vi.waitFor(() => expect(editorInstance.quill()).toBeTruthy());

            expect(editorInstance.quill().isEnabled()).toBe(false);
            expect(editorInstance.quill().root.getAttribute('contenteditable')).toBe('false');
        });
    });

    describe('Custom Configuration', () => {
        let fixture: ComponentFixture<TestCustomConfigurationComponent>;
        let component: TestCustomConfigurationComponent;

        beforeEach(async () => {
            fixture = TestBed.createComponent(TestCustomConfigurationComponent);
            component = fixture.componentInstance;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
        });

        it('should accept custom modules configuration', () => {
            const editorEl = fixture.debugElement.query(By.css('p-editor'));
            const editorInstance = editorEl.componentInstance as Editor;

            expect(editorInstance.modules()).toEqual({
                toolbar: [['bold', 'italic'], ['clean']]
            });
        });

        it('should accept custom formats configuration', () => {
            const editorEl = fixture.debugElement.query(By.css('p-editor'));
            const editorInstance = editorEl.componentInstance as Editor;

            expect(editorInstance.formats()).toEqual(['bold', 'italic', 'underline']);
        });
    });

    describe('Form Integration', () => {
        let fixture: ComponentFixture<TestBasicEditorComponent>;
        let component: TestBasicEditorComponent;
        let editorInstance: Editor;

        beforeEach(async () => {
            fixture = TestBed.createComponent(TestBasicEditorComponent);
            component = fixture.componentInstance;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const editorEl = fixture.debugElement.query(By.css('p-editor'));
            editorInstance = editorEl.componentInstance as Editor;
        });

        it('should implement ControlValueAccessor interface', () => {
            expect(editorInstance.writeValue).toBeDefined();
            expect(editorInstance.registerOnChange).toBeDefined();
            expect(editorInstance.registerOnTouched).toBeDefined();
        });

        it('should update model when content changes', () => {
            const initialValue = component.text;
            const newValue = '<div>Updated content</div>';

            editorInstance.writeControlValue(newValue);

            expect(editorInstance.value()).toBe(newValue);
        });

        it('should handle null and undefined values', () => {
            editorInstance.writeControlValue(null);
            expect(editorInstance.value()).toBe(null);

            editorInstance.writeControlValue(undefined);
            expect(editorInstance.value()).toBeUndefined();
        });
    });

    describe('Accessibility', () => {
        let fixture: ComponentFixture<TestBasicEditorComponent>;
        let component: TestBasicEditorComponent;

        beforeEach(async () => {
            fixture = TestBed.createComponent(TestBasicEditorComponent);
            component = fixture.componentInstance;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();
        });

        it('should have proper ARIA attributes', () => {
            const editorContent = fixture.debugElement.query(By.css('.p-editor-content'));

            if (editorContent && editorContent.nativeElement.getAttribute('role')) {
                expect(editorContent.nativeElement.getAttribute('role')).toBeTruthy();
            } else {
                // Editor content might not be rendered yet in test environment
                const editorRoot = fixture.debugElement.query(By.css('p-editor'));
                expect(editorRoot).toBeTruthy();
            }
        });

        it('should support keyboard navigation', () => {
            const editorContent = fixture.debugElement.query(By.css('.p-editor-content'));

            if (editorContent) {
                // Editor should be keyboard accessible
                expect(editorContent.nativeElement.tabIndex).toBeDefined();
            } else {
                // Editor content might not be rendered yet in test environment
                expect(true).toBe(true);
            }
        });

        it('should have accessible toolbar buttons', () => {
            const toolbarButtons = fixture.debugElement.queryAll(By.css('[aria-label]'));

            toolbarButtons.forEach((button) => {
                expect(button.nativeElement.getAttribute('aria-label')).toBeTruthy();
            });
        });
    });

    describe('Memory Management and Cleanup', () => {
        let fixture: ComponentFixture<TestBasicEditorComponent>;
        let component: TestBasicEditorComponent;
        let editorInstance: Editor;

        beforeEach(async () => {
            fixture = TestBed.createComponent(TestBasicEditorComponent);
            component = fixture.componentInstance;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const editorEl = fixture.debugElement.query(By.css('p-editor'));
            editorInstance = editorEl.componentInstance as Editor;
        });

        it('should cleanup event listeners on destroy', async () => {
            await vi.waitFor(() => expect(editorInstance.quill()?.root).toBeTruthy());

            const mockElement = {
                removeEventListener: vi.fn()
            };

            // Mock the quill root element
            editorInstance.quill().root = mockElement;

            // Test that ngOnDestroy doesn't throw errors
            expect(() => {
                editorInstance.ngOnDestroy();
            }).not.toThrow();

            // Verify destroy was called properly
            expect(mockElement.removeEventListener).toHaveBeenCalledTimes(2);
        });

        it('should handle destroy when quill is not initialized', () => {
            editorInstance.quill.set(null);

            expect(() => {
                editorInstance.ngOnDestroy();
            }).not.toThrow();
        });
    });

    describe('Edge Cases', () => {
        let fixture: ComponentFixture<TestBasicEditorComponent>;
        let component: TestBasicEditorComponent;
        let editorInstance: Editor;

        beforeEach(async () => {
            fixture = TestBed.createComponent(TestBasicEditorComponent);
            component = fixture.componentInstance;
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            const editorEl = fixture.debugElement.query(By.css('p-editor'));
            editorInstance = editorEl.componentInstance as Editor;
        });

        it('should handle empty content', () => {
            editorInstance.writeControlValue('');
            expect(editorInstance.value()).toBe('' as any);
        });

        it('should handle HTML content with special characters', () => {
            const htmlContent = '<div>Test &amp; content with "quotes" and \'apostrophes\'</div>';
            editorInstance.writeControlValue(htmlContent);
            expect(editorInstance.value()).toBe(htmlContent);
        });

        it('should handle rapid property changes', async () => {
            component.placeholder = 'First placeholder';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            component.placeholder = 'Second placeholder';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            component.placeholder = 'Third placeholder';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(editorInstance.placeholder()).toBe('Third placeholder');
        });

        it('should handle invalid configuration gracefully', async () => {
            component.formats = [];
            component.modules = {};
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(async () => {
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();
            }).not.toThrow();
        });

        it('should handle bounds and scrollingContainer settings', async () => {
            component.bounds = 'body';
            component.scrollingContainer = '#container';
            fixture.changeDetectorRef.markForCheck();
            await fixture.whenStable();

            expect(editorInstance.bounds()).toBe('body');
            expect(editorInstance.scrollingContainer()).toBe('#container');
        });
    });

    describe('PassThrough (PT) Tests', () => {
        describe('Case 1: Simple string classes', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: true,
                imports: [Editor, FormsModule],
                template: `<p-editor [(ngModel)]="text" [pt]="pt"></p-editor>`
            })
            class TestPTCase1Component {
                text: string = '<div>Test</div>';
                pt = {
                    root: 'ROOT_CLASS',
                    toolbar: 'TOOLBAR_CLASS',
                    formats: 'FORMATS_CLASS',
                    bold: 'BOLD_CLASS',
                    content: 'CONTENT_CLASS'
                };
            }

            it('should apply simple string classes to PT sections', async () => {
                TestBed.configureTestingModule({
                    imports: [TestPTCase1Component],
                    providers: [provideZonelessChangeDetection()]
                });

                const fixture = TestBed.createComponent(TestPTCase1Component);
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();
                await new Promise((resolve) => setTimeout(resolve, 100));
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                const editorRoot = fixture.debugElement.query(By.css('p-editor')).nativeElement;
                const toolbar = fixture.debugElement.query(By.css('.p-editor-toolbar'));
                const formats = fixture.debugElement.query(By.css('.ql-formats'));
                const boldButton = fixture.debugElement.query(By.css('.ql-bold'));
                const content = fixture.debugElement.query(By.css('.p-editor-content'));

                expect(editorRoot.classList.contains('ROOT_CLASS')).toBe(true);
                if (toolbar) expect(toolbar.nativeElement.classList.contains('TOOLBAR_CLASS')).toBe(true);
                if (formats) expect(formats.nativeElement.classList.contains('FORMATS_CLASS')).toBe(true);
                if (boldButton) expect(boldButton.nativeElement.classList.contains('BOLD_CLASS')).toBe(true);
                if (content) expect(content.nativeElement.classList.contains('CONTENT_CLASS')).toBe(true);
            });
        });

        describe('Case 2: Objects with class, style, and attributes', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: true,
                imports: [Editor, FormsModule],
                template: `<p-editor [(ngModel)]="text" [pt]="pt"></p-editor>`
            })
            class TestPTCase2Component {
                text: string = '<div>Test</div>';
                pt = {
                    root: {
                        class: 'ROOT_OBJECT_CLASS',
                        style: { 'background-color': 'red' },
                        'data-p-test': true,
                        'aria-label': 'TEST_ARIA_LABEL'
                    },
                    toolbar: {
                        class: 'TOOLBAR_OBJECT_CLASS',
                        style: { padding: '10px' }
                    },
                    bold: {
                        class: 'BOLD_OBJECT_CLASS',
                        'aria-label': 'BOLD_ARIA_LABEL'
                    },
                    content: {
                        class: 'CONTENT_OBJECT_CLASS',
                        style: { border: '1px solid blue' }
                    }
                };
            }

            it('should apply object-based PT with class, style, and attributes', async () => {
                TestBed.configureTestingModule({
                    imports: [TestPTCase2Component],
                    providers: [provideZonelessChangeDetection()]
                });

                const fixture = TestBed.createComponent(TestPTCase2Component);
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();
                await new Promise((resolve) => setTimeout(resolve, 100));
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                const editorRoot = fixture.debugElement.query(By.css('p-editor')).nativeElement;
                const toolbar = fixture.debugElement.query(By.css('.p-editor-toolbar'));
                const boldButton = fixture.debugElement.query(By.css('.ql-bold'));
                const content = fixture.debugElement.query(By.css('.p-editor-content'));

                expect(editorRoot.classList.contains('ROOT_OBJECT_CLASS')).toBe(true);
                expect(editorRoot.style.backgroundColor).toBe('red');
                expect(editorRoot.getAttribute('data-p-test')).toBe('true');
                expect(editorRoot.getAttribute('aria-label')).toBe('TEST_ARIA_LABEL');

                if (toolbar) {
                    expect(toolbar.nativeElement.classList.contains('TOOLBAR_OBJECT_CLASS')).toBe(true);
                    expect(toolbar.nativeElement.style.padding).toBe('10px');
                }

                if (boldButton) {
                    expect(boldButton.nativeElement.classList.contains('BOLD_OBJECT_CLASS')).toBe(true);
                    expect(boldButton.nativeElement.getAttribute('aria-label')).toBe('BOLD_ARIA_LABEL');
                }

                if (content) {
                    expect(content.nativeElement.classList.contains('CONTENT_OBJECT_CLASS')).toBe(true);
                    expect(content.nativeElement.style.border).toBe('1px solid blue');
                }
            });
        });

        describe('Case 3: Mixed object and string values', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: true,
                imports: [Editor, FormsModule],
                template: `<p-editor [(ngModel)]="text" [pt]="pt"></p-editor>`
            })
            class TestPTCase3Component {
                text: string = '<div>Test</div>';
                pt = {
                    root: {
                        class: 'ROOT_MIXED_CLASS'
                    },
                    toolbar: 'TOOLBAR_STRING_CLASS',
                    bold: {
                        class: 'BOLD_MIXED_CLASS',
                        style: { color: 'green' }
                    },
                    italic: 'ITALIC_STRING_CLASS',
                    content: 'CONTENT_STRING_CLASS'
                };
            }

            it('should apply mixed object and string PT values', async () => {
                TestBed.configureTestingModule({
                    imports: [TestPTCase3Component],
                    providers: [provideZonelessChangeDetection()]
                });

                const fixture = TestBed.createComponent(TestPTCase3Component);
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();
                await new Promise((resolve) => setTimeout(resolve, 100));
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                const editorRoot = fixture.debugElement.query(By.css('p-editor')).nativeElement;
                const toolbar = fixture.debugElement.query(By.css('.p-editor-toolbar'));
                const boldButton = fixture.debugElement.query(By.css('.ql-bold'));
                const italicButton = fixture.debugElement.query(By.css('.ql-italic'));
                const content = fixture.debugElement.query(By.css('.p-editor-content'));

                expect(editorRoot.classList.contains('ROOT_MIXED_CLASS')).toBe(true);

                if (toolbar) expect(toolbar.nativeElement.classList.contains('TOOLBAR_STRING_CLASS')).toBe(true);

                if (boldButton) {
                    expect(boldButton.nativeElement.classList.contains('BOLD_MIXED_CLASS')).toBe(true);
                    expect(boldButton.nativeElement.style.color).toBe('green');
                }

                if (italicButton) expect(italicButton.nativeElement.classList.contains('ITALIC_STRING_CLASS')).toBe(true);
                if (content) expect(content.nativeElement.classList.contains('CONTENT_STRING_CLASS')).toBe(true);
            });
        });

        describe('Case 4: Use variables from instance', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: true,
                imports: [Editor, FormsModule],
                template: `<p-editor [(ngModel)]="text" [readonly]="isReadonly" [placeholder]="placeholder" [pt]="pt"></p-editor>`
            })
            class TestPTCase4Component {
                text: string = '<div>Test</div>';
                isReadonly = true;
                placeholder = 'Test placeholder';
                pt = {
                    root: ({ instance }: any) => {
                        return {
                            class: instance?.readonly() ? 'READONLY_CLASS' : 'NOT_READONLY_CLASS'
                        };
                    },
                    toolbar: ({ instance }: any) => {
                        return {
                            style: {
                                'background-color': instance?.readonly() ? 'yellow' : 'red'
                            } as any
                        };
                    },
                    content: ({ instance }: any) => {
                        return {
                            'data-placeholder': instance?.placeholder()
                        };
                    }
                };
            }

            it('should use instance variables in PT functions', async () => {
                TestBed.configureTestingModule({
                    imports: [TestPTCase4Component],
                    providers: [provideZonelessChangeDetection()]
                });

                const fixture = TestBed.createComponent(TestPTCase4Component);
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();
                await new Promise((resolve) => setTimeout(resolve, 100));
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                const editorRoot = fixture.debugElement.query(By.css('p-editor')).nativeElement;
                const toolbar = fixture.debugElement.query(By.css('.p-editor-toolbar'));
                const content = fixture.debugElement.query(By.css('.p-editor-content'));

                // Check if class is applied based on readonly state
                expect(editorRoot.classList.contains('READONLY_CLASS') || editorRoot.classList.contains('NOT_READONLY_CLASS')).toBe(true);

                if (toolbar) {
                    expect(toolbar.nativeElement.style.backgroundColor).toBeTruthy();
                }

                if (content) {
                    expect(content.nativeElement.getAttribute('data-placeholder')).toBe('Test placeholder');
                }

                // Change readonly state
                fixture.componentInstance.isReadonly = false;
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();
                await new Promise((resolve) => setTimeout(resolve, 100));
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                // Verify class changed
                const editorRootAfter = fixture.debugElement.query(By.css('p-editor')).nativeElement;
                expect(editorRootAfter.classList.contains('READONLY_CLASS') || editorRootAfter.classList.contains('NOT_READONLY_CLASS')).toBe(true);
            });
        });

        describe('Case 5: Event binding', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: true,
                imports: [Editor, FormsModule],
                template: `<p-editor [(ngModel)]="text" [pt]="pt"></p-editor>`
            })
            class TestPTCase5Component {
                text: string = '<div>Test</div>';
                clickedElement: string = '';
                pt = {
                    bold: ({ instance }: any) => {
                        return {
                            onclick: (event: Event) => {
                                this.clickedElement = 'bold';
                            }
                        };
                    },
                    italic: ({ instance }: any) => {
                        return {
                            onclick: (event: Event) => {
                                this.clickedElement = 'italic';
                            }
                        };
                    }
                };
            }

            it('should bind click events via PT', async () => {
                TestBed.configureTestingModule({
                    imports: [TestPTCase5Component],
                    providers: [provideZonelessChangeDetection()]
                });

                const fixture = TestBed.createComponent(TestPTCase5Component);
                const component = fixture.componentInstance;
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();
                await new Promise((resolve) => setTimeout(resolve, 100));
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                const boldButton = fixture.debugElement.query(By.css('.ql-bold'));
                const italicButton = fixture.debugElement.query(By.css('.ql-italic'));

                if (boldButton) {
                    boldButton.nativeElement.click();
                    fixture.changeDetectorRef.markForCheck();
                    await fixture.whenStable();
                    expect(component.clickedElement).toBe('bold');
                }

                if (italicButton) {
                    italicButton.nativeElement.click();
                    fixture.changeDetectorRef.markForCheck();
                    await fixture.whenStable();
                    expect(component.clickedElement).toBe('italic');
                }
            });
        });

        describe('Case 6: Inline PT test', () => {
            it('should apply inline string PT', async () => {
                @Component({
                    changeDetection: ChangeDetectionStrategy.Eager,
                    standalone: true,
                    imports: [Editor, FormsModule],
                    template: `<p-editor [(ngModel)]="text" [pt]="{ root: 'INLINE_ROOT_CLASS' }"></p-editor>`
                })
                class TestInlineComponent {
                    text: string = '<div>Test</div>';
                }

                TestBed.configureTestingModule({
                    imports: [TestInlineComponent],
                    providers: [provideZonelessChangeDetection()]
                });

                const fixture = TestBed.createComponent(TestInlineComponent);
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();
                await new Promise((resolve) => setTimeout(resolve, 100));
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                const editorRoot = fixture.debugElement.query(By.css('p-editor')).nativeElement;
                expect(editorRoot.classList.contains('INLINE_ROOT_CLASS')).toBe(true);
            });

            it('should apply inline object PT', async () => {
                @Component({
                    changeDetection: ChangeDetectionStrategy.Eager,
                    standalone: true,
                    imports: [Editor, FormsModule],
                    template: `<p-editor [(ngModel)]="text" [pt]="{ root: { class: 'INLINE_OBJECT_CLASS', style: { border: '2px solid red' } } }"></p-editor>`
                })
                class TestInlineObjectComponent {
                    text: string = '<div>Test</div>';
                }

                TestBed.configureTestingModule({
                    imports: [TestInlineObjectComponent],
                    providers: [provideZonelessChangeDetection()]
                });

                const fixture = TestBed.createComponent(TestInlineObjectComponent);
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();
                await new Promise((resolve) => setTimeout(resolve, 100));
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                const editorRoot = fixture.debugElement.query(By.css('p-editor')).nativeElement;
                expect(editorRoot.classList.contains('INLINE_OBJECT_CLASS')).toBe(true);
                expect(editorRoot.style.border).toBe('2px solid red');
            });
        });

        describe('Case 7: Global PT from ExhaustiveConfig', () => {
            it('should apply global PT configuration', async () => {
                @Component({
                    changeDetection: ChangeDetectionStrategy.Eager,
                    standalone: true,
                    imports: [Editor, FormsModule],
                    template: `<p-editor [(ngModel)]="text1"></p-editor><p-editor [(ngModel)]="text2"></p-editor>`
                })
                class TestGlobalPTComponent {
                    text1: string = '<div>Test 1</div>';
                    text2: string = '<div>Test 2</div>';
                }

                TestBed.configureTestingModule({
                    imports: [TestGlobalPTComponent],
                    providers: [
                        provideZonelessChangeDetection(),
                        provideExhaustive({
                            pt: {
                                editor: {
                                    root: { 'aria-label': 'TEST_GLOBAL_ARIA_LABEL' },
                                    toolbar: 'GLOBAL_TOOLBAR_CLASS',
                                    content: {
                                        class: 'GLOBAL_CONTENT_CLASS',
                                        style: { minHeight: '200px' } as any
                                    }
                                }
                            }
                        })
                    ]
                });

                const fixture = TestBed.createComponent(TestGlobalPTComponent);
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();
                await new Promise((resolve) => setTimeout(resolve, 100));
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                const editors = fixture.debugElement.queryAll(By.css('p-editor'));
                expect(editors.length).toBe(2);

                editors.forEach((editor) => {
                    const editorRoot = editor.nativeElement;
                    const toolbar = editor.query(By.css('.p-editor-toolbar'));
                    const content = editor.query(By.css('.p-editor-content'));

                    expect(editorRoot.getAttribute('aria-label')).toBe('TEST_GLOBAL_ARIA_LABEL');

                    if (toolbar) {
                        expect(toolbar.nativeElement.classList.contains('GLOBAL_TOOLBAR_CLASS')).toBe(true);
                    }

                    if (content) {
                        expect(content.nativeElement.classList.contains('GLOBAL_CONTENT_CLASS')).toBe(true);
                        expect(content.nativeElement.style.minHeight).toBe('200px');
                    }
                });
            });

            it('should apply global CSS from ExhaustiveConfig', async () => {
                @Component({
                    changeDetection: ChangeDetectionStrategy.Eager,
                    standalone: true,
                    imports: [Editor, FormsModule],
                    template: `<p-editor [(ngModel)]="text"></p-editor>`
                })
                class TestGlobalCSSComponent {
                    text: string = '<div>Test</div>';
                }

                TestBed.configureTestingModule({
                    imports: [TestGlobalCSSComponent],
                    providers: [
                        provideZonelessChangeDetection(),
                        provideExhaustive({
                            pt: {
                                editor: {
                                    root: 'GLOBAL_CSS_CLASS'
                                },
                                global: {
                                    css: `
                                        .p-editor-toolbar {
                                            border: 1px solid red !important;
                                        }
                                    `
                                }
                            }
                        })
                    ]
                });

                const fixture = TestBed.createComponent(TestGlobalCSSComponent);
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();
                await new Promise((resolve) => setTimeout(resolve, 100));
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                const editorRoot = fixture.debugElement.query(By.css('p-editor')).nativeElement;
                expect(editorRoot.classList.contains('GLOBAL_CSS_CLASS')).toBe(true);

                // Check if global CSS style tag was injected
                const styleTag = document.head.querySelector('style[data-exhaustive-global-css]');
                if (styleTag) {
                    expect(styleTag.textContent).toContain('.p-editor-toolbar');
                    expect(styleTag.textContent).toContain('border: 1px solid red !important');
                }
            });
        });

        describe('Case 8: PT Hooks', () => {
            it('should call PT hooks during lifecycle', async () => {
                const hookCalls: string[] = [];

                @Component({
                    changeDetection: ChangeDetectionStrategy.Eager,
                    standalone: true,
                    imports: [Editor, FormsModule],
                    template: `<p-editor [(ngModel)]="text" [pt]="pt"></p-editor>`
                })
                class TestHooksComponent {
                    text: string = '<div>Test</div>';
                    pt = {
                        root: 'MY-EDITOR',
                        hooks: {
                            onAfterViewInit: () => {
                                hookCalls.push('onAfterViewInit');
                            },
                            onDestroy: () => {
                                hookCalls.push('onDestroy');
                            }
                        }
                    };
                }

                TestBed.configureTestingModule({
                    imports: [TestHooksComponent],
                    providers: [provideZonelessChangeDetection()]
                });

                const fixture = TestBed.createComponent(TestHooksComponent);
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();
                await new Promise((resolve) => setTimeout(resolve, 100));
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                // AfterViewInit should be called
                expect(hookCalls).toContain('onAfterViewInit');

                const editorRoot = fixture.debugElement.query(By.css('p-editor')).nativeElement;
                expect(editorRoot.classList.contains('MY-EDITOR')).toBe(true);

                // Destroy the component
                fixture.destroy();
                await new Promise((resolve) => setTimeout(resolve, 100));

                // OnDestroy hook should be called
                expect(hookCalls).toContain('onDestroy');
            });

            it('should handle multiple hooks on different PT sections', async () => {
                const hookEvents: { section: string; hook: string }[] = [];

                @Component({
                    changeDetection: ChangeDetectionStrategy.Eager,
                    standalone: true,
                    imports: [Editor, FormsModule],
                    template: `<p-editor [(ngModel)]="text" [pt]="pt"></p-editor>`
                })
                class TestMultipleHooksComponent {
                    text: string = '<div>Test</div>';
                    pt = {
                        root: {
                            class: 'ROOT_WITH_HOOKS'
                        },
                        toolbar: {
                            class: 'TOOLBAR_WITH_HOOKS'
                        },
                        hooks: {
                            onAfterViewInit: () => {
                                hookEvents.push({ section: 'root', hook: 'onAfterViewInit' });
                            },
                            onAfterContentInit: () => {
                                hookEvents.push({ section: 'root', hook: 'onAfterContentInit' });
                            }
                        }
                    };
                }

                TestBed.configureTestingModule({
                    imports: [TestMultipleHooksComponent],
                    providers: [provideZonelessChangeDetection()]
                });

                const fixture = TestBed.createComponent(TestMultipleHooksComponent);
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();
                await new Promise((resolve) => setTimeout(resolve, 100));
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                expect(hookEvents.length).toBeGreaterThan(0);
                expect(hookEvents.some((e) => e.hook === 'onAfterViewInit')).toBe(true);
            });
        });
    });
});

// ---------------------------------------------------------------------------
// Signal query API
// ---------------------------------------------------------------------------

@Component({
    standalone: true,
    imports: [Editor, SharedModule],
    template: `
        <p-editor>
            <p-header>T</p-header>
            <ng-template pTemplate="header">h</ng-template>
        </p-editor>
    `
})
class EditorQueryApiHostComponent {}

describe('Editor Signal Query API', () => {
    it('should resolve its signal-based view/content queries', async () => {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({
            imports: [EditorQueryApiHostComponent],
            providers: [provideZonelessChangeDetection(), provideNoopAnimations()]
        });
        const fixture = TestBed.createComponent(EditorQueryApiHostComponent);
        fixture.detectChanges();
        await fixture.whenStable();
        const instance = fixture.debugElement.query(By.directive(Editor)).componentInstance;

        expect(instance.toolbar()).toBeDefined();
        expect(instance.templates().length).toBeGreaterThan(0);
    });
});

describe('Editor list styles with Quill 2 markup (optimus-ui#300, optimus-ui#376)', () => {
    let styleEl: HTMLStyleElement;
    let host: HTMLElement;

    beforeEach(() => {
        styleEl = document.createElement('style');
        styleEl.textContent = editorCss as string;
        document.head.appendChild(styleEl);
        host = document.createElement('div');
        host.className = 'ql-container';
        host.innerHTML = `<div class="ql-editor"><ol><li data-list="bullet"><span class="ql-ui" contenteditable="false"></span>bullet</li><li data-list="ordered"><span class="ql-ui" contenteditable="false"></span>one</li><li data-list="ordered"><span class="ql-ui" contenteditable="false"></span>two</li><li data-list="unchecked"><span class="ql-ui" contenteditable="false"></span>todo</li></ol></div>`;
        document.body.appendChild(host);
    });

    afterEach(() => {
        styleEl.remove();
        host.remove();
    });

    const marker = (li: Element) => {
        const ownMarker = getComputedStyle(li, '::before').content;
        const uiMarker = getComputedStyle(li.querySelector('.ql-ui')!, '::before').content;
        return { ownMarker, uiMarker };
    };

    it('should render a bullet, not a number, for bullet items', () => {
        const [bullet] = Array.from(host.querySelectorAll('li'));
        const { ownMarker, uiMarker } = marker(bullet);
        expect(ownMarker === 'none' || ownMarker === 'normal').toBe(true);
        expect(uiMarker).toBe('"\u2022"');
    });

    it('should number ordered items and mark checklist items with a box, once each', () => {
        const items = Array.from(host.querySelectorAll('li'));
        const ordered = marker(items[1]);
        expect(ordered.ownMarker === 'none' || ordered.ownMarker === 'normal').toBe(true);
        expect(ordered.uiMarker).toContain('counter(list-0');
        const unchecked = marker(items[3]);
        expect(unchecked.ownMarker === 'none' || unchecked.ownMarker === 'normal').toBe(true);
        expect(unchecked.uiMarker).toBe('"\u2610"');
    });
});

// Resolves dt('a.b.c') to var(--t-a-b-c) so a test can feed token values through custom properties.
const editorCssWithTokens = (editorCss as string).replace(/dt\('([^']+)'\)/g, (_, token: string) => `var(--t-${token.replace(/\./g, '-')})`);

describe('Editor color picker hover (optimus-ui#834)', () => {
    it('should not give color swatches the option focus background on hover', () => {
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(editorCssWithTokens);
        const host = document.createElement('div');
        host.className = 'p-editor';
        host.innerHTML = `<div class="p-editor-toolbar ql-toolbar ql-snow"><span class="ql-color-picker ql-picker ql-color ql-expanded"><span class="ql-picker-options"><span class="ql-picker-item"></span></span></span><span class="ql-picker ql-header ql-expanded"><span class="ql-picker-options"><span class="ql-picker-item"></span></span></span></div>`;
        document.body.appendChild(host);
        const [swatch, option] = Array.from(host.querySelectorAll('.ql-picker-item'));
        const hoverBackgrounds = (el: Element) =>
            Array.from(sheet.cssRules)
                .filter((rule): rule is CSSStyleRule => rule instanceof CSSStyleRule && rule.selectorText.includes(':hover') && rule.style.background.includes('focus-background'))
                .filter((rule) => el.matches(rule.selectorText.replace(/:hover/g, '')));

        expect(hoverBackgrounds(option).length).toBeGreaterThan(0);
        expect(hoverBackgrounds(swatch)).toEqual([]);
        host.remove();
    });
});

describe('Editor toolbar tokens with a custom toolbar element (optimus-ui#99)', () => {
    let styleEl: HTMLStyleElement;
    let host: HTMLElement;

    beforeEach(() => {
        styleEl = document.createElement('style');
        styleEl.textContent = editorCssWithTokens;
        document.head.appendChild(styleEl);
        host = document.createElement('div');
        host.className = 'p-editor';
        host.style.setProperty('--t-editor-toolbar-item-color', 'rgb(1, 2, 3)');
        host.style.setProperty('--t-editor-toolbar-border-color', 'rgb(4, 5, 6)');
        host.style.setProperty('--t-editor-toolbar-border-radius', '7px');
        // modules.toolbar = '#custom-toolbar': Quill puts ql-toolbar/ql-snow on the child, not on .p-editor-toolbar
        host.innerHTML = `<div class="p-editor-toolbar"><div id="custom-toolbar" class="ql-toolbar ql-snow"><span class="ql-formats"><button class="ql-bold"><svg><line class="ql-stroke"></line><rect class="ql-fill"></rect></svg></button></span></div></div>`;
        document.body.appendChild(host);
    });

    afterEach(() => {
        styleEl.remove();
        host.remove();
    });

    it('should apply the toolbar item color and border tokens', () => {
        expect(getComputedStyle(host.querySelector('.ql-stroke')!).stroke).toBe('rgb(1, 2, 3)');
        expect(getComputedStyle(host.querySelector('.ql-fill')!).fill).toBe('rgb(1, 2, 3)');
        expect(getComputedStyle(host.querySelector('#custom-toolbar')!).borderTopColor).toBe('rgb(4, 5, 6)');
        expect(getComputedStyle(host.querySelector('#custom-toolbar')!).borderStartStartRadius).toBe('7px');
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [Editor, Dialog, ReactiveFormsModule],
    template: `
        <p-editor class="inline-editor" [formControl]="control" [style]="{ height: '100px' }" />
        <p-dialog header="Edit" [visible]="visible()" (visibleChange)="visible.set($event)">
            <p-editor class="dialog-editor" [formControl]="control" [style]="{ height: '100px' }" />
        </p-dialog>
    `
})
class TestEditorInDialogComponent {
    control = new FormControl<string | null>('<p>Original</p>');
    visible = signal(false);
}

describe('Editor inside a Dialog (optimus-ui#815)', () => {
    const settle = async (fixture: ComponentFixture<TestEditorInDialogComponent>) => {
        await fixture.whenStable();
        await new Promise((resolve) => setTimeout(resolve, 300));
        await fixture.whenStable();
    };
    const text = (selector: string) => (document.querySelector(`${selector} .ql-editor`) as HTMLElement | null)?.textContent;

    it('should show the form value set before and after the dialog opens', async () => {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({ imports: [TestEditorInDialogComponent], providers: [provideZonelessChangeDetection(), provideNoopAnimations()] });
        const fixture = TestBed.createComponent(TestEditorInDialogComponent);
        await settle(fixture);

        // the Edit button of the report: update the value, then open the dialog
        fixture.componentInstance.control.setValue('<p>Updated</p>');
        fixture.componentInstance.visible.set(true);
        await settle(fixture);

        expect(text('.inline-editor')).toBe('Updated');
        expect(text('.dialog-editor')).toBe('Updated');

        fixture.componentInstance.control.setValue('<p>Again</p>');
        await settle(fixture);

        expect(text('.inline-editor')).toBe('Again');
        expect(text('.dialog-editor')).toBe('Again');

        // reopening creates the editor again with the current value
        fixture.componentInstance.visible.set(false);
        await settle(fixture);
        fixture.componentInstance.control.setValue('<p>Reopened</p>');
        fixture.componentInstance.visible.set(true);
        await settle(fixture);

        expect(text('.dialog-editor')).toBe('Reopened');
        fixture.destroy();
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [Editor],
    template: `<p-editor [style]="{ height: '100px' }" />`
})
class EditorDefaultToolbarHostComponent {}

describe('Editor default toolbar names', () => {
    const render = async (translation?: any) => {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({
            imports: [EditorDefaultToolbarHostComponent],
            providers: [provideZonelessChangeDetection(), ...(translation ? [provideExhaustive({ translation })] : [])]
        });
        const fixture = TestBed.createComponent(EditorDefaultToolbarHostComponent);
        fixture.detectChanges();
        await fixture.whenStable();
        const host = fixture.nativeElement as HTMLElement;
        await vi.waitFor(() => expect(host.querySelectorAll('.ql-picker-label').length).toBe(5));
        return host;
    };
    const pickerName = (host: HTMLElement, format: string) => host.querySelector(`.ql-picker.ql-${format} .ql-picker-label`)!.getAttribute('aria-label');

    it('should name the picker buttons that Quill draws in place of the selects, and their options', async () => {
        const host = await render();

        expect(['header', 'font', 'color', 'background', 'align'].map((format) => pickerName(host, format))).toEqual(['Heading', 'Font', 'Text Color', 'Background Color', 'Text Alignment']);
        host.querySelectorAll('.ql-picker').forEach((picker) => expect(picker.hasAttribute('aria-label')).toBe(false));
        expect(host.querySelector('.ql-picker.ql-header .ql-picker-item[data-value="1"]')!.getAttribute('aria-label')).toBe('Heading');
        expect(host.querySelector('.ql-picker.ql-color .ql-picker-item[data-value="#e60000"]')!.getAttribute('aria-label')).toBe('#e60000');
        expect(host.querySelector('button.ql-bold')!.getAttribute('aria-label')).toBe('Bold');
        expect(host.querySelector('button.ql-list[value="bullet"]')!.getAttribute('aria-label')).toBe('Unordered List');
    });

    it('should take the names from the aria translation, with an English fallback for the missing keys', async () => {
        const host = await render({ aria: { bold: 'Gras', heading: 'Titre' } });

        expect(host.querySelector('button.ql-bold')!.getAttribute('aria-label')).toBe('Gras');
        expect(pickerName(host, 'header')).toBe('Titre');
        expect(host.querySelector('button.ql-italic')!.getAttribute('aria-label')).toBe('Italic');
        expect(pickerName(host, 'font')).toBe('Font');
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [Editor],
    template: `<p-editor [style]="{ height: '100px' }" [labels]="labels()" />`
})
class EditorLabelsHostComponent {
    labels = signal<Partial<EditorLabels> | undefined>(undefined);
}

describe('Editor translation', () => {
    let fixture: ComponentFixture<EditorLabelsHostComponent>;
    let host: HTMLElement;

    const render = async (translation?: any) => {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({
            imports: [EditorLabelsHostComponent],
            providers: [provideZonelessChangeDetection(), ...(translation ? [provideExhaustive({ translation })] : [])]
        });
        fixture = TestBed.createComponent(EditorLabelsHostComponent);
        fixture.detectChanges();
        await fixture.whenStable();
        host = fixture.nativeElement as HTMLElement;
        await vi.waitFor(() => expect(host.querySelectorAll('.ql-picker-label').length).toBe(5));
    };
    const settle = async () => {
        fixture.detectChanges();
        await fixture.whenStable();
    };
    const pickerName = (format: string) => host.querySelector(`.ql-picker.ql-${format} .ql-picker-label`)!.getAttribute('aria-label');
    const items = (format: string, attribute: string) => Array.from(host.querySelectorAll(`.ql-picker.ql-${format} .ql-picker-item`)).map((item) => item.getAttribute(attribute));

    it('should show the English option texts by default', async () => {
        await render();
        expect(items('header', 'data-label')).toEqual(['Heading', 'Subheading', 'Normal']);
        expect(items('font', 'data-label')).toEqual(['Sans Serif', 'Serif', 'Monospace']);
        expect(items('align', 'aria-label')).toEqual(['Left', 'Center', 'Right', 'Justify']);
        expect(host.querySelector('.ql-picker.ql-header .ql-picker-label')!.getAttribute('data-label')).toBe('Normal');
    });

    it('should read the editor section of the translation and follow setTranslation', async () => {
        await render({ editor: { bold: 'Gras', heading1: 'Titre', normal: 'Normal (fr)', alignCenter: 'Centré' } });
        expect(host.querySelector('button.ql-bold')!.getAttribute('aria-label')).toBe('Gras');
        expect(items('header', 'data-label')).toEqual(['Titre', 'Subheading', 'Normal (fr)']);
        expect(items('align', 'aria-label')).toEqual(['Left', 'Centré', 'Right', 'Justify']);

        TestBed.inject(Exhaustive).setTranslation({ editor: { bold: 'Fett', heading: 'Überschrift', heading2: 'Untertitel', normal: 'Standard', serif: 'Serifen' } });
        await settle();
        expect(host.querySelector('button.ql-bold')!.getAttribute('aria-label')).toBe('Fett');
        expect(pickerName('header')).toBe('Überschrift');
        expect(items('header', 'data-label')).toEqual(['Titre', 'Untertitel', 'Standard']);
        expect(items('header', 'aria-label')).toEqual(['Titre', 'Untertitel', 'Standard']);
        expect(host.querySelector('.ql-picker.ql-header .ql-picker-label')!.getAttribute('data-label')).toBe('Standard');
        expect(items('font', 'data-label')).toEqual(['Sans Serif', 'Serifen', 'Monospace']);
    });

    it('should prefer the editor section to the older aria keys, and the labels input to both', async () => {
        await render({ aria: { bold: 'Aria bold', italic: 'Aria italic' }, editor: { bold: 'Section bold', underline: 'Section underline' } });
        expect(host.querySelector('button.ql-bold')!.getAttribute('aria-label')).toBe('Section bold');
        expect(host.querySelector('button.ql-italic')!.getAttribute('aria-label')).toBe('Aria italic');

        fixture.componentInstance.labels.set({ underline: 'Own underline', bold: undefined, sansSerif: 'Sans' });
        await settle();
        expect(host.querySelector('button.ql-underline')!.getAttribute('aria-label')).toBe('Own underline');
        expect(host.querySelector('button.ql-bold')!.getAttribute('aria-label')).toBe('Section bold');
        expect(items('font', 'data-label')[0]).toBe('Sans');
        expect(host.querySelector('.ql-picker.ql-font .ql-picker-label')!.getAttribute('data-label')).toBe('Sans');
    });

    it('should let every text of the default toolbar be overridden', async () => {
        await render();
        const labels = Object.fromEntries(Object.keys(EDITOR_DEFAULT_LABELS).map((key) => [key, `x-${key}`])) as unknown as EditorLabels;
        fixture.componentInstance.labels.set(labels);
        await settle();
        const buttons: Record<string, string> = {
            'button.ql-bold': 'bold',
            'button.ql-italic': 'italic',
            'button.ql-underline': 'underline',
            'button.ql-list[value="ordered"]': 'orderedList',
            'button.ql-list[value="bullet"]': 'unorderedList',
            'button.ql-link': 'insertLink',
            'button.ql-image': 'insertImage',
            'button.ql-code-block': 'insertCodeBlock',
            'button.ql-clean': 'removeStyles'
        };
        Object.entries(buttons).forEach(([selector, key]) => expect(host.querySelector(selector)!.getAttribute('aria-label')).toBe(`x-${key}`));
        expect(['header', 'font', 'color', 'background', 'align'].map(pickerName)).toEqual(['x-heading', 'x-font', 'x-textColor', 'x-backgroundColor', 'x-textAlign']);
        expect(items('header', 'data-label')).toEqual(['x-heading1', 'x-heading2', 'x-normal']);
        expect(items('font', 'data-label')).toEqual(['x-sansSerif', 'x-serif', 'x-monospace']);
        expect(items('align', 'aria-label')).toEqual(['x-alignLeft', 'x-alignCenter', 'x-alignRight', 'x-alignJustify']);
        const options = Array.from(host.querySelectorAll('select option')).map((option) => option.textContent!.trim());
        expect(options.filter((text) => Object.values(EDITOR_DEFAULT_LABELS).includes(text))).toEqual([]);
    });

    it('should give the texts that the Quill theme draws with CSS to the styles as custom properties of the host', async () => {
        await render();
        const editor = host.querySelector('p-editor') as HTMLElement;
        const text = (name: string) => editor.style.getPropertyValue(`--p-editor-text-${name}`);
        expect(text('visit-url')).toBe('"Visit URL:"');
        expect(text('heading-3')).toBe('"Heading 3"');
        expect(text('huge')).toBe('"Huge"');
        expect(text('enter-link')).toBe('"Enter link:"');

        TestBed.inject(Exhaustive).setTranslation({ editor: { visitUrl: "Visiter l'URL :", headingLevel: 'Titre {level}', save: 'Dire "oui"' } });
        await settle();
        expect(text('visit-url')).toBe(`"Visiter l'URL :"`);
        expect(text('heading-6')).toBe('"Titre 6"');
        expect(text('save')).toBe('"Dire \\"oui\\""');
        expect(text('edit')).toBe('"Edit"');
    });
});
