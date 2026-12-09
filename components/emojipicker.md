# Angular EmojiPicker Component

EmojiPicker shows native emojis by category in a keyboard accessible grid, with a localized search by name, keyword and shortcode, skin tones, frequently used emojis and a preview. The emojis come from emojibase-data, an MIT optional dependency loaded per locale in the browser, or from your own data; only the visible rows are drawn.

## Basic

EmojiPicker shows the emojis by category, with tabs to jump to a category, a search, a skin tone button and a preview of the emoji under the pointer or the focus. Choosing an emoji emits emojiSelect with the emoji, the text to insert with the selected skin tone, its name and its shortcodes. The emojis are drawn with the fonts of the system, and only the rows in view are in the page, so the thousands of emojis open and scroll smoothly.

```typescript
import { Component, signal } from '@angular/core';
import { EmojiPickerModule, EmojiPickerSelectEvent } from '@exhaustive-ui/core/emojipicker';

@Component({
    template: `
        <div class="card flex flex-wrap items-start justify-center gap-6">
            <p-emoji-picker (emojiSelect)="selected.set($event)" />
            <div class="flex flex-col gap-2 min-w-48">
                <span class="font-medium">Chosen emoji</span>
                @if (selected(); as choice) {
                    <span class="text-5xl leading-none">{{ choice.unicode }}</span>
                    <span>{{ choice.label }}</span>
                    @if (choice.shortcodes.length) {
                        <code class="text-sm">:{{ choice.shortcodes[0] }}:</code>
                    }
                } @else {
                    <span class="text-muted-color">None yet</span>
                }
            </div>
        </div>
    `,
    standalone: true,
    imports: [EmojiPickerModule]
})
export class EmojipickerBasicDemo {
    selected = signal<EmojiPickerSelectEvent | null>(null);
}
```

## Popover

Placed in a Popover , the picker opens from a button. With autofocus , the search field takes the focus when the popover opens, so the user can type at once; Escape empties the search first, then closes the popover. Hide the popover in the emojiSelect handler to close it after a choice.

```typescript
import { Component, signal } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { EmojiPickerModule, EmojiPickerSelectEvent } from '@exhaustive-ui/core/emojipicker';
import { PopoverModule } from '@exhaustive-ui/core/popover';
import { faceSmile } from '@exhaustive-ui/icons/round';

interface Reaction {
    unicode: string;
    label: string;
    count: number;
}

@Component({
    template: `
        <div class="card flex flex-col items-center gap-4">
            <p class="m-0">Lunch is ready in the kitchen, come and grab a plate.</p>
            <div class="flex flex-wrap items-center justify-center gap-2">
                @for (reaction of reactions(); track reaction.unicode) {
                    <p-button [label]="reaction.unicode + ' ' + reaction.count" [ariaLabel]="reaction.unicode + ' ' + reaction.count + ' ' + reaction.label" severity="secondary" [rounded]="true" size="small" (onClick)="react(reaction)" />
                }
                <p-button [icon]="faceSmile" label="React" severity="secondary" [outlined]="true" [rounded]="true" size="small" (onClick)="op.toggle($event)" />
            </div>
            <p-popover #op ariaLabel="Choose a reaction">
                <p-emoji-picker [autofocus]="true" (emojiSelect)="add($event); op.hide()" />
            </p-popover>
        </div>
    `,
    standalone: true,
    imports: [EmojiPickerModule, ButtonModule, PopoverModule]
})
export class EmojipickerPopoverDemo {
    faceSmile = faceSmile;

    reactions = signal<Reaction[]>([{ unicode: '🎉', label: 'party popper', count: 3 }]);

    add(event: EmojiPickerSelectEvent) {
        const existing = this.reactions().find((reaction) => reaction.unicode === event.unicode);
        if (existing) {
            this.react(existing);
        } else {
            this.reactions.update((reactions) => [...reactions, { unicode: event.unicode, label: event.label, count: 1 }]);
        }
    }

    react(reaction: Reaction) {
        this.reactions.update((reactions) => reactions.map((item) => (item === reaction ? { ...item, count: item.count + 1 } : item)));
    }
}
```

## Insert in a Textarea

To insert the emoji where the user was typing, replace the selection of the field with setRangeText : a text area keeps its caret while the popover has the focus. Give the focus back to the field afterwards, the caret is after the emoji.

```typescript
import { Component, signal } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { EmojiPickerModule, EmojiPickerSelectEvent } from '@exhaustive-ui/core/emojipicker';
import { PopoverModule } from '@exhaustive-ui/core/popover';
import { TextareaModule } from '@exhaustive-ui/core/textarea';
import { faceSmile } from '@exhaustive-ui/icons/round';

@Component({
    template: `
        <div class="card flex justify-center">
            <div class="flex flex-col gap-2 w-full max-w-md">
                <label for="emojipicker-message" class="font-medium">Message</label>
                <textarea #area id="emojipicker-message" pTextarea rows="4" class="w-full" [value]="text()" (input)="text.set(area.value)"></textarea>
                <div class="flex items-center justify-between gap-2">
                    <span class="text-sm text-muted-color">{{ text().length }} characters</span>
                    <p-button [icon]="faceSmile" label="Insert emoji" severity="secondary" [outlined]="true" size="small" (onClick)="op.toggle($event)" />
                </div>
                <p-popover #op ariaLabel="Insert emoji">
                    <p-emoji-picker [autofocus]="true" (emojiSelect)="insert($event, area); op.hide()" />
                </p-popover>
            </div>
        </div>
    `,
    standalone: true,
    imports: [EmojiPickerModule, ButtonModule, PopoverModule, TextareaModule]
})
export class EmojipickerTextareaDemo {
    faceSmile = faceSmile;

    text = signal('See you at the picnic on Saturday ');

    insert(event: EmojiPickerSelectEvent, area: HTMLTextAreaElement) {
        area.setRangeText(event.unicode, area.selectionStart, area.selectionEnd, 'end');
        this.text.set(area.value);
        area.focus();
    }
}
```

## With Chat

The composerActions template of Chat adds buttons to its composer and gives an insert function, which writes a text at the caret and gives the focus back to the composer. An emoji button in that template opens the picker in a popover.

```typescript
import { Component, signal } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { ChatMessage, ChatModule, ChatSendEvent } from '@exhaustive-ui/core/chat';
import { EmojiPickerModule } from '@exhaustive-ui/core/emojipicker';
import { PopoverModule } from '@exhaustive-ui/core/popover';
import { faceSmile } from '@exhaustive-ui/icons/round';

@Component({
    template: `
        <div class="card">
            <p-chat class="h-[26rem]" [messages]="messages()" placeholder="Write a message" (send)="onSend($event)">
                <ng-template #composerActions let-insert="insert" let-disabled="disabled">
                    <p-button [icon]="faceSmile" ariaLabel="Insert emoji" severity="secondary" [text]="true" [rounded]="true" size="small" [disabled]="disabled" (onClick)="op.toggle($event)" />
                    <p-popover #op ariaLabel="Insert emoji">
                        <p-emoji-picker [autofocus]="true" (emojiSelect)="insert($event.unicode); op.hide()" />
                    </p-popover>
                </ng-template>
            </p-chat>
        </div>
    `,
    standalone: true,
    imports: [EmojiPickerModule, ChatModule, ButtonModule, PopoverModule]
})
export class EmojipickerChatDemo {
    faceSmile = faceSmile;

    messages = signal<ChatMessage[]>([{ id: 1, role: 'assistant', content: 'Hello! How did the hike go? 🥾' }]);

    private nextId = 2;

    onSend({ text }: ChatSendEvent) {
        this.messages.update((messages) => [...messages, { id: this.nextId++, role: 'user', content: text }]);
        setTimeout(() => {
            this.messages.update((messages) => [...messages, { id: this.nextId++, role: 'assistant', content: 'Sounds great, thanks for sharing! 🙌' }]);
        }, 500);
    }
}
```

## Skin Tones and Frequently Used

The skin tone button applies one of the five skin tones to the emojis that have them; skinTone binds it both ways. The chosen emojis are counted and shown first, under Frequently used, most used first; defaultFrequent lists the hexcodes shown before any choice and frequentLimit the number shown. The list is refreshed when the focus leaves the picker, so that it never moves under the pointer. The tone and the counts are kept in the local storage under storageKey , read in the browser only. Give each kind of picker its own key, set it to null to keep them in memory, or turn the section off with frequentlyUsed . clearFrequent() forgets the counts.

```typescript
import { Component, signal } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { EmojiPickerModule, EmojiPickerSkinTone } from '@exhaustive-ui/core/emojipicker';

@Component({
    template: `
        <div class="card flex flex-wrap items-start justify-center gap-6">
            <p-emoji-picker #picker [(skinTone)]="tone" [defaultFrequent]="defaults" [frequentLimit]="16" storageKey="emojipicker-doc-frequent" />
            <div class="flex flex-col items-start gap-3 min-w-48">
                <span><span class="font-medium">Skin tone:</span> {{ tone() }}</span>
                <p-button label="Forget frequently used" severity="secondary" [outlined]="true" size="small" (onClick)="picker.clearFrequent()" />
            </div>
        </div>
    `,
    standalone: true,
    imports: [EmojiPickerModule, ButtonModule]
})
export class EmojipickerFrequentDemo {
    tone = signal<EmojiPickerSkinTone>('default');

    defaults = ['1F44D', '2764', '1F602', '1F389', '1F64F', '1F525', '1F440', '2705'];
}
```

## Locale

The names of the emojis, their keywords, their shortcodes and the names of the categories follow locale , or the locale of provideEmojiPicker , or the LOCALE_ID of the application. The search ignores case and accents, and finds names, keywords and shortcodes with or without colons, such as :tada: , which work in every language. The texts of the picker itself, such as the placeholder, the announcements and the names of the skin tones, come from labels or from the emojiPicker key of the translation. The number of results is an ICU plural message, such as {{ '{' }}count, plural, one {{ '{' }}# emoji found{{ '}' }} other {{ '{' }}# emojis found{{ '}' }}{{ '}' }} , chosen with the plural rules of the locale.

```typescript
import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EmojiPickerLabels, EmojiPickerModule } from '@exhaustive-ui/core/emojipicker';
import { SelectButtonModule } from '@exhaustive-ui/core/selectbutton';

@Component({
    template: `
        <div class="card flex flex-col items-center gap-4">
            <span id="emojipicker-locale-label" class="font-medium">Language</span>
            <p-select-button [options]="locales" [(ngModel)]="locale" optionLabel="label" optionValue="value" [allowEmpty]="false" ariaLabelledBy="emojipicker-locale-label" />
            <p-emoji-picker [locale]="locale()" [labels]="labels()" storageKey="emojipicker-doc-locale" />
        </div>
    `,
    standalone: true,
    imports: [EmojiPickerModule, SelectButtonModule, FormsModule]
})
export class EmojipickerLocaleDemo {
    locale = signal('fr');

    locales = [
        { label: 'English', value: 'en' },
        { label: 'Français', value: 'fr' },
        { label: 'Deutsch', value: 'de' },
        { label: '日本語', value: 'ja' }
    ];

    private translations: Record<string, Partial<EmojiPickerLabels>> = {
        fr: {
            picker: 'Sélecteur d’émojis',
            search: 'Rechercher un émoji',
            clearSearch: 'Effacer la recherche',
            grid: 'Émojis',
            categories: 'Catégories d’émojis',
            skinTone: 'Couleur de peau',
            loading: 'Chargement des émojis…',
            empty: 'Aucun émoji trouvé',
            results: '{count, plural, one {# émoji trouvé} other {# émojis trouvés}}',
            preview: 'Choisissez un émoji…',
            frequent: 'Utilisés fréquemment',
            searchResults: 'Résultats de la recherche',
            default: 'Couleur de peau par défaut'
        },
        de: {
            picker: 'Emoji-Auswahl',
            search: 'Emojis suchen',
            clearSearch: 'Suche löschen',
            grid: 'Emojis',
            categories: 'Emoji-Kategorien',
            skinTone: 'Hautfarbe',
            loading: 'Emojis werden geladen…',
            empty: 'Kein Emoji gefunden',
            results: '{count, plural, one {# Emoji gefunden} other {# Emojis gefunden}}',
            preview: 'Emoji auswählen…',
            frequent: 'Häufig verwendet',
            searchResults: 'Suchergebnisse',
            default: 'Standard-Hautfarbe'
        },
        ja: {
            picker: '絵文字ピッカー',
            search: '絵文字を検索',
            clearSearch: '検索をクリア',
            grid: '絵文字',
            categories: '絵文字のカテゴリー',
            skinTone: '肌の色',
            loading: '絵文字を読み込み中…',
            empty: '絵文字が見つかりません',
            results: '{count, plural, other {# 件の絵文字}}',
            preview: '絵文字を選択…',
            frequent: 'よく使う絵文字',
            searchResults: '検索結果',
            default: '標準の肌の色'
        }
    };

    labels = computed(() => this.translations[this.locale()] ?? null);
}
```

## Custom Data

The data input takes the emojis from the application, which then needs no dependency: a short list of reactions, a set of custom emojis, or a dataset served by your backend. The emojis have the shape of Emojibase: a hexcode , a label , the unicode text and a group , with optional tags , shortcodes and skins . The messages name the groups; a loader input or provider can also return the data of a locale, from any source. categories chooses the categories and their order, filter keeps some emojis, columns and scrollHeight set the size of the grid, and the search, the tabs, the skin tones and the preview can each be turned off. With a dataset that gives the emoji versions, as emojibase-data does, hideUnsupported hides the emojis newer than the fonts of the device.

```typescript
import { Component, signal } from '@angular/core';
import { EmojiPickerData, EmojiPickerModule } from '@exhaustive-ui/core/emojipicker';

@Component({
    template: `
        <div class="card flex flex-wrap items-start justify-center gap-6">
            <p-emoji-picker
                [data]="reactions"
                [columns]="6"
                scrollHeight="auto"
                [showCategories]="false"
                [showSkinTones]="false"
                [showPreview]="false"
                [frequentlyUsed]="false"
                [storageKey]="null"
                ariaLabel="Reactions"
                (emojiSelect)="last.set($event.unicode + ' ' + $event.label)"
            />
            <span class="min-w-48">{{ last() || 'Choose a reaction' }}</span>
        </div>
    `,
    standalone: true,
    imports: [EmojiPickerModule]
})
export class EmojipickerDataDemo {
    last = signal('');

    reactions: EmojiPickerData = {
        emojis: [
            { hexcode: '1F44D', unicode: '👍', label: 'thumbs up', group: 0, tags: ['agree', 'yes'], shortcodes: ['+1'] },
            { hexcode: '1F44E', unicode: '👎', label: 'thumbs down', group: 0, tags: ['disagree', 'no'], shortcodes: ['-1'] },
            { hexcode: '2764', unicode: '❤️', label: 'red heart', group: 0, tags: ['love'], shortcodes: ['heart'] },
            { hexcode: '1F602', unicode: '😂', label: 'face with tears of joy', group: 0, tags: ['laugh'], shortcodes: ['joy'] },
            { hexcode: '1F62E', unicode: '😮', label: 'face with open mouth', group: 0, tags: ['wow', 'surprised'], shortcodes: ['open_mouth'] },
            { hexcode: '1F622', unicode: '😢', label: 'crying face', group: 0, tags: ['sad'], shortcodes: ['cry'] },
            { hexcode: '1F389', unicode: '🎉', label: 'party popper', group: 1, tags: ['celebrate'], shortcodes: ['tada'] },
            { hexcode: '1F680', unicode: '🚀', label: 'rocket', group: 1, tags: ['launch', 'ship'], shortcodes: ['rocket'] },
            { hexcode: '1F440', unicode: '👀', label: 'eyes', group: 1, tags: ['look', 'review'], shortcodes: ['eyes'] },
            { hexcode: '2705', unicode: '✅', label: 'check mark button', group: 1, tags: ['done'], shortcodes: ['white_check_mark'] },
            { hexcode: '1F525', unicode: '🔥', label: 'fire', group: 1, tags: ['hot'], shortcodes: ['fire'] },
            { hexcode: '1F914', unicode: '🤔', label: 'thinking face', group: 1, tags: ['hmm'], shortcodes: ['thinking'] }
        ],
        messages: {
            groups: [
                { key: 'reactions', message: 'Reactions', order: 0 },
                { key: 'work', message: 'Work', order: 1 }
            ]
        }
    };
}
```

## Templates

The empty template replaces the message shown when the search finds nothing; it receives the search text. The emoji template replaces the content of a cell, for example an image in place of the emoji of the system; it receives the emoji, the unicode text with the skin tone and whether the cell is active . The name of the cell stays the name of the emoji.

```typescript
import { Component, signal } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { EmojiPickerModule } from '@exhaustive-ui/core/emojipicker';

@Component({
    template: `
        <div class="card flex flex-wrap items-start justify-center gap-6">
            <p-emoji-picker storageKey="emojipicker-doc-template" (emojiSelect)="last.set($event.unicode)">
                <ng-template #empty let-query>
                    <div class="flex flex-col items-center gap-3">
                        <span>No emoji for “{{ query }}”.</span>
                        <p-button label="Use the text" size="small" severity="secondary" [outlined]="true" (onClick)="last.set(query)" />
                    </div>
                </ng-template>
            </p-emoji-picker>
            <span class="min-w-48">{{ last() || 'Search for "unicorn" or "xyz"' }}</span>
        </div>
    `,
    standalone: true,
    imports: [EmojiPickerModule, ButtonModule]
})
export class EmojipickerTemplateDemo {
    last = signal('');
}
```

## Accessibility

Screen Reader The picker is a group named "Emoji picker", or ariaLabel . The emojis form a grid that follows the grid pattern of the WAI-ARIA Authoring Practices: each category is a rowgroup named after it, each emoji a gridcell named after the emoji and its skin tone, such as "waving hand: medium skin tone", and the grid gives its number of rows and columns, so the position stays known while only the visible rows are drawn. The emoji characters, the headings and the preview are hidden from assistive technologies, which read the names instead. The search field is named "Search emojis" and controls the grid; once the typing pauses, a polite live region announces the number of results, or that nothing was found. The category tabs form a tablist , the tab of the category in view being selected. The skin tone button tells whether the tones are shown, and the tones form a radiogroup named after each tone. Every text comes from labels or the emojiPicker translation, such as provideExhaustive({{ '{' }} translation: {{ '{' }} emojiPicker: {{ '{' }} search: 'Rechercher un émoji' {{ '}' }} {{ '}' }} {{ '}' }}) , and the names of the emojis and categories from the dataset of the locale.

## Emoji Picker

EmojiPicker shows the emojis by category in a keyboard accessible grid, with a localized search by name, keyword and shortcode, a remembered skin
tone, frequently used emojis and a preview. The emojis come from emojibase-data, an optional dependency loaded in the browser per locale, or from
the application. Only the visible rows are drawn.

### Props

| Name | Type | Default | Description |
|------|------|---------|-------------|
| dt | object | undefined | Defines scoped design tokens of the component. |
| unstyled | boolean | undefined | Indicates whether the component should be rendered without styles. |
| pt | EmojiPickerPassThrough | undefined | Used to pass attributes to DOM elements inside the component. |
| ptOptions | PassThroughOptions | undefined | Used to configure passthrough(pt) options of the component. |
| data | EmojiPickerSourceEmoji[] \| EmojiPickerData | - | Emojis given by the application, in the shape of Emojibase: an array of emojis, or the emojis with the names of the categories and shortcodes. Takes precedence over the loader. |
| loader | EmojiPickerLoader | - | Loads the emojis of a locale in the browser, such as  `emojibase()`  from  `@exhaustive-ui/core/emojipicker/emojibase` . Defaults to the loader of provideEmojiPicker. |
| locale | string | - | Locale of the emoji names, the search and the shortcodes, such as  `fr`  or  `pt-BR` . Defaults to the locale of provideEmojiPicker, then to the LOCALE_ID of the application. |
| categories | string[] | - | Categories shown, in order, by their key. All but  `component`  by default. |
| filter | (emoji: EmojiPickerEmoji) => boolean | - | Keeps the emojis for which the function returns true. |
| columns | number | 8 | Number of emojis per row. |
| scrollHeight | string | '16rem' | Height of the scrollable grid, a CSS length. |
| skinTone | EmojiPickerSkinTone | 'default' | Current skin tone, applied to the emojis that have one. Remembered in the storage unless storageKey is null. |
| query | string | '' | Search text. |
| showSearch | boolean | true | Whether the search field is shown. |
| showCategories | boolean | true | Whether the category tabs are shown. |
| showSkinTones | boolean | true | Whether the skin tone button is shown. |
| showPreview | boolean | true | Whether the preview of the focused or hovered emoji is shown. |
| frequentlyUsed | boolean | true | Whether the frequently used emojis are recorded and shown first. |
| frequentLimit | number | 16 | Most frequently used emojis shown. |
| defaultFrequent | string[] | - | Hexcodes of the emojis shown as frequently used before any is chosen, such as  `['1F44D', '2764', '1F602']` . |
| storageKey | string | 'p-emojipicker' | Key of the local storage entry that keeps the skin tone and the frequently used emojis. Null keeps them in memory only. |
| hideUnsupported | boolean | true | Whether the emojis that the device cannot draw are hidden, when the dataset gives the emoji versions, as emojibase-data does: newer emojis than the system font, and the country flags on systems that draw them as letters. |
| autofocus | boolean | false | Whether the search field takes the focus once the emojis are shown. Also marks the field for the containers that focus an autofocus element when they open, such as Popover. |
| ariaLabel | string | - | Accessible name of the picker. |
| labels | Partial<EmojiPickerLabels> | - | Texts of the component, merged with the translation and the defaults. |

### Emits

| Name | Parameters | Description |
|------|------------|-------------|
| emojiSelect | event: EmojiPickerSelectEvent | Callback to invoke when an emoji is chosen, with a click, Enter or Space. |
| loadError | event: EmojiPickerLoadErrorEvent | Callback to invoke when the loader fails. |

### Templates

| Name | Type | Description |
|------|------|-------------|
| emoji | TemplateRef<EmojiPickerEmojiTemplateContext> | Custom content of a cell. |
| empty | TemplateRef<EmojiPickerEmptyTemplateContext> | Custom content shown when the search finds nothing. |

### Methods

| Name | Parameters | Return Type | Description |
|------|------------|-------------|-------------|
| reload |  | void | Loads the emojis again, with the loader. |
| clearFrequent |  | void | Forgets the frequently used emojis. |
| select | emoji: EmojiPickerEmoji, event: Event | void | Chooses an emoji, with the current skin tone: emits emojiSelect and records its use. |
| clearSearch | focus: boolean | void | Empties the search. |
| focus |  | void | Moves the focus to the search field, or to the grid without search. |
| scrollToCategory | key: string | void | Scrolls the grid to a category and moves the focus position of the grid to its first emoji. A search is emptied first. |
| chooseTone | tone: EmojiPickerSkinTone, close: boolean | void | Sets the skin tone and remembers it. |

## Pass Through Options

| Name | Type | Description |
|------|------|-------------|
| host | PassThroughOption<HTMLElement, I> | Used to pass attributes to the host's DOM element. |
| root | PassThroughOption<HTMLElement, I> | Used to pass attributes to the root's DOM element, the host. |
| header | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the header that holds the search field and the skin tone button. |
| search | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the element around the search field. |
| searchIcon | PassThroughOption<SVGElement, I> | Used to pass attributes to the search icon. |
| pcSearchInput | InputTextPassThrough | Used to pass attributes to the InputText directive of the search field. |
| clearButton | PassThroughOption<HTMLButtonElement, I> | Used to pass attributes to the button that clears the search. |
| skinToneButton | PassThroughOption<HTMLButtonElement, I> | Used to pass attributes to the button that shows the skin tones. |
| skinTones | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the radio group of the skin tones. |
| skinTone | PassThroughOption<HTMLButtonElement, I> | Used to pass attributes to each skin tone option. |
| tabList | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the tab list of the categories. |
| tab | PassThroughOption<HTMLButtonElement, I> | Used to pass attributes to each category tab. |
| tabIcon | PassThroughOption<SVGElement, I> | Used to pass attributes to the icon of a category tab. |
| viewport | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the scrollable element around the grid. |
| grid | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the grid of emojis. |
| section | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the row group of a category. |
| heading | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the heading of a category. |
| row | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to each row of emojis. |
| cell | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to each emoji cell. |
| emoji | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the character of an emoji. |
| loading | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the loading state. |
| loadingIcon | PassThroughOption<SVGElement, I> | Used to pass attributes to the loading icon. |
| emptyMessage | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the message shown without result, without data or after an error. |
| preview | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the preview of the focused emoji. |
| previewEmoji | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the large emoji of the preview. |
| previewLabel | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the name of the previewed emoji. |
| previewShortcode | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the shortcode of the previewed emoji. |
| liveRegion | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the live region that announces the number of results. |

## Theming

### CSS Classes

| Class | Description |
|-------|-------------|
| p-emojipicker | Class name of the root element |
| p-emojipicker-loading | Class name of the root element while the emojis load |
| p-emojipicker-searching | Class name of the root element during a search |
| p-emojipicker-header | Class name of the header element |
| p-emojipicker-search | Class name of the search element |
| p-emojipicker-search-icon | Class name of the search icon element |
| p-emojipicker-search-input | Class name of the search input element |
| p-emojipicker-clear-button | Class name of the clear button element |
| p-emojipicker-skin-tone-button | Class name of the skin tone button element |
| p-emojipicker-skin-tones | Class name of the skin tones element |
| p-emojipicker-skin-tone | Class name of a skin tone element |
| p-emojipicker-tab-list | Class name of the tab list element |
| p-emojipicker-tab | Class name of a tab element |
| p-emojipicker-tab-selected | Class name of the selected tab element |
| p-emojipicker-tab-icon | Class name of a tab icon element |
| p-emojipicker-viewport | Class name of the viewport element |
| p-emojipicker-grid | Class name of the grid element |
| p-emojipicker-section | Class name of a section element |
| p-emojipicker-heading | Class name of a heading element |
| p-emojipicker-row | Class name of a row element |
| p-emojipicker-cell | Class name of a cell element |
| p-emojipicker-cell-active | Class name of the cell that has the focus position |
| p-emojipicker-emoji | Class name of an emoji element |
| p-emojipicker-loading-state | Class name of the loading state element |
| p-emojipicker-loading-icon | Class name of the loading icon element |
| p-emojipicker-empty-message | Class name of the empty message element |
| p-emojipicker-preview | Class name of the preview element |
| p-emojipicker-preview-emoji | Class name of the preview emoji element |
| p-emojipicker-preview-label | Class name of the preview label element |
| p-emojipicker-preview-shortcode | Class name of the preview shortcode element |

### Design Tokens

| Token | CSS Variable | Description |
|-------|--------------|-------------|
| emojipicker.background | --p-emojipicker-background | Background of root |
| emojipicker.border.color | --p-emojipicker-border-color | Border color of root |
| emojipicker.border.radius | --p-emojipicker-border-radius | Border radius of root |
| emojipicker.color | --p-emojipicker-color | Color of root |
| emojipicker.transition.duration | --p-emojipicker-transition-duration | Transition duration of root |
| emojipicker.focus.ring.width | --p-emojipicker-focus-ring-width | Focus ring width of the buttons and tabs |
| emojipicker.focus.ring.style | --p-emojipicker-focus-ring-style | Focus ring style of the buttons and tabs |
| emojipicker.focus.ring.color | --p-emojipicker-focus-ring-color | Focus ring color of the buttons and tabs |
| emojipicker.focus.ring.offset | --p-emojipicker-focus-ring-offset | Focus ring offset of the buttons and tabs |
| emojipicker.focus.ring.shadow | --p-emojipicker-focus-ring-shadow | Focus ring shadow of the buttons and tabs |
| emojipicker.header.padding | --p-emojipicker-header-padding | Padding of header |
| emojipicker.header.gap | --p-emojipicker-header-gap | Gap of header |
| emojipicker.header.icon.color | --p-emojipicker-header-icon-color | Color of the search and clear icons |
| emojipicker.tab.list.padding | --p-emojipicker-tab-list-padding | Padding of tab list |
| emojipicker.tab.list.gap | --p-emojipicker-tab-list-gap | Gap of tab list |
| emojipicker.tab.list.border.color | --p-emojipicker-tab-list-border-color | Border color of tab list |
| emojipicker.tab.size | --p-emojipicker-tab-size | Size of tab |
| emojipicker.tab.icon.size | --p-emojipicker-tab-icon-size | Icon size of tab |
| emojipicker.tab.border.radius | --p-emojipicker-tab-border-radius | Border radius of tab |
| emojipicker.tab.color | --p-emojipicker-tab-color | Color of tab |
| emojipicker.tab.hover.color | --p-emojipicker-tab-hover-color | Hover color of tab |
| emojipicker.tab.hover.background | --p-emojipicker-tab-hover-background | Hover background of tab |
| emojipicker.tab.selected.color | --p-emojipicker-tab-selected-color | Selected color of tab |
| emojipicker.tab.selected.border.color | --p-emojipicker-tab-selected-border-color | Selected border color of tab |
| emojipicker.viewport.padding | --p-emojipicker-viewport-padding | Inline padding of viewport |
| emojipicker.heading.height | --p-emojipicker-heading-height | Height of heading |
| emojipicker.heading.padding | --p-emojipicker-heading-padding | Padding of heading |
| emojipicker.heading.font.size | --p-emojipicker-heading-font-size | Font size of heading |
| emojipicker.heading.font.weight | --p-emojipicker-heading-font-weight | Font weight of heading |
| emojipicker.heading.color | --p-emojipicker-heading-color | Color of heading |
| emojipicker.cell.size | --p-emojipicker-cell-size | Size of cell |
| emojipicker.cell.border.radius | --p-emojipicker-cell-border-radius | Border radius of cell |
| emojipicker.cell.hover.background | --p-emojipicker-cell-hover-background | Hover background of cell |
| emojipicker.cell.focus.background | --p-emojipicker-cell-focus-background | Focus background of cell |
| emojipicker.cell.focus.ring.width | --p-emojipicker-cell-focus-ring-width | Focus ring width of cell |
| emojipicker.cell.focus.ring.style | --p-emojipicker-cell-focus-ring-style | Focus ring style of cell |
| emojipicker.cell.focus.ring.color | --p-emojipicker-cell-focus-ring-color | Focus ring color of cell |
| emojipicker.cell.focus.ring.offset | --p-emojipicker-cell-focus-ring-offset | Focus ring offset of cell |
| emojipicker.cell.focus.ring.shadow | --p-emojipicker-cell-focus-ring-shadow | Focus ring shadow of cell |
| emojipicker.emoji.size | --p-emojipicker-emoji-size | Font size of emoji |
| emojipicker.emoji.font.family | --p-emojipicker-emoji-font-family | Font family of emoji |
| emojipicker.skin.tones.gap | --p-emojipicker-skin-tones-gap | Gap of skin tones |
| emojipicker.skin.tone.size | --p-emojipicker-skin-tone-size | Size of skin tone |
| emojipicker.skin.tone.border.radius | --p-emojipicker-skin-tone-border-radius | Border radius of skin tone |
| emojipicker.skin.tone.emoji.size | --p-emojipicker-skin-tone-emoji-size | Emoji size of skin tone |
| emojipicker.skin.tone.hover.background | --p-emojipicker-skin-tone-hover-background | Hover background of skin tone |
| emojipicker.skin.tone.checked.background | --p-emojipicker-skin-tone-checked-background | Checked background of skin tone |
| emojipicker.skin.tone.checked.border.color | --p-emojipicker-skin-tone-checked-border-color | Checked border color of skin tone |
| emojipicker.empty.message.padding | --p-emojipicker-empty-message-padding | Padding of empty message |
| emojipicker.empty.message.gap | --p-emojipicker-empty-message-gap | Gap of empty message |
| emojipicker.empty.message.color | --p-emojipicker-empty-message-color | Color of empty message |
| emojipicker.preview.height | --p-emojipicker-preview-height | Min height of preview |
| emojipicker.preview.padding | --p-emojipicker-preview-padding | Padding of preview |
| emojipicker.preview.gap | --p-emojipicker-preview-gap | Gap of preview |
| emojipicker.preview.border.color | --p-emojipicker-preview-border-color | Border color of preview |
| emojipicker.preview.emoji.size | --p-emojipicker-preview-emoji-size | Emoji size of preview |
| emojipicker.preview.label.color | --p-emojipicker-preview-label-color | Label color of preview |
| emojipicker.preview.label.font.size | --p-emojipicker-preview-label-font-size | Label font size of preview |
| emojipicker.preview.label.font.weight | --p-emojipicker-preview-label-font-weight | Label font weight of preview |
| emojipicker.preview.shortcode.color | --p-emojipicker-preview-shortcode-color | Shortcode color of preview |
| emojipicker.preview.shortcode.font.size | --p-emojipicker-preview-shortcode-font-size | Shortcode font size of preview |

