import { Component, signal } from '@angular/core';
import { CodeEditorModule, CodeEditorSqlSchema } from '@exhaustive-ui/core/codeeditor';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'sql-doc',
    standalone: true,
    imports: [CodeEditorModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>sqlSchema</i> describes the tables and their columns, by name or with a type and a description. The editor completes the tables, the columns after a table name and a dot, also through an alias, and the keywords. Add a line and type
                <i>AND o.</i> to see the columns of the orders.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-code-editor [(value)]="query" language="sql" [sqlSchema]="schema" ariaLabel="Query" minHeight="10rem" />
        </div>
        <app-code></app-code>
    `
})
export class SqlDoc {
    query = signal(`SELECT c.name, SUM(o.total) AS revenue
FROM orders o
JOIN customers c ON c.id = o.customer_id
WHERE o.status = 'paid'
GROUP BY c.name
ORDER BY revenue DESC
LIMIT 10;`);

    schema: CodeEditorSqlSchema = {
        customers: ['id', 'name', 'email', { name: 'country', type: 'char(2)', description: 'ISO code of the country' }],
        orders: ['id', 'customer_id', { name: 'status', type: 'text', description: 'draft, paid or cancelled' }, { name: 'total', type: 'numeric' }, { name: 'created_at', type: 'timestamp' }]
    };
}
