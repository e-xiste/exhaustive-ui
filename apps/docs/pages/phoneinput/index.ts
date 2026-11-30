import { AccessibilityDoc } from '@/doc/phoneinput/accessibility-doc';
import { BasicDoc } from '@/doc/phoneinput/basic-doc';
import { CountriesDoc } from '@/doc/phoneinput/countries-doc';
import { DisabledDoc } from '@/doc/phoneinput/disabled-doc';
import { FilledDoc } from '@/doc/phoneinput/filled-doc';
import { FloatLabelDoc } from '@/doc/phoneinput/floatlabel-doc';
import { FluidDoc } from '@/doc/phoneinput/fluid-doc';
import { IftaLabelDoc } from '@/doc/phoneinput/iftalabel-doc';
import { ImportDoc } from '@/doc/phoneinput/import-doc';
import { InvalidDoc } from '@/doc/phoneinput/invalid-doc';
import { ReactiveFormsDoc } from '@/doc/phoneinput/reactiveforms-doc';
import { SignalFormsDoc } from '@/doc/phoneinput/signalforms-doc';
import { SizesDoc } from '@/doc/phoneinput/sizes-doc';
import { TemplateDoc } from '@/doc/phoneinput/template-doc';
import { TemplateDrivenFormsDoc } from '@/doc/phoneinput/templatedrivenforms-doc';
import { ValidationDoc } from '@/doc/phoneinput/validation-doc';
import { ValueFormatDoc } from '@/doc/phoneinput/valueformat-doc';
import { PTComponent } from '@/doc/phoneinput/pt/PTComponent';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    template: `<app-doc
        docTitle="Angular PhoneInput Component - ExhaustiveUI"
        header="PhoneInput"
        description="PhoneInput enters an international phone number: a searchable list of countries with their flag and dial code, and a number input formatted as you type. The value is an E.164 string, the country follows the dial code of a typed or pasted number, and the built-in metadata checks the number without any dependency, with libphonenumber-js as an optional full validator."
        [docs]="docs"
        [apiDocs]="['PhoneInput']"
        [ptDocs]="ptComponent"
        themeDocs="phoneinput"
    ></app-doc>`,
    standalone: true,
    imports: [AppDoc]
})
export class PhoneInputDemo {
    ptComponent = PTComponent;
    docs = [
        { id: 'import', label: 'Import', component: ImportDoc },
        { id: 'basic', label: 'Basic', component: BasicDoc },
        { id: 'countries', label: 'Default and Preferred Countries', component: CountriesDoc },
        { id: 'valueformat', label: 'Value Format', component: ValueFormatDoc },
        { id: 'validation', label: 'Validation', component: ValidationDoc },
        { id: 'template', label: 'Template', component: TemplateDoc },
        { id: 'floatlabel', label: 'Float Label', component: FloatLabelDoc },
        { id: 'iftalabel', label: 'Ifta Label', component: IftaLabelDoc },
        { id: 'sizes', label: 'Sizes', component: SizesDoc },
        { id: 'filled', label: 'Filled', component: FilledDoc },
        { id: 'fluid', label: 'Fluid', component: FluidDoc },
        { id: 'disabled', label: 'Disabled', component: DisabledDoc },
        { id: 'invalid', label: 'Invalid', component: InvalidDoc },
        {
            id: 'forms',
            label: 'Forms',
            children: [
                { id: 'templatedriven', label: 'Template Driven', component: TemplateDrivenFormsDoc },
                { id: 'reactive', label: 'Reactive Forms', component: ReactiveFormsDoc },
                { id: 'signalforms', label: 'Signal Forms', component: SignalFormsDoc }
            ]
        },
        { id: 'accessibility', label: 'Accessibility', component: AccessibilityDoc }
    ];
}
