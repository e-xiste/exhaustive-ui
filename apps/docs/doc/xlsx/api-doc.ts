import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Component } from '@angular/core';

@Component({
    selector: 'api-doc',
    standalone: true,
    imports: [AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>Functions of <i>&#64;exhaustive-ui/core/xlsx</i>.</p>
        </app-docsectiontext>
        <div class="doc-tablewrapper" tabindex="0">
            <table class="doc-table">
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Parameters</th>
                        <th>Description</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>createXlsx</td>
                        <td>
                            workbook: XlsxWorkbook<br />
                            options?: XlsxOptions
                        </td>
                        <td>Returns a promise of the workbook as a Blob, compressed when the platform has CompressionStream.</td>
                    </tr>
                    <tr>
                        <td>createXlsxSync</td>
                        <td>workbook: XlsxWorkbook</td>
                        <td>Returns the uncompressed workbook as a Blob.</td>
                    </tr>
                    <tr>
                        <td>downloadXlsx</td>
                        <td>
                            workbook: XlsxWorkbook<br />
                            filename = 'download'<br />
                            options?: XlsxOptions
                        </td>
                        <td>Creates the workbook and saves it, adding .xlsx to the name when missing. Does nothing outside the browser.</td>
                    </tr>
                </tbody>
            </table>
        </div>
        <h3>XlsxSheet</h3>
        <div class="doc-tablewrapper" tabindex="0">
            <table class="doc-table">
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Type</th>
                        <th>Description</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>name</td>
                        <td>string</td>
                        <td>Name of the tab, cleaned, at most 31 characters and unique. Sheet1, Sheet2... by default.</td>
                    </tr>
                    <tr>
                        <td>columns</td>
                        <td>XlsxColumn[]</td>
                        <td>Columns of the sheet. Without columns, object rows use the keys of the first row.</td>
                    </tr>
                    <tr>
                        <td>rows</td>
                        <td>XlsxRow[]</td>
                        <td>Arrays of values in the order of the columns, or objects read with the key of each column. A value can be an XlsxCell.</td>
                    </tr>
                    <tr>
                        <td>frozenHeader</td>
                        <td>boolean</td>
                        <td>Whether the header row stays visible when scrolling, true by default when there is a header row.</td>
                    </tr>
                    <tr>
                        <td>autoFilter</td>
                        <td>boolean</td>
                        <td>Whether the header row has filter buttons, true by default when there is a header row.</td>
                    </tr>
                    <tr>
                        <td>boldHeader</td>
                        <td>boolean</td>
                        <td>Whether the header cells are bold, true by default.</td>
                    </tr>
                    <tr>
                        <td>rightToLeft</td>
                        <td>boolean</td>
                        <td>Whether the sheet is displayed from right to left.</td>
                    </tr>
                </tbody>
            </table>
        </div>
        <h3>XlsxColumn</h3>
        <div class="doc-tablewrapper" tabindex="0">
            <table class="doc-table">
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Type</th>
                        <th>Description</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>header</td>
                        <td>string</td>
                        <td>Text of the header cell.</td>
                    </tr>
                    <tr>
                        <td>key</td>
                        <td>string</td>
                        <td>Property of the row objects, a dot path such as customer.name is allowed.</td>
                    </tr>
                    <tr>
                        <td>type</td>
                        <td>'string' | 'number' | 'currency' | 'percent' | 'date' | 'datetime' | 'boolean'</td>
                        <td>Type of the cells, inferred from each value when undefined.</td>
                    </tr>
                    <tr>
                        <td>numFmt</td>
                        <td>string</td>
                        <td>Excel number format, replacing the default format of the type.</td>
                    </tr>
                    <tr>
                        <td>width</td>
                        <td>number</td>
                        <td>Width in characters, computed from the content when undefined.</td>
                    </tr>
                    <tr>
                        <td>currency</td>
                        <td>string</td>
                        <td>Currency symbol of a currency column, $ by default.</td>
                    </tr>
                </tbody>
            </table>
        </div>
    `
})
export class ApiDoc {}
