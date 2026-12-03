/**
 * Functions valid in TM1 Rules, keyed lowercase — the ONE list for the rule
 * editor completion, its syntax colours and the `.rux` completion.
 *
 * This is an ALLOWLIST, unlike the TI editor which filters by `!sig.rulesOnly`.
 * New signatures therefore show up in TI on their own but must be added here by
 * hand — which is how ROUNDP stayed missing. `ruleFunctionAllowlist.test.ts`
 * guards both directions: no key without a signature, no rulesOnly function left
 * out. Membership follows IBM's own wording ("valid in both rules and
 * TurboIntegrator processes"); TI-only functions must NOT be listed.
 *
 * DB is deliberately absent: it has no entry in `KNOWN_SIGNATURES` and is pushed
 * as an explicit suggestion in `registerWordCompletions` instead. Listing it here
 * did nothing.
 *
 * NValue and SValue are deliberately absent too, and for a different reason: they
 * are not functions but TurboIntegrator LOCAL VARIABLES, meaningful only when
 * `DatasourceType='VIEW'` (IBM docs, `?topic=variables-nvalue` / `?topic=tlv-svalue`).
 * They live in `tiLogicVisualizer/tiSystemVars.ts` and belong to TI, not to rules.
 *
 * (`roundp` etc. were missing from two copies of this list until 2026-11-28.)
 */
export const RULES_FUNCTION_KEYS = new Set([
  'cellgetn', 'cellgets', 'cellputn', 'cellputs',
  'cellisupdateable',
  'attrs', 'attrn',
  'elementindex', 'elementname', 'elementlevel',
  'elementcomponent', 'elementcomponentcount', 'elementweight',
  'elementtype', 'elementparent', 'elementparentcount',
  'dimsiz', 'dimnm', 'dimix', 'dtype', 'dnlev', 'dnext',
  'elpar', 'elparn', 'elcomp', 'elcompn', 'elweight', 'ellev',
  'elisanc', 'elispar', 'eliscomp',
  'elementfirst', 'elementnext', 'elementisancestor', 'elementiscomponent', 'elementisparent',
  'hierarchy', 'hierarchycount', 'hierarchyindex', 'hierarchyn',
  'consolidatechildren', 'consolidatedavg', 'consolidatedcount', 'consolidatedcountunique',
  'consolidatedmax', 'consolidatedmin',
  'undef', 'undefvals', 'undefinedcellvalue', 'isundefinedcellvalue', 'isleaf', 'stet',
  'cellvaluen', 'cellvalues',
  'str', 'trim', 'long', 'scan', 'subst', 'upper', 'lower',
  'char', 'code', 'fill', 'capit', 'delet', 'insrt', 'numbr',
  'int', 'round', 'abs', 'mod', 'max', 'min', 'exp', 'sign',
  'log', 'ln', 'sqrt', 'sin', 'cos', 'tan', 'acos', 'asin', 'atan',
  'fv', 'pv', 'paymt',
  'now', 'today', 'date', 'dates', 'time', 'dayno', 'month', 'year', 'day',
  'timst',
  'isund',
  'numbertostring', 'stringtonumber', 'expand',
  'rand',
  // Checked live against the IBM docs (2026-08-07): 'valid in both rules and
  // TurboIntegrator processes'.
  'roundp', 'elementcount', 'elementattrn', 'elementattrs', 'levelcount', 'codew', 'tabdim',
]);
