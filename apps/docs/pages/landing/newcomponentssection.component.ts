import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AnimateOnScroll } from '@exhaustive-ui/core/animateonscroll';
import { Button } from '@exhaustive-ui/core/button';
import { ChatMessage, ChatModule, ChatSendEvent } from '@exhaustive-ui/core/chat';
import { CopyButtonModule } from '@exhaustive-ui/core/copybutton';
import { CommandPaletteItem, CommandPaletteModule } from '@exhaustive-ui/core/commandpalette';
import { DashboardGridItem, DashboardGridModule } from '@exhaustive-ui/core/dashboardgrid';
import { FileInputModule } from '@exhaustive-ui/core/fileinput';
import { ImageCropper, ImageCropperModule } from '@exhaustive-ui/core/imagecropper';
import { InfiniteScrollEvent, InfiniteScrollModule } from '@exhaustive-ui/core/infinitescroll';
import { InputChipsModule } from '@exhaustive-ui/core/inputchips';
import { InputText } from '@exhaustive-ui/core/inputtext';
import { JsonViewerModule } from '@exhaustive-ui/core/jsonviewer';
import { KanbanColumn, KanbanModule } from '@exhaustive-ui/core/kanban';
import { highlightJs, MarkdownModule } from '@exhaustive-ui/core/markdown';
import { MentionModule, MentionSearchEvent } from '@exhaustive-ui/core/mention';
import { PhoneInputModule } from '@exhaustive-ui/core/phoneinput';
import { QRCodeModule } from '@exhaustive-ui/core/qrcode';
import { RichTextEditorModule, RichTextEditorToolbar } from '@exhaustive-ui/core/richtexteditor';
import { SignaturePadModule } from '@exhaustive-ui/core/signaturepad';
import { SchedulerEvent, SchedulerEventChangeEvent, SchedulerModule } from '@exhaustive-ui/core/scheduler';
import { TourModule, TourStep } from '@exhaustive-ui/core/tour';
import * as R from '@exhaustive-ui/icons/round';
import * as S from '@exhaustive-ui/icons/sharp';
import { SvgIcon } from '@exhaustive-ui/core/icon';
import { SelectButton } from '@exhaustive-ui/core/selectbutton';
import { Tag } from '@exhaustive-ui/core/tag';

interface NewComponent {
    id: string;
    name: string;
    route: string;
    since: string;
    summary: string;
    highlights: string[];
    /** Spans the whole row, for demos that need the width. */
    wide?: boolean;
}

/**
 * The components ExhaustiveUI added on top of the PrimeNG v21 set, newest first. The landing page shows the six most recent ones; each needs
 * a live demo in the `@switch` of the template.
 */
const NEW_COMPONENTS: NewComponent[] = [
    {
        id: 'icons',
        name: 'Exhaustive Icons',
        route: '/exhaustive-icons',
        since: '22.12',
        wide: true,
        summary: '278 original SVG icons in two styles, Round and Sharp, with Light, Regular, Bold and Solid weights. No font, no request, no layout shift: only the icons you import end up in your bundle.',
        highlights: ['About 45 bytes per icon, rendered on the server', 'Size, colour and weight follow Tailwind text classes', 'Round and Sharp styles, four weights', 'Accessible: decorative or labelled']
    },
    {
        id: 'chat',
        name: 'Chat',
        route: '/chat',
        since: '22.11',
        wide: true,
        summary: 'An accessible AI conversation UI: streamed Markdown answers, a stop button, attachments and message actions, for any model or backend.',
        highlights: ['Streamed Markdown answers with stop', 'Copy, regenerate, feedback and edit', 'Attachments, suggestions and history on scroll', 'Answers announced once to screen readers']
    },
    {
        id: 'phoneinput',
        name: 'PhoneInput',
        route: '/phoneinput',
        since: '22.11',
        summary: 'International phone numbers with a searchable country list, formatting as you type and E.164 values, with no dependency required.',
        highlights: ['Every country, flags and localized names', 'Formats as you type, keeps the caret', 'Detects the country from + or a paste', 'Light validation, or libphonenumber-js']
    },
    {
        id: 'signaturepad',
        name: 'SignaturePad',
        route: '/signaturepad',
        since: '22.11',
        summary: 'Handwritten signatures with a mouse, pen or finger, smooth pressure-sensitive strokes and a typed alternative, as PNG, SVG or points.',
        highlights: ['Strokes that follow speed and pressure', 'Undo, redo and clear, with shortcuts', 'PNG, SVG, Blob or restorable points', 'Accessible typed-signature mode']
    },
    {
        id: 'jsonviewer',
        name: 'JsonViewer',
        route: '/jsonviewer',
        since: '22.11',
        summary: 'Inspect any JSON as an accessible tree: search, copy paths and values, and open 10,000-item arrays without a freeze.',
        highlights: ['Search with highlighted matches', 'Copy JSONPath, dot path or pointer', 'Paged children for huge arrays', 'JSON text parsing with line and column errors']
    },
    {
        id: 'copybutton',
        name: 'CopyButton',
        route: '/copybutton',
        since: '22.11',
        summary: 'Copy any value, async result or element text to the clipboard, with a rich HTML copy, visual feedback and screen reader announcements.',
        highlights: ['Button styles and a directive for any element', 'Async values and rich HTML copy', 'Copy from inputs and code blocks', 'Secure-context fallback, announced results']
    },
    {
        id: 'markdown',
        name: 'Markdown',
        route: '/markdown',
        since: '22.10',
        wide: true,
        summary: 'GitHub-flavoured Markdown and streamed AI answers, correct while they stream, cheap to update, rendered on the server, sanitized and accessible.',
        highlights: ['Streams AI answers token by token', 'GitHub tables, task lists and autolinks', 'Highlighted code with copy and line numbers', 'Heading anchors and a table of contents']
    },
    {
        id: 'commandpalette',
        name: 'CommandPalette',
        route: '/commandpalette',
        since: '22.10',
        summary: 'A command menu opened with Ctrl+K or ⌘K, with fuzzy search, groups, nested pages and full keyboard support.',
        highlights: ['Ctrl+K / ⌘K, modal or inline', 'Fuzzy search with highlighted matches', 'Groups, nested pages and recent commands', 'Async search, templates, virtual scroll']
    },
    {
        id: 'qrcode',
        name: 'QRCode',
        route: '/qrcode',
        since: '22.10',
        summary: 'Crisp QR codes rendered on the server, with a logo, styled modules, an expired state and PNG or SVG export, with no dependency.',
        highlights: ['SVG or canvas, server-rendered', 'Centre logo with the H level', 'Rounded and dotted styles', 'Expired status with refresh']
    },
    {
        id: 'dashboardgrid',
        name: 'DashboardGrid',
        route: '/dashboardgrid',
        since: '22.10',
        wide: true,
        summary: 'Drag-and-drop, resizable dashboards that render on the server, work with the keyboard alone and need no dependency.',
        highlights: ['Drag, resize and vertical compaction', 'Responsive breakpoints and stacked mobile view', 'Keyboard moves with screen reader announcements', 'CSS grid, zero dependencies']
    },
    {
        id: 'imagecropper',
        name: 'ImageCropper',
        route: '/imagecropper',
        since: '22.10',
        summary: 'Crop, zoom and rotate images with the mouse, a finger or the keyboard, and get the result as a Blob, with no dependency.',
        highlights: ['Drag, wheel and pinch zoom, rotation and flip', 'Fixed or free aspect ratio, round avatar crops', 'Cropped image as a Blob or data URL', 'Full keyboard control with announcements']
    },
    {
        id: 'infinitescroll',
        name: 'InfiniteScroll',
        route: '/infinitescroll',
        since: '22.10',
        summary: 'Load the next page of any list when its end comes into view, with a load more fallback for the keyboard.',
        highlights: ['Down, or up for chat history', 'Keeps the scroll position stable', 'Load more button fallback', 'Announced to screen readers']
    },
    {
        id: 'scheduler',
        name: 'Scheduler',
        route: '/scheduler',
        since: '22.8',
        wide: true,
        summary: 'A free, MIT event calendar: month, week, day and agenda views with drag and drop, and no calendar library underneath.',
        highlights: ['Month, week, day and agenda views', 'Drag to move and resize, or use the keyboard', 'Lazy loading per visible range', 'Readable text on any event color']
    },
    {
        id: 'richtexteditor',
        name: 'RichTextEditor',
        route: '/richtexteditor',
        since: '22.8',
        summary: 'A modern, accessible rich text editor built on Tiptap and ProseMirror, free and MIT.',
        highlights: ['HTML or JSON value', 'Accessible toolbar', 'Inline link editing', 'Character limit and custom extensions']
    },
    {
        id: 'mention',
        name: 'Mention',
        route: '/mention',
        since: '22.8',
        summary: '@users, #tags and /commands suggested while typing, in a textarea or a single-line input.',
        highlights: ['Several triggers: @, #, /', 'Panel under the caret', 'Async search with loader', 'Item templates with avatars']
    },
    {
        id: 'kanban',
        name: 'Kanban',
        route: '/kanban',
        since: '22.8',
        wide: true,
        summary: 'A free, accessible task board: drag cards between columns with the mouse, touch or keyboard, with WIP limits and drop rules.',
        highlights: ['WIP limits and canDrop rules', 'Keyboard and screen reader dragging', 'Collapsible and reorderable columns', 'Card, header, footer and empty templates']
    },
    {
        id: 'inputchips',
        name: 'InputChips',
        route: '/inputchips',
        since: '22.8',
        summary: 'Type tags, keywords or emails as chips, without suggestions, with separators, limits and validation built in.',
        highlights: ['Enter, separators and multi-line paste', 'Max count, length and duplicates', 'Keyboard-navigable chips', 'Template, reactive and Signal Forms']
    },
    {
        id: 'tour',
        name: 'Tour',
        route: '/tour',
        since: '22.8',
        summary: 'Guided onboarding tours: a spotlight on each step and an accessible card that explains it.',
        highlights: ['Spotlight that follows its target', 'Auto-flip placement, RTL aware', 'Custom step templates', 'Focus trap and live announcements']
    },
    {
        id: 'fileinput',
        name: 'FileInput',
        route: '/fileinput',
        since: '22.2',
        summary: 'Select, validate and upload files, from the file picker, by drag and drop, folders included, or by pasting a screenshot. Each file gets its own request, progress, cancel and retry.',
        highlights: ['List, images and avatar variants', 'Size, type and count validation', 'Template, reactive and Signal Forms', 'Files already on the server']
    }
];

const ROUND_ICONS = {
    stroke: [R.bell, R.calendar, R.camera, R.cog, R.envelope, R.heart, R.home, R.lock, R.search, R.sparkles, R.trash, R.user],
    solid: [R.bellSolid, R.calendarSolid, R.cameraSolid, R.cogSolid, R.envelopeSolid, R.heartSolid, R.homeSolid, R.lockSolid, R.searchSolid, R.sparklesSolid, R.trashSolid, R.userSolid]
};

const SHARP_ICONS = {
    stroke: [S.bell, S.calendar, S.camera, S.cog, S.envelope, S.heart, S.home, S.lock, S.search, S.sparkles, S.trash, S.user],
    solid: [S.bellSolid, S.calendarSolid, S.cameraSolid, S.cogSolid, S.envelopeSolid, S.heartSolid, S.homeSolid, S.lockSolid, S.searchSolid, S.sparklesSolid, S.trashSolid, S.userSolid]
};

@Component({
    selector: 'new-components-section',
    standalone: true,
    imports: [
        FormsModule,
        RouterModule,
        AnimateOnScroll,
        Button,
        ChatModule,
        CommandPaletteModule,
        CopyButtonModule,
        DashboardGridModule,
        FileInputModule,
        ImageCropperModule,
        InfiniteScrollModule,
        MarkdownModule,
        PhoneInputModule,
        QRCodeModule,
        InputChipsModule,
        InputText,
        JsonViewerModule,
        KanbanModule,
        MentionModule,
        RichTextEditorModule,
        SchedulerModule,
        SelectButton,
        SvgIcon,
        SignaturePadModule,
        Tag,
        TourModule
    ],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <section class="landing-new-components py-20">
            <h2 class="section-header">New Components</h2>
            <p class="section-detail">Built for ExhaustiveUI on top of the PrimeNG v21 set, with the same theming, accessibility and Signals API. Free and MIT, like everything else.</p>
            <div class="new-components-container mt-16 px-8 lg:px-20">
                @for (component of components; track component.id) {
                    <article class="box new-component p-6 lg:p-8 animate-duration-500" [class.new-component-single]="components.length === 1" [class.new-component-wide]="component.wide" pAnimateOnScroll enterClass="animate-fadein">
                        <div class="new-component-text">
                            <div class="flex items-center gap-3 mb-4">
                                <h3 class="m-0 text-2xl font-semibold">{{ component.name }}</h3>
                                <p-tag [value]="'New in ' + component.since" severity="success" [rounded]="true" />
                            </div>
                            <p class="mt-0 mb-6 text-surface-600 dark:text-surface-300 font-medium leading-normal">{{ component.summary }}</p>
                            <ul class="list-none p-0 mt-0 mb-8 flex flex-col gap-3">
                                @for (highlight of component.highlights; track highlight) {
                                    <li class="flex items-center gap-2 font-medium"><i class="pi pi-check-circle text-primary" aria-hidden="true"></i>{{ highlight }}</li>
                                }
                            </ul>
                            <a [routerLink]="component.route" class="new-component-link font-semibold">Read the {{ component.name }} docs <i class="pi pi-arrow-right" aria-hidden="true"></i></a>
                        </div>
                        <div class="new-component-demo">
                            @switch (component.id) {
                                @case ('icons') {
                                    <div class="flex flex-wrap gap-4 mb-6">
                                        <p-select-button [options]="iconStyles" [(ngModel)]="iconStyle" optionLabel="label" optionValue="value" [allowEmpty]="false" ariaLabelledBy="icons-style-label" />
                                        <p-select-button [options]="iconWeights" [(ngModel)]="iconWeight" optionLabel="label" optionValue="value" [allowEmpty]="false" ariaLabelledBy="icons-weight-label" />
                                        <span id="icons-style-label" class="sr-only">Icon style</span>
                                        <span id="icons-weight-label" class="sr-only">Icon weight</span>
                                    </div>
                                    <div class="flex flex-wrap gap-6 text-surface-700 dark:text-surface-200" style="font-size: 2rem">
                                        @for (icon of shownIcons(); track icon.n) {
                                            <svg pIcon [icon]="icon" [weight]="iconWeight() === 'solid' ? null : iconWeight()"></svg>
                                        }
                                    </div>
                                }
                                @case ('chat') {
                                    <p-chat class="h-[26rem]" [messages]="chatMessages()" [generating]="chatGenerating()" [suggestions]="chatSuggestions" placeholder="Ask the demo assistant" (send)="sendChat($event)" (stop)="stopChat()" />
                                }
                                @case ('phoneinput') {
                                    <div class="flex flex-col gap-3">
                                        <p-phone-input [(ngModel)]="phone" defaultCountry="FR" [preferredCountries]="['FR', 'GB', 'US', 'DE']" ariaLabel="Phone number" [fluid]="true" />
                                        <p class="m-0 text-sm text-surface-600 dark:text-surface-300">
                                            Value: <code>{{ phone || 'empty' }}</code
                                            >. Try pasting +44 20 7946 0958.
                                        </p>
                                    </div>
                                }
                                @case ('signaturepad') {
                                    <p-signature-pad [(ngModel)]="signature" ariaLabel="Your signature" />
                                }
                                @case ('jsonviewer') {
                                    <p-json-viewer [value]="jsonSample" [expandDepth]="2" [toolbar]="true" scrollHeight="18rem" ariaLabel="Order" />
                                }
                                @case ('copybutton') {
                                    <div class="flex flex-col gap-4">
                                        <div class="flex items-center gap-2 p-3 rounded-border border border-surface">
                                            <code class="flex-1 text-sm">npm install &#64;exhaustive-ui/core</code>
                                            <p-copy-button value="npm install @exhaustive-ui/core" [iconOnly]="true" variant="text" ariaLabel="Copy the install command" />
                                        </div>
                                        <div class="flex flex-wrap gap-3">
                                            <p-copy-button value="https://exhaustive-ui.com" [labels]="{ copy: 'Copy the link' }" severity="primary" />
                                            <span pCopyToClipboard="#exhaustive-ui" class="px-3 py-2 rounded-border bg-surface-100 dark:bg-surface-800 font-mono text-sm cursor-pointer">#exhaustive-ui</span>
                                        </div>
                                    </div>
                                }
                                @case ('markdown') {
                                    <div class="flex flex-wrap items-center gap-3 mb-4">
                                        <p-button [label]="streaming() ? 'Stop' : 'Replay the answer'" [icon]="streaming() ? 'pi pi-stop' : 'pi pi-replay'" size="small" (onClick)="streaming() ? stopAnswer() : startAnswer()" />
                                        <span class="text-sm text-surface-600 dark:text-surface-300">{{ streaming() ? 'Generating…' : 'Answer complete' }}</span>
                                    </div>
                                    <div class="p-4 rounded-border border border-surface new-component-markdown">
                                        <p-markdown [value]="answerText()" [streaming]="streaming()" [highlighter]="highlighter" linkTarget="_blank" />
                                    </div>
                                }
                                @case ('commandpalette') {
                                    <p-command-palette [items]="commands" [inline]="true" [shortcut]="false" scrollHeight="15rem" ariaLabel="Commands" />
                                    <p class="mb-0 mt-4 text-sm text-surface-600 dark:text-surface-300">Last command: {{ lastCommand() }}. Try typing “tsb”.</p>
                                }
                                @case ('qrcode') {
                                    <div class="flex flex-col items-center gap-4">
                                        <input pInputText [(ngModel)]="qrValue" aria-label="Text of the QR code" class="w-full" />
                                        <p-qr-code [value]="qrValue" icon="/logo-icon.svg" moduleStyle="rounded" finderStyle="rounded" [size]="176" />
                                    </div>
                                }
                                @case ('dashboardgrid') {
                                    <p-dashboard-grid [(layout)]="dashboard" [editable]="true" [rowHeight]="56" ariaLabel="Sample dashboard">
                                        <ng-template [pDashboardGridItem]="dashboard" let-tile>
                                            <span class="text-sm text-surface-600 dark:text-surface-300">{{ tile.label }}</span>
                                            <span class="text-2xl font-semibold">{{ tile.data }}</span>
                                        </ng-template>
                                    </p-dashboard-grid>
                                    <p class="mb-0 mt-4 text-sm text-surface-600 dark:text-surface-300">Drag a tile, resize it by its corner, or focus it and press Space, then the arrow keys.</p>
                                }
                                @case ('imagecropper') {
                                    <div class="flex flex-col sm:flex-row gap-4 items-center">
                                        <p-image-cropper class="flex-1 w-full" src="/demo/galleria/galleria1.jpg" [aspectRatio]="1" cropShape="round" (cropChange)="updatePreview()" ariaLabel="Crop the photo" />
                                        @if (preview()) {
                                            <img [src]="preview()" alt="Preview of the cropped photo" class="w-24 h-24 rounded-full border border-surface" />
                                        }
                                    </div>
                                }
                                @case ('infinitescroll') {
                                    <div
                                        pInfiniteScroll
                                        itemSelector="article"
                                        [loading]="feedLoading()"
                                        [hasMore]="feedHasMore()"
                                        (scrolled)="loadFeed($event)"
                                        role="feed"
                                        aria-label="Articles"
                                        class="h-64 overflow-auto border border-surface rounded-border"
                                    >
                                        @for (article of feed(); track article) {
                                            <article tabindex="0" [attr.aria-posinset]="article" [attr.aria-setsize]="feedHasMore() ? -1 : feed().length" class="px-4 py-3 border-b border-surface">
                                                <span class="font-medium">Article {{ article }}</span>
                                            </article>
                                        }
                                        @if (feedLoading()) {
                                            <div class="flex items-center justify-center gap-2 p-4 text-surface-600 dark:text-surface-300"><i class="pi pi-spin pi-spinner" aria-hidden="true"></i> Loading...</div>
                                        }
                                        @if (!feedHasMore()) {
                                            <div class="p-4 text-center text-surface-600 dark:text-surface-300">You have seen all 60 articles.</div>
                                        }
                                    </div>
                                }
                                @case ('scheduler') {
                                    <p-scheduler [events]="events()" [editable]="true" view="week" [scrollToHour]="8" scrollHeight="26rem" (onEventChange)="moveEvent($event)" ariaLabel="Team calendar" />
                                }
                                @case ('kanban') {
                                    <p-kanban [(columns)]="columns" dataKey="id" ariaLabel="Release board" />
                                }
                                @case ('richtexteditor') {
                                    <p-rich-text-editor [(ngModel)]="html" ariaLabel="Release notes" [toolbar]="editorToolbar" minHeight="9rem" />
                                }
                                @case ('mention') {
                                    <p-mention
                                        [(ngModel)]="comment"
                                        [suggestions]="mentionSuggestions"
                                        (onSearch)="searchUsers($event)"
                                        [triggers]="['@', '#']"
                                        [rows]="4"
                                        placeholder="Type @ to mention someone, # for a tag"
                                        ariaLabel="Comment"
                                        fluid
                                    />
                                }
                                @case ('inputchips') {
                                    <p-input-chips [(ngModel)]="tags" separator="," [max]="8" placeholder="Add a tag" ariaLabel="Tags" fluid />
                                    <p class="mb-0 mt-4 text-sm text-surface-600 dark:text-surface-300">Press Enter or type a comma. Paste a list to add several tags at once.</p>
                                }
                                @case ('tour') {
                                    <div class="flex flex-wrap items-center gap-2 p-3 border border-surface rounded-border mb-4">
                                        <p-button id="landing-tour-new" label="New" icon="pi pi-plus" size="small" />
                                        <input id="landing-tour-search" pInputText placeholder="Search" aria-label="Search" class="flex-1 min-w-32" />
                                        <p-button id="landing-tour-settings" icon="pi pi-cog" severity="secondary" size="small" ariaLabel="Settings" />
                                    </div>
                                    <p-button label="Start the tour" icon="pi pi-play" (onClick)="tourVisible.set(true)" />
                                    <p-tour [steps]="tourSteps" [(visible)]="tourVisible" />
                                }
                                @case ('fileinput') {
                                    <p-select-button [options]="fileInputVariants" [(ngModel)]="fileInputVariant" optionLabel="label" optionValue="value" [allowEmpty]="false" class="mb-6" />
                                    @switch (fileInputVariant()) {
                                        @case ('images') {
                                            <p-file-input variant="images" accept="image/*" [maxFiles]="6" hint="Up to 6 images" />
                                        }
                                        @case ('avatar') {
                                            <div class="flex justify-center">
                                                <p-file-input variant="avatar" accept="image/*" />
                                            </div>
                                        }
                                        @default {
                                            <p-file-input [maxFileSize]="5000000" hint="Any file, 5 MB max" />
                                        }
                                    }
                                    <p class="mb-0 mt-4 text-sm text-surface-600 dark:text-surface-300">Nothing leaves your browser: this demo has no upload URL.</p>
                                }
                            }
                        </div>
                    </article>
                }
            </div>
        </section>
    `
})
export class NewComponentsSectionComponent {
    readonly components = NEW_COMPONENTS.slice(0, 6);

    readonly highlighter = highlightJs(() => import('highlight.js/lib/common'));

    readonly answerText = signal(ANSWER);

    readonly streaming = signal(false);

    private answerTimer?: ReturnType<typeof setInterval>;

    readonly lastCommand = signal('none');

    readonly commands: CommandPaletteItem[] = [
        {
            label: 'File',
            items: [
                { label: 'New File', icon: 'pi pi-file', shortcut: 'Ctrl+N', command: () => this.lastCommand.set('New File') },
                { label: 'Open Folder', icon: 'pi pi-folder-open', command: () => this.lastCommand.set('Open Folder') },
                { label: 'Save All', icon: 'pi pi-save', shortcut: 'Ctrl+S', command: () => this.lastCommand.set('Save All') }
            ]
        },
        {
            label: 'View',
            items: [
                { label: 'Toggle Sidebar', icon: 'pi pi-bars', command: () => this.lastCommand.set('Toggle Sidebar') },
                { label: 'Toggle Dark Mode', icon: 'pi pi-moon', keywords: ['theme'], command: () => this.lastCommand.set('Toggle Dark Mode') },
                { label: 'Share', icon: 'pi pi-share-alt', keywords: ['link', 'invite'], command: () => this.lastCommand.set('Share') }
            ]
        }
    ];

    readonly iconStyles = [
        { label: 'Round', value: 'round' },
        { label: 'Sharp', value: 'sharp' }
    ];

    readonly iconWeights = [
        { label: 'Light', value: 'light' },
        { label: 'Regular', value: 'regular' },
        { label: 'Bold', value: 'bold' },
        { label: 'Solid', value: 'solid' }
    ];

    readonly iconStyle = signal<'round' | 'sharp'>('round');

    readonly iconWeight = signal<'light' | 'regular' | 'bold' | 'solid'>('regular');

    readonly shownIcons = computed(() => {
        const set = this.iconStyle() === 'round' ? ROUND_ICONS : SHARP_ICONS;
        return this.iconWeight() === 'solid' ? set.solid : set.stroke;
    });

    readonly chatMessages = signal<ChatMessage[]>([{ id: 1, role: 'assistant', content: 'Hi! I am a **demo assistant**: my answers are written in advance and streamed, with no network.' }]);

    readonly chatGenerating = signal(false);

    readonly chatSuggestions = ['What is ExhaustiveUI?', 'Show me some code'];

    private chatId = 2;

    private chatTimer?: ReturnType<typeof setInterval>;

    phone: string | null = null;

    signature: string | null = null;

    readonly jsonSample = {
        id: 'ord_1042',
        status: 'paid',
        total: 129.9,
        gift: false,
        coupon: null,
        customer: { name: 'Ada Lovelace', email: 'ada@example.com', address: { city: 'London', postcode: 'SW1Y 4JH' } },
        items: [
            { sku: 'TSHIRT-M', quantity: 2, price: 24.95 },
            { sku: 'HOODIE-L', quantity: 1, price: 80 }
        ]
    };

    qrValue = 'https://exhaustive-ui.com';

    dashboard: DashboardGridItem[] = [
        { id: 'revenue', label: 'Revenue', data: '$48.2k', x: 0, y: 0, w: 6, h: 2 },
        { id: 'users', label: 'Active users', data: '1,284', x: 6, y: 0, w: 3, h: 2 },
        { id: 'orders', label: 'Orders', data: '312', x: 9, y: 0, w: 3, h: 2 },
        { id: 'uptime', label: 'Uptime', data: '99.98%', x: 0, y: 2, w: 4, h: 2 },
        { id: 'tickets', label: 'Open tickets', data: '17', x: 4, y: 2, w: 4, h: 2 },
        { id: 'nps', label: 'NPS', data: '62', x: 8, y: 2, w: 4, h: 2 }
    ];

    readonly cropper = viewChild(ImageCropper);

    readonly preview = signal<string | null>(null);

    private previewPending = false;

    readonly feed = signal<number[]>([]);

    readonly feedLoading = signal(false);

    readonly feedHasMore = signal(true);

    private feedTimer?: ReturnType<typeof setTimeout>;

    constructor() {
        inject(DestroyRef).onDestroy(() => {
            clearInterval(this.answerTimer);
            clearInterval(this.chatTimer);
            clearTimeout(this.feedTimer);
        });
    }

    sendChat({ text }: ChatSendEvent) {
        const answerId = this.chatId + 1;
        this.chatMessages.update((messages) => [...messages, { id: this.chatId, role: 'user', content: text }, { id: answerId, role: 'assistant', content: '', status: 'streaming' }]);
        this.chatId += 2;
        const answer = [
            `You asked: *${text}*. A streamed answer can hold:`,
            '',
            '- **Markdown**, rendered while it arrives',
            '- code blocks with a copy button',
            '',
            '```ts',
            "messages.update((list) => [...list, { id, role: 'assistant', content: '', status: 'streaming' }]);",
            '```'
        ].join('\n');
        let length = 0;
        clearInterval(this.chatTimer);
        this.chatGenerating.set(true);
        this.chatTimer = setInterval(() => {
            length = Math.min(answer.length, length + 3 + Math.floor(Math.random() * 5));
            const done = length >= answer.length;
            this.chatMessages.update((messages) => messages.map((message) => (message.id === answerId ? { ...message, content: answer.slice(0, length), status: done ? 'done' : 'streaming' } : message)));
            if (done) {
                this.stopChat();
            }
        }, 30);
    }

    stopChat() {
        clearInterval(this.chatTimer);
        this.chatGenerating.set(false);
        this.chatMessages.update((messages) => messages.map((message) => (message.status === 'streaming' ? { ...message, status: 'done' } : message)));
    }

    startAnswer() {
        this.stopAnswer();
        let index = 0;
        this.answerText.set('');
        this.streaming.set(true);
        this.answerTimer = setInterval(() => {
            index = Math.min(ANSWER.length, index + 4 + Math.floor(Math.random() * 8));
            this.answerText.set(ANSWER.slice(0, index));
            if (index === ANSWER.length) this.stopAnswer();
        }, 40);
    }

    stopAnswer() {
        clearInterval(this.answerTimer);
        this.answerTimer = undefined;
        this.streaming.set(false);
    }

    updatePreview() {
        // one thumbnail per frame, however often the crop changes
        if (this.previewPending) return;
        this.previewPending = true;
        requestAnimationFrame(async () => {
            this.previewPending = false;
            try {
                this.preview.set((await this.cropper()?.getCroppedDataUrl({ maxWidth: 96 })) ?? null);
            } catch {
                this.preview.set(null);
            }
        });
    }

    loadFeed(event: InfiniteScrollEvent) {
        this.feedLoading.set(true);
        // a request to the server, simulated with a timer
        this.feedTimer = setTimeout(() => {
            this.feed.update((articles) => [...articles, ...Array.from({ length: 12 }, (_, i) => event.itemCount + i + 1)]);
            this.feedHasMore.set(this.feed().length < 60);
            this.feedLoading.set(false);
        }, 500);
    }

    readonly fileInputVariants = [
        { label: 'List', value: 'list' },
        { label: 'Images', value: 'images' },
        { label: 'Avatar', value: 'avatar' }
    ];

    readonly fileInputVariant = signal<'list' | 'images' | 'avatar'>('list');

    readonly events = signal<SchedulerEvent[]>(createEvents());

    html: string | null = '<p>ExhaustiveUI <strong>22.8</strong> brings six new components, all <em>free</em> and MIT.</p><ul><li><p>Scheduler and RichTextEditor</p></li><li><p>Kanban, Mention, InputChips and Tour</p></li></ul>';

    readonly editorToolbar: RichTextEditorToolbar = ['bold', 'italic', 'underline', '|', 'bulletList', 'orderedList', '|', 'link', '|', 'undo', 'redo'];

    comment = '';

    mentionSuggestions: string[] = [];

    tags: string[] = ['angular', 'signals', 'mit'];

    columns: KanbanColumn<{ id: number; title: string }>[] = [
        {
            id: 'todo',
            title: 'To do',
            items: [
                { id: 1, title: 'Write the release notes' },
                { id: 2, title: 'Update the screenshots' }
            ]
        },
        {
            id: 'doing',
            title: 'In progress',
            limit: 2,
            items: [
                { id: 3, title: 'Fix the login redirect' },
                { id: 4, title: 'Translate the onboarding' }
            ]
        },
        { id: 'review', title: 'Review', items: [{ id: 5, title: 'Dark mode for the settings page' }] },
        { id: 'done', title: 'Done', items: [{ id: 6, title: 'Set up the staging server' }] }
    ];

    readonly tourVisible = signal(false);

    readonly tourSteps: TourStep[] = [
        { target: '#landing-tour-new', title: 'Create a document', content: 'Start a new document from a blank page or a template.' },
        { target: '#landing-tour-search', title: 'Search', content: 'Find any document by its name or its content.' },
        { target: '#landing-tour-settings', title: 'Settings', content: 'Change the language, the theme and your notifications.' }
    ];

    moveEvent(event: SchedulerEventChangeEvent) {
        this.events.update((events) => events.map((e) => (e.id === event.event.id ? { ...e, start: event.start, end: event.end } : e)));
    }

    searchUsers(event: MentionSearchEvent) {
        const values = event.trigger === '#' ? TAGS : USERS;
        this.mentionSuggestions = values.filter((value) => value.startsWith(event.query.toLowerCase()));
    }
}

const ANSWER = [
    'To **debounce** a search box with Angular signals:',
    '',
    '1. Keep the query in a `signal`',
    '2. Load the results with a `resource`',
    '',
    '```ts',
    "query = signal('');",
    '',
    'results = resource({',
    '    params: () => this.query(),',
    '    loader: ({ params, abortSignal }) => fetch(`/api/search?q=${params}`, { signal: abortSignal }).then((r) => r.json())',
    '});',
    '```',
    '',
    '| Approach | Cancels stale requests |',
    '| --- | :---: |',
    '| `resource` | Yes |',
    '| `setTimeout` only | No |'
].join('\n');

const USERS = ['amyelsner', 'annafali', 'asiyajavayant', 'bernardodominic', 'elwinsharvill', 'ionibowcher', 'ivanmagalhaes', 'onyamalimba', 'stephenshaw', 'xuxuefeng'];

const TAGS = ['accessibility', 'angular', 'bug', 'design', 'docs', 'feature', 'release', 'signals'];

function createEvents(): SchedulerEvent[] {
    const today = new Date();
    const day = (offset: number, hour = 0, minute = 0) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset, hour, minute);
    return [
        { id: 1, title: 'Team standup', start: day(0, 9), end: day(0, 9, 30) },
        { id: 2, title: 'Design review', start: day(0, 11), end: day(0, 12), color: '#6366f1' },
        { id: 3, title: 'Lunch with Ana', start: day(1, 12, 30), end: day(1, 13, 30), color: '#fbbf24' },
        { id: 4, title: 'Release 22.8', start: day(1, 15), end: day(1, 16, 30), color: '#0f766e' },
        { id: 5, title: 'Workshop', start: day(-1, 10), end: day(-1, 12), color: '#e11d48' },
        { id: 6, title: 'Sprint planning', start: day(2, 9, 30), end: day(2, 11) },
        { id: 7, title: 'Conference', start: day(3), end: day(5), allDay: true, color: '#f472b6' }
    ];
}
