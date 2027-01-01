import type { ElementRef, TemplateRef } from '@angular/core';
import type { OverlayOptions, PassThroughOptions, Translation } from '@exhaustive-ui/core/api';
import type { AccordionPassThrough } from '@exhaustive-ui/core/types/accordion';
import type { AnimatedNumberPassThrough } from '@exhaustive-ui/core/types/animatednumber';
import type { AutoCompletePassThrough } from '@exhaustive-ui/core/types/autocomplete';
import type { AvatarPassThrough } from '@exhaustive-ui/core/types/avatar';
import type { AvatarGroupPassThrough } from '@exhaustive-ui/core/types/avatargroup';
import type { BadgePassThrough } from '@exhaustive-ui/core/types/badge';
import type { BarcodePassThrough } from '@exhaustive-ui/core/types/barcode';
import type { BlockUIPassThrough } from '@exhaustive-ui/core/types/blockui';
import type { BreadcrumbPassThrough } from '@exhaustive-ui/core/types/breadcrumb';
import type { ButtonPassThrough } from '@exhaustive-ui/core/types/button';
import type { CalendarHeatmapPassThrough } from '@exhaustive-ui/core/types/calendarheatmap';
import type { CardPassThrough } from '@exhaustive-ui/core/types/card';
import type { CarouselPassThrough } from '@exhaustive-ui/core/types/carousel';
import type { CascadeSelectPassThrough } from '@exhaustive-ui/core/types/cascadeselect';
import type { ChatPassThrough } from '@exhaustive-ui/core/types/chat';
import type { CheckboxPassThrough } from '@exhaustive-ui/core/types/checkbox';
import type { ChipPassThrough } from '@exhaustive-ui/core/types/chip';
import type { CodeEditorPassThrough } from '@exhaustive-ui/core/types/codeeditor';
import type { ColorPickerPassThrough } from '@exhaustive-ui/core/types/colorpicker';
import type { CommandPalettePassThrough } from '@exhaustive-ui/core/types/commandpalette';
import type { ConfirmDialogPassThrough } from '@exhaustive-ui/core/types/confirmdialog';
import type { ConfirmPopupPassThrough } from '@exhaustive-ui/core/types/confirmpopup';
import type { CookieConsentPassThrough } from '@exhaustive-ui/core/types/cookieconsent';
import type { CopyButtonPassThrough } from '@exhaustive-ui/core/types/copybutton';
import type { DashboardGridPassThrough } from '@exhaustive-ui/core/types/dashboardgrid';
import type { DiagramPassThrough } from '@exhaustive-ui/core/types/diagram';
import type { DateRangePickerPassThrough } from '@exhaustive-ui/core/types/daterangepicker';
import type { DialogPassThrough } from '@exhaustive-ui/core/types/dialog';
import type { DiffViewerPassThrough } from '@exhaustive-ui/core/types/diffviewer';
import type { DividerPassThrough } from '@exhaustive-ui/core/types/divider';
import type { DockPassThrough } from '@exhaustive-ui/core/types/dock';
import type { DockLayoutPassThrough } from '@exhaustive-ui/core/types/docklayout';
import type { DrawerPassThrough } from '@exhaustive-ui/core/types/drawer';
import type { EditorPassThrough } from '@exhaustive-ui/core/types/editor';
import type { EmojiPickerPassThrough } from '@exhaustive-ui/core/types/emojipicker';
import type { FieldsetPassThrough } from '@exhaustive-ui/core/types/fieldset';
import type { FileInputPassThrough } from '@exhaustive-ui/core/types/fileinput';
import type { FileManagerPassThrough } from '@exhaustive-ui/core/types/filemanager';
import type { FileUploadPassThrough } from '@exhaustive-ui/core/types/fileupload';
import type { FilterBuilderPassThrough } from '@exhaustive-ui/core/types/filterbuilder';
import type { FloatLabelPassThrough } from '@exhaustive-ui/core/types/floatlabel';
import type { FluidPassThrough } from '@exhaustive-ui/core/types/fluid';
import type { FormBuilderPassThrough } from '@exhaustive-ui/core/types/formbuilder';
import type { FormFieldPassThrough } from '@exhaustive-ui/core/types/formfield';
import type { FormRendererPassThrough } from '@exhaustive-ui/core/types/formrenderer';
import type { GalleriaPassThrough } from '@exhaustive-ui/core/types/galleria';
import type { GanttPassThrough } from '@exhaustive-ui/core/types/gantt';
import type { GaugePassThrough } from '@exhaustive-ui/core/types/gauge';
import type { HeatmapPassThrough } from '@exhaustive-ui/core/types/heatmap';
import type { IconFieldPassThrough } from '@exhaustive-ui/core/types/iconfield';
import type { IftaLabelPassThrough } from '@exhaustive-ui/core/types/iftalabel';
import type { ImagePassThrough } from '@exhaustive-ui/core/types/image';
import type { ImageComparePassThrough } from '@exhaustive-ui/core/types/imagecompare';
import type { ImageCropperPassThrough } from '@exhaustive-ui/core/types/imagecropper';
import type { ImageEditorPassThrough } from '@exhaustive-ui/core/types/imageeditor';
import type { InplacePassThrough } from '@exhaustive-ui/core/types/inplace';
import type { InputChipsPassThrough } from '@exhaustive-ui/core/types/inputchips';
import type { InputGroupPassThrough } from '@exhaustive-ui/core/types/inputgroup';
import type { InputGroupAddonPassThrough } from '@exhaustive-ui/core/types/inputgroupaddon';
import type { InputIconPassThrough } from '@exhaustive-ui/core/types/inputicon';
import type { InputMaskPassThrough } from '@exhaustive-ui/core/types/inputmask';
import type { InputNumberPassThrough } from '@exhaustive-ui/core/types/inputnumber';
import type { InputOtpPassThrough } from '@exhaustive-ui/core/types/inputotp';
import type { InputTextPassThrough } from '@exhaustive-ui/core/types/inputtext';
import type { JsonViewerPassThrough } from '@exhaustive-ui/core/types/jsonviewer';
import type { KanbanPassThrough } from '@exhaustive-ui/core/types/kanban';
import type { KnobPassThrough } from '@exhaustive-ui/core/types/knob';
import type { MapPassThrough } from '@exhaustive-ui/core/types/map';
import type { MarkdownPassThrough } from '@exhaustive-ui/core/types/markdown';
import type { MediaPlayerPassThrough } from '@exhaustive-ui/core/types/mediaplayer';
import type { MegaMenuPassThrough } from '@exhaustive-ui/core/types/megamenu';
import type { MentionPassThrough } from '@exhaustive-ui/core/types/mention';
import type { MenuPassThrough } from '@exhaustive-ui/core/types/menu';
import type { MenubarPassThrough } from '@exhaustive-ui/core/types/menubar';
import type { MessagePassThrough } from '@exhaustive-ui/core/types/message';
import type { MeterGroupPassThrough } from '@exhaustive-ui/core/types/metergroup';
import type { OrderListPassThrough } from '@exhaustive-ui/core/types/orderlist';
import type { OrganizationChartPassThrough } from '@exhaustive-ui/core/types/organizationchart';
import type { OverlayBadgePassThrough } from '@exhaustive-ui/core/types/overlaybadge';
import type { PanelPassThrough } from '@exhaustive-ui/core/types/panel';
import type { PanelMenuPassThrough } from '@exhaustive-ui/core/types/panelmenu';
import type { PdfViewerPassThrough } from '@exhaustive-ui/core/types/pdfviewer';
import type { PhoneInputPassThrough } from '@exhaustive-ui/core/types/phoneinput';
import type { PivotGridPassThrough } from '@exhaustive-ui/core/types/pivotgrid';
import type { PopoverPassThrough } from '@exhaustive-ui/core/types/popover';
import type { ProgressBarPassThrough } from '@exhaustive-ui/core/types/progressbar';
import type { ProgressCirclePassThrough } from '@exhaustive-ui/core/types/progresscircle';
import type { ProgressSpinnerPassThrough } from '@exhaustive-ui/core/types/progressspinner';
import type { QRCodePassThrough } from '@exhaustive-ui/core/types/qrcode';
import type { RadioButtonPassThrough } from '@exhaustive-ui/core/types/radiobutton';
import type { RatingPassThrough } from '@exhaustive-ui/core/types/rating';
import type { RichTextEditorPassThrough } from '@exhaustive-ui/core/types/richtexteditor';
import type { VirtualScrollerPassThrough } from '@exhaustive-ui/core/types/scroller';
import type { SchedulerPassThrough } from '@exhaustive-ui/core/types/scheduler';
import type { ScrollPanelPassThrough } from '@exhaustive-ui/core/types/scrollpanel';
import type { ScrollTopPassThrough } from '@exhaustive-ui/core/types/scrolltop';
import type { SelectPassThrough } from '@exhaustive-ui/core/types/select';
import type { SelectButtonPassThrough } from '@exhaustive-ui/core/types/selectbutton';
import type { SignaturePadPassThrough } from '@exhaustive-ui/core/types/signaturepad';
import type { SkeletonPassThrough } from '@exhaustive-ui/core/types/skeleton';
import type { SliderPassThrough } from '@exhaustive-ui/core/types/slider';
import type { SparklinePassThrough } from '@exhaustive-ui/core/types/sparkline';
import type { SpreadsheetPassThrough } from '@exhaustive-ui/core/types/spreadsheet';
import type { SpeedDialPassThrough } from '@exhaustive-ui/core/types/speeddial';
import type { SpeechToTextButtonPassThrough } from '@exhaustive-ui/core/types/speechtotextbutton';
import type { InlineAIAssistPassThrough } from '@exhaustive-ui/core/types/inlineaiassist';
import type { SmartPasteButtonPassThrough } from '@exhaustive-ui/core/types/smartpastebutton';
import type { SmartTextareaPassThrough } from '@exhaustive-ui/core/types/smarttextarea';
import type { SplitButtonPassThrough } from '@exhaustive-ui/core/types/splitbutton';
import type { SplitterPassThrough } from '@exhaustive-ui/core/types/splitter';
import type { StampDesignerPassThrough, StampPassThrough } from '@exhaustive-ui/core/types/stampdesigner';
import type { StepperPassThrough } from '@exhaustive-ui/core/types/stepper';
import type { ColumnFilterPassThrough, TablePassThrough } from '@exhaustive-ui/core/types/table';
import type { TabListPassThrough, TabPanelPassThrough, TabPanelsPassThrough, TabPassThrough, TabsPassThrough } from '@exhaustive-ui/core/types/tabs';
import type { TagPassThrough } from '@exhaustive-ui/core/types/tag';
import type { TerminalPassThrough } from '@exhaustive-ui/core/types/terminal';
import type { TieredMenuPassThrough } from '@exhaustive-ui/core/types/tieredmenu';
import type { TimelinePassThrough } from '@exhaustive-ui/core/types/timeline';
import type { ToastPassThrough } from '@exhaustive-ui/core/types/toast';
import type { ToggleButtonPassThrough } from '@exhaustive-ui/core/types/togglebutton';
import type { ToggleSwitchPassThrough } from '@exhaustive-ui/core/types/toggleswitch';
import type { ToolbarPassThrough } from '@exhaustive-ui/core/types/toolbar';
import type { TourPassThrough } from '@exhaustive-ui/core/types/tour';
import type { TreePassThrough } from '@exhaustive-ui/core/types/tree';
import type { TreemapPassThrough } from '@exhaustive-ui/core/types/treemap';
import type { TreeSelectPassThrough } from '@exhaustive-ui/core/types/treeselect';
import type { TreeTablePassThrough } from '@exhaustive-ui/core/types/treetable';

/** ZIndex configuration */
export type ZIndex = {
    modal: number;
    overlay: number;
    menu: number;
    tooltip: number;
};

/** Theme configuration */
export type ThemeType = { preset?: any; options?: any } | 'none' | boolean | undefined;

export type ThemeConfigType = {
    theme?: ThemeType;
    csp?: {
        nonce: string | undefined;
    };
};

export interface GlobalPassThrough {
    accordion?: AccordionPassThrough;
    animatedNumber?: AnimatedNumberPassThrough;
    autoComplete?: AutoCompletePassThrough;
    avatar?: AvatarPassThrough;
    avatarGroup?: AvatarGroupPassThrough;
    blockUI?: BlockUIPassThrough;
    breadcrumb?: BreadcrumbPassThrough;
    calendarHeatmap?: CalendarHeatmapPassThrough;
    card?: CardPassThrough;
    carousel?: CarouselPassThrough;
    cascadeSelect?: CascadeSelectPassThrough;
    chat?: ChatPassThrough;
    checkbox?: CheckboxPassThrough;
    chip?: ChipPassThrough;
    codeEditor?: CodeEditorPassThrough;
    colorPicker?: ColorPickerPassThrough;
    columnFilter?: ColumnFilterPassThrough;
    commandPalette?: CommandPalettePassThrough;
    confirmDialog?: ConfirmDialogPassThrough;
    confirmPopup?: ConfirmPopupPassThrough;
    cookieConsent?: CookieConsentPassThrough;
    copyButton?: CopyButtonPassThrough;
    dashboardGrid?: DashboardGridPassThrough;
    diagram?: DiagramPassThrough;
    dateRangePicker?: DateRangePickerPassThrough;
    dialog?: DialogPassThrough;
    diffViewer?: DiffViewerPassThrough;
    divider?: DividerPassThrough;
    dock?: DockPassThrough;
    dockLayout?: DockLayoutPassThrough;
    map?: MapPassThrough;
    markdown?: MarkdownPassThrough;
    mediaPlayer?: MediaPlayerPassThrough;
    megaMenu?: MegaMenuPassThrough;
    drawer?: DrawerPassThrough;
    editor?: EditorPassThrough;
    emojiPicker?: EmojiPickerPassThrough;
    fileInput?: FileInputPassThrough;
    fileManager?: FileManagerPassThrough;
    fileUpload?: FileUploadPassThrough;
    filterBuilder?: FilterBuilderPassThrough;
    floatLabel?: FloatLabelPassThrough;
    mention?: MentionPassThrough;
    menu?: MenuPassThrough;
    menubar?: MenubarPassThrough;
    fluid?: FluidPassThrough;
    formBuilder?: FormBuilderPassThrough;
    formField?: FormFieldPassThrough;
    formRenderer?: FormRendererPassThrough;
    galleria?: GalleriaPassThrough;
    gantt?: GanttPassThrough;
    gauge?: GaugePassThrough;
    heatmap?: HeatmapPassThrough;
    iconField?: IconFieldPassThrough;
    iftaLabel?: IftaLabelPassThrough;
    inputIcon?: InputIconPassThrough;
    image?: ImagePassThrough;
    imageCompare?: ImageComparePassThrough;
    imageCropper?: ImageCropperPassThrough;
    imageEditor?: ImageEditorPassThrough;
    inplace?: InplacePassThrough;
    inputChips?: InputChipsPassThrough;
    inputText?: InputTextPassThrough;
    inputGroup?: InputGroupPassThrough;
    inputGroupAddon?: InputGroupAddonPassThrough;
    inputMask?: InputMaskPassThrough;
    inputNumber?: InputNumberPassThrough;
    inputOtp?: InputOtpPassThrough;
    jsonViewer?: JsonViewerPassThrough;
    kanban?: KanbanPassThrough;
    knob?: KnobPassThrough;
    popover?: PopoverPassThrough;
    message?: MessagePassThrough;
    meterGroup?: MeterGroupPassThrough;
    orderList?: OrderListPassThrough;
    organizationChart?: OrganizationChartPassThrough;
    overlayBadge?: OverlayBadgePassThrough;
    pdfViewer?: PdfViewerPassThrough;
    phoneInput?: PhoneInputPassThrough;
    pivotGrid?: PivotGridPassThrough;
    progressBar?: ProgressBarPassThrough;
    progressCircle?: ProgressCirclePassThrough;
    progressSpinner?: ProgressSpinnerPassThrough;
    qrcode?: QRCodePassThrough;
    radioButton?: RadioButtonPassThrough;
    rating?: RatingPassThrough;
    richTextEditor?: RichTextEditorPassThrough;
    virtualScroller?: VirtualScrollerPassThrough;
    scheduler?: SchedulerPassThrough;
    scrollPanel?: ScrollPanelPassThrough;
    scrollTop?: ScrollTopPassThrough;
    select?: SelectPassThrough;
    selectButton?: SelectButtonPassThrough;
    signaturePad?: SignaturePadPassThrough;
    skeleton?: SkeletonPassThrough;
    slider?: SliderPassThrough;
    sparkline?: SparklinePassThrough;
    spreadsheet?: SpreadsheetPassThrough;
    speedDial?: SpeedDialPassThrough;
    speechToTextButton?: SpeechToTextButtonPassThrough;
    inlineAIAssist?: InlineAIAssistPassThrough;
    smartPasteButton?: SmartPasteButtonPassThrough;
    smartTextarea?: SmartTextareaPassThrough;
    splitButton?: SplitButtonPassThrough;
    splitter?: SplitterPassThrough;
    stamp?: StampPassThrough;
    stampDesigner?: StampDesignerPassThrough;
    stepper?: StepperPassThrough;
    tabs?: TabsPassThrough;
    tab?: TabPassThrough;
    tabList?: TabListPassThrough;
    tabPanel?: TabPanelPassThrough;
    tabPanels?: TabPanelsPassThrough;
    table?: TablePassThrough;
    tieredMenu?: TieredMenuPassThrough;
    timeline?: TimelinePassThrough;
    tag?: TagPassThrough;
    terminal?: TerminalPassThrough;
    toast?: ToastPassThrough;
    toggleButton?: ToggleButtonPassThrough;
    toggleSwitch?: ToggleSwitchPassThrough;
    toolbar?: ToolbarPassThrough;
    tour?: TourPassThrough;
    tree?: TreePassThrough;
    treemap?: TreemapPassThrough;
    treeSelect?: TreeSelectPassThrough;
    treeTable?: TreeTablePassThrough;
    panel?: PanelPassThrough;
    panelMenu?: PanelMenuPassThrough;
    button?: ButtonPassThrough;
    badge?: BadgePassThrough;
    barcode?: BarcodePassThrough;
    fieldset?: FieldsetPassThrough;
    global?: {
        css?: string;
    };
    [key: string]: any;
}

export type ExhaustiveConfigType = {
    ripple?: boolean;
    overlayAppendTo?: HTMLElement | ElementRef | TemplateRef<any> | string | null | undefined | any;
    inputVariant?: 'outlined' | 'filled';
    overlayOptions?: OverlayOptions;
    /**
     * Shows the overlays of Select, MultiSelect, AutoComplete... in the browser top layer with the native Popover API
     * (`popover="manual"`): they stay next to their target in the DOM, are never clipped by an `overflow` or `transform`
     * ancestor and show above the page without z-index. Dialog, ConfirmDialog, DynamicDialog and Drawer are shown in a
     * native `<dialog>`, opened in place with `showModal()` when modal, so they stack in the order they open. `appendTo`,
     * `autoZIndex` and `baseZIndex` are then not used. Browsers without the Popover API keep the legacy behaviour. The
     * option applies to the whole application, so that all the layered components stack the same way.
     * @defaultValue false
     * @experimental
     */
    topLayer?: boolean;
    translation?: Translation;
    /**
     * BCP 47 locale used to format numbers, dates, lists and plurals when a component is not given its own, such as `fr-FR`. Defaults to the `LOCALE_ID` of the application.
     */
    locale?: string;
    /**
     * Whether the text filters (FilterService, Select, MultiSelect, Listbox, Tree, Table...) and the typeahead of the lists and menus ignore accents, so that `e` finds `é`.
     * Texts are always compared without case, with the case rules of the locale. Defaults to false.
     */
    filterIgnoreAccents?: boolean;
    /**
     * @experimental
     * This property is not yet implemented. It will be available in a future release.
     */
    unstyled?: boolean;
    zIndex?: ZIndex | null | undefined;
    pt?: GlobalPassThrough | null | undefined;
    ptOptions?: PassThroughOptions | null | undefined;
    filterMatchModeOptions?: any;
} & ThemeConfigType;
