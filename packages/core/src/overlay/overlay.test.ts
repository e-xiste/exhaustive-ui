import { ChangeDetectionStrategy, Component, DebugElement, input, provideZonelessChangeDetection, signal, ɵgetDocument, ɵsetDocument } from '@angular/core';
import { ɵgetDOM, ɵsetRootDomAdapter } from '@angular/common';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { Overlay } from './overlay';
import { Panel } from '@exhaustive-ui/core/panel';
import { Select } from '@exhaustive-ui/core/select';

import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { SharedModule } from '@exhaustive-ui/core/api';
import { Exhaustive, provideExhaustive } from '@exhaustive-ui/core/config';
describe('Overlay', () => {
    describe('PassThrough API', () => {
        @Component({
            changeDetection: ChangeDetectionStrategy.Eager,
            standalone: true,
            imports: [Overlay],
            template: `<p-overlay [visible]="visible()" [mode]="mode()" [pt]="pt()">
                <div class="test-content">Test Content</div>
            </p-overlay>`
        })
        class TestPTOverlayComponent {
            visible = input<boolean>(false);
            mode = input<'overlay' | 'modal'>('overlay');
            pt = input<any>();
        }

        let fixture: ComponentFixture<TestPTOverlayComponent>;
        let overlayElement: DebugElement;

        beforeEach(async () => {
            await TestBed.configureTestingModule({
                imports: [TestPTOverlayComponent, BrowserAnimationsModule],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            fixture = TestBed.createComponent(TestPTOverlayComponent);
            fixture.componentRef.setInput('visible', true);
            fixture.detectChanges();
            overlayElement = fixture.debugElement.query(By.css('p-overlay'));
        });

        describe('Case 1: Simple string classes', () => {
            it('should apply string class to host section', async () => {
                fixture.componentRef.setInput('pt', { host: 'HOST_CLASS' });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                expect(overlayElement.nativeElement.classList.contains('HOST_CLASS')).toBe(true);
            });

            it('should apply string class to root section', async () => {
                fixture.componentRef.setInput('pt', { root: 'ROOT_CLASS' });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                const rootElement = overlayElement.nativeElement.querySelector('[data-pc-section="root"]');
                expect(rootElement?.classList.contains('ROOT_CLASS')).toBe(true);
            });

            it('should apply string class to content section', async () => {
                fixture.componentRef.setInput('pt', { content: 'CONTENT_CLASS' });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                const contentElement = overlayElement.nativeElement.querySelector('[data-pc-section="content"]');
                expect(contentElement?.classList.contains('CONTENT_CLASS')).toBe(true);
            });
        });

        describe('Case 2: Objects (class, style, data, aria)', () => {
            it('should apply object with class to host section', async () => {
                fixture.componentRef.setInput('pt', { host: { class: 'HOST_OBJ_CLASS' } });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                expect(overlayElement.nativeElement.classList.contains('HOST_OBJ_CLASS')).toBe(true);
            });

            it('should apply object with class to root section', async () => {
                fixture.componentRef.setInput('pt', { root: { class: 'ROOT_OBJ_CLASS' } });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                const rootElement = overlayElement.nativeElement.querySelector('[data-pc-section="root"]');
                expect(rootElement?.classList.contains('ROOT_OBJ_CLASS')).toBe(true);
            });

            it('should apply object with style to root section', async () => {
                fixture.componentRef.setInput('pt', { root: { style: { color: 'red', fontSize: '20px' } } });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                const rootElement = overlayElement.nativeElement.querySelector('[data-pc-section="root"]');
                expect(rootElement?.style.color).toBe('red');
                expect(rootElement?.style.fontSize).toBe('20px');
            });

            it('should apply object with data attributes to root section', async () => {
                fixture.componentRef.setInput('pt', { root: { 'data-test-id': 'root-test' } });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                const rootElement = overlayElement.nativeElement.querySelector('[data-pc-section="root"]');
                expect(rootElement?.getAttribute('data-test-id')).toBe('root-test');
            });

            it('should apply object with aria attributes to root section', async () => {
                fixture.componentRef.setInput('pt', { root: { 'aria-label': 'Overlay Test' } });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                const rootElement = overlayElement.nativeElement.querySelector('[data-pc-section="root"]');
                expect(rootElement?.getAttribute('aria-label')).toBe('Overlay Test');
            });

            it('should apply object with multiple properties to content section', async () => {
                fixture.componentRef.setInput('pt', {
                    content: {
                        class: 'CONTENT_OBJ_CLASS',
                        style: { backgroundColor: 'blue' },
                        'data-section': 'content'
                    }
                });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                const contentElement = overlayElement.nativeElement.querySelector('[data-pc-section="content"]');
                expect(contentElement?.classList.contains('CONTENT_OBJ_CLASS')).toBe(true);
                expect(contentElement?.style.backgroundColor).toBe('blue');
                expect(contentElement?.getAttribute('data-section')).toBe('content');
            });
        });

        describe('Case 3: Mixed object and string values', () => {
            it('should apply mixed values to root section', async () => {
                fixture.componentRef.setInput('pt', {
                    root: {
                        class: 'ROOT_MIXED_CLASS',
                        style: { margin: '5px' }
                    }
                });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                const rootElement = overlayElement.nativeElement.querySelector('[data-pc-section="root"]');
                expect(rootElement?.classList.contains('ROOT_MIXED_CLASS')).toBe(true);
                expect(rootElement?.style.margin).toBe('5px');
            });

            it('should apply mixed values to content section', async () => {
                fixture.componentRef.setInput('pt', {
                    content: {
                        class: 'CONTENT_MIXED_CLASS',
                        style: { padding: '10px' }
                    }
                });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                const contentElement = overlayElement.nativeElement.querySelector('[data-pc-section="content"]');
                expect(contentElement?.classList.contains('CONTENT_MIXED_CLASS')).toBe(true);
                expect(contentElement?.style.padding).toBe('10px');
            });
        });

        describe('Case 4: Use variables from instance', () => {
            it('should access visible property from instance in pt', async () => {
                fixture.componentRef.setInput('visible', true);
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                fixture.componentRef.setInput('pt', {
                    root: ({ instance }: any) => ({
                        class: instance?.visible() ? 'VISIBLE_CLASS' : 'HIDDEN_CLASS'
                    })
                });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                const rootElement = overlayElement.nativeElement.querySelector('[data-pc-section="root"]');
                expect(rootElement?.classList.contains('VISIBLE_CLASS')).toBe(true);
            });

            it('should access modal property from instance in pt', async () => {
                fixture.componentRef.setInput('mode', 'modal');
                fixture.componentRef.setInput('visible', true);
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                fixture.componentRef.setInput('pt', {
                    content: ({ instance }: any) => ({
                        class: instance?.modal ? 'MODAL_CLASS' : 'OVERLAY_CLASS'
                    })
                });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                const contentElement = overlayElement.nativeElement.querySelector('[data-pc-section="content"]');
                expect(contentElement?.classList.contains('MODAL_CLASS')).toBe(true);
            });
        });

        describe('Case 5: Event binding', () => {
            it('should bind onclick event to root section', async () => {
                let clicked = false;
                fixture.componentRef.setInput('pt', {
                    root: {
                        onclick: () => {
                            clicked = true;
                        }
                    }
                });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                const rootElement = overlayElement.nativeElement.querySelector('[data-pc-section="root"]');
                rootElement?.click();
                expect(clicked).toBe(true);
            });

            it('should bind onclick event to content section', async () => {
                let clicked = false;
                fixture.componentRef.setInput('pt', {
                    content: {
                        onclick: () => {
                            clicked = true;
                        }
                    }
                });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                const contentElement = overlayElement.nativeElement.querySelector('[data-pc-section="content"]');
                contentElement?.click();
                expect(clicked).toBe(true);
            });
        });

        describe('Case 6: Test emitters', () => {
            it('should access onShow emitter through instance in pt', async () => {
                let emitterAccessed = false;
                fixture.componentRef.setInput('pt', {
                    root: ({ instance }: any) => {
                        if (instance.onShow) {
                            emitterAccessed = true;
                        }
                        return {};
                    }
                });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                expect(emitterAccessed).toBe(true);
            });

            it('should access onHide emitter through instance in pt', async () => {
                let emitterAccessed = false;
                fixture.componentRef.setInput('pt', {
                    root: ({ instance }: any) => {
                        if (instance.onHide) {
                            emitterAccessed = true;
                        }
                        return {};
                    }
                });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                expect(emitterAccessed).toBe(true);
            });

            it('should access visible model emitter through instance in pt', async () => {
                let emitterAccessed = false;
                fixture.componentRef.setInput('pt', {
                    root: ({ instance }: any) => {
                        if (instance.visible.subscribe) {
                            emitterAccessed = true;
                        }
                        return {};
                    }
                });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                expect(emitterAccessed).toBe(true);
            });
        });

        describe('Case 7: Inline test', () => {
            it('should apply inline styles and classes for root section', async () => {
                fixture.componentRef.setInput('pt', {
                    root: {
                        class: 'inline-test-root',
                        style: { display: 'block', padding: '15px' }
                    }
                });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                const rootElement = overlayElement.nativeElement.querySelector('[data-pc-section="root"]');
                expect(rootElement?.classList.contains('inline-test-root')).toBe(true);
                expect(rootElement?.style.display).toBe('block');
                expect(rootElement?.style.padding).toBe('15px');
            });

            it('should apply inline styles and classes for content section', async () => {
                fixture.componentRef.setInput('pt', {
                    content: {
                        class: 'inline-test-content',
                        style: { width: '100%' }
                    }
                });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                const contentElement = overlayElement.nativeElement.querySelector('[data-pc-section="content"]');
                expect(contentElement?.classList.contains('inline-test-content')).toBe(true);
                expect(contentElement?.style.width).toBe('100%');
            });
        });

        describe('Case 8: Test hooks', () => {
            it('should call onAfterViewInit hook in pt', async () => {
                let hookCalled = false;
                const hookFixture = TestBed.createComponent(TestPTOverlayComponent);
                hookFixture.componentRef.setInput('visible', true);
                hookFixture.componentRef.setInput('pt', {
                    hooks: {
                        onAfterViewInit: () => {
                            hookCalled = true;
                        }
                    }
                });
                hookFixture.changeDetectorRef.markForCheck();
                await hookFixture.whenStable();

                expect(hookCalled).toBe(true);
                hookFixture.destroy();
            });

            it('should call onAfterContentInit hook in pt', async () => {
                let hookCalled = false;
                const hookFixture = TestBed.createComponent(TestPTOverlayComponent);
                hookFixture.componentRef.setInput('visible', true);
                hookFixture.componentRef.setInput('pt', {
                    hooks: {
                        onAfterContentInit: () => {
                            hookCalled = true;
                        }
                    }
                });
                hookFixture.changeDetectorRef.markForCheck();
                await hookFixture.whenStable();

                expect(hookCalled).toBe(true);
                hookFixture.destroy();
            });

            it('should call onAfterViewChecked hook in pt', async () => {
                let hookCalled = false;
                const hookFixture = TestBed.createComponent(TestPTOverlayComponent);
                hookFixture.componentRef.setInput('visible', true);
                hookFixture.componentRef.setInput('pt', {
                    hooks: {
                        onAfterViewChecked: () => {
                            hookCalled = true;
                        }
                    }
                });
                hookFixture.changeDetectorRef.markForCheck();
                await hookFixture.whenStable();

                expect(hookCalled).toBe(true);
                hookFixture.destroy();
            });

            it('should call onDestroy hook in pt', async () => {
                let hookCalled = false;
                const hookFixture = TestBed.createComponent(TestPTOverlayComponent);
                hookFixture.componentRef.setInput('visible', true);
                hookFixture.componentRef.setInput('pt', {
                    hooks: {
                        onDestroy: () => {
                            hookCalled = true;
                        }
                    }
                });
                hookFixture.changeDetectorRef.markForCheck();
                await hookFixture.whenStable();

                hookFixture.destroy();
                expect(hookCalled).toBe(true);
            });
        });
    });
});

describe('Overlay visibility', () => {
    @Component({
        imports: [Overlay],
        template: `<p-overlay [(visible)]="visible">Content</p-overlay>`
    })
    class TestVisibleOverlayComponent {
        visible = signal(false);
    }

    let fixture: ComponentFixture<TestVisibleOverlayComponent>;
    let overlay: Overlay;

    beforeEach(async () => {
        TestBed.resetTestingModule();
        await TestBed.configureTestingModule({
            imports: [TestVisibleOverlayComponent],
            providers: [provideZonelessChangeDetection(), provideNoopAnimations()]
        }).compileComponents();

        fixture = TestBed.createComponent(TestVisibleOverlayComponent);
        fixture.detectChanges();
        await fixture.whenStable();
        overlay = fixture.debugElement.query(By.directive(Overlay)).componentInstance;
    });

    it('should keep modalVisible true after visible turns false until the leave motion completes', async () => {
        expect(overlay.modalVisible()).toBe(false);

        fixture.componentInstance.visible.set(true);
        await fixture.whenStable();
        expect(overlay.visible()).toBe(true);
        expect(overlay.modalVisible()).toBe(true);
        expect(fixture.nativeElement.querySelector('[data-pc-section="root"]')).toBeTruthy();

        fixture.componentInstance.visible.set(false);
        await fixture.whenStable();
        expect(overlay.visible()).toBe(false);
        expect(overlay.modalVisible()).toBe(true);

        overlay.onOverlayAfterLeave({} as any);
        await fixture.whenStable();
        expect(overlay.modalVisible()).toBe(false);
        expect(fixture.nativeElement.querySelector('[data-pc-section="root"]')).toBeFalsy();
    });

    it('should stay open when it is reopened before the pending leave completes', async () => {
        const hideSpy = vi.fn();
        overlay.onHide.subscribe(hideSpy);

        fixture.componentInstance.visible.set(true);
        await fixture.whenStable();
        fixture.componentInstance.visible.set(false);
        await fixture.whenStable();

        // reopened during the last frame of the leave animation, then the leave completes
        fixture.componentInstance.visible.set(true);
        await fixture.whenStable();
        hideSpy.mockClear();
        overlay.onOverlayAfterLeave({} as any);
        await fixture.whenStable();

        expect(overlay.visible()).toBe(true);
        expect(fixture.componentInstance.visible()).toBe(true);
        expect(overlay.modalVisible()).toBe(true);
        expect(hideSpy).not.toHaveBeenCalled();
        expect(fixture.nativeElement.querySelector('[data-pc-section="root"]')).toBeTruthy();
    });

    it('should propagate hide() back to the two-way bound host property', async () => {
        fixture.componentInstance.visible.set(true);
        await fixture.whenStable();

        overlay.hide();
        await fixture.whenStable();
        expect(overlay.visible()).toBe(false);
        expect(fixture.componentInstance.visible()).toBe(false);
    });

    it('should react to global config overlayOptions changes', async () => {
        const config = TestBed.inject(Exhaustive);
        expect(overlay.$target()).toBe('@prev');
        expect(overlay.overlayResponsiveDirection()).toBe('center');

        config.overlayOptions.set({ target: '@parent', responsive: { direction: 'bottom' } });
        expect(overlay.$target()).toBe('@parent');
        expect(overlay.overlayResponsiveDirection()).toBe('bottom');

        config.overlayOptions.set({});
        expect(overlay.$target()).toBe('@prev');
    });

    it('should honour explicit false/0 z-index inputs over config overlayOptions', async () => {
        const config = TestBed.inject(Exhaustive);
        config.overlayOptions.set({ autoZIndex: true, baseZIndex: 500 });
        const direct = TestBed.createComponent(Overlay);
        expect(direct.componentInstance.$autoZIndex()).toBe(true);
        expect(direct.componentInstance.$baseZIndex()).toBe(500);

        direct.componentRef.setInput('autoZIndex', false);
        direct.componentRef.setInput('baseZIndex', 0);
        expect(direct.componentInstance.$autoZIndex()).toBe(false);
        expect(direct.componentInstance.$baseZIndex()).toBe(0);
        config.overlayOptions.set({});
        direct.destroy();
    });

    it('should leave _contentTemplate undefined without any pTemplate', async () => {
        expect(overlay._contentTemplate()).toBeUndefined();
    });
});

// ---------------------------------------------------------------------------
// Signal query API
// ---------------------------------------------------------------------------

@Component({
    standalone: true,
    imports: [Overlay, SharedModule],
    template: `
        <p-overlay>
            <ng-template #content>C</ng-template>
            <ng-template pTemplate="content">c2</ng-template>
            <ng-template pTemplate="other">c3</ng-template>
        </p-overlay>
    `
})
class OverlayQueryApiHostComponent {}

describe('Overlay Signal Query API', () => {
    it('should resolve content queries and leave view queries unresolved while hidden', async () => {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({
            imports: [OverlayQueryApiHostComponent],
            providers: [provideZonelessChangeDetection(), provideNoopAnimations()]
        });
        const fixture = TestBed.createComponent(OverlayQueryApiHostComponent);
        fixture.detectChanges();
        await fixture.whenStable();

        const instance = fixture.debugElement.query(By.directive(Overlay)).componentInstance;
        expect(instance.contentTemplate()).toBeDefined();
        expect(instance._contentTemplate()).toBe(instance.templates().find((t: any) => t.getType() === 'other').template);
        expect(instance.templates().some((t: any) => t.getType() === 'content')).toBe(true);
        expect(instance.overlayViewChild()).toBeUndefined();
        expect(instance.contentViewChild()).toBeUndefined();
    });
});

describe('Overlay positioning next to the page scrollbar (optimus-ui#1926)', () => {
    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        standalone: true,
        imports: [Overlay],
        template: `<div style="position: fixed; top: 10px; right: 0; width: 60px; height: 30px">
            <p-overlay [visible]="true" [target]="'@parent'" [appendTo]="appendTo()">
                <div style="width: 70px; height: 40px">Long option</div>
            </p-overlay>
        </div>`
    })
    class TestEdgeOverlayComponent {
        appendTo = input<any>('self');
    }

    beforeEach(async () => {
        TestBed.resetTestingModule();
        await TestBed.configureTestingModule({
            imports: [TestEdgeOverlayComponent],
            providers: [provideZonelessChangeDetection(), provideNoopAnimations()]
        }).compileComponents();
    });

    for (const appendTo of ['self', 'body']) {
        it(`should keep the overlay out of the vertical scrollbar with appendTo="${appendTo}"`, async () => {
            const fixture = TestBed.createComponent(TestEdgeOverlayComponent);
            fixture.componentRef.setInput('appendTo', appendTo);
            fixture.detectChanges();
            await new Promise((resolve) => setTimeout(resolve, 300));
            await fixture.whenStable();

            // A classic 17px vertical scrollbar, as on Windows: window.innerWidth includes it, the root element's
            // clientWidth (the visible area, where right: 0 lands) does not. Headless Chromium hides page
            // scrollbars, so the scrollbar width is reported through innerWidth.
            const viewportWidth = document.documentElement.clientWidth;
            vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(viewportWidth + 17);

            // The 70px overlay overflows the 60px anchor at the right edge by 10px: inside the scrollbar.
            const overlay = fixture.debugElement.query(By.directive(Overlay)).componentInstance as Overlay;
            expect(overlay.overlayEl()).toBeTruthy();
            overlay.alignOverlay();

            expect(overlay.overlayEl().getBoundingClientRect().right).toBeLessThanOrEqual(viewportWidth + 0.5);

            fixture.destroy();
        });
    }
});

describe('Overlay appended to body with a target inside a fixed container (optimus-ui#50)', () => {
    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        standalone: true,
        imports: [Overlay],
        template: `<div style="height: 3000px">
            <div class="fixed-dialog" style="position: fixed; top: 50px; left: 50px; width: 200px; height: 100px">
                <div class="overlay-target" style="width: 100px; height: 30px">
                    <p-overlay [(visible)]="visible" [target]="'@parent'" appendTo="body">
                        <div style="width: 100px; height: 40px">Options</div>
                    </p-overlay>
                </div>
            </div>
        </div>`
    })
    class TestFixedTargetOverlayComponent {
        visible = signal(false);
    }

    it('should keep the overlay next to its target when the page scrolls', async () => {
        TestBed.resetTestingModule();
        await TestBed.configureTestingModule({
            imports: [TestFixedTargetOverlayComponent],
            providers: [provideZonelessChangeDetection(), provideNoopAnimations()]
        }).compileComponents();
        const fixture = TestBed.createComponent(TestFixedTargetOverlayComponent);
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.componentInstance.visible.set(true);
        await fixture.whenStable();
        await new Promise((resolve) => setTimeout(resolve, 300));
        await fixture.whenStable();

        const overlay = fixture.debugElement.query(By.directive(Overlay)).componentInstance as Overlay;
        const target = fixture.nativeElement.querySelector('.overlay-target') as HTMLElement;
        // listeners are bound once the enter motion is done
        for (let i = 0; i < 100 && !overlay.scrollHandler(); i++) {
            await new Promise((resolve) => setTimeout(resolve, 20));
        }
        const gap = () => overlay.overlayEl().getBoundingClientRect().top - target.getBoundingClientRect().bottom;
        const initialGap = gap();
        expect(Math.abs(initialGap)).toBeLessThan(10);

        window.scrollTo(0, 400);
        window.dispatchEvent(new Event('scroll'));
        await new Promise((resolve) => setTimeout(resolve, 50));
        await fixture.whenStable();

        const stillOpen = overlay.visible() && !!overlay.overlayEl()?.isConnected;
        // either the overlay follows the fixed target or it closes, it must not drift away with the page
        if (stillOpen) {
            expect(Math.abs(gap() - initialGap)).toBeLessThan(2);
        }
        window.scrollTo(0, 0);
        fixture.destroy();
    });
});

describe('Overlay toggled quickly inside a Panel (optimus-ui#571)', () => {
    @Component({
        changeDetection: ChangeDetectionStrategy.OnPush,
        imports: [Panel, Select],
        template: `<p-panel header="Panel">
            <p-select [options]="options" optionLabel="name" placeholder="Pick" />
        </p-panel>`
    })
    class TestSelectInPanelComponent {
        options = Array.from({ length: 20 }, (_, i) => ({ name: 'Option ' + i }));
    }

    it('should stay responsive and end in a consistent state', async () => {
        TestBed.resetTestingModule();
        await TestBed.configureTestingModule({
            imports: [TestSelectInPanelComponent],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();
        const fixture = TestBed.createComponent(TestSelectInPanelComponent);
        await fixture.whenStable();
        const select = fixture.nativeElement.querySelector('.p-select') as HTMLElement;

        const start = performance.now();
        for (let i = 0; i < 15; i++) {
            select.click();
            await fixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, i % 3 === 0 ? 0 : 30));
            // every click toggles: a click during the frame before the enter must not be undone by that enter
            expect((fixture.debugElement.query(By.directive(Overlay)).componentInstance as Overlay).visible()).toBe(i % 2 === 0);
        }
        // odd number of clicks: the overlay ends open
        await new Promise((resolve) => setTimeout(resolve, 500));
        await fixture.whenStable();
        expect(performance.now() - start).toBeLessThan(5000);

        const overlay = fixture.debugElement.query(By.directive(Overlay)).componentInstance as Overlay;
        expect(overlay.visible()).toBe(true);
        expect(document.querySelectorAll('.p-select-overlay').length).toBe(1);

        select.click();
        await fixture.whenStable();
        await new Promise((resolve) => setTimeout(resolve, 500));
        expect(overlay.visible()).toBe(false);
        expect(document.querySelectorAll('.p-select-overlay').length).toBe(0);
        fixture.destroy();
    });
});

describe('Overlay in the top layer (topLayer option)', () => {
    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        standalone: true,
        imports: [Overlay],
        template: `<div style="height: 3000px" [attr.dir]="dir()">
            <div class="clipping" style="overflow: hidden; height: 40px; width: 300px; margin-left: 100px; transform: translateZ(0); position: relative; z-index: 5000" [style.margin-top.px]="offset()">
                <div class="overlay-target" style="width: 100px; height: 30px">
                    <p-overlay [(visible)]="visible" [target]="'@parent'" [appendTo]="appendTo()" [options]="{ mode: mode() }">
                        <div class="overlay-body" style="height: 200px" [style.width.px]="bodyWidth()">Options</div>
                    </p-overlay>
                </div>
            </div>
        </div>`
    })
    class TestPopoverOverlayComponent {
        visible = signal(false);
        mode = signal<'overlay' | 'modal' | undefined>(undefined);
        appendTo = signal<any>(undefined);
        dir = signal<'ltr' | 'rtl'>('ltr');
        offset = signal(100);
        bodyWidth = signal(100);
    }

    type Setup = { topLayer?: boolean; mode?: 'overlay' | 'modal'; appendTo?: any; dir?: 'ltr' | 'rtl'; offset?: number; bodyWidth?: number };

    const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));

    async function create(setup: Setup = {}, animations = false) {
        TestBed.resetTestingModule();
        await TestBed.configureTestingModule({
            imports: [TestPopoverOverlayComponent],
            providers: [provideZonelessChangeDetection(), ...(animations ? [] : [provideNoopAnimations()])]
        }).compileComponents();
        const { topLayer = true, ...inputs } = setup;
        TestBed.inject(Exhaustive).topLayer.set(topLayer);
        const fixture = TestBed.createComponent(TestPopoverOverlayComponent);
        Object.entries(inputs).forEach(([key, value]) => (fixture.componentInstance as any)[key].set(value));
        fixture.detectChanges();
        await fixture.whenStable();
        const overlay = fixture.debugElement.query(By.directive(Overlay)).componentInstance as Overlay;
        const target = fixture.nativeElement.querySelector('.overlay-target') as HTMLElement;
        return { fixture, overlay, target };
    }

    async function open(setup: Setup = {}) {
        const created = await create(setup);
        created.fixture.componentInstance.visible.set(true);
        await created.fixture.whenStable();
        // the listeners are bound once the enter motion is done
        for (let i = 0; i < 100 && !created.overlay.scrollHandler(); i++) {
            await new Promise((resolve) => setTimeout(resolve, 20));
        }
        return { ...created, el: created.overlay.overlayEl() as HTMLElement };
    }

    afterEach(() => {
        window.scrollTo(0, 0);
    });

    it('should show the overlay in the top layer, in place and without z-index', async () => {
        const { fixture, el, target } = await open();

        expect(el.getAttribute('popover')).toBe('manual');
        expect(el.matches(':popover-open')).toBe(true);
        expect(target.contains(el)).toBe(true);
        expect(el.style.zIndex).toBe('');
        expect(getComputedStyle(el).position).toBe('fixed');
        fixture.destroy();
    });

    it('should undo the browser popover box', async () => {
        const { fixture, el } = await open();
        const style = getComputedStyle(el);

        expect(style.borderTopWidth).toBe('0px');
        expect(style.paddingTop).toBe('0px');
        expect(style.overflow).toBe('visible');
        expect(style.backgroundColor).toBe('rgba(0, 0, 0, 0)');
        expect(el.getBoundingClientRect().height).toBe(200);
        fixture.destroy();
    });

    it('should not be clipped by an overflow hidden, transformed ancestor with a high z-index and sit below its target', async () => {
        const { fixture, el, target } = await open();
        const targetRect = target.getBoundingClientRect();
        const rect = el.getBoundingClientRect();

        expect(Math.abs(rect.top - targetRect.bottom)).toBeLessThan(10);
        expect(rect.left).toBe(targetRect.left);
        expect(rect.width).toBe(targetRect.width);
        // the clipping box is 40px high: this point is outside of it, the top layer still paints the overlay there
        expect(el.contains(document.elementFromPoint(rect.left + 10, targetRect.bottom + 100))).toBe(true);
        fixture.destroy();
    });

    it('should not show a backdrop, even when the application styles the backdrop of its dialogs', async () => {
        const style = document.createElement('style');
        style.textContent = '::backdrop { background: rgba(0, 0, 0, 0.5); }';
        document.head.appendChild(style);
        const { fixture, el, target } = await open();
        const targetRect = target.getBoundingClientRect();

        expect(getComputedStyle(el, '::backdrop').display).toBe('none');

        // no backdrop covering the viewport: the target and the page next to the overlay are still hit
        expect(target.contains(document.elementFromPoint(targetRect.left + 5, targetRect.top + 5))).toBe(true);
        const beside = document.elementFromPoint(el.getBoundingClientRect().right + 50, targetRect.bottom + 100);
        expect(beside).toBeTruthy();
        expect(el.contains(beside)).toBe(false);
        style.remove();
        fixture.destroy();
    });

    it('should move to the top layer when the topLayer option is turned on while the overlay is open', async () => {
        const { fixture, overlay } = await open({ topLayer: false });

        TestBed.inject(Exhaustive).topLayer.set(true);
        await fixture.whenStable();

        const el = overlay.overlayEl() as HTMLElement;
        expect(el.getAttribute('popover')).toBe('manual');
        expect(el.matches(':popover-open')).toBe(true);
        fixture.destroy();
    });

    it('should keep the overlay in place when appendTo is set', async () => {
        const { fixture, el, target } = await open({ appendTo: 'body' });

        expect(target.contains(el)).toBe(true);
        expect(el.matches(':popover-open')).toBe(true);
        fixture.destroy();
    });

    it('should open above its target when there is no room below', async () => {
        const { fixture, el, target } = await open({ offset: window.innerHeight - 160 });
        const targetRect = target.getBoundingClientRect();
        const rect = el.getBoundingClientRect();

        expect(targetRect.bottom + 200).toBeGreaterThan(window.innerHeight);
        expect(Math.abs(rect.bottom - targetRect.top)).toBeLessThan(10);
        expect(el.style.transformOrigin).toContain('bottom');
        fixture.destroy();
    });

    it('should align with the end edge of its target in RTL and stay in the viewport', async () => {
        const { fixture, el, target } = await open({ dir: 'rtl', bodyWidth: 150 });
        const targetRect = target.getBoundingClientRect();
        const rect = el.getBoundingClientRect();

        expect(rect.width).toBe(150);
        expect(rect.right).toBe(targetRect.right);
        fixture.destroy();
    });

    it('should follow its target when the page scrolls', async () => {
        const { fixture, overlay, target } = await open();
        const gap = () => overlay.overlayEl().getBoundingClientRect().top - target.getBoundingClientRect().bottom;
        const initialGap = gap();

        window.scrollTo(0, 50);
        window.dispatchEvent(new Event('scroll'));
        await frame();

        expect(target.getBoundingClientRect().top).toBeLessThan(100);
        expect(Math.abs(gap() - initialGap)).toBeLessThan(1);
        fixture.destroy();
    });

    it('should cover the viewport in modal mode', async () => {
        const { fixture, el } = await open({ mode: 'modal' });
        const rect = el.getBoundingClientRect();

        expect(el.matches(':popover-open')).toBe(true);
        expect(el.classList).toContain('p-overlay-modal');
        expect(rect.top).toBe(0);
        expect(rect.left).toBe(0);
        expect(rect.width).toBe(document.documentElement.clientWidth);
        expect(rect.height).toBe(document.documentElement.clientHeight);
        fixture.destroy();
    });

    it('should play the enter and leave motion while the overlay is in the top layer', async () => {
        const { fixture, overlay } = await create({}, true);
        const motion = () => overlay.overlayEl()?.querySelector('.p-motion') as HTMLElement | null;
        const waitFor = async (cond: () => boolean) => {
            for (let i = 0; i < 120 && !cond(); i++) await frame();
            return cond();
        };

        fixture.componentInstance.visible.set(true);
        await fixture.whenStable();
        expect(await waitFor(() => !!motion()?.classList.contains('p-anchored-overlay-enter-active'))).toBe(true);
        expect(overlay.overlayEl().matches(':popover-open')).toBe(true);
        // the motion measured the content: the overlay was already open
        expect(parseFloat(motion()!.style.getPropertyValue('--pui-motion-height'))).toBe(200);
        expect(await waitFor(() => !!overlay.scrollHandler())).toBe(true);

        const el = overlay.overlayEl() as HTMLElement;
        fixture.componentInstance.visible.set(false);
        await fixture.whenStable();
        expect(await waitFor(() => !!motion()?.classList.contains('p-anchored-overlay-leave-active'))).toBe(true);
        expect(el.matches(':popover-open')).toBe(true);

        expect(await waitFor(() => !overlay.overlayEl())).toBe(true);
        expect(el.matches(':popover-open')).toBe(false);
        fixture.destroy();
    });

    it('should leave the top layer when hidden and when destroyed', async () => {
        const { fixture, overlay, el } = await open();

        fixture.componentInstance.visible.set(false);
        await fixture.whenStable();
        for (let i = 0; i < 100 && overlay.modalVisible(); i++) {
            await new Promise((resolve) => setTimeout(resolve, 20));
        }
        expect(el.matches(':popover-open')).toBe(false);
        expect(fixture.nativeElement.querySelector('[data-pc-section="root"]')).toBeFalsy();

        fixture.componentInstance.visible.set(true);
        await fixture.whenStable();
        const reopened = overlay.overlayEl() as HTMLElement;
        expect(reopened.matches(':popover-open')).toBe(true);
        fixture.destroy();
        expect(reopened.matches(':popover-open')).toBe(false);
    });

    it('should keep the legacy behaviour without the topLayer option', async () => {
        const { fixture, el } = await open({ topLayer: false });

        expect(el.hasAttribute('popover')).toBe(false);
        expect(el.style.zIndex).not.toBe('');
        expect(getComputedStyle(el).position).toBe('absolute');
        fixture.destroy();
    });

    it('should be enabled for the whole application with provideExhaustive', async () => {
        @Component({
            changeDetection: ChangeDetectionStrategy.Eager,
            standalone: true,
            imports: [Overlay],
            template: `<div>
                <p-overlay [visible]="true" [target]="'@parent'"><div>Options</div></p-overlay>
            </div>`
        })
        class TestTopLayerOptionComponent {}

        TestBed.resetTestingModule();
        await TestBed.configureTestingModule({
            imports: [TestTopLayerOptionComponent],
            providers: [provideZonelessChangeDetection(), provideNoopAnimations(), provideExhaustive({ topLayer: true })]
        }).compileComponents();
        const fixture = TestBed.createComponent(TestTopLayerOptionComponent);
        fixture.detectChanges();
        await fixture.whenStable();
        const el = (fixture.debugElement.query(By.directive(Overlay)).componentInstance as Overlay).overlayEl() as HTMLElement;

        expect(el.matches(':popover-open')).toBe(true);
        fixture.destroy();
    });
});

@Component({
    selector: 'app-ssr-root',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [Overlay],
    template: `<div class="overlay-target">
        <p-overlay [visible]="true" [target]="'@parent'">
            <div class="overlay-body">Options</div>
        </p-overlay>
    </div>`
})
class TestServerRenderedPopoverOverlayComponent {}

describe('Overlay in the top layer rendered on the server', () => {
    // The server platform replaces the global DOM adapter, document and DOM classes (Node, Event...) with its emulated ones;
    // the other tests run in the same page, so put the browser ones back.
    const domAdapter = ɵgetDOM();
    const doc = ɵgetDocument();
    const domClasses = Object.getOwnPropertyNames(globalThis)
        .map((name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)?.value] as const)
        .filter(([, value]) => typeof value === 'function');

    afterEach(() => {
        ɵsetRootDomAdapter(domAdapter);
        ɵsetDocument(doc);
        domClasses.forEach(([name, value]) => globalThis[name] !== value && (globalThis[name] = value));
    });

    it('renders the same popover markup as the browser, without opening it', async () => {
        const html = await renderApplication((context) => bootstrapApplication(TestServerRenderedPopoverOverlayComponent, { providers: [provideZonelessChangeDetection(), provideServerRendering(), provideExhaustive({ topLayer: true })] }, context), {
            document: '<html><head></head><body><app-ssr-root></app-ssr-root></body></html>',
            url: '/'
        });
        const body = new DOMParser().parseFromString(html, 'text/html').body;
        const root = body.querySelector('.p-overlay') as HTMLElement;

        expect(body.querySelector('.overlay-body')!.textContent).toBe('Options');
        expect(root.getAttribute('popover')).toBe('manual');
        expect(root.getAttribute('style')).toContain('position: fixed');
        expect(root.style.zIndex).toBe('');
    });
});

describe('Overlay in a modal dialog (topLayer option)', () => {
    @Component({
        changeDetection: ChangeDetectionStrategy.Eager,
        standalone: true,
        imports: [Overlay],
        template: `<dialog #dialog style="padding: 0; overflow: hidden; height: 60px; width: 200px; margin: 50px">
            <div class="overlay-target" style="width: 100px; height: 30px">
                <p-overlay [(visible)]="visible" [target]="'@parent'" appendTo="body">
                    <div class="overlay-body" style="width: 100px; height: 200px">Options</div>
                </p-overlay>
            </div>
        </dialog>`
    })
    class TestOverlayInModalDialogComponent {
        visible = signal(false);
    }

    async function openInModalDialog(topLayer: boolean) {
        TestBed.resetTestingModule();
        await TestBed.configureTestingModule({
            imports: [TestOverlayInModalDialogComponent],
            providers: [provideZonelessChangeDetection(), provideNoopAnimations()]
        }).compileComponents();
        TestBed.inject(Exhaustive).topLayer.set(topLayer);
        const fixture = TestBed.createComponent(TestOverlayInModalDialogComponent);
        fixture.detectChanges();
        await fixture.whenStable();
        const dialog = fixture.nativeElement.querySelector('dialog') as HTMLDialogElement;
        dialog.showModal();
        fixture.componentInstance.visible.set(true);
        await fixture.whenStable();
        const overlay = fixture.debugElement.query(By.directive(Overlay)).componentInstance as Overlay;
        for (let i = 0; i < 100 && !overlay.scrollHandler(); i++) {
            await new Promise((resolve) => setTimeout(resolve, 20));
        }
        const el = overlay.overlayEl() as HTMLElement;
        const body = el.querySelector('.overlay-body') as HTMLElement;
        const rect = body.getBoundingClientRect();
        // a point of the overlay below the 60px high dialog
        const hit = document.elementFromPoint(rect.left + 10, rect.bottom - 10);
        return { fixture, dialog, el, body, hit };
    }

    it('keeps the overlay in the dialog, above it and interactive, even with appendTo', async () => {
        const { fixture, dialog, el, body, hit } = await openInModalDialog(true);

        // in place: a descendant of the modal dialog is not made inert by it
        expect(dialog.contains(el)).toBe(true);
        expect(el.matches(':popover-open')).toBe(true);
        expect(hit).toBe(body);
        dialog.close();
        fixture.destroy();
    });

    it('is inert behind the modal dialog without the topLayer option and with appendTo body', async () => {
        const { fixture, dialog, el, body, hit } = await openInModalDialog(false);

        expect(dialog.contains(el)).toBe(false);
        expect(hit).not.toBe(body);
        dialog.close();
        fixture.destroy();
    });
});
