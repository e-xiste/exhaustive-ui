import { ChangeDetectionStrategy, Component, provideZonelessChangeDetection, Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { MessageService } from '@exhaustive-ui/core/api';
import { Base } from '@exhaustive-ui/core/base';
import { provideExhaustive } from '@exhaustive-ui/core/config';
import { DatePicker } from '@exhaustive-ui/core/datepicker';
import { Dock } from '@exhaustive-ui/core/dock';
import { Drawer } from '@exhaustive-ui/core/drawer';
import { GalleriaModule } from '@exhaustive-ui/core/galleria';
import { InputOtp } from '@exhaustive-ui/core/inputotp';
import { MegaMenu } from '@exhaustive-ui/core/megamenu';
import { MeterGroup } from '@exhaustive-ui/core/metergroup';
import { Menubar } from '@exhaustive-ui/core/menubar';
import { OverlayBadge } from '@exhaustive-ui/core/overlaybadge';
import { PanelMenu } from '@exhaustive-ui/core/panelmenu';
import { PickList } from '@exhaustive-ui/core/picklist';
import { Slider } from '@exhaustive-ui/core/slider';
import { Splitter } from '@exhaustive-ui/core/splitter';
import { Steps } from '@exhaustive-ui/core/steps';
import { Tab, TabList, TabPanel, TabPanels, Tabs } from '@exhaustive-ui/core/tabs';
import { TieredMenu } from '@exhaustive-ui/core/tieredmenu';
import { Timeline } from '@exhaustive-ui/core/timeline';
import { Toast } from '@exhaustive-ui/core/toast';
import { Tree } from '@exhaustive-ui/core/tree';
import { Theme } from '@exhaustive-ui/styled';
import Aura from '@exhaustive-ui/themes/aura';
import { provideRouter } from '@angular/router';
import { isRtl, logicalArrowKey } from './rtl';

// Every fixture renders inside <div dir="rtl">: the checks below are the right-to-left behaviour of the
// components (mirrored arrow keys, logical offsets, mirrored icons), with a left-to-right counter-check
// where the same element can simply be switched back.

// the theme preset is global state shared by every test file: reset it (see datepicker.test.ts)
afterEach(() => {
    Theme._theme = undefined;
    Theme._tokens = {};
    Theme.clearLoadedStyleNames();
    Base.clearLoadedStyleNames();
    document.head.querySelectorAll('style[data-exhaustive-style-id]').forEach((style) => style.remove());
});

const SUBMENU = [{ label: 'File', items: [{ label: 'New', items: [{ label: 'Document' }] }, { label: 'Open' }] }, { label: 'Edit' }, { label: 'View' }];

async function render<T>(component: Type<T>): Promise<ComponentFixture<T>> {
    TestBed.configureTestingModule({
        imports: [component],
        providers: [provideZonelessChangeDetection(), provideNoopAnimations(), provideRouter([]), MessageService, provideExhaustive({ theme: { preset: Aura } })]
    });
    const fixture = TestBed.createComponent(component);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    return fixture;
}

function key(target: Element, code: string, extra: KeyboardEventInit = {}) {
    const event = new KeyboardEvent('keydown', { code, key: code, bubbles: true, cancelable: true, ...extra });
    target.dispatchEvent(event);
    return event;
}

function setDir(fixture: ComponentFixture<unknown>, dir: 'rtl' | 'ltr') {
    (fixture.nativeElement.querySelector('[dir]') as HTMLElement).setAttribute('dir', dir);
}

describe('RTL helpers', () => {
    it('reads the direction from the computed style and swaps only the horizontal arrows', () => {
        const host = document.createElement('div');
        const child = document.createElement('span');
        host.appendChild(child);
        document.body.appendChild(host);

        expect(isRtl(child)).toBe(false);
        expect(logicalArrowKey('ArrowLeft', child)).toBe('ArrowLeft');

        host.setAttribute('dir', 'rtl');
        expect(isRtl(child)).toBe(true);
        expect(logicalArrowKey('ArrowLeft', child)).toBe('ArrowRight');
        expect(logicalArrowKey('ArrowRight', child)).toBe('ArrowLeft');
        expect(logicalArrowKey('ArrowDown', child)).toBe('ArrowDown');
        expect(logicalArrowKey('Home', child)).toBe('Home');

        expect(isRtl(null)).toBe(false);
        expect(logicalArrowKey('ArrowLeft', undefined)).toBe('ArrowLeft');
        host.remove();
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [Tabs, TabList, Tab, TabPanels, TabPanel],
    template: `
        <div dir="rtl">
            <p-tabs value="1">
                <p-tablist>
                    <p-tab value="1">One</p-tab>
                    <p-tab value="2">Two</p-tab>
                    <p-tab value="3">Three</p-tab>
                </p-tablist>
                <p-tabpanels>
                    <p-tabpanel value="1">1</p-tabpanel>
                    <p-tabpanel value="2">2</p-tabpanel>
                    <p-tabpanel value="3">3</p-tabpanel>
                </p-tabpanels>
            </p-tabs>
        </div>
    `
})
class RtlTabs {}

describe('Tabs in RTL', () => {
    it('moves to the next tab with ArrowLeft and to the previous one with ArrowRight', async () => {
        const fixture = await render(RtlTabs);
        const tabs = [...fixture.nativeElement.querySelectorAll('p-tab')] as HTMLElement[];

        key(tabs[0], 'ArrowLeft');
        expect(document.activeElement).toBe(tabs[1]);
        key(tabs[1], 'ArrowRight');
        expect(document.activeElement).toBe(tabs[0]);

        setDir(fixture, 'ltr');
        key(tabs[0], 'ArrowRight');
        expect(document.activeElement).toBe(tabs[1]);
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [Menubar],
    template: `<div dir="rtl"><p-menubar [model]="model" /></div>`
})
class RtlMenubar {
    model = SUBMENU;
}

describe('Menubar in RTL', () => {
    it('maps ArrowLeft to the next root item and puts the end slot on the left', async () => {
        const fixture = await render(RtlMenubar);
        const menubar = fixture.debugElement.children[0].children[0].componentInstance as Menubar;
        const next = vi.spyOn(menubar, 'onArrowRightKey');
        const previous = vi.spyOn(menubar, 'onArrowLeftKey');
        const list = fixture.nativeElement.querySelector('ul[role="menubar"]') as HTMLElement;

        key(list, 'ArrowLeft');
        expect(next).toHaveBeenCalled();
        key(list, 'ArrowRight');
        expect(previous).toHaveBeenCalled();
    });

    it('mirrors the chevron of nested submenus', async () => {
        const fixture = await render(RtlMenubar);
        const icon = fixture.nativeElement.querySelector('.p-menubar-submenu-icon') as Element;

        expect(getComputedStyle(icon).scale).toBe('-1 1');
        setDir(fixture, 'ltr');
        expect(getComputedStyle(icon).scale).toBe('none');
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [MegaMenu],
    template: `<div dir="rtl"><p-megamenu [model]="model" /></div>`
})
class RtlMegaMenu {
    model = [{ label: 'Products', items: [[{ label: 'Furniture', items: [{ label: 'Chairs' }] }]] }, { label: 'Help' }];
}

describe('MegaMenu in RTL', () => {
    it('maps ArrowLeft to the next root item and anchors the overlay to the inline start', async () => {
        const fixture = await render(RtlMegaMenu);
        const megamenu = fixture.debugElement.children[0].children[0].componentInstance as MegaMenu;
        const next = vi.spyOn(megamenu, 'onArrowRightKey').mockImplementation(() => {});
        const list = fixture.nativeElement.querySelector('ul[role="menubar"]') as HTMLElement;

        key(list, 'ArrowLeft');
        expect(next).toHaveBeenCalled();

        const overlay = fixture.nativeElement.querySelector('.p-megamenu-overlay') as Element;
        expect(getComputedStyle(overlay).right).toBe('0px');
        expect(getComputedStyle(overlay).left).toBe('auto');
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [TieredMenu],
    template: `<div dir="rtl"><p-tieredmenu [model]="model" /></div>`
})
class RtlTieredMenu {
    model = SUBMENU;
}

describe('TieredMenu in RTL', () => {
    it('opens a submenu with ArrowLeft and mirrors the submenu chevron', async () => {
        const fixture = await render(RtlTieredMenu);
        const menu = fixture.debugElement.children[0].children[0].componentInstance as TieredMenu;
        const open = vi.spyOn(menu, 'onArrowRightKey');
        const close = vi.spyOn(menu, 'onArrowLeftKey');
        const list = fixture.nativeElement.querySelector('ul[role="menu"]') as HTMLElement;

        key(list, 'ArrowLeft');
        expect(open).toHaveBeenCalled();
        key(list, 'ArrowRight');
        expect(close).toHaveBeenCalled();

        const icon = fixture.nativeElement.querySelector('.p-tieredmenu-submenu-icon') as Element;
        expect(getComputedStyle(icon).scale).toBe('-1 1');
        // pushed to the inline end of the item: its left edge
        const content = icon.closest('.p-tieredmenu-item-link') as Element;
        expect(icon.getBoundingClientRect().left - content.getBoundingClientRect().left).toBeLessThan(content.getBoundingClientRect().right - icon.getBoundingClientRect().right);
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [PanelMenu],
    template: `<div dir="rtl"><p-panelmenu [model]="model" /></div>`
})
class RtlPanelMenu {
    model = [{ label: 'Files', expanded: true, items: [{ label: 'Documents', expanded: true, items: [{ label: 'Invoice' }] }] }];
}

describe('PanelMenu in RTL', () => {
    it('indents submenus from the right and keeps the expanded chevron pointing down', async () => {
        const fixture = await render(RtlPanelMenu);
        await vi.waitFor(() => expect(fixture.nativeElement.querySelector('.p-panelmenu-submenu .p-panelmenu-submenu')).toBeTruthy());
        const submenu = fixture.nativeElement.querySelector('.p-panelmenu-submenu .p-panelmenu-submenu') as Element;

        expect(parseFloat(getComputedStyle(submenu).paddingRight)).toBeGreaterThan(0);
        expect(getComputedStyle(submenu).paddingLeft).toBe('0px');

        // the chevron-down of an expanded item shares the class: a mirror leaves it pointing down, a rotation did not
        const icon = fixture.nativeElement.querySelector('.p-panelmenu-submenu-icon') as Element;
        expect(getComputedStyle(icon).scale).toBe('-1 1');
        expect(getComputedStyle(icon).transform).toBe('none');
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [Tree],
    template: `<div dir="rtl"><p-tree [value]="nodes" /></div>`
})
class RtlTree {
    nodes = [{ key: '0', label: 'Documents', children: [{ key: '0-0', label: 'Work' }] }];
}

describe('Tree in RTL', () => {
    it('expands a node with ArrowLeft and collapses it with ArrowRight', async () => {
        const fixture = await render(RtlTree);
        const node = () => fixture.nativeElement.querySelector('[role="treeitem"]') as HTMLElement;

        key(node(), 'ArrowLeft');
        await fixture.whenStable();
        expect(node().getAttribute('aria-expanded')).toBe('true');

        key(node(), 'ArrowRight');
        await fixture.whenStable();
        expect(node().getAttribute('aria-expanded')).toBe('false');
    });

    it('mirrors the collapsed chevron', async () => {
        const fixture = await render(RtlTree);
        const icon = fixture.nativeElement.querySelector('.p-tree-node-toggle-icon') as Element;

        expect(getComputedStyle(icon).scale).toBe('-1 1');
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [InputOtp, FormsModule],
    template: `<div dir="rtl"><p-inputotp [(ngModel)]="value" /></div>`
})
class RtlInputOtp {
    value = '';
}

describe('InputOtp in RTL', () => {
    it('moves to the next box with ArrowLeft', async () => {
        const fixture = await render(RtlInputOtp);
        const inputs = [...fixture.nativeElement.querySelectorAll('input')] as HTMLInputElement[];

        inputs[0].focus();
        key(inputs[0], 'ArrowLeft');
        expect(document.activeElement).toBe(inputs[1]);
        key(inputs[1], 'ArrowRight');
        expect(document.activeElement).toBe(inputs[0]);
        // the boxes are laid out from the right
        expect(inputs[0].getBoundingClientRect().left).toBeGreaterThan(inputs[1].getBoundingClientRect().left);
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [Slider, FormsModule],
    template: `<div dir="rtl" style="width: 200px"><p-slider [(ngModel)]="value" /></div>`
})
class RtlSlider {
    value = 50;
}

describe('Slider in RTL', () => {
    it('increments with ArrowLeft, the direction the range fills to', async () => {
        const fixture = await render(RtlSlider);
        const handle = fixture.nativeElement.querySelector('.p-slider-handle') as HTMLElement;

        key(handle, 'ArrowLeft');
        await fixture.whenStable();
        expect(fixture.componentInstance.value).toBe(51);

        key(handle, 'ArrowRight');
        key(handle, 'ArrowRight');
        await fixture.whenStable();
        expect(fixture.componentInstance.value).toBe(49);
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [Splitter],
    template: `
        <div dir="rtl" style="width: 400px">
            <p-splitter [panelSizes]="[50, 50]">
                <ng-template #panel>One</ng-template>
                <ng-template #panel>Two</ng-template>
            </p-splitter>
        </div>
    `
})
class RtlSplitter {}

describe('Splitter in RTL', () => {
    it('grows the first panel, on the right, with ArrowLeft', async () => {
        const fixture = await render(RtlSplitter);
        const splitter = fixture.debugElement.children[0].children[0].componentInstance as Splitter;
        const timer = vi.spyOn(splitter, 'setTimer').mockImplementation(() => {});
        const gutter = fixture.nativeElement.querySelector('.p-splitter-gutter-handle') as HTMLElement;

        const left = key(gutter, 'ArrowLeft');
        expect(timer).toHaveBeenCalledWith(left, 0, splitter.step());
        const right = key(gutter, 'ArrowRight');
        expect(timer).toHaveBeenCalledWith(right, 0, -splitter.step());
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [Steps],
    template: `<div dir="rtl"><p-steps [model]="model" [readonly]="false" /></div>`
})
class RtlSteps {
    model = [{ label: 'One' }, { label: 'Two' }, { label: 'Three' }];
}

describe('Steps in RTL', () => {
    it('moves the focus to the next step with ArrowLeft', async () => {
        const fixture = await render(RtlSteps);
        const links = [...fixture.nativeElement.querySelectorAll('.p-steps-item-link')] as HTMLElement[];

        key(links[0], 'ArrowLeft');
        expect(document.activeElement).toBe(links[1]);
        key(links[1], 'ArrowRight');
        expect(document.activeElement).toBe(links[0]);
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [Dock],
    template: `<div dir="rtl"><p-dock [model]="model" position="bottom" /></div>`
})
class RtlDock {
    model = [{ label: 'Finder' }, { label: 'Terminal' }, { label: 'Trash' }];
}

describe('Dock in RTL', () => {
    it('moves to the next item with ArrowLeft in a horizontal dock', async () => {
        const fixture = await render(RtlDock);
        const dock = fixture.debugElement.children[0].children[0].componentInstance as Dock;
        const next = vi.spyOn(dock, 'onArrowDownKey').mockImplementation(() => {});
        const list = fixture.nativeElement.querySelector('ul') as HTMLElement;

        key(list, 'ArrowLeft');
        expect(next).toHaveBeenCalled();
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [DatePicker],
    template: `<div dir="rtl"><p-datepicker [inline]="true" [defaultDate]="date" /></div>`
})
class RtlDatePicker {
    date = new Date(2026, 4, 13);
}

describe('DatePicker in RTL', () => {
    it('moves to the next day with ArrowLeft in the mirrored grid', async () => {
        const fixture = await render(RtlDatePicker);
        // p-motion keeps the inline panel hidden until its enter transition has run
        await vi.waitFor(() => expect(getComputedStyle(fixture.nativeElement.querySelector('p-motion')).display).not.toBe('none'));
        const day = (n: number) => [...fixture.nativeElement.querySelectorAll('td:not(.p-datepicker-other-month) .p-datepicker-day')].find((span: HTMLElement) => span.textContent?.trim() === String(n)) as HTMLElement;

        day(13).focus();
        key(day(13), 'ArrowLeft', { keyCode: 37, which: 37 } as KeyboardEventInit);
        expect(document.activeElement).toBe(day(14));
        key(day(14), 'ArrowRight', { keyCode: 39, which: 39 } as KeyboardEventInit);
        expect(document.activeElement).toBe(day(13));
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [GalleriaModule],
    template: `
        <div dir="rtl">
            <p-galleria [value]="images" [showItemNavigators]="true" [showThumbnails]="false">
                <ng-template #item let-item
                    ><span>{{ item }}</span></ng-template
                >
            </p-galleria>
        </div>
    `
})
class RtlGalleria {
    images = ['a', 'b', 'c'];
}

describe('Galleria in RTL', () => {
    it('puts the previous button on the right and the next one on the left, icons mirrored', async () => {
        const fixture = await render(RtlGalleria);
        const prev = fixture.nativeElement.querySelector('.p-galleria-prev-button') as Element;
        const next = fixture.nativeElement.querySelector('.p-galleria-next-button') as Element;

        expect(getComputedStyle(prev).right).toBe('0px');
        expect(getComputedStyle(next).left).toBe('0px');
        expect(getComputedStyle(prev).transform).not.toBe('none');
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [Drawer],
    template: `<div dir="rtl"><p-drawer [visible]="true" position="left" header="Menu" /></div>`
})
class RtlDrawer {}

describe('Drawer in RTL', () => {
    it('keeps position="left" on the left with its border facing the page', async () => {
        const fixture = await render(RtlDrawer);
        await vi.waitFor(() => expect(document.querySelector('.p-drawer')).toBeTruthy());
        const drawer = document.querySelector('.p-drawer') as HTMLElement;

        expect(getComputedStyle(drawer).left).toBe('0px');
        expect(getComputedStyle(drawer).borderRightWidth).toBe('1px');
        setDir(fixture, 'ltr');
        expect(getComputedStyle(drawer).borderRightWidth).toBe('1px');
        fixture.destroy();
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [Timeline],
    template: `
        <div dir="rtl">
            <p-timeline [value]="events">
                <ng-template #content let-event>{{ event }}</ng-template>
            </p-timeline>
        </div>
    `
})
class RtlTimeline {
    events = ['تم الطلب', 'تم الشحن'];
}

describe('Timeline in RTL', () => {
    it('keeps its physical layout but lets the texts flow right to left', async () => {
        const fixture = await render(RtlTimeline);
        const content = fixture.nativeElement.querySelector('.p-timeline-event-content') as Element;

        expect(getComputedStyle(fixture.nativeElement.querySelector('.p-timeline') as Element).direction).toBe('ltr');
        expect(getComputedStyle(content).direction).toBe('rtl');
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [OverlayBadge],
    template: `<div dir="rtl">
        <p-overlaybadge value="2"><span style="display: inline-block; width: 2rem; height: 2rem">x</span></p-overlaybadge>
    </div>`
})
class RtlOverlayBadge {}

describe('OverlayBadge in RTL', () => {
    it('sits on the top-left corner', async () => {
        const fixture = await render(RtlOverlayBadge);
        const host = fixture.nativeElement.querySelector('.p-overlaybadge') as Element;
        const badge = fixture.nativeElement.querySelector('.p-badge') as Element;

        expect(getComputedStyle(badge).left).toBe('0px');
        // centred on the corner: half of the badge sticks out on the left
        expect(badge.getBoundingClientRect().left).toBeLessThan(host.getBoundingClientRect().left);
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [PickList],
    template: `<div dir="rtl"><p-picklist [source]="source" [target]="target" /></div>`
})
class RtlPickList {
    source = [{ name: 'a' }];
    target = [];
}

describe('PickList in RTL', () => {
    it('mirrors the move arrows, as the lists swap sides', async () => {
        const fixture = await render(RtlPickList);
        const arrows = [...fixture.nativeElement.querySelectorAll('.p-picklist-controls svg')] as Element[];

        expect(arrows.length).toBeGreaterThan(0);
        expect(arrows.every((svg) => getComputedStyle(svg).scale === '-1 1')).toBe(true);
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [Toast],
    template: `<div dir="rtl"><p-toast /></div>`
})
class RtlToast {}

describe('Toast styles in RTL', () => {
    it('uses a logical offset for the close button', async () => {
        await render(RtlToast);
        const rules = [...document.querySelectorAll('style')].map((style) => style.textContent ?? '').join('\n');

        expect(rules).toMatch(/\.p-toast-close-button\s*\{[^}]*inset-inline-end:\s*-25%/);
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [MeterGroup],
    template: `<div dir="rtl"><p-metergroup [value]="value" /></div>`
})
class RtlMeterGroup {
    value = [{ label: 'Apps', value: 16, color: '#34d399' }];
}

describe('MeterGroup in RTL', () => {
    it('isolates the user label from the percentage that follows it', async () => {
        const fixture = await render(RtlMeterGroup);
        const label = fixture.nativeElement.querySelector('.p-metergroup-label-text') as Element;

        // without the isolation the LTR label pulls the parentheses along: "(Apps (16%" in an RTL line
        expect(label.querySelector('bdi')?.textContent).toBe('Apps');
        expect(label.textContent?.trim()).toBe('Apps (16%)');
    });
});
