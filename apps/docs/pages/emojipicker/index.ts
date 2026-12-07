import { AccessibilityDoc } from '@/doc/emojipicker/accessibility-doc';
import { BasicDoc } from '@/doc/emojipicker/basic-doc';
import { ChatDoc } from '@/doc/emojipicker/chat-doc';
import { DataDoc } from '@/doc/emojipicker/data-doc';
import { FrequentDoc } from '@/doc/emojipicker/frequent-doc';
import { ImportDoc } from '@/doc/emojipicker/import-doc';
import { LocaleDoc } from '@/doc/emojipicker/locale-doc';
import { PopoverDoc } from '@/doc/emojipicker/popover-doc';
import { TemplateDoc } from '@/doc/emojipicker/template-doc';
import { TextareaDoc } from '@/doc/emojipicker/textarea-doc';
import { PTComponent } from '@/doc/emojipicker/pt/PTComponent';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    template: `<app-doc
        docTitle="Angular EmojiPicker Component - ExhaustiveUI"
        header="EmojiPicker"
        description="EmojiPicker shows native emojis by category in a keyboard accessible grid, with a localized search by name, keyword and shortcode, skin tones, frequently used emojis and a preview. The emojis come from emojibase-data, an MIT optional dependency loaded per locale in the browser, or from your own data; only the visible rows are drawn."
        [docs]="docs"
        [apiDocs]="['EmojiPicker']"
        [ptDocs]="ptComponent"
        themeDocs="emojipicker"
    ></app-doc>`,
    standalone: true,
    imports: [AppDoc]
})
export class EmojiPickerDemo {
    ptComponent = PTComponent;
    docs = [
        { id: 'import', label: 'Import', component: ImportDoc },
        { id: 'basic', label: 'Basic', component: BasicDoc },
        { id: 'popover', label: 'Popover', component: PopoverDoc },
        { id: 'textarea', label: 'Insert in a Textarea', component: TextareaDoc },
        { id: 'chat', label: 'With Chat', component: ChatDoc },
        { id: 'frequent', label: 'Skin Tones and Frequently Used', component: FrequentDoc },
        { id: 'locale', label: 'Locale', component: LocaleDoc },
        { id: 'data', label: 'Custom Data', component: DataDoc },
        { id: 'template', label: 'Templates', component: TemplateDoc },
        { id: 'accessibility', label: 'Accessibility', component: AccessibilityDoc }
    ];
}
