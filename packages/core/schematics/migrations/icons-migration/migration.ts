import { Rule } from '@angular-devkit/schematics';
import { iconsMigration } from '../../icons-migration';

/**
 * `ng update` entry of the icons-migration schematic, with its defaults: templates move from the
 * @openng/icons font to svg[pIcon] with the Round icons; the icon inputs, the TypeScript icon
 * strings and the font removal are left to `ng generate @exhaustive-ui/core:icons-migration
 * --inputs --remove-font`.
 */
export default function (): Rule {
    return iconsMigration({});
}
