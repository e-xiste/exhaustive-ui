import { CdkDrag, CdkDragDrop, CdkDropList, CdkDropListGroup } from '@angular/cdk/drag-drop';
import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import { afterNextRender, booleanAttribute, ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal, model, NgModule, numberAttribute, output, signal, ViewEncapsulation } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { SharedModule } from '@exhaustive-ui/core/api';
import { BaseComponent, PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import { Button } from '@exhaustive-ui/core/button';
import { FilterBuilder, filterBuilderEmpty } from '@exhaustive-ui/core/filterbuilder';
import { UIFormField } from '@exhaustive-ui/core/formfield';
import { FORM_SCHEMA_VERSION, FormRenderer, formSchemaConditionFields, formSchemaHasOptions, formSchemaIsContainer, formSchemaOptions, formSchemaOptionsSource, formSchemaValidate } from '@exhaustive-ui/core/formrenderer';
import { ArrowDownIcon, ArrowUpIcon, PlusIcon, TrashIcon, UndoIcon } from '@exhaustive-ui/core/icons';
import { InputNumber } from '@exhaustive-ui/core/inputnumber';
import { InputText } from '@exhaustive-ui/core/inputtext';
import { JsonViewer } from '@exhaustive-ui/core/jsonviewer';
import { MultiSelect } from '@exhaustive-ui/core/multiselect';
import { Select } from '@exhaustive-ui/core/select';
import { Textarea } from '@exhaustive-ui/core/textarea';
import { ToggleSwitch } from '@exhaustive-ui/core/toggleswitch';
import type { FilterBuilderExpression } from '@exhaustive-ui/core/types/filterbuilder';
import type { FormBuilderImportEvent, FormBuilderLabels, FormBuilderLocation, FormBuilderPaletteItem, FormBuilderPassThrough, FormBuilderSelection, FormBuilderSelectionChangeEvent, FormBuilderView } from '@exhaustive-ui/core/types/formbuilder';
import type { FormFieldVariant } from '@exhaustive-ui/core/types/formfield';
import type { FormRendererLoaderFn, FormRendererValidatorFn, FormRendererValue, FormSchema, FormSchemaField, FormSchemaOption, FormSchemaSection, FormSchemaStep } from '@exhaustive-ui/core/types/formrenderer';
import { uuid } from '@exhaustive-ui/utils';
import { FormBuilderStyle } from './style/formbuilderstyle';
import {
    FORMBUILDER_DEFAULT_LABELS,
    FORMBUILDER_DEFAULT_PALETTE,
    FormBuilderListLocation,
    formBuilderChangeType,
    formBuilderCompact,
    formBuilderCreateField,
    formBuilderDuplicate,
    formBuilderField,
    formBuilderInsert,
    formBuilderKeyError,
    formBuilderList,
    formBuilderMove,
    formBuilderNormalize,
    formBuilderParentList,
    formBuilderRemove,
    formBuilderRenameReferences,
    formBuilderReorder,
    formBuilderUpdate,
    formBuilderUpdateSection,
    formBuilderUpdateStep
} from './formbuilder.utils';

type Pane = 'palette' | 'canvas' | 'properties';

type ConditionKind = 'visibleWhen' | 'disabledWhen' | 'requiredWhen';

const TEXT_TYPES = new Set(['text', 'email', 'password', 'textarea']);

const PLACEHOLDER_TYPES = new Set(['text', 'email', 'password', 'textarea', 'number', 'select', 'multiselect', 'date', 'daterange', 'time', 'phone']);

const NUMBER_TYPES = new Set(['number', 'rating', 'slider']);

const COUNT_TYPES = new Set(['multiselect', 'file', 'array']);

/**
 * FormBuilder is a visual editor of the schemas of FormRenderer: a palette of field types, a canvas of steps, sections and fields with a live preview of each field, and a properties panel for the label, key, validation, options and conditions of the selection.
 * Fields are added with a click or by drag and drop, reordered with the mouse or the keyboard; every change can be undone, and the schema can be previewed, exported and imported as JSON.
 * @group Components
 */
@Component({
    selector: 'p-form-builder, p-formbuilder',
    standalone: true,
    imports: [
        NgTemplateOutlet,
        FormsModule,
        SharedModule,
        BindModule,
        CdkDropListGroup,
        CdkDropList,
        CdkDrag,
        Button,
        UIFormField,
        FormRenderer,
        FilterBuilder,
        JsonViewer,
        InputText,
        InputNumber,
        Textarea,
        Select,
        MultiSelect,
        ToggleSwitch,
        ArrowUpIcon,
        ArrowDownIcon,
        PlusIcon,
        TrashIcon,
        UndoIcon
    ],
    template: `
        <div [class]="cx('toolbar')" role="group" [attr.aria-label]="mergedLabels().toolbarLabel" [pBind]="ptm('toolbar')">
            <div [class]="cx('viewSwitch')" role="group" [attr.aria-label]="mergedLabels().viewLabel">
                @for (option of viewOptions(); track option.value) {
                    <p-button
                        type="button"
                        [label]="option.label"
                        [ariaPressed]="view() === option.value"
                        [outlined]="view() !== option.value"
                        severity="secondary"
                        size="small"
                        [attr.data-p-view]="option.value"
                        [pt]="ptm('actionButton')"
                        [unstyled]="unstyled()"
                        (onClick)="setView(option.value)"
                    />
                }
            </div>
            <span [class]="cx('toolbarSpacer')"></span>
            @if (view() === 'design') {
                <p-button type="button" [label]="mergedLabels().addSection" [text]="true" size="small" [pt]="ptm('actionButton')" [unstyled]="unstyled()" (onClick)="addSection()">
                    <ng-template #icon><svg data-p-icon="plus" aria-hidden="true" /></ng-template>
                </p-button>
                <p-button type="button" [label]="mergedLabels().addStep" [text]="true" size="small" [pt]="ptm('actionButton')" [unstyled]="unstyled()" (onClick)="addStep()">
                    <ng-template #icon><svg data-p-icon="plus" aria-hidden="true" /></ng-template>
                </p-button>
            }
            <p-button type="button" [label]="mergedLabels().undo" [text]="true" size="small" [disabled]="!canUndo()" [attr.data-p-undo]="true" [pt]="ptm('actionButton')" [unstyled]="unstyled()" (onClick)="undo()">
                <ng-template #icon><svg data-p-icon="undo" aria-hidden="true" /></ng-template>
            </p-button>
            <p-button type="button" [label]="mergedLabels().redo" [text]="true" size="small" [disabled]="!canRedo()" [attr.data-p-redo]="true" [pt]="ptm('actionButton')" [unstyled]="unstyled()" (onClick)="redo()">
                <ng-template #icon><svg data-p-icon="undo" [class]="cx('redoIcon')" aria-hidden="true" /></ng-template>
            </p-button>
        </div>

        @switch (view()) {
            @case ('preview') {
                <div [class]="cx('previewView')">
                    <p-form-renderer
                        [schema]="schema()"
                        [(value)]="previewValue"
                        [labelVariant]="labelVariant()"
                        [validators]="validators()"
                        [loaders]="loaders()"
                        [showReset]="true"
                        [ariaLabel]="mergedLabels().preview"
                        [pt]="ptm('pcFormRenderer')"
                        [unstyled]="unstyled()"
                        (onSubmit)="previewSubmitted.set($event.value)"
                    />
                    @if (previewSubmitted()) {
                        <p-json-viewer [value]="previewSubmitted()" [expandDepth]="2" [ariaLabel]="mergedLabels().submittedValue" [pt]="ptm('pcJsonViewer')" [unstyled]="unstyled()" />
                    }
                </div>
            }
            @case ('json') {
                <div [class]="cx('jsonView')">
                    <div [class]="cx('jsonActions')">
                        <p-button type="button" [label]="mergedLabels().copyJson" severity="secondary" [outlined]="true" size="small" [pt]="ptm('actionButton')" [unstyled]="unstyled()" (onClick)="copyJson()" />
                        <p-button type="button" [label]="mergedLabels().exportJson" severity="secondary" [outlined]="true" size="small" [pt]="ptm('actionButton')" [unstyled]="unstyled()" (onClick)="exportJson()" />
                    </div>
                    <p-json-viewer [value]="schema()" [expandDepth]="4" [ariaLabel]="mergedLabels().json" [pt]="ptm('pcJsonViewer')" [unstyled]="unstyled()" />
                    <p-form-field [label]="mergedLabels().importLabel" [error]="importErrors()" [showAllErrors]="true">
                        <textarea pTextarea [rows]="6" [fluid]="true" [ngModel]="importText()" (ngModelChange)="importText.set($event)" spellcheck="false" [class]="cx('importText')"></textarea>
                    </p-form-field>
                    <div [class]="cx('jsonActions')">
                        <p-button type="button" [label]="mergedLabels().applyImport" size="small" [disabled]="!importText().trim()" [pt]="ptm('actionButton')" [unstyled]="unstyled()" (onClick)="applyImport()" />
                    </div>
                </div>
            }
            @default {
                @if (narrow()) {
                    <div [class]="cx('paneSwitch')" role="group" [attr.aria-label]="mergedLabels().paneLabel" [pBind]="ptm('paneSwitch')">
                        @for (option of paneOptions(); track option.value) {
                            <p-button
                                type="button"
                                [label]="option.label"
                                [ariaPressed]="pane() === option.value"
                                [outlined]="pane() !== option.value"
                                severity="secondary"
                                size="small"
                                [attr.data-p-pane]="option.value"
                                [pt]="ptm('actionButton')"
                                [unstyled]="unstyled()"
                                (onClick)="pane.set(option.value)"
                            />
                        }
                    </div>
                }
                <div [class]="cx('body')" cdkDropListGroup>
                    <section role="group" [class]="cx('palette')" [hidden]="narrow() && pane() !== 'palette'" [attr.aria-labelledby]="baseId + '_palette'" [pBind]="ptm('palette')">
                        <div [id]="baseId + '_palette'" role="heading" [attr.aria-level]="headingLevel()" [class]="cx('panelTitle')" [pBind]="ptm('panelTitle')">{{ mergedLabels().palette }}</div>
                        <p [class]="cx('hint')">{{ mergedLabels().paletteHint }}</p>
                        <ul cdkDropList [id]="paletteListId" [cdkDropListSortingDisabled]="true" [cdkDropListEnterPredicate]="noEnter" [class]="cx('paletteList')">
                            @for (item of paletteItems(); track item.type) {
                                <li cdkDrag [cdkDragData]="item" [class]="cx('paletteEntry')">
                                    <button type="button" [class]="cx('paletteItem')" [attr.data-p-palette]="item.type" [pBind]="ptm('paletteItem')" (click)="addFromPalette(item)">
                                        <svg data-p-icon="plus" aria-hidden="true" [class]="cx('paletteIcon')" />
                                        <span class="p-hidden-accessible">{{ addLabelPrefix() }}</span>
                                        <span>{{ item.label }}</span>
                                    </button>
                                </li>
                            }
                        </ul>
                    </section>

                    <section role="group" [class]="cx('canvas')" [hidden]="narrow() && pane() !== 'canvas'" [attr.aria-labelledby]="baseId + '_canvas'" [pBind]="ptm('canvas')">
                        <div [class]="cx('canvasHeader')">
                            <div [id]="baseId + '_canvas'" role="heading" [attr.aria-level]="headingLevel()" [class]="cx('panelTitle')" [pBind]="ptm('panelTitle')">{{ mergedLabels().canvas }}</div>
                            <p-button
                                type="button"
                                [label]="mergedLabels().formSettings"
                                [text]="true"
                                size="small"
                                [ariaPressed]="selection().kind === 'form'"
                                [attr.data-p-form-settings]="true"
                                [pt]="ptm('actionButton')"
                                [unstyled]="unstyled()"
                                (onClick)="select({ kind: 'form' })"
                            />
                        </div>
                        <span [id]="baseId + '_instructions'" class="p-hidden-accessible">{{ mergedLabels().fieldInstructions }}</span>
                        @for (step of doc().steps; track $index; let stepIndex = $index) {
                            <div [class]="cx('step', { titled: showSteps() })" [attr.role]="showSteps() ? 'group' : null" [attr.aria-label]="showSteps() ? stepName(stepIndex) : null">
                                @if (showSteps()) {
                                    <ng-container *ngTemplateOutlet="headerTemplate; context: { kind: 'step', name: stepName(stepIndex), location: { step: stepIndex }, index: stepIndex, count: doc().steps.length }" />
                                }
                                @for (section of step.sections; track $index; let sectionIndex = $index) {
                                    <div [class]="cx('section', { titled: showSections(step) })" [attr.role]="showSections(step) ? 'group' : null" [attr.aria-label]="showSections(step) ? sectionName(stepIndex, sectionIndex) : null">
                                        @if (showSections(step)) {
                                            <ng-container
                                                *ngTemplateOutlet="
                                                    headerTemplate;
                                                    context: { kind: 'section', name: sectionName(stepIndex, sectionIndex), location: { step: stepIndex, section: sectionIndex }, index: sectionIndex, count: step.sections.length }
                                                "
                                            />
                                        }
                                        <ng-container *ngTemplateOutlet="listTemplate; context: { $implicit: section.fields ?? [], list: listOf(stepIndex, sectionIndex, []) }" />
                                    </div>
                                }
                            </div>
                        }
                    </section>

                    <section role="group" [class]="cx('properties')" [hidden]="narrow() && pane() !== 'properties'" [attr.aria-labelledby]="baseId + '_properties'" [pBind]="ptm('properties')">
                        <div [id]="baseId + '_properties'" role="heading" [attr.aria-level]="headingLevel()" [class]="cx('panelTitle')" [pBind]="ptm('panelTitle')">{{ propertiesTitle() }}</div>
                        <ng-container *ngTemplateOutlet="propertiesTemplate" />
                    </section>
                </div>
            }
        }
        <span class="p-hidden-accessible" aria-live="polite" aria-atomic="true" [pBind]="ptm('liveRegion')">{{ announcement() }}</span>

        <ng-template #headerTemplate let-kind="kind" let-name="name" let-location="location" let-index="index" let-count="count">
            <div [class]="cx('containerHeader', { selected: isSelected(kind, location) })" [pBind]="ptm('containerHeader')">
                <button type="button" [class]="cx('containerButton')" [attr.aria-pressed]="isSelected(kind, location)" [attr.data-p-select]="kind + ':' + locationKey(location)" (click)="select({ kind: kind, location: location })">
                    {{ name }}
                </button>
                <span [class]="cx('fieldActions')">
                    <p-button
                        type="button"
                        [ariaLabel]="format(mergedLabels().moveUp, name)"
                        [text]="true"
                        size="small"
                        severity="secondary"
                        [disabled]="index === 0"
                        [pt]="ptm('actionButton')"
                        [unstyled]="unstyled()"
                        (onClick)="kind === 'step' ? moveStep(index, -1) : moveSection(location.step, index, -1)"
                    >
                        <ng-template #icon><svg data-p-icon="arrow-up" aria-hidden="true" /></ng-template>
                    </p-button>
                    <p-button
                        type="button"
                        [ariaLabel]="format(mergedLabels().moveDown, name)"
                        [text]="true"
                        size="small"
                        severity="secondary"
                        [disabled]="index === count - 1"
                        [pt]="ptm('actionButton')"
                        [unstyled]="unstyled()"
                        (onClick)="kind === 'step' ? moveStep(index, 1) : moveSection(location.step, index, 1)"
                    >
                        <ng-template #icon><svg data-p-icon="arrow-down" aria-hidden="true" /></ng-template>
                    </p-button>
                    <p-button
                        type="button"
                        [ariaLabel]="format(mergedLabels().remove, name)"
                        [text]="true"
                        size="small"
                        severity="danger"
                        [disabled]="count === 1"
                        [pt]="ptm('actionButton')"
                        [unstyled]="unstyled()"
                        (onClick)="kind === 'step' ? removeStep(index) : removeSection(location.step, index)"
                    >
                        <ng-template #icon><svg data-p-icon="trash" aria-hidden="true" /></ng-template>
                    </p-button>
                </span>
            </div>
        </ng-template>

        <ng-template #listTemplate let-fields let-list="list">
            <ul cdkDropList [id]="listId(list)" [cdkDropListData]="list" [class]="cx('fieldList', { nested: list.path.length > 0 })" [attr.aria-label]="listLabel(list)" [pBind]="ptm('fieldList')" (cdkDropListDropped)="onDrop($event)">
                @for (field of fields; track $index; let index = $index) {
                    @let location = { step: list.step, section: list.section, path: list.path.concat([index]) };
                    @let name = fieldName(field);
                    <li cdkDrag [cdkDragData]="location" [class]="cx('fieldItem', { selected: isSelected('field', location) })" [attr.data-p-field-item]="locationKey(location)" [pBind]="ptm('fieldItem')">
                        <div [class]="cx('fieldHeader')">
                            <button
                                type="button"
                                [class]="cx('fieldButton')"
                                [attr.aria-pressed]="isSelected('field', location)"
                                [attr.aria-describedby]="baseId + '_instructions'"
                                [attr.data-p-select]="'field:' + locationKey(location)"
                                (click)="select({ kind: 'field', location: location })"
                                (keydown)="onFieldKeydown($event, location)"
                            >
                                <span [class]="cx('fieldLabel')">{{ field.label || field.key }}</span>
                                <span [class]="cx('fieldMeta')">{{ typeLabel(field.type) }} · {{ field.key }}</span>
                            </button>
                            <span [class]="cx('fieldActions')">
                                <p-button
                                    type="button"
                                    [ariaLabel]="format(mergedLabels().moveUp, name)"
                                    [text]="true"
                                    size="small"
                                    severity="secondary"
                                    [disabled]="index === 0"
                                    [pt]="ptm('actionButton')"
                                    [unstyled]="unstyled()"
                                    (onClick)="moveBy(location, -1)"
                                >
                                    <ng-template #icon><svg data-p-icon="arrow-up" aria-hidden="true" /></ng-template>
                                </p-button>
                                <p-button
                                    type="button"
                                    [ariaLabel]="format(mergedLabels().moveDown, name)"
                                    [text]="true"
                                    size="small"
                                    severity="secondary"
                                    [disabled]="index === fields.length - 1"
                                    [pt]="ptm('actionButton')"
                                    [unstyled]="unstyled()"
                                    (onClick)="moveBy(location, 1)"
                                >
                                    <ng-template #icon><svg data-p-icon="arrow-down" aria-hidden="true" /></ng-template>
                                </p-button>
                                <p-button type="button" [ariaLabel]="format(mergedLabels().duplicate, name)" [text]="true" size="small" severity="secondary" [pt]="ptm('actionButton')" [unstyled]="unstyled()" (onClick)="duplicate(location)">
                                    <ng-template #icon>
                                        <svg viewBox="0 0 14 14" width="14" height="14" fill="none" aria-hidden="true" focusable="false">
                                            <rect x="4.5" y="4.5" width="8" height="8" rx="1.25" stroke="currentColor" stroke-width="1.2" />
                                            <path d="M9.5 2.5v-.25A1.25 1.25 0 0 0 8.25 1h-5.5A1.25 1.25 0 0 0 1.5 2.25v5.5A1.25 1.25 0 0 0 2.75 9h.25" stroke="currentColor" stroke-width="1.2" />
                                        </svg>
                                    </ng-template>
                                </p-button>
                                <p-button type="button" [ariaLabel]="format(mergedLabels().remove, name)" [text]="true" size="small" severity="danger" [pt]="ptm('actionButton')" [unstyled]="unstyled()" (onClick)="removeField(location)">
                                    <ng-template #icon><svg data-p-icon="trash" aria-hidden="true" /></ng-template>
                                </p-button>
                            </span>
                        </div>
                        @if (isContainer(field)) {
                            <ng-container *ngTemplateOutlet="listTemplate; context: { $implicit: field.fields ?? [], list: listOf(list.step, list.section, location.path) }" />
                        } @else {
                            <div [class]="cx('fieldPreview')" inert [pBind]="ptm('fieldPreview')">
                                <p-form-renderer [schema]="previewOf(field)" [showActions]="false" [embedded]="true" [labelVariant]="labelVariant()" [errorSummary]="false" [pt]="ptm('pcFormRenderer')" [unstyled]="unstyled()" />
                            </div>
                        }
                    </li>
                } @empty {
                    <li [class]="cx('emptyMessage')" [pBind]="ptm('emptyMessage')">{{ mergedLabels().emptyFields }}</li>
                }
            </ul>
        </ng-template>

        <ng-template #propertiesTemplate>
            @let labels = mergedLabels();
            @switch (selection().kind) {
                @case ('field') {
                    @let field = selectedField();
                    @if (field) {
                        <div [class]="cx('propertyGrid')">
                            <p-form-field [label]="labels.labelProp">
                                <input pInputText [fluid]="true" [ngModel]="field.label ?? ''" (ngModelChange)="updateField({ label: $event || undefined }, 'label')" data-p-prop="label" />
                            </p-form-field>
                            <p-form-field [label]="labels.keyProp" [error]="keyErrorText()">
                                <input pInputText [fluid]="true" [ngModel]="keyDraft()" (ngModelChange)="onKeyInput($event)" spellcheck="false" autocomplete="off" data-p-prop="key" />
                            </p-form-field>
                            <p-form-field [label]="labels.typeProp">
                                <p-select [options]="typeOptions()" optionLabel="label" optionValue="value" [ngModel]="field.type" (ngModelChange)="changeType($event)" [fluid]="true" appendTo="body" />
                            </p-form-field>
                            @if (!isContainer(field)) {
                                <p-form-field [label]="labels.hintProp">
                                    <input pInputText [fluid]="true" [ngModel]="field.hint ?? ''" (ngModelChange)="updateField({ hint: $event || undefined }, 'hint')" data-p-prop="hint" />
                                </p-form-field>
                            }
                            @if (hasPlaceholder(field)) {
                                <p-form-field [label]="labels.placeholderProp">
                                    <input pInputText [fluid]="true" [ngModel]="field.placeholder ?? ''" (ngModelChange)="updateField({ placeholder: $event || undefined }, 'placeholder')" />
                                </p-form-field>
                            }
                            @switch (defaultEditor(field)) {
                                @case ('text') {
                                    <p-form-field [label]="labels.defaultProp">
                                        <input pInputText [fluid]="true" [ngModel]="field.default ?? ''" (ngModelChange)="updateField({ default: $event === '' ? undefined : $event }, 'default')" />
                                    </p-form-field>
                                }
                                @case ('number') {
                                    <p-form-field [label]="labels.defaultProp">
                                        <p-input-number [fluid]="true" [ngModel]="field.default ?? null" (ngModelChange)="updateField({ default: $event ?? undefined }, 'default')" />
                                    </p-form-field>
                                }
                                @case ('boolean') {
                                    <div [class]="cx('switch')">
                                        <p-toggle-switch [inputId]="baseId + '_default'" [ngModel]="field.default === true" (ngModelChange)="updateField({ default: $event || undefined })" />
                                        <label [for]="baseId + '_default'">{{ labels.defaultProp }}</label>
                                    </div>
                                }
                                @case ('option') {
                                    <p-form-field [label]="labels.defaultProp">
                                        <p-select
                                            [options]="optionsOf(field)"
                                            optionLabel="label"
                                            optionValue="value"
                                            [showClear]="true"
                                            [ngModel]="field.default ?? null"
                                            (ngModelChange)="updateField({ default: $event ?? undefined })"
                                            [fluid]="true"
                                            appendTo="body"
                                        />
                                    </p-form-field>
                                }
                            }
                            <div [class]="cx('switches')">
                                <div [class]="cx('switch')">
                                    <p-toggle-switch [inputId]="baseId + '_required'" [ngModel]="!!field.required" (ngModelChange)="updateField({ required: $event || undefined })" />
                                    <label [for]="baseId + '_required'">{{ labels.requiredProp }}</label>
                                </div>
                                <div [class]="cx('switch')">
                                    <p-toggle-switch [inputId]="baseId + '_disabled'" [ngModel]="!!field.disabled" (ngModelChange)="updateField({ disabled: $event || undefined })" />
                                    <label [for]="baseId + '_disabled'">{{ labels.disabledProp }}</label>
                                </div>
                                <div [class]="cx('switch')">
                                    <p-toggle-switch [inputId]="baseId + '_readonly'" [ngModel]="!!field.readOnly" (ngModelChange)="updateField({ readOnly: $event || undefined })" />
                                    <label [for]="baseId + '_readonly'">{{ labels.readOnlyProp }}</label>
                                </div>
                            </div>
                            @if (columnsOf(selection().location!) > 1) {
                                <p-form-field [label]="labels.colSpanProp">
                                    <p-input-number
                                        [fluid]="true"
                                        [min]="1"
                                        [max]="columnsOf(selection().location!)"
                                        [showButtons]="true"
                                        [ngModel]="field.colSpan ?? 1"
                                        (ngModelChange)="updateField({ colSpan: $event > 1 ? $event : undefined }, 'colSpan')"
                                    />
                                </p-form-field>
                            }
                            @if (field.type === 'textarea') {
                                <p-form-field [label]="labels.rowsProp">
                                    <p-input-number [fluid]="true" [min]="1" [ngModel]="field.props?.['rows'] ?? 3" (ngModelChange)="updateProp('rows', $event)" />
                                </p-form-field>
                            }
                            @if (field.type === 'rating') {
                                <p-form-field [label]="labels.starsProp">
                                    <p-input-number [fluid]="true" [min]="1" [max]="10" [ngModel]="field.props?.['stars'] ?? 5" (ngModelChange)="updateProp('stars', $event)" />
                                </p-form-field>
                            }
                            @if (field.type === 'otp') {
                                <p-form-field [label]="labels.lengthProp">
                                    <p-input-number [fluid]="true" [min]="1" [max]="12" [ngModel]="field.props?.['length'] ?? 6" (ngModelChange)="updateProp('length', $event)" />
                                </p-form-field>
                            }
                            @if (field.type === 'array') {
                                <p-form-field [label]="labels.itemLabelProp" [hint]="labels.itemLabelHint">
                                    <input pInputText [fluid]="true" [ngModel]="field.props?.['itemLabel'] ?? ''" (ngModelChange)="updateProp('itemLabel', $event || undefined)" />
                                </p-form-field>
                            }
                        </div>

                        @if (hasValidation(field)) {
                            <div role="heading" [attr.aria-level]="headingLevel() + 1" [class]="cx('propertyHeading')">{{ labels.validation }}</div>
                            <div [class]="cx('propertyGrid', { columns: true })">
                                @if (isText(field)) {
                                    <p-form-field [label]="labels.minLengthProp">
                                        <p-input-number [fluid]="true" [min]="0" [ngModel]="field.minLength ?? null" (ngModelChange)="updateField({ minLength: $event ?? undefined }, 'minLength')" />
                                    </p-form-field>
                                    <p-form-field [label]="labels.maxLengthProp">
                                        <p-input-number [fluid]="true" [min]="0" [ngModel]="field.maxLength ?? null" (ngModelChange)="updateField({ maxLength: $event ?? undefined }, 'maxLength')" />
                                    </p-form-field>
                                    <p-form-field [label]="labels.patternProp" class="p-formbuilder-wide">
                                        <input pInputText [fluid]="true" [ngModel]="field.pattern ?? ''" (ngModelChange)="updateField({ pattern: $event || undefined }, 'pattern')" spellcheck="false" />
                                    </p-form-field>
                                }
                                @if (isNumeric(field)) {
                                    <p-form-field [label]="labels.minimumProp">
                                        <p-input-number [fluid]="true" [ngModel]="field.minimum ?? null" (ngModelChange)="updateField({ minimum: $event ?? undefined }, 'minimum')" />
                                    </p-form-field>
                                    <p-form-field [label]="labels.maximumProp">
                                        <p-input-number [fluid]="true" [ngModel]="field.maximum ?? null" (ngModelChange)="updateField({ maximum: $event ?? undefined }, 'maximum')" />
                                    </p-form-field>
                                }
                                @if (field.type === 'date' || field.type === 'daterange') {
                                    <p-form-field [label]="labels.minimumProp" hint="YYYY-MM-DD">
                                        <input pInputText [fluid]="true" [ngModel]="field.minimum ?? ''" (ngModelChange)="updateField({ minimum: $event || undefined }, 'minimum')" />
                                    </p-form-field>
                                    <p-form-field [label]="labels.maximumProp" hint="YYYY-MM-DD">
                                        <input pInputText [fluid]="true" [ngModel]="field.maximum ?? ''" (ngModelChange)="updateField({ maximum: $event || undefined }, 'maximum')" />
                                    </p-form-field>
                                }
                                @if (isCounted(field)) {
                                    <p-form-field [label]="labels.minItemsProp">
                                        <p-input-number [fluid]="true" [min]="0" [ngModel]="field.minItems ?? null" (ngModelChange)="updateField({ minItems: $event ?? undefined }, 'minItems')" />
                                    </p-form-field>
                                    <p-form-field [label]="labels.maxItemsProp">
                                        <p-input-number [fluid]="true" [min]="0" [ngModel]="field.maxItems ?? null" (ngModelChange)="updateField({ maxItems: $event ?? undefined }, 'maxItems')" />
                                    </p-form-field>
                                }
                                @if (!isContainer(field)) {
                                    <p-form-field [label]="labels.equalsProp" class="p-formbuilder-wide">
                                        <p-select
                                            [options]="equalsOptions()"
                                            optionLabel="label"
                                            optionValue="value"
                                            [showClear]="true"
                                            [ngModel]="field.equals ?? null"
                                            (ngModelChange)="updateField({ equals: $event ?? undefined })"
                                            [fluid]="true"
                                            appendTo="body"
                                        />
                                    </p-form-field>
                                }
                                @if (validatorNames().length && !isContainer(field)) {
                                    <p-form-field [label]="labels.validatorsProp" class="p-formbuilder-wide">
                                        <p-multi-select [options]="validatorNames()" [ngModel]="validatorRefs(field)" (ngModelChange)="setValidators($event)" [fluid]="true" [filter]="false" appendTo="body" />
                                    </p-form-field>
                                }
                            </div>
                        }

                        @if (hasOptions(field)) {
                            <div role="heading" [attr.aria-level]="headingLevel() + 1" [class]="cx('propertyHeading')">{{ labels.options }}</div>
                            @if (loaderOf(field); as loader) {
                                <p [class]="cx('hint')">{{ loader }}</p>
                            } @else {
                                <ol [class]="cx('optionList')">
                                    @for (option of optionsOf(field); track $index; let index = $index) {
                                        <li [class]="cx('optionRow')">
                                            <input
                                                pInputText
                                                pSize="small"
                                                [ngModel]="option.label"
                                                (ngModelChange)="updateOption(index, { label: $event })"
                                                [attr.aria-label]="format(labels.optionLabel, index + 1)"
                                                [attr.data-p-option-label]="index"
                                            />
                                            <input pInputText pSize="small" [ngModel]="option.value" (ngModelChange)="updateOption(index, { value: $event })" [attr.aria-label]="format(labels.optionValue, index + 1)" spellcheck="false" />
                                            <p-button type="button" [ariaLabel]="format(labels.removeOption, index + 1)" [text]="true" size="small" severity="danger" [pt]="ptm('actionButton')" [unstyled]="unstyled()" (onClick)="removeOption(index)">
                                                <ng-template #icon><svg data-p-icon="trash" aria-hidden="true" /></ng-template>
                                            </p-button>
                                        </li>
                                    }
                                </ol>
                                <p-button type="button" [label]="labels.addOption" severity="secondary" [outlined]="true" size="small" [attr.data-p-add-option]="true" [pt]="ptm('actionButton')" [unstyled]="unstyled()" (onClick)="addOption()">
                                    <ng-template #icon><svg data-p-icon="plus" aria-hidden="true" /></ng-template>
                                </p-button>
                            }
                        }

                        <ng-container *ngTemplateOutlet="conditionsTemplate; context: { kinds: conditionKinds }" />
                    }
                }
                @case ('section') {
                    @let section = selectedSection();
                    @if (section) {
                        <div [class]="cx('propertyGrid')">
                            <p-form-field [label]="labels.titleProp">
                                <input pInputText [fluid]="true" [ngModel]="section.title ?? ''" (ngModelChange)="updateSection({ title: $event || undefined }, 'title')" data-p-prop="title" />
                            </p-form-field>
                            <p-form-field [label]="labels.descriptionProp">
                                <textarea pTextarea [fluid]="true" [rows]="2" [ngModel]="section.description ?? ''" (ngModelChange)="updateSection({ description: $event || undefined }, 'description')"></textarea>
                            </p-form-field>
                            <p-form-field [label]="labels.columnsProp">
                                <p-input-number [fluid]="true" [min]="1" [max]="4" [showButtons]="true" [ngModel]="section.columns ?? null" (ngModelChange)="updateSection({ columns: $event ?? undefined }, 'columns')" />
                            </p-form-field>
                        </div>
                        <ng-container *ngTemplateOutlet="conditionsTemplate; context: { kinds: ['visibleWhen'] }" />
                    }
                }
                @case ('step') {
                    @let step = selectedStep();
                    @if (step) {
                        <div [class]="cx('propertyGrid')">
                            <p-form-field [label]="labels.titleProp">
                                <input pInputText [fluid]="true" [ngModel]="step.title ?? ''" (ngModelChange)="updateStep({ title: $event }, 'title')" data-p-prop="title" />
                            </p-form-field>
                            <p-form-field [label]="labels.descriptionProp">
                                <textarea pTextarea [fluid]="true" [rows]="2" [ngModel]="step.description ?? ''" (ngModelChange)="updateStep({ description: $event || undefined }, 'description')"></textarea>
                            </p-form-field>
                        </div>
                    }
                }
                @default {
                    <div [class]="cx('propertyGrid')">
                        <p-form-field [label]="labels.titleProp">
                            <input pInputText [fluid]="true" [ngModel]="schema().title ?? ''" (ngModelChange)="updateForm({ title: $event || undefined }, 'title')" data-p-prop="title" />
                        </p-form-field>
                        <p-form-field [label]="labels.descriptionProp">
                            <textarea pTextarea [fluid]="true" [rows]="2" [ngModel]="schema().description ?? ''" (ngModelChange)="updateForm({ description: $event || undefined }, 'description')"></textarea>
                        </p-form-field>
                        <p-form-field [label]="labels.columnsProp">
                            <p-input-number [fluid]="true" [min]="1" [max]="4" [showButtons]="true" [ngModel]="schema().columns ?? 1" (ngModelChange)="updateForm({ columns: $event > 1 ? $event : undefined }, 'columns')" />
                        </p-form-field>
                        <p-form-field [label]="labels.submitLabelProp">
                            <input pInputText [fluid]="true" [ngModel]="schema().submitLabel ?? ''" (ngModelChange)="updateForm({ submitLabel: $event || undefined }, 'submitLabel')" />
                        </p-form-field>
                    </div>
                }
            }
        </ng-template>

        <ng-template #conditionsTemplate let-kinds="kinds">
            <div role="heading" [attr.aria-level]="headingLevel() + 1" [class]="cx('propertyHeading')">{{ mergedLabels().conditions }}</div>
            @if (kinds.length > 1) {
                <div [class]="cx('conditionSwitch')" role="group" [attr.aria-label]="mergedLabels().conditionKindLabel">
                    @for (kind of kinds; track kind) {
                        <p-button
                            type="button"
                            [label]="conditionLabel(kind)"
                            [ariaPressed]="conditionKind() === kind"
                            [outlined]="conditionKind() !== kind"
                            severity="secondary"
                            size="small"
                            [attr.data-p-condition]="kind"
                            [pt]="ptm('actionButton')"
                            [unstyled]="unstyled()"
                            (onClick)="conditionKind.set(kind)"
                        />
                    }
                </div>
            }
            @let kind = kinds.length > 1 ? conditionKind() : kinds[0];
            <p [class]="cx('hint')">{{ mergedLabels().conditionsHint }}</p>
            <p-filter-builder
                [fields]="conditionFields()"
                [ngModel]="conditionOf(kind)"
                (ngModelChange)="setCondition(kind, $event)"
                [maxDepth]="2"
                [ariaLabel]="conditionLabel(kind)"
                appendTo="body"
                size="small"
                [pt]="ptm('pcFilterBuilder')"
                [unstyled]="unstyled()"
            />
        </ng-template>
    `,
    providers: [FormBuilderStyle, { provide: PARENT_INSTANCE, useExisting: UIFormBuilder }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        '[attr.data-p]': 'dataP()',
        role: 'region',
        '[attr.aria-label]': 'ariaLabel() || mergedLabels().builderLabel',
        '(keydown)': 'onKeydown($event)'
    },
    hostDirectives: [Bind]
})
export class UIFormBuilder extends BaseComponent<FormBuilderPassThrough> {
    componentName = 'FormBuilder';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(FormBuilderStyle);

    private readonly translation = toSignal(this.config.translationObserver, { initialValue: this.config.translation });

    private resizeObserver?: ResizeObserver;

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));
        if (isPlatformBrowser(this.platformId)) {
            afterNextRender(() => {
                if (typeof ResizeObserver === 'undefined') return;
                this.resizeObserver = new ResizeObserver((entries) => {
                    const width = entries[0]?.contentRect.width ?? 0;
                    this.narrow.set(width > 0 && width < this.breakpoint());
                });
                this.resizeObserver.observe(this.el.nativeElement);
            });
        }
    }

    /******************** Inputs ********************/

    /**
     * The schema edited, bound two-way.
     * @group Props
     */
    readonly schema = model<FormSchema>({ version: FORM_SCHEMA_VERSION, fields: [] });
    /**
     * The view shown: the design canvas, the preview of the form, or the JSON of the schema.
     * @defaultValue 'design'
     * @group Props
     */
    readonly view = model<FormBuilderView>('design');
    /**
     * The field types that can be added; every built-in type when not set.
     * @group Props
     */
    readonly types = input<string[] | null | undefined>();
    /**
     * The items of the palette, for labels of your own or custom types; the built-in types by default. Filtered by `types`.
     * @group Props
     */
    readonly palette = input<FormBuilderPaletteItem[] | null | undefined>();
    /**
     * Names of the custom validators that the fields can use, registered with provideFormRendererValidators.
     * @group Props
     */
    readonly validatorNames = input<string[]>([]);
    /**
     * Custom validators given to the preview.
     * @group Props
     */
    readonly validators = input<Record<string, FormRendererValidatorFn> | null | undefined>();
    /**
     * Options loaders given to the preview.
     * @group Props
     */
    readonly loaders = input<Record<string, FormRendererLoaderFn> | null | undefined>();
    /**
     * Variant of the labels of the previews.
     * @group Props
     */
    readonly labelVariant = input<FormFieldVariant | undefined>();
    /**
     * Whether the preview view is offered.
     * @defaultValue true
     * @group Props
     */
    readonly showPreview = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the JSON view is offered.
     * @defaultValue true
     * @group Props
     */
    readonly showJson = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Width under which the palette, the canvas and the properties are shown one at a time, with a switch, in pixels.
     * @defaultValue 960
     * @group Props
     */
    readonly breakpoint = input<number, unknown>(960, { transform: (value: unknown) => numberAttribute(value, 960) });
    /**
     * Number of changes that can be undone.
     * @defaultValue 100
     * @group Props
     */
    readonly maxHistory = input<number, unknown>(100, { transform: (value: unknown) => Math.max(1, numberAttribute(value, 100)) });
    /**
     * Level of the headings of the panels.
     * @defaultValue 2
     * @group Props
     */
    readonly headingLevel = input<number, unknown>(2, { transform: (value: unknown) => Math.min(5, Math.max(1, numberAttribute(value, 2))) });
    /**
     * Accessible name of the builder.
     * @group Props
     */
    readonly ariaLabel = input<string | undefined>();
    /**
     * Texts of the component, merged with the translation (`formBuilder`) and the English defaults.
     * @group Props
     */
    readonly labels = input<Partial<FormBuilderLabels> | null | undefined>();

    /******************** Outputs ********************/

    /**
     * Callback to invoke when the selection changes.
     * @param {FormBuilderSelectionChangeEvent} event - Custom selection change event.
     * @group Emits
     */
    readonly onSelectionChange = output<FormBuilderSelectionChangeEvent>();
    /**
     * Callback to invoke when a schema is imported.
     * @param {FormBuilderImportEvent} event - Custom import event.
     * @group Emits
     */
    readonly onImport = output<FormBuilderImportEvent>();

    /******************** State ********************/

    readonly baseId = uuid('pn_id_');

    readonly paletteListId = this.baseId + '_palette_list';

    readonly narrow = signal(false);

    readonly pane = signal<Pane>('canvas');

    readonly selection = signal<FormBuilderSelection>({ kind: 'form' });

    readonly conditionKind = signal<ConditionKind>('visibleWhen');

    readonly conditionKinds: ConditionKind[] = ['visibleWhen', 'disabledWhen', 'requiredWhen'];

    readonly announcement = signal('');

    readonly importText = signal('');

    readonly importErrors = signal<string[] | null>(null);

    readonly previewValue = signal<FormRendererValue | null | undefined>(undefined);

    readonly previewSubmitted = signal<FormRendererValue | null>(null);

    private readonly past = signal<FormSchema[]>([]);

    private readonly future = signal<FormSchema[]>([]);

    private lastCoalesce: string | null = null;

    private lastCommit = 0;

    private announceToggle = false;

    private readonly previews = new WeakMap<FormSchemaField, FormSchema>();

    readonly noEnter = () => false;

    readonly mergedLabels = computed<FormBuilderLabels>(() => {
        const translated = (this.translation() as any)?.formBuilder ?? {};
        const own = this.labels() ?? {};
        return { ...FORMBUILDER_DEFAULT_LABELS, ...translated, ...own, types: { ...FORMBUILDER_DEFAULT_LABELS.types, ...(translated.types ?? {}), ...(own.types ?? {}) } };
    });

    /** The schema with steps and sections. */
    readonly doc = computed(() => formBuilderNormalize(this.schema()));

    readonly canUndo = computed(() => this.past().length > 0);

    readonly canRedo = computed(() => this.future().length > 0);

    readonly showSteps = computed(() => {
        const steps = this.doc().steps;
        return steps.length > 1 || !!steps[0]?.title || !!steps[0]?.description;
    });

    readonly viewOptions = computed(() => {
        const labels = this.mergedLabels();
        return [
            { label: labels.design, value: 'design' as FormBuilderView },
            ...(this.showPreview() ? [{ label: labels.preview, value: 'preview' as FormBuilderView }] : []),
            ...(this.showJson() ? [{ label: labels.json, value: 'json' as FormBuilderView }] : [])
        ];
    });

    readonly paneOptions = computed(() => {
        const labels = this.mergedLabels();
        return [
            { label: labels.palette, value: 'palette' as Pane },
            { label: labels.canvas, value: 'canvas' as Pane },
            { label: labels.properties, value: 'properties' as Pane }
        ];
    });

    readonly paletteItems = computed<FormBuilderPaletteItem[]>(() => {
        const allowed = this.types();
        const labels = this.mergedLabels();
        const items = this.palette() ?? FORMBUILDER_DEFAULT_PALETTE.map((item) => ({ ...item, label: labels.types[item.type] ?? item.label }));
        return allowed?.length ? items.filter((item) => allowed.includes(item.type)) : items;
    });

    readonly typeOptions = computed(() => {
        const labels = this.mergedLabels();
        const types = new Set<string>(this.paletteItems().map((item) => item.type));
        const current = this.selectedField()?.type;
        if (current) types.add(current);
        return [...types].map((type) => ({ label: this.paletteItems().find((item) => item.type === type)?.label ?? labels.types[type] ?? type, value: type }));
    });

    readonly addLabelPrefix = computed(() => this.mergedLabels().addFieldLabel.split('{0}')[0]);

    readonly selectedField = computed(() => (this.selection().kind === 'field' ? formBuilderField(this.doc(), this.selection().location) : null));

    readonly selectedSection = computed<FormSchemaSection | null>(() => {
        const selection = this.selection();
        return selection.kind === 'section' && selection.location ? (this.doc().steps[selection.location.step]?.sections[selection.location.section ?? 0] ?? null) : null;
    });

    readonly selectedStep = computed<FormSchemaStep | null>(() => {
        const selection = this.selection();
        return selection.kind === 'step' && selection.location ? (this.doc().steps[selection.location.step] ?? null) : null;
    });

    readonly propertiesTitle = computed(() => {
        const selection = this.selection();
        const labels = this.mergedLabels();
        if (selection.kind === 'field' && this.selectedField()) return `${labels.properties}: ${this.fieldName(this.selectedField()!)}`;
        if (selection.kind === 'section' && selection.location) return `${labels.properties}: ${this.sectionName(selection.location.step, selection.location.section ?? 0)}`;
        if (selection.kind === 'step' && selection.location) return `${labels.properties}: ${this.stepName(selection.location.step)}`;
        return labels.formSettings;
    });

    readonly keyDraft = linkedSignal(() => this.selectedField()?.key ?? '');

    readonly keyError = computed(() => {
        const location = this.selection().location;
        return this.selection().kind === 'field' && location ? formBuilderKeyError(this.doc(), location, this.keyDraft()) : null;
    });

    readonly keyErrorText = computed(() => {
        const error = this.keyError();
        const labels = this.mergedLabels();
        return error === 'taken' ? labels.keyTaken : error === 'invalid' ? labels.keyInvalid : error === 'required' ? labels.keyRequired : null;
    });

    /** The fields the conditions of the selection can test: every field but the selected one. */
    readonly conditionFields = computed(() => {
        const own = this.selectedField()?.key;
        return formSchemaConditionFields(this.schema()).filter((field) => field.name !== own);
    });

    readonly equalsOptions = computed(() => {
        const location = this.selection().location;
        const own = this.selectedField();
        if (!location || !own) return [];
        const siblings = formBuilderList(this.doc(), formBuilderParentList(location)) ?? [];
        const root = location.path!.length > 1 ? [] : this.doc().steps.flatMap((step) => step.sections.flatMap((section) => section.fields ?? []));
        const fields = [...(location.path!.length > 1 ? siblings : root)].filter((field) => field.key !== own.key && !formSchemaIsContainer(field.type));
        return fields.map((field) => ({ label: field.label ? `${field.label} (${field.key})` : field.key, value: field.key }));
    });

    readonly dataP = computed(() => this.cn({ narrow: this.narrow(), [this.view()]: true }));

    /******************** Template helpers ********************/

    format(text: string, ...values: unknown[]): string {
        return text.replace(/\{(\d+)\}/g, (match, index: string) => (values[Number(index)] !== undefined ? String(values[Number(index)]) : match));
    }

    typeLabel(type: string): string {
        return this.paletteItems().find((item) => item.type === type)?.label ?? this.mergedLabels().types[type] ?? type;
    }

    fieldName(field: FormSchemaField): string {
        return this.format(this.mergedLabels().fieldLabel, field.label || field.key, this.typeLabel(field.type));
    }

    stepName(index: number): string {
        const step = this.doc().steps[index];
        return this.format(this.mergedLabels().stepLabel, index + 1, step?.title || '').replace(/:\s*$/, '');
    }

    sectionName(step: number, index: number): string {
        const section = this.doc().steps[step]?.sections[index];
        return this.format(this.mergedLabels().sectionLabel, index + 1, section?.title || '').replace(/:\s*$/, '');
    }

    showSections(step: FormSchemaStep): boolean {
        return step.sections.length > 1 || !!step.sections[0]?.title || !!step.sections[0]?.description || this.showSteps();
    }

    listOf(step: number, section: number, path: number[]): FormBuilderListLocation {
        return { step, section, path };
    }

    listId(list: FormBuilderListLocation): string {
        return `${this.baseId}_list_${list.step}_${list.section}${list.path.length ? '_' + list.path.join('_') : ''}`;
    }

    listLabel(list: FormBuilderListLocation): string {
        if (list.path.length) {
            const container = formBuilderField(this.doc(), { step: list.step, section: list.section, path: list.path });
            return container ? container.label || container.key : '';
        }
        return this.showSections(this.doc().steps[list.step]) ? this.sectionName(list.step, list.section) : this.mergedLabels().canvas;
    }

    locationKey(location: FormBuilderLocation): string {
        return [location.step, location.section ?? '', ...(location.path ?? [])].join('.');
    }

    isSelected(kind: FormBuilderSelection['kind'], location: FormBuilderLocation): boolean {
        const selection = this.selection();
        return selection.kind === kind && !!selection.location && this.locationKey(selection.location) === this.locationKey(location);
    }

    isContainer(field: FormSchemaField): boolean {
        return formSchemaIsContainer(field.type);
    }

    previewOf(field: FormSchemaField): FormSchema {
        let schema = this.previews.get(field);
        if (!schema) {
            schema = { version: FORM_SCHEMA_VERSION, fields: [{ ...field, visibleWhen: undefined, disabledWhen: undefined, requiredWhen: undefined, equals: undefined, colSpan: undefined }] };
            this.previews.set(field, schema);
        }
        return schema;
    }

    hasPlaceholder(field: FormSchemaField): boolean {
        return PLACEHOLDER_TYPES.has(field.type);
    }

    isText(field: FormSchemaField): boolean {
        return TEXT_TYPES.has(field.type);
    }

    isNumeric(field: FormSchemaField): boolean {
        return NUMBER_TYPES.has(field.type);
    }

    isCounted(field: FormSchemaField): boolean {
        return COUNT_TYPES.has(field.type);
    }

    hasOptions(field: FormSchemaField): boolean {
        return formSchemaHasOptions(field.type);
    }

    hasValidation(field: FormSchemaField): boolean {
        return field.type !== 'group';
    }

    defaultEditor(field: FormSchemaField): 'text' | 'number' | 'boolean' | 'option' | null {
        if (field.type === 'text' || field.type === 'email' || field.type === 'textarea' || field.type === 'phone' || field.type === 'color' || field.type === 'date') return 'text';
        if (NUMBER_TYPES.has(field.type)) return 'number';
        if (field.type === 'checkbox' || field.type === 'toggle') return 'boolean';
        if (field.type === 'select' || field.type === 'radio') return 'option';
        return null;
    }

    private readonly optionCache = new WeakMap<FormSchemaField, FormSchemaOption[]>();

    optionsOf(field: FormSchemaField): FormSchemaOption[] {
        let options = this.optionCache.get(field);
        if (!options) {
            options = formSchemaOptions(field);
            this.optionCache.set(field, options);
        }
        return options;
    }

    loaderOf(field: FormSchemaField): string | null {
        return formSchemaOptionsSource(field)?.loader ?? null;
    }

    columnsOf(location: FormBuilderLocation): number {
        if (location.path && location.path.length > 1) {
            const container = formBuilderField(this.doc(), { ...location, path: location.path.slice(0, -1) });
            return Number(container?.props?.['columns'] ?? 1);
        }
        const section = this.doc().steps[location.step]?.sections[location.section ?? 0];
        return section?.columns ?? this.schema().columns ?? 1;
    }

    private readonly validatorCache = new WeakMap<FormSchemaField, string[]>();

    validatorRefs(field: FormSchemaField): string[] {
        let refs = this.validatorCache.get(field);
        if (!refs) {
            refs = (field.validators ?? []).map((ref) => (typeof ref === 'string' ? ref : ref.name));
            this.validatorCache.set(field, refs);
        }
        return refs;
    }

    conditionLabel(kind: ConditionKind): string {
        return this.mergedLabels()[kind];
    }

    /** The conditions of the selection, with stable references so the FilterBuilder is not rewritten at each check. */
    private readonly conditionValues = computed(() => {
        const selection = this.selection();
        const owner: any = selection.kind === 'field' ? this.selectedField() : selection.kind === 'section' ? this.selectedSection() : null;
        return {
            visibleWhen: (owner?.visibleWhen as FilterBuilderExpression | undefined) ?? filterBuilderEmpty(),
            disabledWhen: (owner?.disabledWhen as FilterBuilderExpression | undefined) ?? filterBuilderEmpty(),
            requiredWhen: (owner?.requiredWhen as FilterBuilderExpression | undefined) ?? filterBuilderEmpty()
        } as Record<ConditionKind, FilterBuilderExpression>;
    });

    conditionOf(kind: ConditionKind): FilterBuilderExpression {
        return this.conditionValues()[kind];
    }

    /******************** Selection ********************/

    /**
     * Selects a field, a section, a step or the form, whose settings the properties panel shows.
     * @group Method
     */
    select(selection: FormBuilderSelection) {
        this.selection.set(selection);
        const field = selection.kind === 'field' ? (formBuilderField(this.doc(), selection.location) ?? undefined) : undefined;
        this.onSelectionChange.emit({ selection, ...(field ? { field } : {}) });
    }

    setView(view: FormBuilderView) {
        this.view.set(view);
        if (view === 'json') {
            this.importText.set('');
            this.importErrors.set(null);
        }
    }

    /******************** Changes ********************/

    private commit(next: FormSchema, options: { coalesce?: string; selection?: FormBuilderSelection; announce?: string; focus?: string } = {}) {
        const current = this.schema();
        const compact = formBuilderCompact(next);
        if (JSON.stringify(compact) === JSON.stringify(current)) {
            // a control that writes back the value it was given changes nothing
            if (options.selection) this.select(options.selection);
            return;
        }
        const now = Date.now();
        const coalesce = !!options.coalesce && options.coalesce === this.lastCoalesce && now - this.lastCommit < 1500;
        if (!coalesce) {
            this.past.update((past) => [...past, current].slice(-this.maxHistory()));
        }
        this.future.set([]);
        this.lastCoalesce = options.coalesce ?? null;
        this.lastCommit = now;
        this.schema.set(compact);
        if (options.selection) this.select(options.selection);
        if (options.announce) this.announce(options.announce);
        if (options.focus) this.focusLater(options.focus);
    }

    /**
     * Undoes the last change.
     * @group Method
     */
    undo() {
        const past = this.past();
        if (!past.length) return;
        this.future.update((future) => [this.schema(), ...future]);
        this.past.set(past.slice(0, -1));
        this.schema.set(past[past.length - 1]);
        this.lastCoalesce = null;
        this.keepSelection();
        this.announce(this.mergedLabels().undoneMessage);
    }

    /**
     * Redoes the last change undone.
     * @group Method
     */
    redo() {
        const future = this.future();
        if (!future.length) return;
        this.past.update((past) => [...past, this.schema()]);
        this.future.set(future.slice(1));
        this.schema.set(future[0]);
        this.lastCoalesce = null;
        this.keepSelection();
        this.announce(this.mergedLabels().redoneMessage);
    }

    /** Selects the form when the element selected no longer exists. */
    private keepSelection() {
        const selection = this.selection();
        const doc = this.doc();
        const exists =
            selection.kind === 'form' ||
            (selection.kind === 'field' && !!formBuilderField(doc, selection.location)) ||
            (selection.kind === 'section' && !!doc.steps[selection.location!.step]?.sections[selection.location!.section ?? 0]) ||
            (selection.kind === 'step' && !!doc.steps[selection.location!.step]);
        if (!exists) this.select({ kind: 'form' });
    }

    /** The list a new field goes to, and its index: after the selected field, inside a selected container, at the end of the selected section or step. */
    private insertionPoint(): { list: FormBuilderListLocation; index: number } {
        const selection = this.selection();
        const doc = this.doc();
        if (selection.kind === 'field' && selection.location?.path) {
            const field = formBuilderField(doc, selection.location);
            if (field && formSchemaIsContainer(field.type)) {
                const list = { step: selection.location.step, section: selection.location.section ?? 0, path: selection.location.path };
                return { list, index: field.fields?.length ?? 0 };
            }
            return { list: formBuilderParentList(selection.location), index: selection.location.path[selection.location.path.length - 1] + 1 };
        }
        const step = selection.location?.step ?? 0;
        const sections = doc.steps[step]?.sections ?? [];
        const section = selection.kind === 'section' ? (selection.location?.section ?? 0) : Math.max(0, sections.length - 1);
        return { list: { step, section, path: [] }, index: sections[section]?.fields?.length ?? 0 };
    }

    /**
     * Adds a field of a palette item, or of a type, after the selection or at a location; the new field is selected.
     * @group Method
     */
    addField(item: FormBuilderPaletteItem | string, list?: FormBuilderListLocation, index?: number) {
        const paletteItem = typeof item === 'string' ? (this.paletteItems().find((entry) => entry.type === item) ?? { type: item, label: this.typeLabel(item) }) : item;
        const point = list ? { list, index: index ?? formBuilderList(this.doc(), list)?.length ?? 0 } : this.insertionPoint();
        const doc = this.doc();
        const field = formBuilderCreateField(doc, point.list, paletteItem);
        const length = formBuilderList(doc, point.list)?.length ?? 0;
        const at = Math.max(0, Math.min(point.index, length));
        const location: FormBuilderLocation = { step: point.list.step, section: point.list.section, path: [...point.list.path, at] };
        this.commit(formBuilderInsert(doc, point.list, at, field), {
            selection: { kind: 'field', location },
            announce: this.format(this.mergedLabels().fieldAddedMessage, this.fieldName(field)),
            focus: 'field:' + this.locationKey(location)
        });
    }

    addFromPalette(item: FormBuilderPaletteItem) {
        this.addField(item);
        if (this.narrow()) this.pane.set('canvas');
    }

    /**
     * Removes the field at a location; the selection and the focus move to the next field.
     * @group Method
     */
    removeField(location: FormBuilderLocation) {
        const doc = this.doc();
        const field = formBuilderField(doc, location);
        if (!field) return;
        const next = formBuilderRemove(doc, location);
        const list = formBuilderParentList(location);
        const remaining = formBuilderList(next, list)?.length ?? 0;
        const index = location.path![location.path!.length - 1];
        let selection: FormBuilderSelection = { kind: 'form' };
        let focus = 'palette';
        if (remaining > 0) {
            const target = { ...location, path: [...list.path, Math.min(index, remaining - 1)] };
            selection = { kind: 'field', location: target };
            focus = 'field:' + this.locationKey(target);
        } else if (list.path.length) {
            const parent = { ...location, path: list.path };
            selection = { kind: 'field', location: parent };
            focus = 'field:' + this.locationKey(parent);
        }
        this.commit(next, { selection, announce: this.format(this.mergedLabels().fieldRemovedMessage, this.fieldName(field)), focus });
    }

    /**
     * Moves the field at a location up or down in its list.
     * @group Method
     */
    moveBy(location: FormBuilderLocation, delta: number) {
        const list = formBuilderParentList(location);
        const index = location.path![location.path!.length - 1];
        const length = formBuilderList(this.doc(), list)?.length ?? 0;
        const target = index + delta;
        if (target < 0 || target >= length) return;
        this.moveField(location, list, target);
    }

    /**
     * Moves the field at a location to a list at an index.
     * @group Method
     */
    moveField(from: FormBuilderLocation, list: FormBuilderListLocation, index: number) {
        const field = formBuilderField(this.doc(), from);
        const result = formBuilderMove(this.doc(), from, list, index);
        if (!field || !result) return;
        const position = result.location.path![result.location.path!.length - 1] + 1;
        this.commit(result.schema, {
            selection: { kind: 'field', location: result.location },
            announce: this.format(this.mergedLabels().movedMessage, this.fieldName(field), position),
            focus: 'field:' + this.locationKey(result.location)
        });
    }

    /**
     * Duplicates the field at a location, after it.
     * @group Method
     */
    duplicate(location: FormBuilderLocation) {
        const result = formBuilderDuplicate(this.doc(), location);
        if (!result) return;
        const field = formBuilderField(result.schema, result.location)!;
        this.commit(result.schema, { selection: { kind: 'field', location: result.location }, announce: this.format(this.mergedLabels().fieldAddedMessage, this.fieldName(field)), focus: 'field:' + this.locationKey(result.location) });
    }

    onDrop(event: CdkDragDrop<FormBuilderListLocation, any, any>) {
        const list = event.container.data;
        if (!list) return;
        if (event.previousContainer.id === this.paletteListId) {
            this.addField(event.item.data as FormBuilderPaletteItem, list, event.currentIndex);
            return;
        }
        const from = event.item.data as FormBuilderLocation;
        if (event.previousContainer === event.container && event.previousIndex === event.currentIndex) return;
        this.moveField(from, list, event.currentIndex);
    }

    onFieldKeydown(event: KeyboardEvent, location: FormBuilderLocation) {
        if (event.altKey && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) {
            event.preventDefault();
            this.moveBy(location, event.key === 'ArrowUp' ? -1 : 1);
        } else if (event.key === 'Delete') {
            event.preventDefault();
            this.removeField(location);
        }
    }

    onKeydown(event: KeyboardEvent) {
        const target = event.target as HTMLElement | null;
        const editing = !!target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
        if (editing || !(event.ctrlKey || event.metaKey)) return;
        const key = event.key.toLowerCase();
        if (key === 'z' && !event.shiftKey) {
            event.preventDefault();
            this.undo();
        } else if ((key === 'z' && event.shiftKey) || key === 'y') {
            event.preventDefault();
            this.redo();
        }
    }

    /******************** Properties ********************/

    updateField(patch: Partial<FormSchemaField>, coalesce?: string) {
        const location = this.selection().location;
        if (this.selection().kind !== 'field' || !location) return;
        this.commit(formBuilderUpdate(this.doc(), location, patch), { coalesce: coalesce ? `field:${this.locationKey(location)}:${coalesce}` : undefined });
    }

    updateProp(name: string, value: unknown) {
        const field = this.selectedField();
        if (!field) return;
        const props: Record<string, any> = { ...(field.props ?? {}) };
        if (value === undefined || value === null || value === '') delete props[name];
        else props[name] = value;
        this.updateField({ props: Object.keys(props).length ? props : undefined }, 'props:' + name);
    }

    onKeyInput(key: string) {
        this.keyDraft.set(key);
        const location = this.selection().location;
        const field = this.selectedField();
        if (!location || !field || this.keyError() || key === field.key) return;
        const renamed = formBuilderUpdate(this.doc(), location, { key });
        const next = location.path!.length === 1 ? formBuilderRenameReferences(renamed, field.key, key) : renamed;
        this.commit(next, { coalesce: `field:${this.locationKey(location)}:key` });
    }

    changeType(type: string) {
        const location = this.selection().location;
        const field = this.selectedField();
        if (!location || !field || field.type === type) return;
        const changed = formBuilderChangeType(field, type);
        const list = formBuilderParentList(location);
        const index = location.path![location.path!.length - 1];
        const next = formBuilderInsert(formBuilderRemove(this.doc(), location), list, index, changed);
        this.commit(next);
    }

    setValidators(names: string[]) {
        const field = this.selectedField();
        if (!field) return;
        const existing = field.validators ?? [];
        const validators = (names ?? []).map((name) => existing.find((ref) => (typeof ref === 'string' ? ref : ref.name) === name) ?? name);
        this.updateField({ validators: validators.length ? validators : undefined });
    }

    updateOption(index: number, patch: Partial<FormSchemaOption>) {
        const field = this.selectedField();
        if (!field) return;
        const options = this.optionsOf(field).map((option, position) => (position === index ? { ...option, ...patch } : option));
        this.updateField({ options }, `option:${index}:${Object.keys(patch)[0]}`);
    }

    addOption() {
        const field = this.selectedField();
        if (!field) return;
        const options = this.optionsOf(field);
        const number = options.length + 1;
        this.updateField({ options: [...options, { label: `Option ${number}`, value: `option${number}` }] });
        this.focusLater(`option:${options.length}`);
    }

    removeOption(index: number) {
        const field = this.selectedField();
        if (!field) return;
        this.updateField({ options: this.optionsOf(field).filter((_, position) => position !== index) });
        this.focusLater('add-option');
    }

    setCondition(kind: ConditionKind, value: FilterBuilderExpression | null) {
        const selection = this.selection();
        const condition = value && value.filters?.length ? value : undefined;
        if (selection.kind === 'field') this.updateField({ [kind]: condition } as Partial<FormSchemaField>, 'condition:' + kind);
        else if (selection.kind === 'section') this.updateSection({ visibleWhen: condition }, 'condition');
    }

    updateSection(patch: Partial<FormSchemaSection>, coalesce?: string) {
        const location = this.selection().location;
        if (this.selection().kind !== 'section' || !location) return;
        this.commit(formBuilderUpdateSection(this.doc(), location.step, location.section ?? 0, patch), { coalesce: coalesce ? `section:${this.locationKey(location)}:${coalesce}` : undefined });
    }

    updateStep(patch: Partial<FormSchemaStep>, coalesce?: string) {
        const location = this.selection().location;
        if (this.selection().kind !== 'step' || !location) return;
        this.commit(formBuilderUpdateStep(this.doc(), location.step, patch), { coalesce: coalesce ? `step:${location.step}:${coalesce}` : undefined });
    }

    updateForm(patch: Partial<FormSchema>, coalesce?: string) {
        const next: FormSchema = { ...this.doc(), ...patch };
        for (const key of Object.keys(patch) as (keyof FormSchema)[]) {
            if (patch[key] === undefined) delete next[key];
        }
        this.commit(next, { coalesce: coalesce ? `form:${coalesce}` : undefined });
    }

    /******************** Sections and steps ********************/

    private uniqueId(prefix: string): string {
        const used = new Set(this.doc().steps.flatMap((step) => [step.id, ...step.sections.map((section) => section.id)]));
        let index = 1;
        while (used.has(`${prefix}-${index}`)) index++;
        return `${prefix}-${index}`;
    }

    /**
     * Adds a section at the end of the selected step, or of the first one.
     * @group Method
     */
    addSection() {
        const doc = this.doc();
        const step = this.selection().location?.step ?? 0;
        const sections = doc.steps[step].sections;
        const titled = sections.map((section, index) => (section.title ? section : { ...section, title: this.format(this.mergedLabels().newSection, index + 1) }));
        const section: FormSchemaSection = { id: this.uniqueId('section'), title: this.format(this.mergedLabels().newSection, sections.length + 1), fields: [] };
        const next = { ...doc, steps: doc.steps.map((item, index) => (index === step ? { ...item, sections: [...titled, section] } : item)) };
        const location = { step, section: sections.length };
        this.commit(next, { selection: { kind: 'section', location }, announce: this.format(this.mergedLabels().addedMessage, section.title), focus: 'section:' + this.locationKey(location) });
    }

    /**
     * Adds a step at the end; a form without steps gets its first one.
     * @group Method
     */
    addStep() {
        const doc = this.doc();
        const steps = doc.steps.map((step, index) => (step.title ? step : { ...step, title: this.format(this.mergedLabels().newStep, index + 1) }));
        const title = this.format(this.mergedLabels().newStep, steps.length + 1);
        const step: FormSchemaStep = { id: this.uniqueId('step'), title, sections: [{ id: this.uniqueId('section'), fields: [] }] };
        const location = { step: steps.length };
        this.commit({ ...doc, steps: [...steps, step] }, { selection: { kind: 'step', location }, announce: this.format(this.mergedLabels().addedMessage, title), focus: 'step:' + this.locationKey(location) });
    }

    removeSection(step: number, index: number) {
        const doc = this.doc();
        const sections = doc.steps[step]?.sections ?? [];
        if (sections.length < 2) return;
        const name = this.sectionName(step, index);
        const next = { ...doc, steps: doc.steps.map((item, position) => (position === step ? { ...item, sections: item.sections.filter((_, at) => at !== index) } : item)) };
        const location = { step, section: Math.min(index, sections.length - 2) };
        this.commit(next, { selection: { kind: 'section', location }, announce: this.format(this.mergedLabels().removedMessage, name), focus: 'section:' + this.locationKey(location) });
    }

    removeStep(index: number) {
        const doc = this.doc();
        if (doc.steps.length < 2) return;
        const name = this.stepName(index);
        const location = { step: Math.min(index, doc.steps.length - 2) };
        this.commit({ ...doc, steps: doc.steps.filter((_, position) => position !== index) }, { selection: { kind: 'step', location }, announce: this.format(this.mergedLabels().removedMessage, name), focus: 'step:' + this.locationKey(location) });
    }

    moveSection(step: number, index: number, delta: number) {
        const doc = this.doc();
        const sections = doc.steps[step]?.sections ?? [];
        const target = index + delta;
        if (target < 0 || target >= sections.length) return;
        const name = this.sectionName(step, index);
        const next = { ...doc, steps: doc.steps.map((item, position) => (position === step ? { ...item, sections: formBuilderReorder(item.sections, index, target) } : item)) };
        const location = { step, section: target };
        this.commit(next, { selection: { kind: 'section', location }, announce: this.format(this.mergedLabels().movedMessage, name, target + 1), focus: 'section:' + this.locationKey(location) });
    }

    moveStep(index: number, delta: number) {
        const doc = this.doc();
        const target = index + delta;
        if (target < 0 || target >= doc.steps.length) return;
        const name = this.stepName(index);
        const location = { step: target };
        this.commit({ ...doc, steps: formBuilderReorder(doc.steps, index, target) }, { selection: { kind: 'step', location }, announce: this.format(this.mergedLabels().movedMessage, name, target + 1), focus: 'step:' + this.locationKey(location) });
    }

    /******************** JSON ********************/

    /**
     * The schema as formatted JSON.
     * @group Method
     */
    exportSchema(): string {
        return JSON.stringify(this.schema(), null, 2);
    }

    copyJson() {
        if (!isPlatformBrowser(this.platformId)) return;
        navigator.clipboard?.writeText(this.exportSchema()).then(
            () => this.announce(this.mergedLabels().copiedMessage),
            () => {}
        );
    }

    exportJson() {
        if (!isPlatformBrowser(this.platformId)) return;
        const blob = new Blob([this.exportSchema()], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = this.document.createElement('a');
        link.href = url;
        link.download = (this.schema().title || 'form').replace(/[^\w-]+/g, '-').toLowerCase() + '.json';
        link.click();
        setTimeout(() => URL.revokeObjectURL(url));
    }

    applyImport() {
        const result = this.importSchema(this.importText());
        if (result === true) this.importText.set('');
    }

    /**
     * Replaces the schema by a JSON text or an object, when it is a valid schema; the change can be undone.
     * @returns `true`, or the problems found.
     * @group Method
     */
    importSchema(source: string | FormSchema): true | string[] {
        let value: unknown = source;
        if (typeof source === 'string') {
            try {
                value = JSON.parse(source);
            } catch {
                const errors = [this.mergedLabels().importInvalidJson];
                this.importErrors.set(errors);
                return errors;
            }
        }
        const problems = formSchemaValidate(value).map((problem) => (problem.path ? `${problem.path}: ${problem.message}` : problem.message));
        if (problems.length) {
            this.importErrors.set([this.mergedLabels().importProblems + ':', ...problems]);
            return problems;
        }
        this.importErrors.set(null);
        this.commit(formBuilderNormalize(value as FormSchema), { selection: { kind: 'form' }, announce: this.mergedLabels().importedMessage });
        this.onImport.emit({ schema: this.schema() });
        return true;
    }

    /******************** Focus and announcements ********************/

    private focusLater(target: string) {
        if (!isPlatformBrowser(this.platformId)) return;
        afterNextRender(
            () => {
                const host = this.el.nativeElement as HTMLElement;
                let element: HTMLElement | null = null;
                if (target === 'palette') element = host.querySelector<HTMLElement>('[data-p-palette]');
                else if (target === 'add-option') element = host.querySelector<HTMLElement>('[data-p-add-option] button');
                else if (target.startsWith('option:')) element = host.querySelector<HTMLElement>(`[data-p-option-label="${target.slice(7)}"]`);
                else element = host.querySelector<HTMLElement>(`[data-p-select="${CSS.escape(target)}"]`);
                element?.focus();
            },
            { injector: this.injector }
        );
    }

    private announce(text: string) {
        this.announceToggle = !this.announceToggle;
        this.announcement.set(text + (this.announceToggle ? '' : ' '));
    }

    onDestroy() {
        this.resizeObserver?.disconnect();
    }
}

@NgModule({
    imports: [UIFormBuilder, SharedModule],
    exports: [UIFormBuilder, SharedModule]
})
export class FormBuilderModule {}
