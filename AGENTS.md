# ExhaustiveUI 22.28.0: guide for AI coding agents

This project uses ExhaustiveUI (`@exhaustive-ui/core` 22.28.0), an Angular 22 component library forked from PrimeNG v21. Its API is close to PrimeNG but not the same: read this file, then the card of each component you use, before writing code.

## Rules

1. **Read the component card first.** Each card (index below) gives the import, the tag, the inputs, the outputs and every template with the exact context it receives, for the installed version. Do not rely on what you remember of PrimeNG.
2. **Imports come from `@exhaustive-ui/core/<entry>`**, one entry point per component: `import { Select } from '@exhaustive-ui/core/select';`. Never `primeng/...`. Components are standalone: add them to the `imports` of your component.
3. **Write the canonical kebab-case tag**: `<p-date-picker>`, `<p-toggle-switch>`, `<p-auto-complete>`. The camelCase spellings (`<p-datePicker>`) still work but are legacy. Directives are attributes: `pButton`, `pInputText`, `pTooltip`.
4. **Templates are `<ng-template #name let-…>` inside the component**, with the name exactly as the card lists it (case sensitive). `$implicit` is read with a bare `let-x`, the other keys with `let-x="key"`. `pTemplate="name"` still works but is legacy.
5. **Inputs are signals.** In templates nothing changes. In TypeScript, on a component instance, read an input with a call (`table.first()`), and write a two-way property with `.set()`.
6. **Components use OnPush** (except Table, TreeTable and DynamicDialog): give them new arrays and objects, or signals, instead of mutating the bound data.
7. **`styleClass` is gone** on most components: use `class`. Styling goes through `class`, design tokens (`dt`) or pass through (`pt`).
8. **Check your code** with `npx -y @exhaustive-ui/mcp check` (all templates under `src/`) after writing or changing templates, and fix what it reports: unknown inputs and outputs, PrimeNG tags and imports, removed v22 inputs.

## Setup

```typescript
// app.config.ts
import { provideExhaustive } from '@exhaustive-ui/core/config';
import Aura from '@exhaustive-ui/themes/aura';

export const appConfig: ApplicationConfig = {
    providers: [provideExhaustive({ theme: { preset: Aura } })]
};
```

Icons: `@exhaustive-ui/icons` (SVG, no font). Import a constant from `@exhaustive-ui/icons/round` (`check`, `checkSolid`), draw it with `<svg pIcon [icon]="check"></svg>` (`SvgIcon` from `@exhaustive-ui/core/icon`) and give it to the icon inputs and options of the components (`<p-button [icon]="check">`, `{ label: 'Save', icon: check }`). The `pi pi-*` classes of `@openng/icons` still work as strings (not `primeicons`). Themes come from `@exhaustive-ui/themes` (not `@primeuix/themes`).

## If you know PrimeNG

| PrimeNG | ExhaustiveUI |
| --- | --- |
| `import … from 'primeng/button'` | `import … from '@exhaustive-ui/core/button'` |
| `providePrimeNG()`, `PrimeNG` service, `PrimeIcons` | `provideExhaustive()`, `Exhaustive`, `OpenngIcons` |
| `@primeuix/themes/aura` | `@exhaustive-ui/themes/aura` |
| `styleClass="…"` | `class="…"` |
| `<p-dropdown>` | `<p-select>` |
| `<p-calendar>` | `<p-date-picker>` |
| `<p-inputSwitch>` | `<p-toggle-switch>` |
| `<p-overlayPanel>` | `<p-popover>` |
| `<p-sidebar>` | `<p-drawer>` |
| `<p-chips>` | `<p-auto-complete [multiple]="true" [typeahead]="false">` |
| `<p-tabView> and <p-tabPanel header="…">` | `<p-tabs value="0"> with <p-tab-list><p-tab value="0">…</p-tab></p-tab-list> and <p-tab-panels><p-tab-panel value="0">…</p-tab-panel></p-tab-panels>` |
| `<p-accordionTab header="…">` | `<p-accordion-panel value="0"> with <p-accordion-header>…</p-accordion-header> and <p-accordion-content>…</p-accordion-content>` |
| `<p-messages>` | `<p-message>`, one per message |

## Tools

- **MCP server**: `npx -y @exhaustive-ui/mcp` (for Claude Code: `claude mcp add exhaustive-ui -- npx -y @exhaustive-ui/mcp`). Search, component cards, complete examples and `validate_usage`.
- **Full documentation** of a component, with every example: https://exhaustive-ui.com/llms/components/<name>.md. Guides and index: https://exhaustive-ui.com/llms/llms.txt.

## Components

- [Accordion](https://exhaustive-ui.com/llms/cards/accordion.md): Accordion groups a collection of contents in tabs.
- [AnimatedNumber](https://exhaustive-ui.com/llms/cards/animatednumber.md): AnimatedNumber displays a number formatted with Intl.NumberFormat and animates its changes: each digit rolls to its new value, or the value counts up.
- [Animate On Scroll](https://exhaustive-ui.com/llms/cards/animateonscroll.md): AnimateOnScroll is used to apply animations to elements when entering or leaving the viewport during scrolling.
- [AutoComplete](https://exhaustive-ui.com/llms/cards/autocomplete.md): AutoComplete is an input component that provides real-time suggestions when being typed.
- [AutoFocus](https://exhaustive-ui.com/llms/cards/autofocus.md): AutoFocus manages focus on focusable element on load.
- [Avatar](https://exhaustive-ui.com/llms/cards/avatar.md): Avatar represents people using icons, labels and images.
- [Badge](https://exhaustive-ui.com/llms/cards/badge.md): Badge is a small status indicator for another element.
- [Barcode](https://exhaustive-ui.com/llms/cards/barcode.md): Barcode draws linear barcodes as SVG rendered on the server: Code 128, EAN-13, EAN-8, UPC-A, UPC-E, Code 39, ITF-14, Interleaved 2 of 5 and Codabar, with the human-readable digits, computed and validated check digits, an error state and PNG or SVG downloads.
- [BlockUI](https://exhaustive-ui.com/llms/cards/blockui.md): BlockUI can either block other components or the whole page.
- [Breadcrumb](https://exhaustive-ui.com/llms/cards/breadcrumb.md): Breadcrumb provides contextual information about page hierarchy.
- [Button](https://exhaustive-ui.com/llms/cards/button.md): Button is an extension to standard button element with icons and theming.
- [Calendar Heatmap](https://exhaustive-ui.com/llms/cards/calendarheatmap.md): CalendarHeatmap shows a value per day over a year or a range of dates in columns of weeks, like a contribution graph, with color levels from the primary palette, localized month and day labels, tooltips and a legend.
- [Card](https://exhaustive-ui.com/llms/cards/card.md): Card is a flexible container component.
- [Carousel](https://exhaustive-ui.com/llms/cards/carousel.md): Carousel is a content slider featuring various customization options.
- [CascadeSelect](https://exhaustive-ui.com/llms/cards/cascadeselect.md): CascadeSelect displays a nested structure of options.
- [Chart](https://exhaustive-ui.com/llms/cards/chart.md): Chart components are based on Charts.js 3.3.2+, an open source HTML5 based charting library.
- [Chat](https://exhaustive-ui.com/llms/cards/chat.md): Chat is an accessible conversation UI for AI assistants: answers streamed as Markdown with a stop button, a composer with attachments and suggestions, copy, regenerate, feedback and edit actions, older messages loaded on scroll, and screen reader announcements of each complete answer.
- [Checkbox](https://exhaustive-ui.com/llms/cards/checkbox.md): Checkbox is an extension to standard checkbox element with theming.
- [Chip](https://exhaustive-ui.com/llms/cards/chip.md): Chip represents entities using icons, labels and images.
- [ClassNames](https://exhaustive-ui.com/llms/cards/classnames.md): ClassNames provides extended class binding functionality that is not possible with the native Angular directives.
- [Code Editor](https://exhaustive-ui.com/llms/cards/codeeditor.md): CodeEditor edits JSON, SQL, TypeScript, HTML, CSS, Markdown or a language of your own in a form: syntax colors, completion from your data, a SQL or a JSON schema, problems listed under the code, search and replace, formatting, and an AI assistant whose proposals are reviewed line by line before they are applied.
- [ColorPicker](https://exhaustive-ui.com/llms/cards/colorpicker.md): ColorPicker is an input component to select a color.
- [Command Palette](https://exhaustive-ui.com/llms/cards/commandpalette.md): CommandPalette is a command menu opened with Ctrl+K or ⌘K: a search input above a list of commands filtered with fuzzy matching, with groups, nested pages, recent commands, async search and full keyboard support, in a modal dialog or in place.
- [ConfirmDialog](https://exhaustive-ui.com/llms/cards/confirmdialog.md): ConfirmDialog is backed by a service utilizing Observables to display confirmation windows easily that can be shared by multiple actions on the same component.
- [ConfirmPopup](https://exhaustive-ui.com/llms/cards/confirmpopup.md): ConfirmPopup displays a confirmation overlay displayed relatively to its target.
- [ContextMenu](https://exhaustive-ui.com/llms/cards/contextmenu.md): ContextMenu displays an overlay menu on right click of its target.
- [CookieConsent](https://exhaustive-ui.com/llms/cards/cookieconsent.md): CookieConsent asks visitors for their consent per purpose with a banner where rejecting is as easy as accepting, a preferences dialog with a switch per category, content and scripts that wait for the consent, a revisioned proof of consent and the Google consent mode v2.
- [CopyButton](https://exhaustive-ui.com/llms/cards/copybutton.md): CopyButton copies a value, the result of an async function or the text of an input or a code block to the clipboard, with an optional HTML version for a rich copy.
- [Dashboard Grid](https://exhaustive-ui.com/llms/cards/dashboardgrid.md): DashboardGrid lays out tiles on a grid.
- [DataView](https://exhaustive-ui.com/llms/cards/dataview.md): DataView displays data in grid grid-cols-12 gap-4 or list layout with pagination and sorting features.
- [DatePicker](https://exhaustive-ui.com/llms/cards/datepicker.md): DatePicker is an input component to select a date.
- [DateRangePicker](https://exhaustive-ui.com/llms/cards/daterangepicker.md): Deprecated, use DatePicker with presets.
- [Diagram](https://exhaustive-ui.com/llms/cards/diagram.md): Diagram is a node-based flow editor for workflows, automations and pipelines: nodes drawn by your templates, connected by edges on a canvas that pans and zooms.
- [Dialog](https://exhaustive-ui.com/llms/cards/dialog.md): Dialog is a container to display content in an overlay window.
- [DiffViewer](https://exhaustive-ui.com/llms/cards/diffviewer.md): DiffViewer compares two texts line by line, side by side or in one column, with the changed words highlighted, collapsed unchanged regions, a JSON mode, optional syntax highlighting and a review mode to accept or reject each change of an AI suggestion.
- [Divider](https://exhaustive-ui.com/llms/cards/divider.md): Divider is used to separate contents.
- [Dock](https://exhaustive-ui.com/llms/cards/dock.md): Dock is a navigation component consisting of menuitems.
- [Dock Layout](https://exhaustive-ui.com/llms/cards/docklayout.md): DockLayout is a workspace whose panels the user arranges: tabs, splits, floating windows, minimized and maximized panels, with the pointer, by touch or with the keyboard.
- [Drag and Drop](https://exhaustive-ui.com/llms/cards/dragdrop.md): pDraggable and pDroppable directives apply drag-drop behaviors to any element.
- [Drawer](https://exhaustive-ui.com/llms/cards/drawer.md): Drawer is a container component displayed as an overlay.
- [Dynamic Dialog](https://exhaustive-ui.com/llms/cards/dynamicdialog.md): Dialogs can be created dynamically with any component as the content using a DialogService.
- [Editor](https://exhaustive-ui.com/llms/cards/editor.md): Editor is rich text editor component based on Quill.
- [EmojiPicker](https://exhaustive-ui.com/llms/cards/emojipicker.md): EmojiPicker shows native emojis by category in a keyboard accessible grid, with a localized search by name, keyword and shortcode, skin tones, frequently used emojis and a preview.
- [Fieldset](https://exhaustive-ui.com/llms/cards/fieldset.md): Fieldset is a grouping component with a content toggle feature.
- [FileInput](https://exhaustive-ui.com/llms/cards/fileinput.md): FileInput selects files by drag and drop, paste or the file picker, validates each file and uploads it with its own progress.
- [FileManager](https://exhaustive-ui.com/llms/cards/filemanager.md): FileManager is a file explorer bound to your own backend through a provider: a toolbar, a breadcrumb, a tree of the folders, the content in a details, list or grid view, a details pane and a status bar.
- [FileUpload](https://exhaustive-ui.com/llms/cards/fileupload.md): FileUpload is an advanced uploader with dragdrop support, multi file uploads, auto uploading, progress tracking and validations.
- [FilterBuilder](https://exhaustive-ui.com/llms/cards/filterbuilder.md): FilterBuilder builds a filter as a tree of conditions: groups joined by AND or OR, optionally negated, holding rules and sub-groups.
- [Float Label](https://exhaustive-ui.com/llms/cards/floatlabel.md): FloatLabel appears on top of the input field when focused.
- [Fluid](https://exhaustive-ui.com/llms/cards/fluid.md): Fluid is a layout component to make descendant components span full width of their container.
- [Focus Trap](https://exhaustive-ui.com/llms/cards/focustrap.md): Focus Trap keeps focus within a certain DOM element while tabbing.
- [FormBuilder](https://exhaustive-ui.com/llms/cards/formbuilder.md): FormBuilder is a visual editor of FormRenderer schemas: a palette of field types, a canvas with a live preview, drag and drop with a full keyboard alternative, a properties panel for validation, options and conditions, sections, steps, undo and redo, and JSON import and export.
- [FormField](https://exhaustive-ui.com/llms/cards/formfield.md): FormField gives any control a label, a hint and error messages, wired for screen readers without an id to write.
- [FormRenderer](https://exhaustive-ui.com/llms/cards/formrenderer.md): FormRenderer builds a form from a plain JSON schema: every control of the library inside a FormField, validation with built-in and custom validators, declarative conditions, sections, columns, steps and repeatable groups, on top of Reactive Forms.
- [Gallery](https://exhaustive-ui.com/llms/cards/galleria.md): Galleria is an advanced content gallery component.
- [Gantt Chart](https://exhaustive-ui.com/llms/cards/gantt.md): Gantt is a keyboard-first project planning chart: a task tree beside a timeline, summary tasks and milestones, the four dependency types with lags, automatic scheduling on a working calendar, the critical path, drag and resize snapped to working days, undo and redo, 10,000 virtualized tasks, and PNG and Excel exports.
- [Gauge](https://exhaustive-ui.com/llms/cards/gauge.md): Gauge displays a value on a scale as an arc, a dial with a needle or a linear bar, with colored ranges, ticks and labels, a center template and smooth transitions.
- [Heatmap](https://exhaustive-ui.com/llms/cards/heatmap.md): Heatmap shows a value per cell of a matrix of x and y categories with a sequential or diverging color scale, a legend, values and tooltips.
- [IconField](https://exhaustive-ui.com/llms/cards/iconfield.md): IconField wraps an input and an icon.
- [Ifta Label](https://exhaustive-ui.com/llms/cards/iftalabel.md): IftaLabel is used to create infield top aligned labels.
- [Image](https://exhaustive-ui.com/llms/cards/image.md): Displays an image with preview and tranformation options.
- [ImageCompare](https://exhaustive-ui.com/llms/cards/imagecompare.md): Compare two images side by side with a slider.
- [Image Cropper](https://exhaustive-ui.com/llms/cards/imagecropper.md): ImageCropper crops an image with a fixed crop area over an image that moves, zooms and rotates underneath, with the mouse, a finger or the keyboard, and gives the cropped image as a Blob.
- [Image Editor](https://exhaustive-ui.com/llms/cards/imageeditor.md): ImageEditor edits an image in the browser: crop, rotate, flip, resize, color adjustments, filters and annotations, with undo and redo, zoom and pan, keyboard and touch support, and the result as a Blob.
- [Infinite Scroll](https://exhaustive-ui.com/llms/cards/infinitescroll.md): InfiniteScroll loads the next page of a list when its end comes into view, down or up, with a load more fallback for keyboard users.
- [InlineAIAssist](https://exhaustive-ui.com/llms/cards/inlineaiassist.md): InlineAIAssist rewrites the selected text of a field with AI: improve, fix, shorten, change the tone or follow your own instructions, with the answer streamed into a preview to replace, retry or discard.
- [Inplace](https://exhaustive-ui.com/llms/cards/inplace.md): Inplace provides an easy to do editing and display at the same time where clicking the output displays the actual content.
- [InputChips](https://exhaustive-ui.com/llms/cards/inputchips.md): InputChips enters several free-text values, such as tags, keywords or email addresses, each shown as a removable chip.
- [InputGroup](https://exhaustive-ui.com/llms/cards/inputgroup.md): Text, icon, buttons and other content can be grouped next to an input.
- [InputMask](https://exhaustive-ui.com/llms/cards/inputmask.md): InputMask component is used to enter input in a certain format such as numeric, date, currency and phone.
- [InputNumber](https://exhaustive-ui.com/llms/cards/inputnumber.md): InputNumber is an input component to provide numerical input.
- [Otp Input](https://exhaustive-ui.com/llms/cards/inputotp.md): Input Otp is used to enter one time passwords.
- [InputText](https://exhaustive-ui.com/llms/cards/inputtext.md): InputText is an extension to standard input element with theming and keyfiltering.
- [JSON Viewer](https://exhaustive-ui.com/llms/cards/jsonviewer.md): JsonViewer shows any JSON value as a read-only, collapsible tree: typed colours, object and array sizes, search with highlighted matches, copy of values and paths, JSON text parsing with a clear error, and large arrays split into pages.
- [Kanban](https://exhaustive-ui.com/llms/cards/kanban.md): Kanban is a task board.
- [KeyFilter](https://exhaustive-ui.com/llms/cards/keyfilter.md): KeyFilter is a directive to restrict individual key strokes.
- [Knob](https://exhaustive-ui.com/llms/cards/knob.md): Knob is a form component to define number inputs with a dial.
- [Listbox](https://exhaustive-ui.com/llms/cards/listbox.md): Listbox is used to select one or more values from a list of items.
- [Map](https://exhaustive-ui.com/llms/cards/map.md): Map shows places on an interactive OpenStreetMap map, with popups rendered by Angular, two-way center and zoom, and a list of the places as its accessible alternative.
- [Markdown](https://exhaustive-ui.com/llms/cards/markdown.md): Markdown renders GitHub flavoured Markdown, from a static text or an AI answer streamed token by token: tables, task lists, highlighted code blocks with a copy button and line numbers, heading anchors and a table of contents.
- [MediaPlayer](https://exhaustive-ui.com/llms/cards/mediaplayer.md): MediaPlayer plays a video or an audio file with accessible custom controls: a seek slider with the buffered range and chapter markers, volume, playback speed, captions rendered by the component, Picture-in-Picture, fullscreen and keyboard shortcuts.
- [MegaMenu](https://exhaustive-ui.com/llms/cards/megamenu.md): MegaMenu is navigation component that displays submenus together.
- [Mention](https://exhaustive-ui.com/llms/cards/mention.md): Mention suggests users, tags or commands while a trigger such as @ or # is typed in a textarea or an input, and inserts the chosen suggestion in the text.
- [Menu](https://exhaustive-ui.com/llms/cards/menu.md): Menu is a navigation / command component that supports dynamic and static positioning.
- [Menubar](https://exhaustive-ui.com/llms/cards/menubar.md): Menubar is a horizontal menu component.
- [Message](https://exhaustive-ui.com/llms/cards/message.md): Message component is used to display inline messages.
- [MeterGroup](https://exhaustive-ui.com/llms/cards/metergroup.md): MeterGroup displays scalar measurements within a known range.
- [MultiSelect](https://exhaustive-ui.com/llms/cards/multiselect.md): MultiSelect is used to select multiple items from a collection.
- [OrderList](https://exhaustive-ui.com/llms/cards/orderlist.md): OrderList is used to sort a collection.
- [Organization Chart](https://exhaustive-ui.com/llms/cards/organizationchart.md): OrganizationChart visualizes hierarchical organization data.
- [Overlay API](https://exhaustive-ui.com/llms/cards/overlay.md): This API allows overlay components to be controlled from the ExhaustiveUI.
- [Paginator](https://exhaustive-ui.com/llms/cards/paginator.md): Paginator displays data in paged format and provides navigation between pages.
- [Panel](https://exhaustive-ui.com/llms/cards/panel.md): Panel is a container component with an optional content toggle feature.
- [PanelMenu](https://exhaustive-ui.com/llms/cards/panelmenu.md): PanelMenu is a hybrid of Accordion and Tree components.
- [Password](https://exhaustive-ui.com/llms/cards/password.md): Password displays strength indicator for password fields.
- [PdfViewer](https://exhaustive-ui.com/llms/cards/pdfviewer.md): PdfViewer shows PDF documents in the page with pdf.js: pages drawn on demand, selectable and searchable text read by screen readers, links, zoom, rotation, search with highlighted matches, protected files, download and full screen, with an accessible toolbar.
- [PhoneInput](https://exhaustive-ui.com/llms/cards/phoneinput.md): PhoneInput enters an international phone number: a searchable list of countries with their flag and dial code, and a number input formatted as you type.
- [PickList](https://exhaustive-ui.com/llms/cards/picklist.md): PickList is used to reorder items between different lists.
- [Pivot Table](https://exhaustive-ui.com/llms/cards/pivotgrid.md): PivotGrid summarizes flat records in a cross table: fields in the rows and the columns, sums, averages, counts or your own aggregates in the cells, subtotals and grand totals, date grouping, filters, sorting by value, drill-down to the records, a heat map, a field panel with drag and drop and keyboard equivalents, 100,000 records aggregated in a fraction of a second, virtualized rows and columns, and an Excel export.
- [Popover](https://exhaustive-ui.com/llms/cards/popover.md): Popover is a container component that can overlay other components on page.
- [ProgressBar](https://exhaustive-ui.com/llms/cards/progressbar.md): ProgressBar is a process status indicator.
- [ProgressCircle](https://exhaustive-ui.com/llms/cards/progresscircle.md): ProgressCircle shows the progress of a task as a ring that fills up, with the value, an icon or a count in its center, segments for steps, severities, sizes and an indeterminate mode.
- [ProgressSpinner](https://exhaustive-ui.com/llms/cards/progressspinner.md): ProgressSpinner is a process status indicator.
- [QRCode](https://exhaustive-ui.com/llms/cards/qrcode.md): QRCode turns a text or an URL into a QR code, as an SVG rendered on the server or on a canvas, with an optional logo in the center, rounded or dotted modules, a status overlay for expired codes and PNG or SVG downloads.
- [RadioButton](https://exhaustive-ui.com/llms/cards/radiobutton.md): RadioButton is an extension to standard radio button element with theming.
- [Rating](https://exhaustive-ui.com/llms/cards/rating.md): Rating component is a star based selection input.
- [RichTextEditor](https://exhaustive-ui.com/llms/cards/richtexteditor.md): RichTextEditor is a rich text editor built on Tiptap and ProseMirror, with a themed toolbar that follows the WAI-ARIA toolbar pattern, inline link editing, HTML or JSON values and a character limit.
- [Ripple](https://exhaustive-ui.com/llms/cards/ripple.md): Ripple directive adds ripple effect to the host element.
- [Scheduler](https://exhaustive-ui.com/llms/cards/scheduler.md): Scheduler is a free event calendar with month, week, day and agenda views.
- [Virtual Scroller](https://exhaustive-ui.com/llms/cards/scroller.md): VirtualScroller is a performance-approach to handle huge data efficiently.
- [Scroll Panel](https://exhaustive-ui.com/llms/cards/scrollpanel.md): ScrollPanel is a cross browser, lightweight and skinnable alternative to native browser scrollbar.
- [Scroll Top](https://exhaustive-ui.com/llms/cards/scrolltop.md): ScrollTop gets displayed after a certain scroll position and used to navigates to the top of the page quickly.
- [Select](https://exhaustive-ui.com/llms/cards/select.md): Select is used to choose an item from a collection of options.
- [SelectButton](https://exhaustive-ui.com/llms/cards/selectbutton.md): SelectButton is used to choose single or multiple items from a list using buttons.
- [SignaturePad](https://exhaustive-ui.com/llms/cards/signaturepad.md): SignaturePad captures a handwritten signature with a mouse, a pen or a finger, with smooth lines that follow the speed and the pressure, undo and redo, and a typed alternative.
- [Skeleton](https://exhaustive-ui.com/llms/cards/skeleton.md): Skeleton is a placeholder to display instead of the actual content.
- [Slider](https://exhaustive-ui.com/llms/cards/slider.md): Slider is a component to provide input with a drag handle.
- [SmartPasteButton](https://exhaustive-ui.com/llms/cards/smartpastebutton.md): SmartPasteButton fills a form from the text in the clipboard, such as an email or a signature, with AI.
- [SmartTextarea](https://exhaustive-ui.com/llms/cards/smarttextarea.md): SmartTextarea suggests the end of the sentence being typed as ghost text, accepted with Tab and dismissed with Escape, from a role, a context and phrases you give.
- [Sparkline](https://exhaustive-ui.com/llms/cards/sparkline.md): Sparkline is a word-sized chart in pure SVG for table cells, cards and KPIs: a line, an area, bars with negative values, wins and losses or a bullet chart, with markers, a reference line, a tooltip, keyboard navigation and a text summary for screen readers.
- [SpeechToTextButton](https://exhaustive-ui.com/llms/cards/speechtotextbutton.md): SpeechToTextButton dictates text into an input, a textarea, a Chat composer or a model, with the interim words replaced as the user speaks.
- [Speed Dial](https://exhaustive-ui.com/llms/cards/speeddial.md): SpeedDial is a floating button with a popup menu.
- [SplitButton](https://exhaustive-ui.com/llms/cards/splitbutton.md): SplitButton groups a set of commands in an overlay with a default action item.
- [Splitter](https://exhaustive-ui.com/llms/cards/splitter.md): Splitter is utilized to separate and resize panels.
- [Spreadsheet](https://exhaustive-ui.com/llms/cards/spreadsheet.md): Spreadsheet is a keyboard-first spreadsheet with an Excel compatible formula engine: 45 functions and your own, a formula bar with suggestions and colored references, rows and columns virtualized for 100,000 rows, frozen panes, copy and paste with Excel and Google Sheets, fill, undo, and .xlsx and .csv import and export.
- [StampDesigner](https://exhaustive-ui.com/llms/cards/stampdesigner.md): StampDesigner creates a company or official rubber stamp: type the texts, pick a round, oval or rectangular shape, a border and an ink, see a live preview and download a PNG or an SVG.
- [Stepper](https://exhaustive-ui.com/llms/cards/stepper.md): The Stepper component displays a wizard-like workflow by guiding users through the multi-step progression.
- [StyleClass](https://exhaustive-ui.com/llms/cards/styleclass.md): StyleClass manages css classes declaratively to during enter/leave animations or just to toggle classes on an element.
- [Table](https://exhaustive-ui.com/llms/cards/table.md): Table displays data in tabular format.
- [Tabs](https://exhaustive-ui.com/llms/cards/tabs.md): Tabs is a container component to group content with tabs.
- [Tag](https://exhaustive-ui.com/llms/cards/tag.md): Tag component is used to categorize content.
- [Terminal](https://exhaustive-ui.com/llms/cards/terminal.md): 
- [Textarea](https://exhaustive-ui.com/llms/cards/textarea.md): Textarea adds styling and autoResize functionality to standard textarea element.
- [TieredMenu](https://exhaustive-ui.com/llms/cards/tieredmenu.md): TieredMenu displays submenus in nested overlays.
- [Timeline](https://exhaustive-ui.com/llms/cards/timeline.md): Timeline visualizes a series of chained events.
- [Toast](https://exhaustive-ui.com/llms/cards/toast.md): Toast is used to display messages in an overlay.
- [ToggleButton](https://exhaustive-ui.com/llms/cards/togglebutton.md): ToggleButton is used to select a boolean value using a button.
- [ToggleSwitch](https://exhaustive-ui.com/llms/cards/toggleswitch.md): ToggleSwitch is used to select a boolean value.
- [Toolbar](https://exhaustive-ui.com/llms/cards/toolbar.md): Toolbar is a grouping component for buttons and other content.
- [Tooltip](https://exhaustive-ui.com/llms/cards/tooltip.md): Tooltip directive provides advisory information for a component.
- [Tour](https://exhaustive-ui.com/llms/cards/tour.md): Tour guides the user through the interface, one step at a time: a spotlight highlights an element and a card next to it explains it, with a step counter and back and next buttons.
- [Tree](https://exhaustive-ui.com/llms/cards/tree.md): Tree is used to display hierarchical data.
- [Treemap](https://exhaustive-ui.com/llms/cards/treemap.md): Treemap displays a hierarchy as nested rectangles whose areas are proportional to their values, with drill down and a breadcrumb, colors by group or by value, labels that fit, a tooltip and templates.
- [TreeSelect](https://exhaustive-ui.com/llms/cards/treeselect.md): TreeSelect is a form component to choose from hierarchical data.
- [TreeTable](https://exhaustive-ui.com/llms/cards/treetable.md): TreeTable is used to display hierarchical data in tabular format.
