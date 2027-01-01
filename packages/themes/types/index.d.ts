/**
 *
 * @module themes
 *
 */
import type { StyleOptions, ThemeOptions } from '@exhaustive-ui/styled';

import type { AccordionDesignTokens } from './accordion';
import type { AnimatedNumberDesignTokens } from './animatednumber';
import type { AutoCompleteDesignTokens } from './autocomplete';
import type { AvatarDesignTokens } from './avatar';
import type { BadgeDesignTokens } from './badge';
import type { BarcodeDesignTokens } from './barcode';
import type { BlockUIDesignTokens } from './blockui';
import type { BreadcrumbDesignTokens } from './breadcrumb';
import type { ButtonDesignTokens } from './button';
import type { CalendarHeatmapDesignTokens } from './calendarheatmap';
import type { CardDesignTokens } from './card';
import type { CarouselDesignTokens } from './carousel';
import type { CascadeSelectDesignTokens } from './cascadeselect';
import type { ChatDesignTokens } from './chat';
import type { CheckboxDesignTokens } from './checkbox';
import type { ChipDesignTokens } from './chip';
import type { CodeEditorDesignTokens } from './codeeditor';
import type { ColorPickerDesignTokens } from './colorpicker';
import type { CommandPaletteDesignTokens } from './commandpalette';
import type { ConfirmDialogDesignTokens } from './confirmdialog';
import type { ConfirmPopupDesignTokens } from './confirmpopup';
import type { ContextMenuDesignTokens } from './contextmenu';
import type { CookieConsentDesignTokens } from './cookieconsent';
import type { CopyButtonDesignTokens } from './copybutton';
import type { DashboardGridDesignTokens } from './dashboardgrid';
import type { DataTableDesignTokens } from './datatable';
import type { DataViewDesignTokens } from './dataview';
import type { DatePickerDesignTokens } from './datepicker';
import type { DiagramDesignTokens } from './diagram';
import type { DateRangePickerDesignTokens } from './daterangepicker';
import type { DialogDesignTokens } from './dialog';
import type { DiffViewerDesignTokens } from './diffviewer';
import type { DividerDesignTokens } from './divider';
import type { DockDesignTokens } from './dock';
import type { DockLayoutDesignTokens } from './docklayout';
import type { DrawerDesignTokens } from './drawer';
import type { EditorDesignTokens } from './editor';
import type { EmojiPickerDesignTokens } from './emojipicker';
import type { FieldsetDesignTokens } from './fieldset';
import type { FileInputDesignTokens } from './fileinput';
import type { FileManagerDesignTokens } from './filemanager';
import type { FileUploadDesignTokens } from './fileupload';
import type { FilterBuilderDesignTokens } from './filterbuilder';
import type { FloatLabelDesignTokens } from './floatlabel';
import type { FormBuilderDesignTokens } from './formbuilder';
import type { FormFieldDesignTokens } from './formfield';
import type { FormRendererDesignTokens } from './formrenderer';
import type { GalleriaDesignTokens } from './galleria';
import type { GanttDesignTokens } from './gantt';
import type { GaugeDesignTokens } from './gauge';
import type { HeatmapDesignTokens } from './heatmap';
import type { IconFieldDesignTokens } from './iconfield';
import type { IftaLabelDesignTokens } from './iftalabel';
import type { ImageDesignTokens } from './image';
import type { ImageCompareDesignTokens } from './imagecompare';
import type { ImageCropperDesignTokens } from './imagecropper';
import type { ImageEditorDesignTokens } from './imageeditor';
import type { InlineAIAssistDesignTokens } from './inlineaiassist';
import type { InlineMessageDesignTokens } from './inlinemessage';
import type { InplaceDesignTokens } from './inplace';
import type { InputChipsDesignTokens } from './inputchips';
import type { InputGroupDesignTokens } from './inputgroup';
import type { InputNumberDesignTokens } from './inputnumber';
import type { InputOtpDesignTokens } from './inputotp';
import type { InputTextDesignTokens } from './inputtext';
import type { JsonViewerDesignTokens } from './jsonviewer';
import type { KanbanDesignTokens } from './kanban';
import type { KnobDesignTokens } from './knob';
import type { ListboxDesignTokens } from './listbox';
import type { MapDesignTokens } from './map';
import type { MarkdownDesignTokens } from './markdown';
import type { MediaPlayerDesignTokens } from './mediaplayer';
import type { MegaMenuDesignTokens } from './megamenu';
import type { MentionDesignTokens } from './mention';
import type { MenuDesignTokens } from './menu';
import type { MenubarDesignTokens } from './menubar';
import type { MessageDesignTokens } from './message';
import type { MeterGroupDesignTokens } from './metergroup';
import type { MultiSelectDesignTokens } from './multiselect';
import type { OrderListDesignTokens } from './orderlist';
import type { OrganizationChartDesignTokens } from './organizationchart';
import type { OverlayBadgeDesignTokens } from './overlaybadge';
import type { PaginatorDesignTokens } from './paginator';
import type { PdfViewerDesignTokens } from './pdfviewer';
import type { PanelDesignTokens } from './panel';
import type { PanelMenuDesignTokens } from './panelmenu';
import type { PasswordDesignTokens } from './password';
import type { PhoneInputDesignTokens } from './phoneinput';
import type { PickListDesignTokens } from './picklist';
import type { PivotGridDesignTokens } from './pivotgrid';
import type { PopoverDesignTokens } from './popover';
import type { ProgressBarDesignTokens } from './progressbar';
import type { ProgressCircleDesignTokens } from './progresscircle';
import type { ProgressSpinnerDesignTokens } from './progressspinner';
import type { QRCodeDesignTokens } from './qrcode';
import type { RadioButtonDesignTokens } from './radiobutton';
import type { RatingDesignTokens } from './rating';
import type { RichTextEditorDesignTokens } from './richtexteditor';
import type { RippleDesignTokens } from './ripple';
import type { SchedulerDesignTokens } from './scheduler';
import type { ScrollPanelDesignTokens } from './scrollpanel';
import type { SelectDesignTokens } from './select';
import type { SelectButtonDesignTokens } from './selectbutton';
import type { SignaturePadDesignTokens } from './signaturepad';
import type { SkeletonDesignTokens } from './skeleton';
import type { SliderDesignTokens } from './slider';
import type { SmartPasteButtonDesignTokens } from './smartpastebutton';
import type { SmartTextareaDesignTokens } from './smarttextarea';
import type { SparklineDesignTokens } from './sparkline';
import type { SpreadsheetDesignTokens } from './spreadsheet';
import type { SpeedDialDesignTokens } from './speeddial';
import type { SpeechToTextButtonDesignTokens } from './speechtotextbutton';
import type { SplitButtonDesignTokens } from './splitbutton';
import type { SplitterDesignTokens } from './splitter';
import type { StampDesignerDesignTokens } from './stampdesigner';
import type { StepperDesignTokens } from './stepper';
import type { StepsDesignTokens } from './steps';
import type { TabmenuDesignTokens } from './tabmenu';
import type { TabsDesignTokens } from './tabs';
import type { TabViewDesignTokens } from './tabview';
import type { TagDesignTokens } from './tag';
import type { TerminalDesignTokens } from './terminal';
import type { TextareaDesignTokens } from './textarea';
import type { TieredMenuDesignTokens } from './tieredmenu';
import type { TimelineDesignTokens } from './timeline';
import type { ToastDesignTokens } from './toast';
import type { ToggleButtonDesignTokens } from './togglebutton';
import type { ToggleSwitchDesignTokens } from './toggleswitch';
import type { ToolbarDesignTokens } from './toolbar';
import type { TooltipDesignTokens } from './tooltip';
import type { TourDesignTokens } from './tour';
import type { TreeDesignTokens } from './tree';
import type { TreemapDesignTokens } from './treemap';
import type { TreeSelectDesignTokens } from './treeselect';
import type { TreeTableDesignTokens } from './treetable';
import type { VirtualScrollerDesignTokens } from './virtualscroller';

export interface ColorScheme<T> {
    light?: Omit<T, 'colorScheme' | 'extend' | 'css'>;
    dark?: Omit<T, 'colorScheme' | 'extend' | 'css'>;
}

export interface ColorSchemeDesignToken<T> {
    colorScheme?: ColorScheme<T>;
}

export declare type ExtendedCSS = string | ((options: StyleOptions) => string) | undefined;
export declare type ExtendedTokens = Record<string, object | string | number>;

export interface DesignTokens<T> extends ColorSchemeDesignToken<T> {
    css?: ExtendedCSS;
    extend?: ExtendedTokens;
}

export declare type RequiredDesignTokens<T, C = never> = {
    [K in keyof Omit<T, keyof DesignTokens<T>>]-?: DeepRequired<T[K]>;
} & DesignTokens<T> &
    (C extends never ? object : ColorSchemeDesignToken<C>);

// @todo: Remove this when the types are fixed in the styled package. Use `ColorScale` from `@exhaustive-ui/styled` instead.
export interface PaletteDesignToken {
    0?: string;
    50?: string;
    100?: string;
    200?: string;
    300?: string;
    400?: string;
    500?: string;
    600?: string;
    700?: string;
    800?: string;
    900?: string;
    950?: string;
}

export interface ComponentsDesignTokens {
    accordion?: AccordionDesignTokens;
    animatednumber?: AnimatedNumberDesignTokens;
    autocomplete?: AutoCompleteDesignTokens;
    avatar?: AvatarDesignTokens;
    badge?: BadgeDesignTokens;
    barcode?: BarcodeDesignTokens;
    blockui?: BlockUIDesignTokens;
    breadcrumb?: BreadcrumbDesignTokens;
    button?: ButtonDesignTokens;
    calendarheatmap?: CalendarHeatmapDesignTokens;
    card?: CardDesignTokens;
    carousel?: CarouselDesignTokens;
    cascadeselect?: CascadeSelectDesignTokens;
    chat?: ChatDesignTokens;
    checkbox?: CheckboxDesignTokens;
    chip?: ChipDesignTokens;
    codeeditor?: CodeEditorDesignTokens;
    colorpicker?: ColorPickerDesignTokens;
    commandpalette?: CommandPaletteDesignTokens;
    confirmdialog?: ConfirmDialogDesignTokens;
    confirmpopup?: ConfirmPopupDesignTokens;
    contextmenu?: ContextMenuDesignTokens;
    cookieconsent?: CookieConsentDesignTokens;
    copybutton?: CopyButtonDesignTokens;
    dashboardgrid?: DashboardGridDesignTokens;
    datatable?: DataTableDesignTokens;
    dataview?: DataViewDesignTokens;
    datepicker?: DatePickerDesignTokens;
    diagram?: DiagramDesignTokens;
    daterangepicker?: DateRangePickerDesignTokens;
    dialog?: DialogDesignTokens;
    diffviewer?: DiffViewerDesignTokens;
    divider?: DividerDesignTokens;
    dock?: DockDesignTokens;
    docklayout?: DockLayoutDesignTokens;
    drawer?: DrawerDesignTokens;
    editor?: EditorDesignTokens;
    emojipicker?: EmojiPickerDesignTokens;
    fieldset?: FieldsetDesignTokens;
    fileinput?: FileInputDesignTokens;
    filemanager?: FileManagerDesignTokens;
    fileupload?: FileUploadDesignTokens;
    filterbuilder?: FilterBuilderDesignTokens;
    floatlabel?: FloatLabelDesignTokens;
    formbuilder?: FormBuilderDesignTokens;
    formfield?: FormFieldDesignTokens;
    formrenderer?: FormRendererDesignTokens;
    galleria?: GalleriaDesignTokens;
    gantt?: GanttDesignTokens;
    gauge?: GaugeDesignTokens;
    heatmap?: HeatmapDesignTokens;
    iconfield?: IconFieldDesignTokens;
    iftalabel?: IftaLabelDesignTokens;
    image?: ImageDesignTokens;
    imagecompare?: ImageCompareDesignTokens;
    imagecropper?: ImageCropperDesignTokens;
    imageeditor?: ImageEditorDesignTokens;
    inlineaiassist?: InlineAIAssistDesignTokens;
    inlinemessage?: InlineMessageDesignTokens;
    inplace?: InplaceDesignTokens;
    inputchips?: InputChipsDesignTokens;
    inputgroup?: InputGroupDesignTokens;
    inputnumber?: InputNumberDesignTokens;
    inputotp?: InputOtpDesignTokens;
    inputtext?: InputTextDesignTokens;
    jsonviewer?: JsonViewerDesignTokens;
    kanban?: KanbanDesignTokens;
    knob?: KnobDesignTokens;
    listbox?: ListboxDesignTokens;
    map?: MapDesignTokens;
    markdown?: MarkdownDesignTokens;
    mediaplayer?: MediaPlayerDesignTokens;
    megamenu?: MegaMenuDesignTokens;
    mention?: MentionDesignTokens;
    menu?: MenuDesignTokens;
    menubar?: MenubarDesignTokens;
    message?: MessageDesignTokens;
    metergroup?: MeterGroupDesignTokens;
    multiselect?: MultiSelectDesignTokens;
    orderlist?: OrderListDesignTokens;
    organizationchart?: OrganizationChartDesignTokens;
    overlaybadge?: OverlayBadgeDesignTokens;
    paginator?: PaginatorDesignTokens;
    pdfviewer?: PdfViewerDesignTokens;
    panel?: PanelDesignTokens;
    panelmenu?: PanelMenuDesignTokens;
    password?: PasswordDesignTokens;
    phoneinput?: PhoneInputDesignTokens;
    picklist?: PickListDesignTokens;
    pivotgrid?: PivotGridDesignTokens;
    popover?: PopoverDesignTokens;
    progressbar?: ProgressBarDesignTokens;
    progresscircle?: ProgressCircleDesignTokens;
    progressspinner?: ProgressSpinnerDesignTokens;
    qrcode?: QRCodeDesignTokens;
    radiobutton?: RadioButtonDesignTokens;
    rating?: RatingDesignTokens;
    richtexteditor?: RichTextEditorDesignTokens;
    ripple?: RippleDesignTokens;
    scheduler?: SchedulerDesignTokens;
    scrollpanel?: ScrollPanelDesignTokens;
    select?: SelectDesignTokens;
    selectbutton?: SelectButtonDesignTokens;
    signaturepad?: SignaturePadDesignTokens;
    skeleton?: SkeletonDesignTokens;
    slider?: SliderDesignTokens;
    smartpastebutton?: SmartPasteButtonDesignTokens;
    smarttextarea?: SmartTextareaDesignTokens;
    sparkline?: SparklineDesignTokens;
    spreadsheet?: SpreadsheetDesignTokens;
    speeddial?: SpeedDialDesignTokens;
    speechtotextbutton?: SpeechToTextButtonDesignTokens;
    splitbutton?: SplitButtonDesignTokens;
    splitter?: SplitterDesignTokens;
    stampdesigner?: StampDesignerDesignTokens;
    stepper?: StepperDesignTokens;
    steps?: StepsDesignTokens;
    tabmenu?: TabmenuDesignTokens;
    tabs?: TabsDesignTokens;
    tabview?: TabViewDesignTokens;
    tag?: TagDesignTokens;
    terminal?: TerminalDesignTokens;
    textarea?: TextareaDesignTokens;
    tieredmenu?: TieredMenuDesignTokens;
    timeline?: TimelineDesignTokens;
    toast?: ToastDesignTokens;
    togglebutton?: ToggleButtonDesignTokens;
    toggleswitch?: ToggleSwitchDesignTokens;
    toolbar?: ToolbarDesignTokens;
    tooltip?: TooltipDesignTokens;
    tour?: TourDesignTokens;
    tree?: TreeDesignTokens;
    treemap?: TreemapDesignTokens;
    treeselect?: TreeSelectDesignTokens;
    treetable?: TreeTableDesignTokens;
    virtualscroller?: VirtualScrollerDesignTokens;
    [key: PropertyKey]: object | string | number | undefined;
}

export declare type BaseDesignTokens<T extends Partial<{ primitive: unknown; semantic: unknown }> = object> = {
    primitive?: T extends { primitive?: infer P } ? P : undefined;
    semantic?: T extends { semantic?: infer S } ? S : undefined;
};

export declare type Preset<T extends Partial<{ primitive: unknown; semantic: unknown }> = object> = BaseDesignTokens<T> & {
    components?: ComponentsDesignTokens;
    extend?: ExtendedTokens;
    css?: ExtendedCSS;
    [key: PropertyKey]: object | string | number | undefined;
};

export declare type Theme = { preset?: Preset; options?: ThemeOptions };

/**
 * Custom types
 */
export declare type DeepRequired<T> = T extends object ? { [K in keyof T]-?: DeepRequired<T[K]> } : T;
