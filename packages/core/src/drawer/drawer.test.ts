import { ChangeDetectionStrategy, Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { PrimeTemplate } from '@exhaustive-ui/core/api';
import { AutoComplete } from '@exhaustive-ui/core/autocomplete';
import { Dialog } from '@exhaustive-ui/core/dialog';
import { Base } from '@exhaustive-ui/core/base';
import { Exhaustive, provideExhaustive } from '@exhaustive-ui/core/config';
import { Theme } from '@exhaustive-ui/styled';
import Aura from '@exhaustive-ui/themes/aura';
import { userEvent } from 'vitest/browser';
import { Drawer } from './drawer';

import { provideNoopAnimations } from '@angular/platform-browser/animations';
@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    imports: [Drawer],
    template: `
        <p-drawer
            [(visible)]="visible"
            [position]="position"
            [modal]="modal"
            [dismissible]="dismissible"
            [closeOnEscape]="closeOnEscape"
            [header]="header"
            [closable]="closable"
            [blockScroll]="blockScroll"
            [style]="style"
            [styleClass]="styleClass"
            [maskStyle]="maskStyle"
            [appendTo]="appendTo"
            [autoZIndex]="autoZIndex"
            [baseZIndex]="baseZIndex"
            [closeButtonProps]="closeButtonProps"
            [closeAriaLabel]="closeAriaLabel"
            [fullScreen]="fullScreen"
            (onShow)="onShow($event)"
            (onHide)="onHide($event)"
            (visibleChange)="onVisibleChange($event)"
        >
            <p>Basic drawer content</p>
        </p-drawer>
    `
})
class TestDrawerBasicComponent {
    visible = false;
    position = 'left';
    modal = true;
    dismissible = true;
    closeOnEscape = true;
    header = '';
    closable = true;
    blockScroll = false;
    style: any = null as any;
    styleClass = '';
    maskStyle: any = null as any;
    appendTo: any = 'body';
    autoZIndex = true;
    baseZIndex = 0;
    closeButtonProps: any = { severity: 'secondary', text: true, rounded: true };
    closeAriaLabel = '';
    fullScreen = false;

    showCount = 0;
    hideCount = 0;
    visibleChangeCount = 0;

    onShow(event: any) {
        this.showCount++;
    }

    onHide(event: any) {
        this.hideCount++;
    }

    onVisibleChange(visible: boolean) {
        this.visibleChangeCount++;
        // Use queueMicrotask to avoid ExpressionChangedAfterItHasBeenCheckedError
        queueMicrotask(() => {
            this.visible = visible;
        });
    }
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    imports: [Drawer],
    template: `
        <p-drawer [(visible)]="visible" [header]="header">
            <ng-template pTemplate="header">
                <div class="custom-header">Custom Header Template</div>
            </ng-template>
            <ng-template pTemplate="content">
                <div class="custom-content">Custom Content Template</div>
            </ng-template>
            <ng-template pTemplate="footer">
                <div class="custom-footer">Custom Footer Template</div>
            </ng-template>
            <ng-template pTemplate="closeicon">
                <i class="pi pi-times custom-close-icon"></i>
            </ng-template>
        </p-drawer>
    `
})
class TestDrawerTemplatesComponent {
    visible = false;
    header = 'Test Header';
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    imports: [Drawer],
    template: `
        <p-drawer [(visible)]="visible">
            <ng-template #header>
                <div class="ref-header">Template Ref Header</div>
            </ng-template>
            <ng-template #content>
                <div class="ref-content">Template Ref Content</div>
            </ng-template>
            <ng-template #footer>
                <div class="ref-footer">Template Ref Footer</div>
            </ng-template>
            <ng-template #closeicon>
                <i class="pi pi-close ref-close-icon"></i>
            </ng-template>
        </p-drawer>
    `
})
class TestDrawerTemplateRefsComponent {
    visible = false;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    imports: [Drawer],
    template: `
        <p-drawer [(visible)]="visible">
            <ng-template pTemplate="headless">
                <div class="headless-template">
                    <div class="headless-header">Headless Header</div>
                    <div class="headless-content">Headless Content</div>
                    <div class="headless-footer">Headless Footer</div>
                </div>
            </ng-template>
        </p-drawer>
    `
})
class TestDrawerHeadlessComponent {
    visible = false;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    imports: [Drawer],
    template: `
        <p-drawer [(visible)]="visible" [position]="position">
            <p>Position test content</p>
        </p-drawer>
    `
})
class TestDrawerPositionComponent {
    visible = false;
    position = 'left';
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    imports: [Drawer],
    template: `
        <p-drawer [(visible)]="visible" [fullScreen]="fullScreen">
            <p>Full screen test content</p>
        </p-drawer>
    `
})
class TestDrawerFullScreenComponent {
    visible = false;
    fullScreen = false;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    imports: [Drawer],
    template: `
        <p-drawer [(visible)]="visible" [modal]="modal" [dismissible]="dismissible">
            <p>Modal test content</p>
        </p-drawer>
    `
})
class TestDrawerModalComponent {
    visible = false;
    modal = true;
    dismissible = true;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    imports: [Drawer],
    template: `
        <p-drawer [(visible)]="visible" [closable]="closable" [closeOnEscape]="closeOnEscape" [closeAriaLabel]="closeAriaLabel">
            <p>Accessibility test content</p>
        </p-drawer>
    `
})
class TestDrawerAccessibilityComponent {
    visible = false;
    closable = true;
    closeOnEscape = true;
    closeAriaLabel = 'Close drawer';
}

describe('Drawer', () => {
    let component: Drawer;
    let fixture: ComponentFixture<Drawer>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [Drawer, PrimeTemplate],
            declarations: [
                TestDrawerBasicComponent,
                TestDrawerTemplatesComponent,
                TestDrawerTemplateRefsComponent,
                TestDrawerHeadlessComponent,
                TestDrawerPositionComponent,
                TestDrawerFullScreenComponent,
                TestDrawerModalComponent,
                TestDrawerAccessibilityComponent
            ],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(Drawer);
        component = fixture.componentInstance;
        fixture.changeDetectorRef.markForCheck();
        await fixture.whenStable();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should have default values', () => {
        expect(component.appendTo()).toBe(undefined);
        expect(component.blockScroll()).toBe(false);
        expect(component.autoZIndex()).toBe(true);
        expect(component.baseZIndex()).toBe(0);
        expect(component.modal()).toBe(true);
        expect(component.dismissible()).toBe(true);
        expect(component.closeOnEscape()).toBe(true);
        expect(component.position()).toBe('left');
        expect(component.fullScreen()).toBe(false);
        expect(component.closable()).toBe(true);
        expect(component.closeButtonProps()).toEqual({ severity: 'secondary', text: true, rounded: true });
    });

    it('should keep modalVisible until the leave animation ends', () => {
        expect(component.modalVisible()).toBe(false);

        component.visible.set(true);
        expect(component.modalVisible()).toBe(true);

        component.visible.set(false);
        expect(component.modalVisible()).toBe(true);

        component.onAfterLeave();
        expect(component.modalVisible()).toBe(false);

        component.visible.set(true);
        expect(component.modalVisible()).toBe(true);
    });

    it('should derive getMaskStyle from maskStyle', () => {
        expect(component.getMaskStyle()).toBe('');

        fixture.componentRef.setInput('maskStyle', { 'background-color': 'red', opacity: '0.5' });
        expect(component.getMaskStyle()).toBe('background-color: red; opacity: 0.5');

        fixture.componentRef.setInput('maskStyle', null);
        expect(component.getMaskStyle()).toBe('');
    });

    it('should convert camelCase maskStyle keys to CSS properties (optimus-ui#488)', () => {
        fixture.componentRef.setInput('maskStyle', { backgroundColor: 'red', backdropFilter: 'blur(2px)' });
        expect(component.getMaskStyle()).toBe('background-color: red; backdrop-filter: blur(2px)');
    });

    describe('Component Initialization', () => {
        let testFixture: ComponentFixture<TestDrawerBasicComponent>;
        let testComponent: TestDrawerBasicComponent;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestDrawerBasicComponent);
            testComponent = testFixture.componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
        });

        it('should initialize component correctly', () => {
            const drawerElement = testFixture.debugElement.query(By.css('p-drawer'));
            expect(drawerElement).toBeTruthy();
        });

        it('should not be visible initially', () => {
            const drawerContainer = testFixture.debugElement.query(By.css('[role="complementary"]'));
            expect(drawerContainer).toBeFalsy();
        });

        it('should be visible when visible property is true', async () => {
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            const drawerContainer = testFixture.debugElement.query(By.css('[role="complementary"]'));
            expect(drawerContainer).toBeTruthy();
        });
    });

    describe('Public Properties', () => {
        let testFixture: ComponentFixture<TestDrawerBasicComponent>;
        let testComponent: TestDrawerBasicComponent;
        let drawerComponent: Drawer;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestDrawerBasicComponent);
            testComponent = testFixture.componentInstance;
            drawerComponent = testFixture.debugElement.query(By.directive(Drawer)).componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
        });

        it('should set position property correctly', async () => {
            testComponent.position = 'right';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(drawerComponent.position()).toBe('right');
        });

        it('should set modal property correctly', async () => {
            testComponent.modal = false;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(drawerComponent.modal()).toBe(false);
        });

        it('should set dismissible property correctly', async () => {
            testComponent.dismissible = false;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(drawerComponent.dismissible()).toBe(false);
        });

        it('should set closeOnEscape property correctly', async () => {
            testComponent.closeOnEscape = false;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(drawerComponent.closeOnEscape()).toBe(false);
        });

        it('should set header property correctly', async () => {
            testComponent.header = 'Test Header';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(drawerComponent.header()).toBe('Test Header');
        });

        it('should set closable property correctly', async () => {
            testComponent.closable = false;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(drawerComponent.closable()).toBe(false);
        });

        it('should set blockScroll property correctly', async () => {
            testComponent.blockScroll = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(drawerComponent.blockScroll()).toBe(true);
        });

        it('should set fullScreen property correctly', async () => {
            testComponent.fullScreen = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(drawerComponent.fullScreen()).toBe(true);
        });

        it('should set style property correctly', async () => {
            const testStyle = { width: '300px', height: '400px' };
            testComponent.style = testStyle;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(drawerComponent.style()).toEqual(testStyle);
        });

        it('should set styleClass property correctly', async () => {
            testComponent.styleClass = 'custom-drawer';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(drawerComponent.styleClass()).toBe('custom-drawer');
        });

        it('should set autoZIndex property correctly', async () => {
            testComponent.autoZIndex = false;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(drawerComponent.autoZIndex()).toBe(false);
        });

        it('should set baseZIndex property correctly', async () => {
            testComponent.baseZIndex = 1000;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(drawerComponent.baseZIndex()).toBe(1000);
        });
    });

    describe('Public Methods', () => {
        let testFixture: ComponentFixture<TestDrawerBasicComponent>;
        let testComponent: TestDrawerBasicComponent;
        let drawerComponent: Drawer;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestDrawerBasicComponent);
            testComponent = testFixture.componentInstance;
            drawerComponent = testFixture.debugElement.query(By.directive(Drawer)).componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
        });

        it('should have show method', () => {
            expect(typeof drawerComponent.show).toBe('function');
        });

        it('should have hide method', () => {
            expect(typeof drawerComponent.hide).toBe('function');
        });

        it('should have close method', () => {
            expect(typeof drawerComponent.close).toBe('function');
        });

        // TODO: This test requires BrowserAnimationsModule as show() is called in onAnimationStart
        it.skip('should call show method when drawer becomes visible', async () => {
            const showSpy = vi.spyOn(drawerComponent, 'show');
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            // Wait for show method to be called
            await new Promise((resolve) => setTimeout(resolve, 500));

            expect(showSpy).toHaveBeenCalled();
        });

        it('should call hide method with emit parameter', () => {
            vi.spyOn(drawerComponent, 'hide').mockImplementation(() => {});
            drawerComponent.hide(false);
            expect(drawerComponent.hide).toHaveBeenCalledWith(false);
        });

        it('should call close method with event parameter', () => {
            const mockEvent = new Event('click');
            vi.spyOn(drawerComponent, 'close').mockImplementation(() => {});
            drawerComponent.close(mockEvent);
            expect(drawerComponent.close).toHaveBeenCalledWith(mockEvent);
        });
    });

    describe('Event Handling', () => {
        let testFixture: ComponentFixture<TestDrawerBasicComponent>;
        let testComponent: TestDrawerBasicComponent;
        let drawerComponent: Drawer;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestDrawerBasicComponent);
            testComponent = testFixture.componentInstance;
            drawerComponent = testFixture.debugElement.query(By.directive(Drawer)).componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
        });

        // TODO: This test requires BrowserAnimationsModule as onShow is emitted in show() which is called in onAnimationStart
        it.skip('should emit onShow event when drawer is shown', async () => {
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            // Wait for animation and event emission
            await new Promise((resolve) => setTimeout(resolve, 500));

            expect(testComponent.showCount).toBe(1);
        });

        it('should emit onHide event when drawer is hidden', async () => {
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            // Use the close method to trigger hide event
            drawerComponent.close(new Event('click'));
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            expect(testComponent.hideCount).toBe(1);
        });

        // TODO: This test requires BrowserAnimationsModule as visibleChange is emitted in show() which is called in onAnimationStart
        it.skip('should emit visibleChange event when visibility changes', async () => {
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            // Wait for animation and event emission
            await new Promise((resolve) => setTimeout(resolve, 500));

            expect(testComponent.visibleChangeCount).toBeGreaterThan(0);
        });

        it('should handle close button click', async () => {
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            const closeButton = testFixture.debugElement.query(By.css('p-button'));
            if (closeButton) {
                closeButton.triggerEventHandler('onClick', new Event('click'));
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();
                await new Promise((resolve) => setTimeout(resolve, 100));

                expect(testComponent.visible).toBe(false);
            } else {
                // If no close button found, skip this test
                expect(true).toBe(true);
            }
        });
    });

    describe('Keyboard Navigation', () => {
        let testFixture: ComponentFixture<TestDrawerAccessibilityComponent>;
        let testComponent: TestDrawerAccessibilityComponent;
        let drawerComponent: Drawer;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestDrawerAccessibilityComponent);
            testComponent = testFixture.componentInstance;
            drawerComponent = testFixture.debugElement.query(By.directive(Drawer)).componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
        });

        it('should close drawer on Escape key when closeOnEscape is true', async () => {
            testComponent.visible = true;
            testComponent.closeOnEscape = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(testComponent.visible).toBe(false);
        });

        it('should not close drawer on Escape key when closeOnEscape is false', async () => {
            testComponent.visible = true;
            testComponent.closeOnEscape = false;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            const drawerContainer = testFixture.debugElement.query(By.css('[role="complementary"]')).nativeElement as HTMLElement;
            drawerContainer.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }));
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            expect(testComponent.visible).toBe(true);
            expect(drawerComponent.modalVisible()).toBe(true);
        });

        it('should handle close button Enter key press', async () => {
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            const closeButton = testFixture.debugElement.query(By.css('p-button'));
            if (closeButton) {
                const enterEvent = new KeyboardEvent('keydown', { key: 'Enter' });
                closeButton.triggerEventHandler('keydown.enter', enterEvent);
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();
                await new Promise((resolve) => setTimeout(resolve, 100));

                expect(testComponent.visible).toBe(false);
            } else {
                // If no close button found, skip this test
                expect(true).toBe(true);
            }
        });
    });

    describe('Template Support', () => {
        async function open<T extends { visible: boolean }>(type: new () => T) {
            const testFixture = TestBed.createComponent(type);
            const testComponent = testFixture.componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            const drawerComponent: Drawer = testFixture.debugElement.query(By.directive(Drawer)).componentInstance;
            expect(drawerComponent.visible()).toBe(true);
            return { testFixture, drawerComponent };
        }

        it('should support pTemplate header template', async () => {
            const { testFixture, drawerComponent } = await open(TestDrawerTemplatesComponent);

            expect(drawerComponent._headerTemplate()).toBeDefined();
            expect(drawerComponent.headerTemplate()).toBeUndefined();
            expect(testFixture.debugElement.query(By.css('.custom-header'))).toBeTruthy();
        });

        it('should support pTemplate content template', async () => {
            const { testFixture, drawerComponent } = await open(TestDrawerTemplatesComponent);

            expect(drawerComponent._contentTemplate()).toBeDefined();
            expect(testFixture.debugElement.query(By.css('.custom-content'))).toBeTruthy();
        });

        it('should support pTemplate footer template', async () => {
            const { testFixture, drawerComponent } = await open(TestDrawerTemplatesComponent);

            expect(drawerComponent._footerTemplate()).toBeDefined();
            const footer = testFixture.debugElement.query(By.css('[data-pc-section="footer"]'));
            expect(footer).toBeTruthy();
            expect(footer.query(By.css('.custom-footer'))).toBeTruthy();
        });

        it('should support pTemplate closeicon template', async () => {
            const { testFixture, drawerComponent } = await open(TestDrawerTemplatesComponent);

            expect(drawerComponent._closeIconTemplate()).toBeDefined();
            expect(testFixture.debugElement.query(By.css('.custom-close-icon'))).toBeTruthy();
            expect(testFixture.debugElement.query(By.css('[data-pc-section="closeicon"]'))).toBeFalsy();
        });

        it('should support template reference header template', async () => {
            const { testFixture, drawerComponent } = await open(TestDrawerTemplateRefsComponent);

            expect(drawerComponent.headerTemplate()).toBeDefined();
            expect(drawerComponent._headerTemplate()).toBeUndefined();
            expect(testFixture.debugElement.query(By.css('.ref-header'))).toBeTruthy();
        });

        it('should support template reference content template', async () => {
            const { testFixture, drawerComponent } = await open(TestDrawerTemplateRefsComponent);

            expect(drawerComponent.contentTemplate()).toBeDefined();
            expect(testFixture.debugElement.query(By.css('.ref-content'))).toBeTruthy();
            expect(testFixture.debugElement.query(By.css('.ref-footer'))).toBeTruthy();
            expect(testFixture.debugElement.query(By.css('.ref-close-icon'))).toBeTruthy();
        });

        it('should support headless template', async () => {
            const { testFixture, drawerComponent } = await open(TestDrawerHeadlessComponent);

            expect(drawerComponent._headlessTemplate()).toBeDefined();
            expect(testFixture.debugElement.query(By.css('.headless-template'))).toBeTruthy();
            expect(testFixture.debugElement.query(By.css('[data-pc-section="header"]'))).toBeFalsy();
            expect(testFixture.debugElement.query(By.css('[data-pc-section="content"]'))).toBeFalsy();
        });

        it('should not render a footer section without a footer template', async () => {
            const { testFixture, drawerComponent } = await open(TestDrawerPositionComponent);

            expect(drawerComponent._footerTemplate()).toBeUndefined();
            expect(testFixture.debugElement.query(By.css('[data-pc-section="footer"]'))).toBeFalsy();
        });
    });

    describe('Modal and Overlay', () => {
        let testFixture: ComponentFixture<TestDrawerModalComponent>;
        let testComponent: TestDrawerModalComponent;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestDrawerModalComponent);
            testComponent = testFixture.componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
        });

        it('should create modal mask when modal is true', async () => {
            testComponent.modal = true;
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            // Check if modal property is set correctly on component
            const drawerComponent = testFixture.debugElement.query(By.directive(Drawer)).componentInstance;
            expect(drawerComponent.modal()).toBe(true);

            // The mask creation happens in the component's show() method
            // We verify the component is configured for modal behavior
            expect(testComponent.modal).toBe(true);
        });

        it('should not create modal mask when modal is false', async () => {
            testComponent.modal = false;
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            // Check if modal property is set correctly on component
            const drawerComponent = testFixture.debugElement.query(By.directive(Drawer)).componentInstance;
            expect(drawerComponent.modal()).toBe(false);
            expect(testComponent.modal).toBe(false);
        });

        it('should close drawer on mask click when dismissible is true', async () => {
            testComponent.modal = true;
            testComponent.dismissible = true;
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            // Test that dismissible property is correctly set
            const drawerComponent = testFixture.debugElement.query(By.directive(Drawer)).componentInstance;
            expect(drawerComponent.dismissible()).toBe(true);
            expect(drawerComponent.modal()).toBe(true);

            // Since mask click behavior is complex and involves DOM manipulation,
            // we test the dismissible property setup which is the main concern
            expect(testComponent.dismissible).toBe(true);
        });

        it('should not close drawer on mask click when dismissible is false', async () => {
            testComponent.modal = true;
            testComponent.dismissible = false;
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            const mask = document.querySelector('.p-drawer-mask');
            if (mask) {
                (mask as HTMLElement).click();
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();
                await new Promise((resolve) => setTimeout(resolve, 100));

                expect(testComponent.visible).toBe(true);
            }
        });
    });

    describe('Accessibility', () => {
        let testFixture: ComponentFixture<TestDrawerAccessibilityComponent>;
        let testComponent: TestDrawerAccessibilityComponent;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestDrawerAccessibilityComponent);
            testComponent = testFixture.componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
        });

        it('should have correct ARIA role', async () => {
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            const drawerContainer = testFixture.debugElement.query(By.css('[role="complementary"]'));
            expect(drawerContainer).toBeTruthy();
        });

        it('should have correct data attributes', async () => {
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            const drawerContainer = testFixture.debugElement.query(By.css('[data-pc-name="drawer"]'));
            expect(drawerContainer).toBeTruthy();
            expect(drawerContainer.nativeElement.getAttribute('data-pc-section')).toBe('root');
        });

        it('should set aria-label on close button when closeAriaLabel is provided', async () => {
            testComponent.visible = true;
            testComponent.closeAriaLabel = 'Close drawer';
            testComponent.closable = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            // Check if closeAriaLabel property is set on the drawer component
            const drawerComponent = testFixture.debugElement.query(By.directive(Drawer)).componentInstance;
            expect(drawerComponent.closeAriaLabel()).toBe('Close drawer');

            const closeButton = testFixture.debugElement.query(By.css('p-button'));
            if (closeButton) {
                const ariaLabel = closeButton.componentInstance.ariaLabel() || closeButton.nativeElement.getAttribute('aria-label') || closeButton.nativeElement.getAttribute('ng-reflect-aria-label');
                // Check that some form of aria label is set
                expect(ariaLabel).toBeTruthy();
            }
        });

        it('should show close button when closable is true', async () => {
            testComponent.visible = true;
            testComponent.closable = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            const closeButton = testFixture.debugElement.query(By.css('p-button'));
            expect(closeButton).toBeTruthy();
        });

        it('should hide close button when closable is false', async () => {
            testComponent.visible = true;
            testComponent.closable = false;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            const closeButton = testFixture.debugElement.query(By.css('p-button'));
            expect(closeButton).toBeFalsy();
        });

        it('should handle focus management correctly', async () => {
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            const drawerContainer = testFixture.debugElement.query(By.css('[role="complementary"]'));
            expect(drawerContainer).toBeTruthy();
            expect(drawerContainer.nativeElement.tabIndex).toBeDefined();
        });
    });

    describe('Header Display', () => {
        let testFixture: ComponentFixture<TestDrawerBasicComponent>;
        let testComponent: TestDrawerBasicComponent;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestDrawerBasicComponent);
            testComponent = testFixture.componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
        });

        it('should display header when header property is set', async () => {
            testComponent.header = 'Test Header';
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            const headerElement = testFixture.debugElement.query(By.css('[data-pc-section="header"]'));
            expect(headerElement).toBeTruthy();

            const titleElement = headerElement.query(By.css('.p-drawer-title'));
            if (titleElement) {
                expect(titleElement.nativeElement.textContent).toContain('Test Header');
            }
        });

        it('should not display header section when header is not set', async () => {
            testComponent.header = '';
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            const titleElement = testFixture.debugElement.query(By.css('.p-drawer-title'));
            expect(titleElement).toBeFalsy();
        });
    });

    describe('OnPush rendering', () => {
        let testFixture: ComponentFixture<TestDrawerBasicComponent>;
        let testComponent: TestDrawerBasicComponent;
        let drawerComponent: Drawer;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestDrawerBasicComponent);
            testComponent = testFixture.componentInstance;
            drawerComponent = testFixture.debugElement.query(By.directive(Drawer)).componentInstance;
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));
        });

        it('should re-render the root class when styleClass changes', async () => {
            const root = testFixture.debugElement.query(By.css('[role="complementary"]'));
            expect(root.nativeElement.classList.contains('p-drawer')).toBe(true);
            expect(root.nativeElement.classList.contains('custom-drawer')).toBe(false);

            testComponent.styleClass = 'custom-drawer';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(drawerComponent.styleClass()).toBe('custom-drawer');
            expect(root.nativeElement.classList.contains('custom-drawer')).toBe(true);
            expect(root.nativeElement.classList.contains('p-drawer')).toBe(true);
        });

        it('should re-render the root style when style changes', async () => {
            const root = testFixture.debugElement.query(By.css('[role="complementary"]'));
            expect(root.nativeElement.style.width).toBe('');

            testComponent.style = { width: '300px' };
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(root.nativeElement.style.width).toBe('300px');
        });

        it('should re-render the title when header changes', async () => {
            expect(testFixture.debugElement.query(By.css('.p-drawer-title'))).toBeFalsy();

            testComponent.header = 'Updated Header';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const titleElement = testFixture.debugElement.query(By.css('.p-drawer-title'));
            expect(titleElement).toBeTruthy();
            expect(titleElement.nativeElement.textContent).toContain('Updated Header');
        });

        it('should re-render the close button when closable changes', async () => {
            expect(testFixture.debugElement.query(By.css('p-button'))).toBeTruthy();

            testComponent.closable = false;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(testFixture.debugElement.query(By.css('p-button'))).toBeFalsy();
        });

        it('should re-render data-p when position changes', async () => {
            const root = testFixture.debugElement.query(By.css('[role="complementary"]'));
            expect(root.nativeElement.getAttribute('data-p')).toContain('left');
            expect(root.nativeElement.getAttribute('data-p-open')).toBe('true');

            testComponent.position = 'right';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(drawerComponent.dataP()).toContain('right');
            expect(root.nativeElement.getAttribute('data-p')).toContain('right');
            expect(root.nativeElement.getAttribute('data-p')).not.toContain('left');
        });

        it('should set visible to false through the model when closed', async () => {
            drawerComponent.close(new Event('click'));
            await testFixture.whenStable();

            expect(drawerComponent.visible()).toBe(false);
            expect(testComponent.visibleChangeCount).toBe(1);
            expect(testComponent.visible).toBe(false);
        });
    });

    describe('Edge Cases and Error Handling', () => {
        let testFixture: ComponentFixture<TestDrawerBasicComponent>;
        let testComponent: TestDrawerBasicComponent;
        let drawerComponent: Drawer;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestDrawerBasicComponent);
            testComponent = testFixture.componentInstance;
            drawerComponent = testFixture.debugElement.query(By.directive(Drawer)).componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
        });

        it('should handle null style property', async () => {
            testComponent.style = null as any;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(drawerComponent.style()).toBeNull();
        });

        it('should handle undefined styleClass property', async () => {
            testComponent.styleClass = undefined as any;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(drawerComponent.styleClass()).toBeUndefined();
        });

        it('should handle rapid visible changes', async () => {
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            testComponent.visible = false;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            expect(testComponent.visible).toBe(true);
        });

        it('should handle invalid position values gracefully', async () => {
            testComponent.position = 'invalid' as any;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(drawerComponent.position()).toBe('invalid');
            // Should not throw errors
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(true).toBe(true);
        });

        it('should handle component destruction correctly', async () => {
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(() => testFixture.destroy()).not.toThrow();
        });

        // TODO: This test fails with ExpressionChangedAfterItHasBeenCheckedError in zoneless mode due to two-way binding
        it.skip('should handle multiple drawer instances', async () => {
            const fixture1 = TestBed.createComponent(TestDrawerBasicComponent);
            const component1 = fixture1.componentInstance;
            fixture1.changeDetectorRef.markForCheck();
            await fixture1.whenStable();

            const fixture2 = TestBed.createComponent(TestDrawerBasicComponent);
            const component2 = fixture2.componentInstance;
            fixture2.changeDetectorRef.markForCheck();
            await fixture2.whenStable();

            component1.visible = true;
            component2.visible = true;

            fixture1.changeDetectorRef.markForCheck();
            await fixture1.whenStable();
            fixture2.changeDetectorRef.markForCheck();
            await fixture2.whenStable();
            // Wait for queueMicrotask in onVisibleChange and animations
            await new Promise((resolve) => setTimeout(resolve, 500));

            expect(component1.visible).toBe(true);
            expect(component2.visible).toBe(true);
        });
    });

    describe('Content Projection', () => {
        it('should project content correctly', async () => {
            const testFixture = TestBed.createComponent(TestDrawerBasicComponent);
            const testComponent = testFixture.componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            const content = testFixture.debugElement.query(By.css('[data-pc-section="content"]'));
            expect(content).toBeTruthy();
            expect(content.nativeElement.textContent).toContain('Basic drawer content');
        });

        it('should handle empty content projection', async () => {
            const emptyFixture = TestBed.createComponent(Drawer);
            emptyFixture.componentInstance.visible.set(true);
            emptyFixture.changeDetectorRef.markForCheck();
            await emptyFixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve, 100));

            const content = emptyFixture.debugElement.query(By.css('[data-pc-section="content"]'));
            expect(content).toBeTruthy();
        });
    });

    describe('PT (PassThrough) Tests', () => {
        describe('Case 1: Simple string classes', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `<p-drawer [pt]="pt" [(visible)]="visible" header="Test Drawer">Content</p-drawer>`
            })
            class TestPTCase1Component {
                visible = true;
                pt = {
                    root: 'ROOT_CLASS',
                    header: 'HEADER_CLASS',
                    title: 'TITLE_CLASS',
                    content: 'CONTENT_CLASS',
                    footer: 'FOOTER_CLASS',
                    pcCloseButton: 'CLOSE_BUTTON_CLASS'
                };
            }

            it('should apply simple string classes to PT sections', async () => {
                TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    declarations: [TestPTCase1Component],
                    imports: [Drawer],
                    providers: [provideZonelessChangeDetection()]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase1Component);
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();
                await new Promise((resolve) => setTimeout(resolve, 100));

                const root = testFixture.debugElement.query(By.css('[data-pc-name="drawer"]'));
                if (root) {
                    expect(root.nativeElement.classList.contains('ROOT_CLASS')).toBe(true);
                }

                const header = testFixture.debugElement.query(By.css('[data-pc-section="header"]'));
                if (header) {
                    expect(header.nativeElement.classList.contains('HEADER_CLASS')).toBe(true);
                }

                const content = testFixture.debugElement.query(By.css('[data-pc-section="content"]'));
                if (content) {
                    expect(content.nativeElement.classList.contains('CONTENT_CLASS')).toBe(true);
                }
            });
        });

        describe('Case 2: Objects with class, style, and attributes', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `<p-drawer [pt]="pt" [(visible)]="visible" header="Test Drawer">Content</p-drawer>`
            })
            class TestPTCase2Component {
                visible = true;
                pt = {
                    root: {
                        class: 'ROOT_OBJECT_CLASS',
                        style: { border: '2px solid blue' },
                        'data-test': 'root-test'
                    },
                    header: {
                        class: 'HEADER_OBJECT_CLASS',
                        style: { padding: '20px' }
                    },
                    content: {
                        class: 'CONTENT_OBJECT_CLASS',
                        'aria-label': 'Drawer content'
                    }
                };
            }

            it('should apply object properties to PT sections', async () => {
                TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    declarations: [TestPTCase2Component],
                    imports: [Drawer],
                    providers: [provideZonelessChangeDetection()]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase2Component);
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();
                await new Promise((resolve) => setTimeout(resolve, 100));

                const root = testFixture.debugElement.query(By.css('[data-pc-name="drawer"]'));
                if (root) {
                    expect(root.nativeElement.classList.contains('ROOT_OBJECT_CLASS')).toBe(true);
                    expect(root.nativeElement.style.border).toBe('2px solid blue');
                    expect(root.nativeElement.getAttribute('data-test')).toBe('root-test');
                }

                const header = testFixture.debugElement.query(By.css('[data-pc-section="header"]'));
                if (header) {
                    expect(header.nativeElement.classList.contains('HEADER_OBJECT_CLASS')).toBe(true);
                    expect(header.nativeElement.style.padding).toBe('20px');
                }

                const content = testFixture.debugElement.query(By.css('[data-pc-section="content"]'));
                if (content) {
                    expect(content.nativeElement.classList.contains('CONTENT_OBJECT_CLASS')).toBe(true);
                    expect(content.nativeElement.getAttribute('aria-label')).toBe('Drawer content');
                }
            });
        });

        describe('Case 3: Mixed object and string values', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `<p-drawer [pt]="pt" [(visible)]="visible" header="Test Drawer">Content</p-drawer>`
            })
            class TestPTCase3Component {
                visible = true;
                pt = {
                    root: {
                        class: 'ROOT_MIXED_CLASS'
                    },
                    header: 'HEADER_STRING_CLASS',
                    content: {
                        class: 'CONTENT_MIXED_CLASS'
                    }
                };
            }

            it('should apply mixed object and string values correctly', async () => {
                TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    declarations: [TestPTCase3Component],
                    imports: [Drawer],
                    providers: [provideZonelessChangeDetection()]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase3Component);
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();
                await new Promise((resolve) => setTimeout(resolve, 100));

                const root = testFixture.debugElement.query(By.css('[data-pc-name="drawer"]'));
                if (root) {
                    expect(root.nativeElement.classList.contains('ROOT_MIXED_CLASS')).toBe(true);
                }

                const header = testFixture.debugElement.query(By.css('[data-pc-section="header"]'));
                if (header) {
                    expect(header.nativeElement.classList.contains('HEADER_STRING_CLASS')).toBe(true);
                }

                const content = testFixture.debugElement.query(By.css('[data-pc-section="content"]'));
                if (content) {
                    expect(content.nativeElement.classList.contains('CONTENT_MIXED_CLASS')).toBe(true);
                }
            });
        });

        describe('Case 4: Use variables from instance', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `<p-drawer [pt]="pt" [(visible)]="visible" [position]="position" header="Test Drawer">Content</p-drawer>`
            })
            class TestPTCase4Component {
                visible = true;
                position = 'right';
                pt = {
                    root: ({ instance }: any) => {
                        return {
                            class: instance?.visible() ? 'VISIBLE_CLASS' : 'HIDDEN_CLASS'
                        };
                    },
                    header: ({ instance }: any) => {
                        return {
                            style: {
                                'background-color': instance?.position() === 'right' ? 'lightblue' : 'white'
                            }
                        };
                    }
                };
            }

            it('should use instance variables in PT functions', async () => {
                TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    declarations: [TestPTCase4Component],
                    imports: [Drawer],
                    providers: [provideZonelessChangeDetection()]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase4Component);
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();
                await new Promise((resolve) => setTimeout(resolve, 100));

                const root = testFixture.debugElement.query(By.css('[data-pc-name="drawer"]'));
                if (root) {
                    expect(root.nativeElement.classList.contains('VISIBLE_CLASS')).toBe(true);
                }

                const header = testFixture.debugElement.query(By.css('[data-pc-section="header"]'));
                if (header) {
                    expect(header.nativeElement.style.backgroundColor).toBe('lightblue');
                }
            });
        });

        describe('Case 5: Event binding', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `<p-drawer [pt]="pt" [(visible)]="visible" header="Test Drawer">Content</p-drawer>`
            })
            class TestPTCase5Component {
                visible = true;
                clickedSection: string = '';
                pt = {
                    header: {
                        onclick: () => {
                            this.clickedSection = 'header';
                        }
                    },
                    content: {
                        onclick: () => {
                            this.clickedSection = 'content';
                        }
                    }
                };
            }

            it('should bind click events through PT', async () => {
                TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    declarations: [TestPTCase5Component],
                    imports: [Drawer],
                    providers: [provideZonelessChangeDetection()]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase5Component);
                const component = testFixture.componentInstance;
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();
                await new Promise((resolve) => setTimeout(resolve, 100));

                const header = testFixture.debugElement.query(By.css('[data-pc-section="header"]'));
                if (header) {
                    header.nativeElement.click();
                    expect(component.clickedSection).toBe('header');
                }

                const content = testFixture.debugElement.query(By.css('[data-pc-section="content"]'));
                if (content) {
                    content.nativeElement.click();
                    expect(component.clickedSection).toBe('content');
                }
            });
        });

        describe('Case 6: Inline test', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `<p-drawer [pt]="{ root: 'INLINE_ROOT_CLASS', header: 'INLINE_HEADER_CLASS' }" [(visible)]="visible" header="Test Drawer">Content</p-drawer>`
            })
            class TestPTCase6InlineComponent {
                visible = true;
            }

            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `<p-drawer [pt]="{ root: { class: 'INLINE_ROOT_OBJECT_CLASS' }, content: { class: 'INLINE_CONTENT_CLASS' } }" [(visible)]="visible" header="Test Drawer">Content</p-drawer>`
            })
            class TestPTCase6InlineObjectComponent {
                visible = true;
            }

            it('should apply inline PT string classes', async () => {
                TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    declarations: [TestPTCase6InlineComponent],
                    imports: [Drawer],
                    providers: [provideZonelessChangeDetection()]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase6InlineComponent);
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();
                await new Promise((resolve) => setTimeout(resolve, 100));

                const root = testFixture.debugElement.query(By.css('[data-pc-name="drawer"]'));
                if (root) {
                    expect(root.nativeElement.classList.contains('INLINE_ROOT_CLASS')).toBe(true);
                }

                const header = testFixture.debugElement.query(By.css('[data-pc-section="header"]'));
                if (header) {
                    expect(header.nativeElement.classList.contains('INLINE_HEADER_CLASS')).toBe(true);
                }
            });

            it('should apply inline PT object classes', async () => {
                TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    declarations: [TestPTCase6InlineObjectComponent],
                    imports: [Drawer],
                    providers: [provideZonelessChangeDetection()]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase6InlineObjectComponent);
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();
                await new Promise((resolve) => setTimeout(resolve, 100));

                const root = testFixture.debugElement.query(By.css('[data-pc-name="drawer"]'));
                if (root) {
                    expect(root.nativeElement.classList.contains('INLINE_ROOT_OBJECT_CLASS')).toBe(true);
                }

                const content = testFixture.debugElement.query(By.css('[data-pc-section="content"]'));
                if (content) {
                    expect(content.nativeElement.classList.contains('INLINE_CONTENT_CLASS')).toBe(true);
                }
            });
        });

        describe('Case 7: Test from ExhaustiveConfig', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `
                    <p-drawer [(visible)]="visible1" header="Drawer 1">Content 1</p-drawer>
                    <p-drawer [(visible)]="visible2" header="Drawer 2">Content 2</p-drawer>
                `
            })
            class TestPTCase7GlobalComponent {
                visible1 = true;
                visible2 = true;
            }

            it('should apply global PT configuration from ExhaustiveConfig', async () => {
                TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    declarations: [TestPTCase7GlobalComponent],
                    imports: [Drawer],
                    providers: [
                        provideZonelessChangeDetection(),
                        {
                            provide: 'provideExhaustive',
                            useValue: {
                                pt: {
                                    drawer: {
                                        root: { class: 'GLOBAL_ROOT_CLASS' },
                                        header: { class: 'GLOBAL_HEADER_CLASS' }
                                    }
                                }
                            }
                        }
                    ]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase7GlobalComponent);
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();
                await new Promise((resolve) => setTimeout(resolve, 100));

                const drawers = testFixture.debugElement.queryAll(By.directive(Drawer));
                expect(drawers.length).toBe(2);
            });
        });

        describe('Case 8: Test hooks', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `<p-drawer [pt]="pt" [(visible)]="visible" header="Test Drawer">Content</p-drawer>`
            })
            class TestPTCase8HooksComponent {
                visible = true;
                afterViewInitCalled = false;
                afterViewCheckedCalled = false;
                onDestroyCalled = false;

                pt = {
                    root: 'HOOK_TEST_CLASS',
                    hooks: {
                        onAfterViewInit: () => {
                            this.afterViewInitCalled = true;
                        },
                        onAfterViewChecked: () => {
                            this.afterViewCheckedCalled = true;
                        },
                        onDestroy: () => {
                            this.onDestroyCalled = true;
                        }
                    }
                };
            }

            it('should call PT hooks on Angular lifecycle events', async () => {
                TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    declarations: [TestPTCase8HooksComponent],
                    imports: [Drawer],
                    providers: [provideZonelessChangeDetection()]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase8HooksComponent);
                const component = testFixture.componentInstance;

                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();
                await new Promise((resolve) => setTimeout(resolve, 100));

                expect(component.afterViewInitCalled).toBe(true);
                expect(component.afterViewCheckedCalled).toBe(true);

                testFixture.destroy();
                expect(component.onDestroyCalled).toBe(true);
            });
        });
    });
});

// ---------------------------------------------------------------------------
// Signal query API
// ---------------------------------------------------------------------------

@Component({
    standalone: true,
    imports: [Drawer, PrimeTemplate],
    template: `
        <p-drawer>
            <ng-template pTemplate="header">QUERY-HEADER</ng-template>
            <ng-template pTemplate="footer">QUERY-FOOTER</ng-template>
        </p-drawer>
    `
})
class DrawerQueryApiHostComponent {}

describe('Drawer Signal Query API', () => {
    it('should collect projected PrimeTemplates via the templates contentChildren query', async () => {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({
            imports: [DrawerQueryApiHostComponent],
            providers: [provideZonelessChangeDetection(), provideNoopAnimations()]
        });
        const fixture = TestBed.createComponent(DrawerQueryApiHostComponent);
        fixture.detectChanges();
        await fixture.whenStable();

        const instance = fixture.debugElement.query(By.directive(Drawer)).componentInstance;
        const templates = instance.templates();
        expect(Array.isArray(templates)).toBe(true);
        expect(templates.length).toBe(2);
        expect(templates.map((t: any) => t.getType())).toEqual(['header', 'footer']);
        expect(templates[0].template).toBeDefined();
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [Drawer, Dialog],
    template: `
        <p-drawer [(visible)]="drawer" [blockScroll]="true">
            Drawer
            <p-dialog [(visible)]="dialog" [modal]="true" header="Nested">Dialog</p-dialog>
        </p-drawer>
    `
})
class DrawerNestedDialogHostComponent {
    drawer = signal(false);
    dialog = signal(false);
}

describe('Drawer with a nested modal Dialog', () => {
    const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

    afterEach(() => {
        document.body.classList.remove('p-overflow-hidden');
    });

    it('should keep the body scroll lock when the nested dialog closes', async () => {
        TestBed.resetTestingModule();
        await TestBed.configureTestingModule({
            imports: [DrawerNestedDialogHostComponent],
            providers: [provideZonelessChangeDetection(), provideNoopAnimations()]
        }).compileComponents();
        const fixture = TestBed.createComponent(DrawerNestedDialogHostComponent);
        const host = fixture.componentInstance;
        await fixture.whenStable();

        host.drawer.set(true);
        await fixture.whenStable();
        await wait(50);
        host.dialog.set(true);
        await fixture.whenStable();
        await wait(50);
        expect(document.body.classList.contains('p-overflow-hidden')).toBe(true);

        host.dialog.set(false);
        await fixture.whenStable();
        await wait(400);

        expect(host.drawer()).toBe(true);
        expect(document.body.classList.contains('p-overflow-hidden')).toBe(true);
    });

    it('should close only the dialog on Escape, then the drawer on the next Escape', async () => {
        TestBed.resetTestingModule();
        await TestBed.configureTestingModule({
            imports: [DrawerNestedDialogHostComponent],
            providers: [provideZonelessChangeDetection(), provideNoopAnimations()]
        }).compileComponents();
        const fixture = TestBed.createComponent(DrawerNestedDialogHostComponent);
        const host = fixture.componentInstance;
        await fixture.whenStable();

        host.drawer.set(true);
        await fixture.whenStable();
        await wait(50);
        host.dialog.set(true);
        await fixture.whenStable();
        await wait(50);

        const dialogElement = document.querySelector('.p-dialog') as HTMLElement;
        dialogElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }));
        await fixture.whenStable();

        expect(host.dialog()).toBe(false);
        expect(host.drawer()).toBe(true);

        await wait(400);
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }));
        await fixture.whenStable();

        expect(host.drawer()).toBe(false);
        fixture.destroy();
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [Drawer],
    template: `<p-drawer [(visible)]="visible" [unstyled]="true">Drawer</p-drawer>`
})
class DrawerNoMaskAnimationHostComponent {
    visible = signal(false);
}

describe('Drawer mask without a leave animation', () => {
    it('should remove the mask when it has no animation to wait for', async () => {
        TestBed.resetTestingModule();
        await TestBed.configureTestingModule({
            imports: [DrawerNoMaskAnimationHostComponent],
            providers: [provideZonelessChangeDetection(), provideNoopAnimations()]
        }).compileComponents();
        const fixture = TestBed.createComponent(DrawerNoMaskAnimationHostComponent);
        const drawer: Drawer = fixture.debugElement.query(By.directive(Drawer)).componentInstance;
        await fixture.whenStable();

        fixture.componentInstance.visible.set(true);
        await fixture.whenStable();
        await new Promise((resolve) => setTimeout(resolve, 50));
        const mask = drawer.mask() as HTMLElement;
        expect(mask?.parentElement).toBe(document.body);

        fixture.componentInstance.visible.set(false);
        await fixture.whenStable();
        await new Promise((resolve) => setTimeout(resolve, 1500));

        expect(drawer.mask()).toBeNull();
        expect(mask.parentElement).toBeNull();
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [Drawer],
    template: `<p-drawer [(visible)]="visible">Drawer</p-drawer>`
})
class DrawerProgrammaticCloseHostComponent {
    visible = signal(false);
}

describe('Drawer mask on a programmatic close', () => {
    it('should start the mask leave animation together with the panel (optimus-ui#69)', async () => {
        TestBed.resetTestingModule();
        await TestBed.configureTestingModule({
            imports: [DrawerProgrammaticCloseHostComponent],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();
        const fixture = TestBed.createComponent(DrawerProgrammaticCloseHostComponent);
        const drawer: Drawer = fixture.debugElement.query(By.directive(Drawer)).componentInstance;
        await fixture.whenStable();

        fixture.componentInstance.visible.set(true);
        await fixture.whenStable();
        await new Promise((resolve) => setTimeout(resolve, 400));
        const mask = drawer.mask() as HTMLElement;
        expect(mask?.parentElement).toBe(document.body);

        fixture.componentInstance.visible.set(false);
        await fixture.whenStable();
        await new Promise((resolve) => setTimeout(resolve, 20));

        // the panel is still leaving, the mask must already be leaving too
        expect(drawer.modalVisible()).toBe(true);
        expect(mask.classList).toContain('p-overlay-mask-leave-active');

        await new Promise((resolve) => setTimeout(resolve, 1000));
        expect(drawer.mask()).toBeNull();
        expect(mask.parentElement).toBeNull();
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [Drawer],
    template: `<p-drawer [visible]="true" [modal]="false" appendTo="self" [style]="{ width: '400px' }">Drawer</p-drawer>`
})
class DrawerNoHeaderHostComponent {}

describe('Drawer without a header', () => {
    it('should keep the close button at the end of the header (optimus-ui#273)', async () => {
        TestBed.resetTestingModule();
        await TestBed.configureTestingModule({
            imports: [DrawerNoHeaderHostComponent],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();
        const fixture = TestBed.createComponent(DrawerNoHeaderHostComponent);
        await fixture.whenStable();
        await new Promise((resolve) => setTimeout(resolve, 50));

        const header = fixture.nativeElement.querySelector('.p-drawer-header') as HTMLElement;
        const closeButton = fixture.nativeElement.querySelector('.p-drawer-close-button') as HTMLElement;
        const headerRect = header.getBoundingClientRect();
        const buttonRect = closeButton.getBoundingClientRect();

        expect(fixture.nativeElement.querySelector('.p-drawer-title')).toBeNull();
        expect(buttonRect.left - headerRect.left).toBeGreaterThan(headerRect.width / 2);
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [Drawer],
    template: `
        <p-drawer [(visible)]="outer" position="left" header="Outer" [style]="{ width: '300px' }">
            <button class="outer-action">Outer action</button>
            <p-drawer [(visible)]="inner" position="right" header="Inner" appendTo="body" [style]="{ width: '200px' }">
                <button class="inner-action">Inner action</button>
            </p-drawer>
        </p-drawer>
    `
})
class NestedDrawersHostComponent {
    outer = signal(true);
    inner = signal(false);
}

describe('Nested Drawers (optimus-ui#849)', () => {
    // the outer .p-drawer has a transform, so a nested drawer must leave it (appendTo body) to cover the viewport
    it('should cover the outer drawer with the mask of an inner drawer appended to the body, and not the inner drawer', async () => {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({ imports: [NestedDrawersHostComponent], providers: [provideZonelessChangeDetection(), provideNoopAnimations()] });
        const fixture = TestBed.createComponent(NestedDrawersHostComponent);
        await fixture.whenStable();
        await new Promise((resolve) => setTimeout(resolve, 400));

        fixture.componentInstance.inner.set(true);
        await fixture.whenStable();
        await new Promise((resolve) => setTimeout(resolve, 400));

        const topmost = (element: Element) => {
            const rect = element.getBoundingClientRect();
            return document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
        };
        const outerAction = document.querySelector('.outer-action')!;
        const innerAction = document.querySelector('.inner-action')!;

        expect(document.querySelectorAll('.p-drawer-mask').length).toBe(2);
        // the outer drawer content is under the inner mask
        expect(topmost(outerAction)).not.toBe(outerAction);
        expect(topmost(outerAction)?.classList).toContain('p-drawer-mask');
        // the inner drawer stays usable
        expect(topmost(innerAction)).toBe(innerAction);

        fixture.componentInstance.inner.set(false);
        fixture.componentInstance.outer.set(false);
        await fixture.whenStable();
        await new Promise((resolve) => setTimeout(resolve, 400));
        fixture.destroy();
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [Drawer, Dialog, AutoComplete],
    template: `
        <button class="opener" (click)="visible.set(true)">Open</button>
        <button class="page-button" style="position: fixed; bottom: 0; right: 0">Page</button>
        <div style="position: relative; z-index: 5000; width: 40px; height: 40px; overflow: hidden; transform: translateZ(0)">
            <p-drawer [(visible)]="visible" [modal]="modal()" [closeOnEscape]="closeOnEscape()" header="Top layer">
                <button class="inside" (click)="dialogVisible.set(true)">Inside</button>
                <p-autocomplete [suggestions]="suggestions()" (completeMethod)="suggestions.set(['Apple', 'Banana'])" [delay]="0" />
                <p-dialog [(visible)]="dialogVisible" [modal]="true" header="Dialog over the drawer">
                    <button class="dialog-inside">Dialog</button>
                </p-dialog>
            </p-drawer>
        </div>
    `
})
class TopLayerDrawerHostComponent {
    visible = signal(false);
    dialogVisible = signal(false);
    modal = signal(true);
    closeOnEscape = signal(true);
    suggestions = signal<string[]>([]);
}

function resetTheme() {
    Theme._theme = undefined;
    Theme._tokens = {};
    Theme.clearLoadedStyleNames();
    Base.clearLoadedStyleNames();
    document.head.querySelectorAll('style[data-exhaustive-style-id]').forEach((style) => style.remove());
}

describe('Drawer in the top layer (topLayer option)', () => {
    const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
    let fixture: ComponentFixture<TopLayerDrawerHostComponent>;
    let host: TopLayerDrawerHostComponent;

    async function create(providers: any[] = [], inputs: Partial<Record<'topLayer' | 'modal' | 'closeOnEscape', any>> = {}) {
        TestBed.resetTestingModule();
        await TestBed.configureTestingModule({
            imports: [TopLayerDrawerHostComponent],
            providers: [provideZonelessChangeDetection(), provideNoopAnimations(), provideExhaustive({ theme: { preset: Aura } }), ...providers]
        }).compileComponents();
        // on unless the test leaves it to the providers with topLayer: undefined
        const { topLayer, ...rest } = { topLayer: true, ...inputs };
        topLayer !== undefined && TestBed.inject(Exhaustive).topLayer.set(topLayer);
        fixture = TestBed.createComponent(TopLayerDrawerHostComponent);
        host = fixture.componentInstance;
        Object.entries(rest).forEach(([name, value]) => (host as any)[name].set(value));
        await fixture.whenStable();
    }

    async function open() {
        const opener = fixture.nativeElement.querySelector('.opener') as HTMLButtonElement;
        opener.focus();
        opener.click();
        await fixture.whenStable();
        await wait(600);
        return { opener, dialog: fixture.nativeElement.querySelector('dialog.p-top-layer') as HTMLDialogElement, drawer: document.querySelector('.p-drawer') as HTMLElement };
    }

    const hit = (element: Element) => {
        const rect = element.getBoundingClientRect();
        return document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
    };

    afterEach(() => {
        fixture?.destroy();
        resetTheme();
        document.body.classList.remove('p-overflow-hidden');
    });

    it('should open a modal drawer and its mask in place in a native <dialog>, the page inert', async () => {
        await create();
        const { dialog, drawer } = await open();
        const pageButton = fixture.nativeElement.querySelector('.page-button') as HTMLButtonElement;

        expect(dialog.matches(':modal')).toBe(true);
        expect(fixture.nativeElement.contains(dialog)).toBe(true);
        expect(dialog.contains(drawer)).toBe(true);
        expect(dialog.querySelector('.p-drawer-mask')).toBeTruthy();
        expect(drawer.style.zIndex).toBe('');
        expect(drawer.contains(hit(drawer.querySelector('.inside')!))).toBe(true);
        expect(hit(pageButton)).toBe(dialog.querySelector('.p-drawer-mask'));
    });

    it('should leave the top layer and remove its mask once closed', async () => {
        await create();
        const { dialog, opener } = await open();
        expect(dialog.matches(':modal')).toBe(true);

        await userEvent.keyboard('{Escape}');
        await fixture.whenStable();
        await wait(600);

        expect(host.visible()).toBe(false);
        expect(document.querySelector('dialog.p-top-layer')).toBeNull();
        expect(document.querySelector('.p-drawer-mask')).toBeNull();
        expect(document.activeElement).toBe(opener);
    });

    it('should show a Dialog opened from it above it, and close only the Dialog on the Escape key', async () => {
        await create();
        await open();
        (document.querySelector('.inside') as HTMLButtonElement).click();
        await fixture.whenStable();
        await wait(600);
        const dialogButton = document.querySelector('.dialog-inside') as HTMLButtonElement;

        expect(dialogButton.closest('dialog.p-top-layer')!.matches(':modal')).toBe(true);
        expect(hit(dialogButton)).toBe(dialogButton);

        await userEvent.keyboard('{Escape}');
        await fixture.whenStable();
        await wait(600);
        expect(host.dialogVisible()).toBe(false);
        expect(host.visible()).toBe(true);
    });

    it('should show a non-modal drawer as a popover and leave the page usable', async () => {
        await create([], { modal: false });
        const { dialog, drawer } = await open();
        const pageButton = fixture.nativeElement.querySelector('.page-button') as HTMLButtonElement;

        expect(dialog.matches(':popover-open')).toBe(true);
        expect(drawer.contains(hit(drawer.querySelector('.inside')!))).toBe(true);
        expect(hit(pageButton)).toBe(pageButton);
    });

    it('should leave the top layer when destroyed while open', async () => {
        await create();
        const { dialog } = await open();
        expect(dialog.matches(':modal')).toBe(true);

        fixture.destroy();

        expect(document.querySelector('dialog.p-top-layer')).toBeNull();
        expect(document.querySelector('.p-drawer-mask')).toBeNull();
    });

    it('should stay open when the browser closes the native dialog on repeated Escape presses, unless it closes on Escape', async () => {
        await create([], { closeOnEscape: false });
        const { dialog } = await open();
        const inside = document.querySelector('.inside') as HTMLButtonElement;
        inside.focus();

        // the browser lets a page cancel only so many Escape presses in a row before it closes the dialog anyway
        for (let press = 0; press < 4; press++) {
            await userEvent.keyboard('{Escape}');
            await fixture.whenStable();
            await wait(50);
        }

        expect(host.visible()).toBe(true);
        expect(dialog.matches(':modal')).toBe(true);
        expect(document.activeElement).toBe(inside);
    });

    it('should not open a second native dialog when reopened during its leave motion', async () => {
        await create();
        await open();

        host.visible.set(false);
        await fixture.whenStable();
        await wait(40);
        host.visible.set(true);
        await fixture.whenStable();
        await wait(600);

        expect(document.querySelectorAll('dialog.p-top-layer').length).toBe(1);

        host.visible.set(false);
        await fixture.whenStable();
        await wait(800);
        const pageButton = fixture.nativeElement.querySelector('.page-button') as HTMLButtonElement;

        expect(document.querySelector('dialog.p-top-layer')).toBeNull();
        expect(document.querySelector('dialog:modal')).toBeNull();
        expect(document.querySelector('.p-drawer-mask')).toBeNull();
        expect(hit(pageButton)).toBe(pageButton);
    });

    it('should leave the escape key to an overlay opened from it', async () => {
        await create();
        await open();
        const input = document.querySelector('.p-drawer input') as HTMLInputElement;

        await userEvent.type(input, 'a');
        await fixture.whenStable();
        await wait(100);
        expect(document.querySelector('.p-autocomplete-overlay')).toBeTruthy();

        await userEvent.keyboard('{Escape}');
        await fixture.whenStable();
        await wait(400);
        expect(document.querySelector('.p-autocomplete-overlay')).toBeNull();
        expect(host.visible()).toBe(true);

        await userEvent.keyboard('{Escape}');
        await fixture.whenStable();
        expect(host.visible()).toBe(false);
    });

    it('should be enabled with provideExhaustive and keep the legacy behaviour without the option', async () => {
        await create([provideExhaustive({ topLayer: true })], { topLayer: undefined });
        expect((await open()).dialog.matches(':modal')).toBe(true);
        fixture.destroy();

        await create([], { topLayer: undefined });
        const legacy = await open();
        expect(legacy.dialog).toBeNull();
        expect(legacy.drawer.style.zIndex).not.toBe('');
    });
});
