import type { PhoneInputCountryData, PhoneInputFormatRule, PhoneInputNumber, PhoneInputValidationResult, PhoneInputValueFormat } from '@exhaustive-ui/core/types/phoneinput';

/*
 * Built-in phone number metadata, without dependency.
 *
 * Every ITU-T E.164 country calling code of a country or territory is covered, with the ISO 3166-1
 * code, the English name, the range of lengths of the national significant number (the number
 * without the country code and without the trunk prefix) and the trunk prefix dialled inside the
 * country. About fifty countries also have their display formats and a check of their leading
 * digits; the others are grouped generically. It is a light check: use a validator such as
 * libphonenumberValidator() to know whether a number is really allocated.
 *
 * Line format: ISO|dial code|English name|min-max length|trunk prefix
 * The first country of a shared dial code is the main one (US for +1, RU for +7, GB for +44...).
 */
const COUNTRY_LINES = `
US|1|United States|10|1
AC|247|Ascension Island|5-6|
AD|376|Andorra|6-9|
AE|971|United Arab Emirates|8-9|0
AF|93|Afghanistan|9|0
AG|1|Antigua & Barbuda|10|1
AI|1|Anguilla|10|1
AL|355|Albania|8-9|0
AM|374|Armenia|8|0
AO|244|Angola|9|
AR|54|Argentina|10-11|0
AS|1|American Samoa|10|1
AT|43|Austria|4-13|0
AU|61|Australia|9|0
AW|297|Aruba|7|
AX|358|Åland Islands|5-12|0
AZ|994|Azerbaijan|9|0
BA|387|Bosnia & Herzegovina|8-9|0
BB|1|Barbados|10|1
BD|880|Bangladesh|8-10|0
BE|32|Belgium|8-9|0
BF|226|Burkina Faso|8|
BG|359|Bulgaria|6-9|0
BH|973|Bahrain|8|
BI|257|Burundi|8|
BJ|229|Benin|8-10|
BL|590|St. Barthélemy|9|0
BM|1|Bermuda|10|1
BN|673|Brunei|7|
BO|591|Bolivia|8|0
BQ|599|Caribbean Netherlands|7|
BR|55|Brazil|10-11|0
BS|1|Bahamas|10|1
BT|975|Bhutan|7-8|
BW|267|Botswana|7-8|
BY|375|Belarus|9-10|
BZ|501|Belize|7|
CA|1|Canada|10|1
CC|61|Cocos (Keeling) Islands|9|0
CD|243|Congo - Kinshasa|7-9|0
CF|236|Central African Republic|8|
CG|242|Congo - Brazzaville|9|
CH|41|Switzerland|9|0
CI|225|Côte d’Ivoire|10|
CK|682|Cook Islands|5|
CL|56|Chile|9|
CM|237|Cameroon|9|
CN|86|China|7-12|0
CO|57|Colombia|8-10|
CR|506|Costa Rica|8|
CU|53|Cuba|6-8|0
CV|238|Cape Verde|7|
CW|599|Curaçao|7-8|
CX|61|Christmas Island|9|0
CY|357|Cyprus|8|
CZ|420|Czechia|9|
DE|49|Germany|6-13|0
DJ|253|Djibouti|8|
DK|45|Denmark|8|
DM|1|Dominica|10|1
DO|1|Dominican Republic|10|1
DZ|213|Algeria|8-9|0
EC|593|Ecuador|8-9|0
EE|372|Estonia|7-10|
EG|20|Egypt|8-10|0
EH|212|Western Sahara|9|0
ER|291|Eritrea|7|0
ES|34|Spain|9|
ET|251|Ethiopia|9|0
FI|358|Finland|5-12|0
FJ|679|Fiji|7|
FK|500|Falkland Islands|5|
FM|691|Micronesia|7|
FO|298|Faroe Islands|6|
FR|33|France|9|0
GA|241|Gabon|7-8|
GB|44|United Kingdom|7-10|0
GD|1|Grenada|10|1
GE|995|Georgia|9|0
GF|594|French Guiana|9|0
GG|44|Guernsey|10|0
GH|233|Ghana|9|0
GI|350|Gibraltar|8|
GL|299|Greenland|6|
GM|220|Gambia|7|
GN|224|Guinea|8-9|
GP|590|Guadeloupe|9|0
GQ|240|Equatorial Guinea|9|
GR|30|Greece|10|
GT|502|Guatemala|8|
GU|1|Guam|10|1
GW|245|Guinea-Bissau|7-9|
GY|592|Guyana|7|
HK|852|Hong Kong|8|
HN|504|Honduras|8|
HR|385|Croatia|6-9|0
HT|509|Haiti|8|
HU|36|Hungary|8-9|06
ID|62|Indonesia|7-12|0
IE|353|Ireland|7-9|0
IL|972|Israel|8-9|0
IM|44|Isle of Man|10|0
IN|91|India|10|0
IO|246|British Indian Ocean Territory|7|
IQ|964|Iraq|8-10|0
IR|98|Iran|10|0
IS|354|Iceland|7-9|
IT|39|Italy|6-11|
JE|44|Jersey|10|0
JM|1|Jamaica|10|1
JO|962|Jordan|8-9|0
JP|81|Japan|9-10|0
KE|254|Kenya|7-10|0
KG|996|Kyrgyzstan|9|0
KH|855|Cambodia|8-9|0
KI|686|Kiribati|5-8|
KM|269|Comoros|7|
KN|1|St. Kitts & Nevis|10|1
KP|850|North Korea|8-10|0
KR|82|South Korea|8-11|0
KW|965|Kuwait|8|
KY|1|Cayman Islands|10|1
KZ|7|Kazakhstan|10|8
LA|856|Laos|8-10|0
LB|961|Lebanon|7-8|0
LC|1|St. Lucia|10|1
LI|423|Liechtenstein|7-9|
LK|94|Sri Lanka|9|0
LR|231|Liberia|7-9|0
LS|266|Lesotho|8|
LT|370|Lithuania|8|
LU|352|Luxembourg|4-11|
LV|371|Latvia|8|
LY|218|Libya|9|0
MA|212|Morocco|9|0
MC|377|Monaco|8-9|
MD|373|Moldova|8|0
ME|382|Montenegro|8|0
MF|590|St. Martin|9|0
MG|261|Madagascar|9|0
MH|692|Marshall Islands|7|
MK|389|North Macedonia|8|0
ML|223|Mali|8|
MM|95|Myanmar (Burma)|7-10|0
MN|976|Mongolia|8|
MO|853|Macao|8|
MP|1|Northern Mariana Islands|10|1
MQ|596|Martinique|9|0
MR|222|Mauritania|8|
MS|1|Montserrat|10|1
MT|356|Malta|8|
MU|230|Mauritius|7-8|
MV|960|Maldives|7|
MW|265|Malawi|7-9|0
MX|52|Mexico|10|
MY|60|Malaysia|8-10|0
MZ|258|Mozambique|8-9|
NA|264|Namibia|8-9|0
NC|687|New Caledonia|6|
NE|227|Niger|8|
NF|672|Norfolk Island|6|
NG|234|Nigeria|8-10|0
NI|505|Nicaragua|8|
NL|31|Netherlands|9|0
NO|47|Norway|8|
NP|977|Nepal|8-10|0
NR|674|Nauru|7|
NU|683|Niue|4-7|
NZ|64|New Zealand|8-10|0
OM|968|Oman|8|
PA|507|Panama|7-8|
PE|51|Peru|8-9|0
PF|689|French Polynesia|8|
PG|675|Papua New Guinea|7-8|
PH|63|Philippines|8-10|0
PK|92|Pakistan|8-11|0
PL|48|Poland|9|
PM|508|St. Pierre & Miquelon|6|0
PR|1|Puerto Rico|10|1
PS|970|Palestinian Territories|8-9|0
PT|351|Portugal|9|
PW|680|Palau|7|
PY|595|Paraguay|6-9|0
QA|974|Qatar|8|
RE|262|Réunion|9|0
RO|40|Romania|9|0
RS|381|Serbia|6-12|0
RU|7|Russia|10|8
RW|250|Rwanda|9|0
SA|966|Saudi Arabia|9|0
SB|677|Solomon Islands|5-7|
SC|248|Seychelles|7|
SD|249|Sudan|9|0
SE|46|Sweden|7-10|0
SG|65|Singapore|8|
SH|290|St. Helena|4-5|
SI|386|Slovenia|8|0
SJ|47|Svalbard & Jan Mayen|8|
SK|421|Slovakia|9|0
SL|232|Sierra Leone|8|0
SM|378|San Marino|6-10|
SN|221|Senegal|9|
SO|252|Somalia|7-9|0
SR|597|Suriname|6-7|
SS|211|South Sudan|9|0
ST|239|São Tomé & Príncipe|7|
SV|503|El Salvador|8|
SX|1|Sint Maarten|10|1
SY|963|Syria|8-9|0
SZ|268|Eswatini|8|
TA|290|Tristan da Cunha|4|
TC|1|Turks & Caicos Islands|10|1
TD|235|Chad|8|
TG|228|Togo|8|
TH|66|Thailand|8-9|0
TJ|992|Tajikistan|9|
TK|690|Tokelau|4-7|
TL|670|Timor-Leste|7-8|
TM|993|Turkmenistan|8|8
TN|216|Tunisia|8|
TO|676|Tonga|5-7|
TR|90|Türkiye|10|0
TT|1|Trinidad & Tobago|10|1
TV|688|Tuvalu|5-7|
TW|886|Taiwan|8-9|0
TZ|255|Tanzania|9|0
UA|380|Ukraine|9|0
UG|256|Uganda|9|0
UY|598|Uruguay|8|0
UZ|998|Uzbekistan|9|
VA|39|Vatican City|6-11|
VC|1|St. Vincent & Grenadines|10|1
VE|58|Venezuela|10|0
VG|1|British Virgin Islands|10|1
VI|1|U.S. Virgin Islands|10|1
VN|84|Vietnam|9-10|0
VU|678|Vanuatu|5-7|
WF|681|Wallis & Futuna|6|
WS|685|Samoa|5-7|
XK|383|Kosovo|8-9|0
YE|967|Yemen|7-9|0
YT|262|Mayotte|9|0
ZA|27|South Africa|9|0
ZM|260|Zambia|9|0
ZW|263|Zimbabwe|5-10|0
`;

/** The main country of each shared dial code, picked when the leading digits match no other country. */
const MAIN_COUNTRIES = ['US', 'RU', 'GB', 'IT', 'NO', 'AU', 'RE', 'GP', 'CW', 'MA', 'FI', 'SH'];

const NANP = '###-###-####/(###) ###-####';

/*
 * Display formats. A rule is `leading digits regex:international pattern` or
 * `leading:international/national` when the national format differs, rules separated by `,`. The
 * first rule whose leading digits match the start of the national number is used; a rule without
 * leading digits matches any number. `#` is a digit, any other character is shown between digits.
 */
const FORMATS: Record<string, string> = {
    US: NANP,
    CA: NANP,
    GB: '7:#### ######,2:## #### ####,1[1-9]1|11:### ### ####,1:#### ######,[389]:### ### ####',
    GG: '#### ######',
    IM: '#### ######',
    JE: '#### ######',
    FR: '# ## ## ## ##',
    GP: '### ## ## ##',
    MQ: '### ## ## ##',
    GF: '### ## ## ##',
    RE: '### ## ## ##',
    YT: '### ## ## ##',
    BL: '### ## ## ##',
    MF: '### ## ## ##',
    DE: '1[5-7]:### ########,30|40|69|89:## ########,#### #######',
    IT: '3:### ### ####,0[26]:## #### ####,0:### #######,### ### ####',
    VA: '## #### ####',
    ES: '### ## ## ##',
    PT: '### ### ###',
    NL: '6:# ########,## #######',
    BE: '4:### ## ## ##,[23]:# ### ## ##,## ## ## ##',
    LU: '6:### ### ###,## ## ## ###',
    CH: '## ### ## ##',
    AT: '6:### #######,1:# #######,#### ######',
    SE: '7:##-### ## ##,8:#-### ### ##,##-### ## ##',
    NO: '[49]:### ## ###,## ## ## ##',
    DK: '## ## ## ##',
    FI: '4|50:## ### ####,# ### ####',
    IS: '### ####',
    IE: '8:## ### ####,1:# ### ####,## ### ####',
    PL: '### ### ###',
    CZ: '### ### ###',
    SK: '9:### ### ###,## ### ####',
    HU: '[237]0:## ### ####/ ## ### ####,1:# ### ####/ # ### ####,## ### ###/ ## ### ###',
    RO: '7:### ### ###,## ### ####',
    GR: '### ### ####',
    BG: '8|9:### ### ###,# ### ###',
    HR: '9:## ### ####,# #### ###',
    RS: '6:## #######,## #######',
    SI: '## ### ###',
    EE: '5:#### ####,### ####',
    LV: '## ### ###',
    LT: '### #####',
    UA: '## ### ## ##',
    RU: '### ###-##-##/(###) ###-##-##',
    KZ: '### ###-##-##/(###) ###-##-##',
    TR: '### ### ## ##/(###) ### ## ##',
    IL: '5:##-###-####,#-###-####',
    AE: '5:## ### ####,# ### ####',
    SA: '5:## ### ####,# ### ####',
    QA: '#### ####',
    KW: '#### ####',
    BH: '#### ####',
    EG: '1:## #### ####,# #### ####',
    MA: '[5-7]:###-######',
    TN: '## ### ###',
    DZ: '[5-7]:### ## ## ##,# ## ## ## ##',
    ZA: '## ### ####',
    NG: '[789]:### ### ####,# ### ####',
    KE: '### ######',
    GH: '## ### ####',
    IN: '##### #####',
    PK: '3:### #######,## ########',
    BD: '1:####-######,##-######',
    LK: '## ### ####',
    CN: '1[3-9]:### #### ####,10|2:## #### ####,### #### ####',
    HK: '#### ####',
    MO: '#### ####',
    TW: '9:### ### ###,# #### ####',
    JP: '[7-9]0:##-####-####,3|6:#-####-####,###-###-####',
    KR: '1:##-####-####,2:#-####-####,##-###-####',
    SG: '#### ####',
    MY: '1:##-### ####,#-### ####',
    TH: '[689]:##-###-####,2:#-###-####,##-###-###',
    VN: '[35789]:## ### ## ##,### #### ###',
    ID: '8:###-####-####,## ####-####',
    PH: '9:### ### ####,# #### ####',
    AU: '4:### ### ###,# #### ####',
    CX: '# #### ####',
    CC: '# #### ####',
    NZ: '2:## ### ####,# ### ####',
    BR: '\\d\\d9:## #####-####,## ####-####',
    MX: '## #### ####',
    AR: '9:# ## ####-####,## ####-####',
    CO: '3:### #######,# #######',
    CL: '9:# #### ####,## ### ####',
    PE: '9:### ### ###,# ### ####',
    VE: '###-#######',
    UY: '9:## ### ###,#### ####',
    EC: '9:## ### ####,# ### ####',
    CR: '#### ####',
    PA: '6:####-####,###-####',
    GT: '#### ####',
    DO: NANP,
    PR: NANP,
    JM: NANP
};

/*
 * Leading digits of the national number for the countries that share a dial code with a main
 * country, and the numbers checked in full for the precise countries.
 */
const LEADING: Record<string, string> = {
    CA: '204|226|236|249|250|257|263|289|306|343|354|365|367|368|382|403|416|418|428|431|437|438|450|468|474|506|514|519|548|579|581|584|587|604|613|639|647|672|683|705|709|742|753|778|780|782|807|819|825|867|873|879|902|905|942',
    AG: '268',
    AI: '264',
    AS: '684',
    BB: '246',
    BM: '441',
    BS: '242',
    DM: '767',
    DO: '8[024]9',
    GD: '473',
    GU: '671',
    JM: '658|876',
    KN: '869',
    KY: '345',
    LC: '758',
    MP: '670',
    MS: '664',
    PR: '787|939',
    SX: '721',
    TC: '649',
    TT: '868',
    VC: '784',
    VG: '284',
    VI: '340',
    KZ: '33|7',
    GG: '1481|7781|7839|7911',
    IM: '1624|74576|7[59]24|7624',
    JE: '1534|7509|7700|7797|7829|7937',
    VA: '06698',
    SJ: '79',
    CX: '89164',
    CC: '89162',
    YT: '269|639',
    BL: '590(?:2[7-9]|5[12]|87)',
    MF: '590(?:0[079]|[14]3|[27][79]|3[03-7]|5[0-268]|87)',
    BQ: '[347]',
    EH: '528[89]',
    AX: '18',
    TA: '8'
};

const PATTERNS: Record<string, string> = {
    US: '[2-9]\\d\\d[2-9]\\d{6}',
    CA: '[2-9]\\d\\d[2-9]\\d{6}',
    FR: '[1-9]\\d{8}',
    GB: '[1-9]\\d{6,9}',
    DE: '[1-9]\\d{5,12}',
    IT: '[0138]\\d{5,10}',
    ES: '[5-9]\\d{8}',
    PT: '[2-9]\\d{8}',
    NL: '[1-9]\\d{8}',
    BE: '[1-9]\\d{7,8}',
    CH: '[1-9]\\d{8}',
    AT: '[1-9]\\d{3,12}',
    SE: '[1-9]\\d{6,9}',
    NO: '[2-9]\\d{7}',
    DK: '[2-9]\\d{7}',
    PL: '[1-9]\\d{8}',
    CZ: '[2-9]\\d{8}',
    IE: '[1-9]\\d{6,8}',
    RU: '[3489]\\d{9}',
    KZ: '(?:33|7)\\d{8}',
    UA: '[3-9]\\d{8}',
    TR: '[2-58]\\d{9}',
    IN: '[6-9]\\d{9}|[1-5]\\d{9}',
    CN: '1[3-9]\\d{9}|[2-9]\\d{6,10}|10\\d{8}',
    JP: '[1-9]\\d{8,9}',
    KR: '[1-9]\\d{7,10}',
    AU: '[2-478]\\d{8}',
    NZ: '[2-9]\\d{7,9}',
    BR: '[1-9]{2}(?:9\\d{8}|[2-5]\\d{7})',
    MX: '[1-9]\\d{9}',
    ZA: '[1-8]\\d{8}',
    SG: '[3689]\\d{7}',
    HK: '[2-9]\\d{7}',
    AE: '[2-79]\\d{7,8}',
    SA: '[15]\\d{8}',
    IL: '[2-9]\\d{7,8}',
    EG: '[1-9]\\d{7,9}',
    MA: '[5-8]\\d{8}',
    NG: '[1-9]\\d{7,9}',
    PH: '[2-9]\\d{7,9}',
    ID: '[2-9]\\d{6,11}',
    MY: '[1-9]\\d{7,9}',
    TH: '[2-9]\\d{7,8}',
    VN: '[1-9]\\d{8,9}',
    AR: '[1-9]\\d{9,10}',
    CO: '[1-9]\\d{7,9}',
    CL: '[2-9]\\d{8}',
    PE: '[1-9]\\d{7,8}',
    GR: '[2-9]\\d{9}'
};

/** Trunk prefixes that are also the first digit of some national numbers: they are a trunk prefix only when this next digit does not follow. */
const TRUNK_NOT_BEFORE: Record<string, string> = { RU: '0', KZ: '0', TM: '0' };

const parseFormats = (spec: string | undefined): PhoneInputFormatRule[] | undefined =>
    spec
        ?.split(',')
        .map((rule) => {
            const colon = rule.indexOf(':');
            const leading = colon > -1 ? rule.slice(0, colon) : undefined;
            const [international, national] = (colon > -1 ? rule.slice(colon + 1) : rule).split('/');
            return { leadingDigits: leading, international, national };
        })
        .filter((rule) => rule.international);

/**
 * The built-in countries, in the order of the ISO codes, the main country of a shared dial code first.
 * @group Constants
 */
export const PHONE_INPUT_COUNTRIES: readonly PhoneInputCountryData[] = COUNTRY_LINES.trim()
    .split('\n')
    .map((line) => {
        const [code, dialCode, name, lengths, trunkPrefix] = line.split('|');
        const [min, max] = lengths.split('-').map(Number);
        return {
            code,
            dialCode,
            name,
            minLength: min,
            maxLength: max ?? min,
            trunkPrefix: trunkPrefix || undefined,
            formats: parseFormats(FORMATS[code]),
            leadingDigits: LEADING[code],
            pattern: PATTERNS[code]
        } satisfies PhoneInputCountryData;
    });

const BY_CODE = new Map(PHONE_INPUT_COUNTRIES.map((country) => [country.code, country]));

const BY_DIAL = new Map<string, PhoneInputCountryData[]>();
for (const country of PHONE_INPUT_COUNTRIES) {
    const list = BY_DIAL.get(country.dialCode) ?? [];
    list.push(country);
    BY_DIAL.set(country.dialCode, list);
}
for (const [dial, list] of BY_DIAL) {
    const main = list.find((country) => MAIN_COUNTRIES.includes(country.code)) ?? list[0];
    BY_DIAL.set(dial, [main, ...list.filter((country) => country !== main)]);
}

const regexCache = new Map<string, RegExp>();
const regex = (source: string, whole = false): RegExp => {
    const key = (whole ? '=' : '^') + source;
    let value = regexCache.get(key);
    if (!value) {
        value = new RegExp(whole ? `^(?:${source})$` : `^(?:${source})`);
        regexCache.set(key, value);
    }
    return value;
};

/** Digits of a text, ignoring every other character. */
export const phoneInputDigits = (text: string | null | undefined): string => (text ?? '').replace(/\D/g, '');

/**
 * The built-in data of a country, from its ISO 3166-1 alpha-2 code, in any case.
 * @group Utils
 */
export function phoneInputCountry(code: string | null | undefined): PhoneInputCountryData | undefined {
    return code ? BY_CODE.get(code.toUpperCase()) : undefined;
}

/**
 * The countries of a dial code, the main one first.
 * @group Utils
 */
export function phoneInputCountriesOfDialCode(dialCode: string): readonly PhoneInputCountryData[] {
    return BY_DIAL.get(dialCode) ?? [];
}

/**
 * Splits the digits that follow a `+` into a known dial code and the rest. Dial codes are prefix free,
 * so the first match is the only one.
 */
export function phoneInputSplitDialCode(digits: string): { dialCode: string; rest: string } | undefined {
    for (let length = 1; length <= 3 && length <= digits.length; length++) {
        const dialCode = digits.slice(0, length);
        if (BY_DIAL.has(dialCode)) {
            return { dialCode, rest: digits.slice(length) };
        }
    }
    return undefined;
}

/**
 * The country of a national number for a dial code: the country whose leading digits match, the
 * current country when it has the same dial code and nothing more specific matched, or the main one.
 */
export function phoneInputDetectCountry(dialCode: string, nationalNumber: string, current?: string): PhoneInputCountryData | undefined {
    const list = BY_DIAL.get(dialCode);
    if (!list) return undefined;
    const specific = list.find((country) => country.leadingDigits && regex(country.leadingDigits).test(nationalNumber));
    if (specific) return specific;
    const currentCountry = list.find((country) => country.code === current?.toUpperCase());
    return currentCountry ?? list[0];
}

/**
 * Removes the trunk prefix from the digits typed in national format. `trunk` tells whether a trunk
 * prefix was typed, also when it is not complete yet (the 0 of 06 in Hungary).
 */
export function phoneInputStripTrunk(digits: string, country: PhoneInputCountryData | undefined): { nationalNumber: string; trunk: string } {
    const prefix = country?.trunkPrefix;
    if (!prefix || !digits) return { nationalNumber: digits, trunk: '' };
    if (digits.length < prefix.length && prefix.startsWith(digits)) {
        return { nationalNumber: '', trunk: digits };
    }
    if (digits.startsWith(prefix)) {
        const next = digits.charAt(prefix.length);
        const notBefore = TRUNK_NOT_BEFORE[country.code];
        if (!notBefore || next !== notBefore) {
            return { nationalNumber: digits.slice(prefix.length), trunk: prefix };
        }
    }
    return { nationalNumber: digits, trunk: '' };
}

/** Groups digits by three, the last group taking four digits rather than leaving one alone. */
function groupGeneric(digits: string): string {
    if (digits.length <= 4) return digits;
    const groups: string[] = [];
    let index = 0;
    while (digits.length - index > 4) {
        groups.push(digits.slice(index, index + 3));
        index += 3;
    }
    groups.push(digits.slice(index));
    return groups.join(' ');
}

/** Fills a pattern with digits; the separators are added only between digits, and the digits beyond the pattern join its last group. */
function applyPattern(pattern: string, digits: string): string {
    let result = '';
    let pending = '';
    let index = 0;
    for (const char of pattern) {
        if (index >= digits.length) break;
        if (char === '#') {
            result += pending + digits[index++];
            pending = '';
        } else {
            pending += char;
        }
    }
    return result + digits.slice(index);
}

function findRule(nationalNumber: string, country: PhoneInputCountryData | undefined): PhoneInputFormatRule | undefined {
    return country?.formats?.find((rule) => !rule.leadingDigits || regex(rule.leadingDigits).test(nationalNumber));
}

/**
 * Formats a national number, complete or not, for the international (`+33 6 12 34 56 78` without the
 * dial code) or the national display (`06 12 34 56 78`, with the trunk prefix when `trunk` is given).
 * @group Utils
 */
export function phoneInputFormatNational(nationalNumber: string, country: PhoneInputCountryData | undefined, mode: 'international' | 'national' = 'international', trunk = ''): string {
    const rule = findRule(nationalNumber, country);
    const pattern = mode === 'national' && rule?.national !== undefined ? rule.national : rule?.international;
    const body = pattern !== undefined ? applyPattern(pattern, nationalNumber) : groupGeneric(nationalNumber);
    if (!trunk) return body.trimStart();
    if (!body) return trunk;
    const startsWithDigit = /^\d/.test(body);
    return startsWithDigit ? trunk + body : trunk + (body.startsWith(' ') ? '' : ' ') + body;
}

/**
 * Parses a phone number: an international number starting with `+` (any separators), or a national
 * number of `country`. Returns null for an empty text.
 * @group Utils
 */
export function phoneInputParse(text: string | null | undefined, country?: string | null): PhoneInputNumber | null {
    const raw = (text ?? '').trim();
    const digits = phoneInputDigits(raw);
    if (!digits) return null;
    if (raw.startsWith('+') || (!country && raw.startsWith('00') && digits.length > 4)) {
        const international = raw.startsWith('+') ? digits : digits.slice(2);
        const split = phoneInputSplitDialCode(international);
        if (!split) {
            return { country: undefined, dialCode: undefined, nationalNumber: international, e164: undefined, input: raw };
        }
        const detected = phoneInputDetectCountry(split.dialCode, split.rest, country ?? undefined);
        return { country: detected?.code, dialCode: split.dialCode, nationalNumber: split.rest, e164: `+${split.dialCode}${split.rest}`, input: raw };
    }
    const data = phoneInputCountry(country);
    if (!data) {
        return { country: undefined, dialCode: undefined, nationalNumber: digits, e164: undefined, input: raw };
    }
    const { nationalNumber } = phoneInputStripTrunk(digits, data);
    return { country: data.code, dialCode: data.dialCode, nationalNumber, e164: `+${data.dialCode}${nationalNumber}`, input: raw };
}

/**
 * Checks the length and the leading digits of a parsed number with the built-in metadata. It is a
 * light check that does not know which numbers are allocated.
 * @group Utils
 */
export function phoneInputCheck(number: PhoneInputNumber | null): PhoneInputValidationResult {
    if (!number || (!number.nationalNumber && !number.dialCode)) return { valid: false, reason: 'empty' };
    const data = phoneInputCountry(number.country);
    if (!data || !number.dialCode) return { valid: false, reason: 'country' };
    const length = number.nationalNumber.length;
    if (length < data.minLength) return { valid: false, reason: 'tooShort' };
    if (length > data.maxLength) return { valid: false, reason: 'tooLong' };
    if (data.pattern && !regex(data.pattern, true).test(number.nationalNumber)) return { valid: false, reason: 'invalid' };
    return { valid: true };
}

/**
 * Parses and checks a phone number with the built-in metadata (light check).
 * @param {string} text - An international number, or a national number of `country`.
 * @param {string} country - ISO code of the country of a national number.
 * @group Utils
 */
export function phoneInputValidate(text: string | null | undefined, country?: string | null): PhoneInputValidationResult {
    return phoneInputCheck(phoneInputParse(text, country));
}

/**
 * Formats a phone number.
 * @param {string} text - An international number, or a national number of `country`.
 * @param {PhoneInputValueFormat} format - `e164` (+33612345678), `international` (+33 6 12 34 56 78) or `national` (06 12 34 56 78).
 * @param {string} country - ISO code of the country of a national number.
 * @group Utils
 */
export function phoneInputFormat(text: string | null | undefined, format: PhoneInputValueFormat = 'e164', country?: string | null): string {
    const number = phoneInputParse(text, country);
    return number ? phoneInputFormatNumber(number, format) : '';
}

/** Formats a parsed number. A number without a known dial code is returned as typed. */
export function phoneInputFormatNumber(number: PhoneInputNumber, format: PhoneInputValueFormat): string {
    if (!number.dialCode) return number.input;
    const data = phoneInputCountry(number.country);
    switch (format) {
        case 'national':
            return phoneInputFormatNational(number.nationalNumber, data, 'national', data?.trunkPrefix ?? '');
        case 'international': {
            const national = phoneInputFormatNational(number.nationalNumber, data, 'international');
            return national ? `+${number.dialCode} ${national}` : `+${number.dialCode}`;
        }
        default:
            return number.e164 ?? number.input;
    }
}

/** Flag emoji of a country: its two regional indicator symbols. Shown as two letters where the system has no flag glyphs. */
export function phoneInputFlag(code: string): string {
    return code.toUpperCase().replace(/[A-Z]/g, (char) => String.fromCodePoint(0x1f1e6 + char.charCodeAt(0) - 65));
}
