import { AccessibilityDoc } from '@/doc/formfield/accessibility-doc';
import { BasicDoc } from '@/doc/formfield/basic-doc';
import { CounterDoc } from '@/doc/formfield/counter-doc';
import { HintDoc } from '@/doc/formfield/hint-doc';
import { HorizontalDoc } from '@/doc/formfield/horizontal-doc';
import { ImportDoc } from '@/doc/formfield/import-doc';
import { InputsDoc } from '@/doc/formfield/inputs-doc';
import { LabelVariantsDoc } from '@/doc/formfield/labelvariants-doc';
import { MessagesDoc } from '@/doc/formfield/messages-doc';
import { ReactiveFormsDoc } from '@/doc/formfield/reactiveforms-doc';
import { RequiredDoc } from '@/doc/formfield/required-doc';
import { ShowErrorsDoc } from '@/doc/formfield/showerrors-doc';
import { SignalFormsDoc } from '@/doc/formfield/signalforms-doc';
import { SizeDoc } from '@/doc/formfield/size-doc';
import { TemplateDrivenFormsDoc } from '@/doc/formfield/templatedrivenforms-doc';
import { PTComponent } from '@/doc/formfield/pt/PTComponent';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    template: `<app-doc
        docTitle="Angular FormField Component - ExhaustiveUI"
        header="FormField"
        description="FormField gives any control a label, a hint and error messages, wired for screen readers without an id to write. It reads the errors of Reactive forms, template-driven forms and Signal Forms, turns their keys into localized messages, marks required fields and counts characters, with the label above, beside or inside the field."
        [docs]="docs"
        [apiDocs]="['FormField', 'FormFieldHint', 'FormFieldError', 'FormFieldControl']"
        [ptDocs]="ptComponent"
        themeDocs="formfield"
    ></app-doc>`,
    standalone: true,
    imports: [AppDoc]
})
export class FormFieldDemo {
    ptComponent = PTComponent;
    docs = [
        { id: 'import', label: 'Import', component: ImportDoc },
        { id: 'basic', label: 'Basic', component: BasicDoc },
        { id: 'hint', label: 'Hint', component: HintDoc },
        {
            id: 'forms',
            label: 'Errors',
            children: [
                { id: 'reactiveforms', label: 'Reactive Forms', component: ReactiveFormsDoc },
                { id: 'templatedrivenforms', label: 'Template Driven Forms', component: TemplateDrivenFormsDoc },
                { id: 'signalforms', label: 'Signal Forms', component: SignalFormsDoc }
            ]
        },
        { id: 'showerrors', label: 'When Errors Show', component: ShowErrorsDoc },
        { id: 'messages', label: 'Custom Messages', component: MessagesDoc },
        { id: 'required', label: 'Required and Optional', component: RequiredDoc },
        { id: 'horizontal', label: 'Horizontal Layout', component: HorizontalDoc },
        { id: 'labelvariants', label: 'Label Variants', component: LabelVariantsDoc },
        { id: 'inputs', label: 'With Other Inputs', component: InputsDoc },
        { id: 'counter', label: 'Character Counter', component: CounterDoc },
        { id: 'size', label: 'Size and Disabled', component: SizeDoc },
        { id: 'accessibility', label: 'Accessibility', component: AccessibilityDoc }
    ];
}
