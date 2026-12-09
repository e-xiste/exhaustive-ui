import { PassThrough, PassThroughOption } from '@exhaustive-ui/core/api';

/**
 * Custom passthrough(pt) options of Stamp.
 * @template I Type of instance.
 *
 * @see {@link Stamp.pt}
 * @group Interface
 */
export interface StampPassThroughOptions<I = unknown> {
    /**
     * Used to pass attributes to the root's DOM element.
     */
    root?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the SVG element.
     */
    svg?: PassThroughOption<SVGSVGElement, I>;
}

/**
 * Defines valid pass-through options in Stamp component.
 * @see {@link StampPassThroughOptions}
 *
 * @template I Type of instance.
 */
export type StampPassThrough<I = unknown> = PassThrough<I, StampPassThroughOptions<I>>;

/**
 * Custom passthrough(pt) options of StampDesigner.
 * @template I Type of instance.
 *
 * @see {@link StampDesigner.pt}
 * @group Interface
 */
export interface StampDesignerPassThroughOptions<I = unknown> {
    /**
     * Used to pass attributes to the root's DOM element.
     */
    root?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the element that lays out the form and the preview.
     */
    content?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the form that holds the fields.
     */
    form?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to a group of fields.
     */
    section?: PassThroughOption<HTMLFieldSetElement, I>;
    /**
     * Used to pass attributes to the legend of a group of fields.
     */
    legend?: PassThroughOption<HTMLLegendElement, I>;
    /**
     * Used to pass attributes to a field.
     */
    field?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the label of a field.
     */
    label?: PassThroughOption<HTMLLabelElement, I>;
    /**
     * Used to pass attributes to the list of the templates.
     */
    templates?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to a template button.
     */
    templateButton?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the list of the centre lines.
     */
    lineList?: PassThroughOption<HTMLOListElement, I>;
    /**
     * Used to pass attributes to a centre line.
     */
    lineItem?: PassThroughOption<HTMLLIElement, I>;
    /**
     * Used to pass attributes to the move up, move down and remove buttons of a line.
     */
    lineButton?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the add line button.
     */
    addButton?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the group of the ink colors.
     */
    swatches?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to an ink color.
     */
    swatch?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the column of the preview and the export buttons.
     */
    aside?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the preview.
     */
    preview?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the group of the export buttons.
     */
    exports?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the export buttons.
     */
    exportButton?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the Stamp component of the preview.
     */
    pcStamp?: StampPassThrough;
}

/**
 * Defines valid pass-through options in StampDesigner component.
 * @see {@link StampDesignerPassThroughOptions}
 *
 * @template I Type of instance.
 */
export type StampDesignerPassThrough<I = unknown> = PassThrough<I, StampDesignerPassThroughOptions<I>>;

/**
 * Shape of a stamp.
 * @group Types
 */
export type StampShape = 'round' | 'oval' | 'rectangle';

/**
 * Line of the border of a stamp.
 * @group Types
 */
export type StampBorderStyle = 'single' | 'double' | 'dashed';

/**
 * Symbol between the top and the bottom texts of a round or oval stamp, around the top text of a rectangle.
 * @group Types
 */
export type StampSeparator = 'none' | 'star' | 'dot' | 'diamond';

/**
 * Ink color presets.
 * @group Types
 */
export type StampInk = 'blue' | 'red' | 'black' | 'green' | 'violet';

/**
 * Image format of an export.
 * @group Types
 */
export type StampExportType = 'png' | 'svg';

/**
 * Description of a stamp: its texts, shape, border and ink. Every property is optional; the missing ones take the defaults of `STAMP_DEFAULT_CONFIG`.
 * @group Interface
 */
export interface StampConfig {
    /**
     * Shape of the stamp.
     * @defaultValue 'round'
     */
    shape?: StampShape;
    /**
     * Text curved along the top of a round or oval stamp, or the first line of a rectangle.
     */
    topText?: string;
    /**
     * Text curved along the bottom of a round or oval stamp, or the last line of a rectangle.
     */
    bottomText?: string;
    /**
     * Lines of text in the centre: a company name, an address, a registration number, a phone number, a mention like PAID.
     */
    lines?: string[];
    /**
     * Whether the first centre line is larger than the others, when there are several.
     * @defaultValue true
     */
    emphasizeFirstLine?: boolean;
    /**
     * Date shown under the centre lines, as an ISO date (yyyy-MM-dd) or a Date. No date line when it is empty. In StampDesigner, a date with a time (a Date, an ISO
     * instant or a value of the DateAdapter) is stamped with its calendar day in the display zone of the DateAdapter.
     */
    date?: string | Date | null;
    /**
     * Text of the date line: `{date}` is replaced by the date, which is otherwise added after the text.
     * @defaultValue '{date}'
     */
    dateLabel?: string;
    /**
     * Format of the date: `dd` and `d` for the day, `MM` and `M` for the month, `MMM` and `MMMM` for its name, `yyyy` and `yy` for the year.
     * @defaultValue 'dd/MM/yyyy'
     */
    dateFormat?: string;
    /**
     * Locale of the month names.
     * @defaultValue 'en'
     */
    dateLocale?: string;
    /**
     * Symbol between the top and bottom texts.
     * @defaultValue 'star'
     */
    separator?: StampSeparator;
    /**
     * Ink color: a preset name (blue, red, black, green, violet) or a hexadecimal, rgb() or hsl() color.
     * @defaultValue 'blue'
     */
    color?: StampInk | string;
    /**
     * Line of the border.
     * @defaultValue 'double'
     */
    borderStyle?: StampBorderStyle;
    /**
     * Width of the border, from 1 to 8, in units of a 200 wide stamp.
     * @defaultValue 3
     */
    borderWidth?: number;
    /**
     * Radius of the corners of a rectangle, from 0 to 40.
     * @defaultValue 10
     */
    cornerRadius?: number;
    /**
     * Whether a round or oval stamp has a ring between the curved texts and the centre.
     * @defaultValue true
     */
    innerBorder?: boolean;
    /**
     * Font: a key of `STAMP_FONTS` (sans, serif, mono, rounded, condensed, slab) or a CSS font family. No font is downloaded.
     * @defaultValue 'sans'
     */
    fontFamily?: string;
    /**
     * Weight of the texts.
     * @defaultValue 'bold'
     */
    fontWeight?: 'normal' | 'bold';
    /**
     * Factor applied to the automatic font sizes, from 0.5 to 1.5. The texts still shrink to fit.
     * @defaultValue 1
     */
    textScale?: number;
    /**
     * Font size of the top text, in units of a 200 wide stamp, instead of the automatic size. The text still shrinks to fit.
     */
    topFontSize?: number | null;
    /**
     * Font size of the centre lines, in units of a 200 wide stamp, instead of the automatic size. The lines still shrink to fit.
     */
    centerFontSize?: number | null;
    /**
     * Font size of the bottom text, in units of a 200 wide stamp, instead of the automatic size. The text still shrinks to fit.
     */
    bottomFontSize?: number | null;
    /**
     * Rotation of the stamp in degrees, from -30 to 30, for a hand-applied look.
     * @defaultValue 0
     */
    rotation?: number;
    /**
     * Opacity of the ink, from 0.2 to 1.
     * @defaultValue 0.9
     */
    opacity?: number;
    /**
     * Whether the ink looks worn, with gaps and rough edges. The texture comes from `textureSeed`, so the same stamp always looks the same.
     * @defaultValue false
     */
    texture?: boolean;
    /**
     * Strength of the worn ink texture, from 0 to 1.
     * @defaultValue 0.5
     */
    textureIntensity?: number;
    /**
     * Seed of the worn ink texture: change it for another pattern.
     * @defaultValue 7
     */
    textureSeed?: number;
}

/**
 * Options of an export.
 * @group Interface
 */
export interface StampExportOptions {
    /**
     * Width of the image in CSS pixels, its height follows the shape of the stamp.
     * @defaultValue 512
     */
    size?: number;
    /**
     * Pixel density of a PNG image: 2 draws a 512 wide stamp on 1024 pixels for high-DPI screens and print.
     * @defaultValue 1
     */
    scale?: number;
    /**
     * Background color of the image. Transparent by default.
     */
    background?: string;
}

/**
 * A ready-made stamp.
 * @group Interface
 */
export interface StampTemplate {
    /**
     * Identifier of the template, also the key of its name in the labels.
     */
    id: string;
    /**
     * Name of the template in English.
     */
    label: string;
    /**
     * Description of the stamp.
     */
    config: StampConfig;
    /**
     * Whether the date of the day is set when the template is applied.
     */
    dated?: boolean;
}

/**
 * Custom change event.
 * @see {@link StampDesigner.onChange}
 * @group Events
 */
export interface StampDesignerChangeEvent {
    /**
     * The new description of the stamp.
     */
    value: StampConfig;
}

/**
 * Custom export event.
 * @see {@link StampDesigner.onExport}
 * @group Events
 */
export interface StampDesignerExportEvent {
    /**
     * Format of the image.
     */
    type: StampExportType;
    /**
     * Name of the downloaded file.
     */
    filename: string;
    /**
     * The image as a data URL.
     */
    dataUrl: string;
    /**
     * The description of the exported stamp.
     */
    value: StampConfig;
}

/**
 * Texts of Stamp and StampDesigner. `{0}` is replaced by a number or a name.
 * @group Interface
 */
export interface StampDesignerLabels {
    /**
     * Default: "Stamp".
     */
    stamp: string;
    /**
     * Accessible name of a stamp that has texts. `{0}` is the `stamp` text, `{1}` the texts of the stamp separated by commas.
     * Default: "{0}: {1}".
     */
    stampName: string;
    /**
     * Default: "Empty stamp".
     */
    emptyStamp: string;
    /**
     * Default: "Stamp designer".
     */
    designer: string;
    /**
     * Default: "Preview".
     */
    preview: string;
    /**
     * Default: "Templates".
     */
    templates: string;
    /**
     * Default: "Company".
     */
    company: string;
    /**
     * Default: "Paid".
     */
    paid: string;
    /**
     * Default: "Received".
     */
    received: string;
    /**
     * Default: "Approved".
     */
    approved: string;
    /**
     * Default: "Confidential".
     */
    confidential: string;
    /**
     * Default: "Template applied: {0}".
     */
    templateApplied: string;
    /**
     * Default: "Text".
     */
    text: string;
    /**
     * Default: "Top text".
     */
    topText: string;
    /**
     * Default: "Bottom text".
     */
    bottomText: string;
    /**
     * Default: "Centre lines".
     */
    lines: string;
    /**
     * Default: "Line {0}".
     */
    line: string;
    /**
     * Default: "Add line".
     */
    addLine: string;
    /**
     * Default: "Remove line {0}".
     */
    removeLine: string;
    /**
     * Default: "Move line {0} up".
     */
    moveUp: string;
    /**
     * Default: "Move line {0} down".
     */
    moveDown: string;
    /**
     * Default: "Line {0} added".
     */
    lineAdded: string;
    /**
     * Default: "Line {0} removed".
     */
    lineRemoved: string;
    /**
     * Default: "Line moved to position {0} of {1}".
     */
    lineMoved: string;
    /**
     * Default: "Enter adds a line, Alt with the up or down arrow moves it.".
     */
    linesHint: string;
    /**
     * Default: "Date".
     */
    date: string;
    /**
     * Default: "Add a date".
     */
    showDate: string;
    /**
     * Default: "Date text".
     */
    dateLabel: string;
    /**
     * Default: "Date format".
     */
    dateFormat: string;
    /**
     * Default: "Shape".
     */
    shape: string;
    /**
     * Default: "Round".
     */
    round: string;
    /**
     * Default: "Oval".
     */
    oval: string;
    /**
     * Default: "Rectangle".
     */
    rectangle: string;
    /**
     * Default: "Separator".
     */
    separator: string;
    /**
     * Default: "None".
     */
    none: string;
    /**
     * Default: "Star".
     */
    star: string;
    /**
     * Default: "Dot".
     */
    dot: string;
    /**
     * Default: "Diamond".
     */
    diamond: string;
    /**
     * Default: "Border".
     */
    border: string;
    /**
     * Default: "Border style".
     */
    borderStyle: string;
    /**
     * Default: "Single".
     */
    single: string;
    /**
     * Default: "Double".
     */
    double: string;
    /**
     * Default: "Dashed".
     */
    dashed: string;
    /**
     * Default: "Border width".
     */
    borderWidth: string;
    /**
     * Default: "Corner radius".
     */
    cornerRadius: string;
    /**
     * Default: "Font".
     */
    font: string;
    /**
     * Name of the `sans` font. Default: "Sans serif".
     */
    fontSans: string;
    /**
     * Name of the `serif` font. Default: "Serif".
     */
    fontSerif: string;
    /**
     * Name of the `mono` font. Default: "Typewriter".
     */
    fontMono: string;
    /**
     * Name of the `rounded` font. Default: "Wide".
     */
    fontRounded: string;
    /**
     * Name of the `condensed` font. Default: "Condensed".
     */
    fontCondensed: string;
    /**
     * Name of the `slab` font. Default: "Slab".
     */
    fontSlab: string;
    /**
     * Default: "Text size".
     */
    textSize: string;
    /**
     * Default: "Ink".
     */
    ink: string;
    /**
     * Default: "Ink color".
     */
    color: string;
    /**
     * Default: "Blue".
     */
    blue: string;
    /**
     * Default: "Red".
     */
    red: string;
    /**
     * Default: "Black".
     */
    black: string;
    /**
     * Default: "Green".
     */
    green: string;
    /**
     * Default: "Violet".
     */
    violet: string;
    /**
     * Default: "Custom color".
     */
    customColor: string;
    /**
     * Default: "Rotation".
     */
    rotation: string;
    /**
     * Default: "Opacity".
     */
    opacity: string;
    /**
     * Default: "Worn ink".
     */
    texture: string;
    /**
     * Default: "Wear".
     */
    textureIntensity: string;
    /**
     * Default: "Export".
     */
    export: string;
    /**
     * Default: "Download PNG".
     */
    downloadPng: string;
    /**
     * Default: "Download SVG".
     */
    downloadSvg: string;
    /**
     * Default: "{0} downloaded".
     */
    exported: string;
}
