# Identifier research and validation decisions

Research date: 9 December 2026. This is a format-checking specification, not an authoritative registry. Links below preserve the consulted sources. Some government PDFs were available as indexed page extracts while direct retrieval failed; this limitation is recorded rather than claiming a complete official specification was read.

## Sources and evidence strength

| Ref | Source | Used for | Access / caveat |
| --- | --- | --- | --- |
| S1 | [FIU-IND FINGate Reports User Manual v1.4](https://www.fiuindia.gov.in/pdfs/quicklinks/User_Manual_Reports_FINGate_Portal.pdf#page=70) | 21-character pattern, L/U, year position, classification list; ULT continues on p.71 | Government source; indexed pp.70-71 inspected. Direct URL rejected retrieval. Not a comprehensive MCA allocation specification; list omits OPC. |
| S2 | [RBI committee report, section VII.42](https://rbi.org.in/SCRIPTs/PublicationReportDetails.aspx?FromDate=3%2F18%2F2009&SECID=21&SUBSECID=0) | Six segment lengths, NIC 2004 industry reference, legacy PUB description | Historical government report, also indexed in [MoSPI report, printed p.149](https://mospi.gov.in/sites/default/files/publication_reports/HLC_report_25mar09.pdf#page=159). It calls public class PUB, whereas modern examples use PLC. |
| S3 | [MCA companies registered up to 1980](https://www.mca.gov.in/Ministry/pdf/llpreg_1980.pdf#page=1) | 1857 example, PN code, 99999 industry, zero-padded registration | Government historical examples; indexed first page inspected. Direct retrieval failed. These are historic records, not current verification. |
| S4 | [MCA LLP registrations in 2009](https://www.mca.gov.in/Ministry/pdf/List%20of%20LLPs-2009.pdf#page=1) | Domestic AAA-0001 and consecutive examples | Government actual historical examples; indexed first page inspected. Direct retrieval failed. |
| S5 | [MCA company registrations in 2014](https://www.mca.gov.in/Ministry/pdf/List_of_Companies_2014.pdf#page=134) | OPC example U01403WB2014OPC204627; UR example | Indexed extract; historical evidence supporting OPC beyond S1 list. |
| S6 | [MCA STK-5 company list](https://www.mca.gov.in/Ministry/pdf/STK5ListOfCOSearchable.pdf#page=36) | TG2011 examples and 99999 | Indexed extract. Demonstrates that formation date of today's state must not constrain incorporation year. |
| S7 | [MCA LLP Form 8 instruction kit](https://www.mca.gov.in/content/dam/mca-aem-forms/instructionkits/Instruction%20Kit_LLP%20Form%20No.%208.pdf#page=7) | Distinction between LLP and foreign LLP identifiers; address supplied by records | Indexed pp.7/9 inspected. Does not establish a complete FLLPIN character grammar. |
| S8 | [CAclubIndia CIN article](https://www.caclubindia.com/articles/corporate-identity-number-cin--25559.asp) | Supplemental PN = Pune, Maharashtra; structured example | Full relevant article inspected. Practitioner source, dated 2015; its FTC wording is not used as a legal conclusion. |
| S9 | [CS Pratik K Shah state-code guide](https://learn.cspratik.com/docs/other-resources/state-codes-cin-format/) and [OfinLegal format guide](https://ofinlegal.com/tools-calculators/cin-llpin-lookup/) | Supplemental state tables and class terminology | Practitioner sources; not a binding official code registry. The tables/labels have gaps and conflicting terminology. |
| S10 | [HyperVerge API format documentation](https://docs.internal.hyperverge.co/modules-and-apis/india/apis/KYB%20APIs/fetch_company_llp_master_data_api/) | Secondary evidence of FAAA-DDDD foreign pattern | Provider documentation, not MCA. Used only to recognise a foreign-like input and explain unsupported scope, not certify it as valid. |
| S11 | [MCA Find LLPIN service](https://www.mca.gov.in/content/mca/global/en/mca/fo-llp-services/find-llpin.html) and [MCA master-data catalogue on data.gov.in](https://data.gov.in/catalog/company-master-data) | Separate official record lookup / registered entity data | Lookup source exists; app does not call it, solve CAPTCHA or claim registry verification. |
| S12 | [ISID working paper 232, Annexure 2](https://isid.org.in/wp-content/uploads/2022/07/WP232.pdf#page=52) | Contradictory FLC interpretation and incomplete ownership inference | Research institution paper calls FLC a public foreign subsidiary; S1 calls it financial lease. Therefore UI deliberately avoids a definitive FLC expansion. |

## CIN grammar and policy

Indices in the code are zero-based, but user messages use one-based character positions.

| Characters | Width / rule | Confidence and limitations |
| --- | --- | --- |
| 1 | L or U | Explicit in S1/S2; decode as encoded listed/unlisted indicator, not current exchange verification. |
| 2-6 | Five ASCII digits | S2 associates the industry portion with NIC 2004. No complete, current version-aware allocation check is implemented. Accept 99999 (S3/S6) and leading zeroes. Do not assume a NIC-2008/2025 whitelist applies to every historical CIN. |
| 7-8 | Two letters in supported table | Evidence from government examples plus practitioner tables. State means encoded registered-office jurisdiction; not incorporation location. No formation-year cross-check. Unknown code is unsupported by this checker, not proof of a forged company. |
| 9-12 | Four ASCII digits, non-zero, <= supplied current year | Position from S1/S2. Rejecting a future year is an application plausibility rule. S3 has 1857; this is an observed early example, not proof of a statutory minimum. Earlier positive years accepted with a caution. |
| 13-15 | Three-letter supported classification | S1 plus OPC from S5 and legacy PUB from S2. Does not prove current legal classification or ownership. |
| 16-21 | Six ASCII digits | S2/S3 support ROC-wise serial structure and zero padding. No authoritative all-zero exclusion or global uniqueness rule found. All-zero segment accepted structurally with a caution. |

No check digit / checksum was identified in the consulted material. No cross-rule such as “every PLC is listed” is imposed: public company and listed company are distinct concepts.

## State / jurisdiction table

Supported codes: AN, AP, AR, AS, BR, CH, CT, DN, DD, DL, GA, GJ, HR, HP, JK, JH, KA, KL, LD, MP, MH, MN, ML, MZ, NL, OR, PY, PB, RJ, SK, TN, TG, TR, UP, UR, WB, PN. Human-readable meanings are in the exported `STATES` table in `dist/validator.js`.

Special handling:

- OR is retained and labelled Odisha (Orissa code).
- UR is retained and labelled Uttarakhand (Uttaranchal code).
- PN is retained and labelled Maharashtra (Pune jurisdiction code), supported by S3 plus S8. It must not be mapped to Pondicherry.
- PY is Puducherry.
- DN and DD remain accepted as legacy territory codes; the app does not rewrite them to a merged-territory code.
- CT and TG are the researched CIN codes. Vehicle/ISO aliases are not assumed equivalent.
- Search did not establish authoritative current CIN allocations for TS, OD, UK, UT, LA or CG. Those are outside this table and produce a message telling the user to check the source/MCA. This coverage gap is explicit, not a statement that no such identifier can ever exist.
- JK is displayed without deciding whether a particular record belongs to the historical state or current union-territory boundaries. The CIN alone is not a reliable jurisdiction history.

## Company classification table

The implementation supports PLC (public limited), PTC (private limited), OPC (one-person), NPL (not-for-profit licence), GOI (central government), SGC (state government), FTC (foreign subsidiary classification/private), GAP/GAT (public/private association or guarantee classification), ULL/ULT (public/private unlimited liability). FLC is accepted but not expanded definitively because S1 and S12 conflict. PUB is accepted with a legacy-source caution, based on S2, without claiming it is a current allocation.

These are encoded labels only. For example, a foreign-owned business can have PTC instead of FTC; absence of FTC does not prove domestic ownership. See S12.

## LLPIN and variants

S4 establishes the domestic presentation: three ASCII letters, ASCII hyphen, four digits. This is **8 characters including the hyphen**, even when sources describe 7 alphanumeric characters. Example: AAA-0001. Series and number segment are shown, but no state, year, listing status or company name is derived.

FLLPIN is officially a separate identifier type (S7), not interchangeable with domestic LLPIN. S10 describes FAAA-DDDD, but an official comprehensive grammar was not located. This prototype recognises that shape and explicitly reports it unsupported. It does not certify FLLPIN validity. FCRN and other identifiers are outside scope.

Unofficial reports of two-letter AA-1234 identifiers were found, including a [discussion describing later correction to AAA-DDDD](https://groups.google.com/g/csmysore/c/vRqPssXFoTQ). That is not sufficient authoritative evidence for a new supported variant. Four-letter domestic prefixes and missing hyphens are likewise not automatically accepted. Do not silently insert missing characters.

No authoritative rule excluding 0000 was established. It passes structural checking with an allocation caution. “Format valid” is deliberately weaker than “issued by MCA.”

## Examples used in tests

| Identifier | Provenance | What the test establishes |
| --- | --- | --- |
| L17110MH1973PLC019786 | Assignment PDF | Required example decodes structurally |
| AAA-1234 | Assignment PDF | Required illustrative LLPIN shape |
| AAA-0001 | S4 | Documented historical domestic LLPIN shape |
| U74999RJ1857PLC000649 | S3 | Do not reject 19th-century year |
| U22211PN1872PTC000006 | S3 | Preserve PN and zero padding; meaning from S8 |
| L99999MH1863PLC000002 | S3 | Do not reject legacy 99999 industry |
| U72300TG2011PTC074000 | S6 | Do not compare incorporation year with Telangana formation |

Other tests deliberately mutate segments or construct synthetic identifiers. Synthetic examples are not claimed to exist in official records.
