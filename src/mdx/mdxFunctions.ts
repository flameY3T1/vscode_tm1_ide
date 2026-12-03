// What the lists hold was measured, not taken from an MDX reference: the
// functions ran against TM1 11.8.02900.8 and 12.5.9 on 2026-11-21, next to an
// unknown name as control (docs/architecture/mdx-runner.md, "Measured function
// surface"; v12's navigation was measured on a throwaway hierarchy). `EXISTS`, `LEAVES(…)` as a function, `UNORDER` and `VISUALTOTALS`
// are rejected by both servers and therefore absent.

export interface MdxFunction {
  name: string;
  /** Monaco snippet body — uses $1..$n placeholders. */
  snippet: string;
  detail?: string;
  /**
   * The result holds members of the FIRST argument only; the other arguments
   * are values. A tuple there addresses a cell, it adds no dimension to the
   * set (`axisFactorsPure`).
   */
  setIsFirstArg?: true;
  /** The result is the cross product of its arguments — the function form of the infix `*`. */
  crossjoin?: true;
  /** Only this server generation accepts the name; the other rejects the statement. */
  only?: 'v11' | 'v12';
}

export const MDX_KEYWORDS: string[] = [
  'SELECT', 'FROM', 'WHERE', 'WITH', 'AS',
  'ON', 'COLUMNS', 'ROWS', 'PAGES', 'CHAPTERS', 'SECTIONS', 'AXIS',
  'NON', 'EMPTY', 'NOT', 'AND', 'OR', 'XOR',
  'SET', 'MEMBER',
  'CASE', 'WHEN', 'THEN', 'ELSE', 'END',
  'IS', 'NULL',
  'DIMENSION', 'CELL', 'PROPERTIES', 'SOLVE_ORDER', 'FORMAT_STRING',
  'TM1IGNORE_BADTUPLES',
  // Flags of DESCENDANTS, ORDER/TM1SORT, UNION/GENERATE, the drill functions,
  // HIERARCHIZE, COUNT and TM1TOGGLEDRILLSTATE.
  'SELF', 'AFTER', 'BEFORE', 'BEFORE_AND_AFTER', 'SELF_AND_AFTER', 'SELF_AND_BEFORE',
  'SELF_BEFORE_AFTER', 'LEAVES',
  'ASC', 'DESC', 'BASC', 'BDESC', 'ALL', 'RECURSIVE', 'POST',
  'EXCLUDEEMPTY', 'INCLUDEEMPTY', 'EXPAND_ABOVE', 'EXPAND_BELOW',
];

export const MDX_SET_FUNCTIONS: MdxFunction[] = [
  { name: 'MEMBERS',      snippet: 'MEMBERS' },
  { name: 'CHILDREN',     snippet: 'CHILDREN' },
  { name: 'DESCENDANTS',  snippet: 'DESCENDANTS(${1:set}, ${2:level})' },
  { name: 'ANCESTORS',    snippet: 'ANCESTORS(${1:member}, ${2:distance})' },
  { name: 'ASCENDANTS',   snippet: 'ASCENDANTS(${1:member})' },
  { name: 'ANCESTOR',     snippet: 'ANCESTOR(${1:member}, ${2:level})' },
  { name: 'HIERARCHIZE',  snippet: 'HIERARCHIZE(${1:set})' },
  { name: 'HIERARCHISE',  snippet: 'HIERARCHISE(${1:set})', only: 'v12' },
  { name: 'ORDER',        snippet: 'ORDER(${1:set}, ${2:expression}, ${3:BASC})', setIsFirstArg: true },
  { name: 'FILTER',       snippet: 'FILTER(${1:set}, ${2:condition})', setIsFirstArg: true },
  { name: 'DISTINCT',     snippet: 'DISTINCT(${1:set})' },
  { name: 'GENERATE',     snippet: 'GENERATE(${1:set1}, ${2:set2})' },
  { name: 'CROSSJOIN',    snippet: 'CROSSJOIN(${1:set1}, ${2:set2})', crossjoin: true },
  { name: 'NONEMPTYCROSSJOIN', snippet: 'NONEMPTYCROSSJOIN(${1:set1}, ${2:set2})', only: 'v12', crossjoin: true },
  { name: 'NEST',         snippet: 'NEST(${1:set1}, ${2:set2})', only: 'v12', crossjoin: true },
  { name: 'NONEMPTY',     snippet: 'NONEMPTY(${1:set})' },
  { name: 'UNION',        snippet: 'UNION(${1:set1}, ${2:set2})' },
  { name: 'INTERSECT',    snippet: 'INTERSECT(${1:set1}, ${2:set2})' },
  { name: 'EXCEPT',       snippet: 'EXCEPT(${1:set1}, ${2:set2})' },
  { name: 'EXTRACT',      snippet: 'EXTRACT(${1:set}, ${2:dimension})' },
  { name: 'HEAD',         snippet: 'HEAD(${1:set}, ${2:count})' },
  { name: 'TAIL',         snippet: 'TAIL(${1:set}, ${2:count})' },
  { name: 'SUBSET',       snippet: 'SUBSET(${1:set}, ${2:start}, ${3:count})' },
  { name: 'BOTTOMCOUNT',  snippet: 'BOTTOMCOUNT(${1:set}, ${2:count}, ${3:numeric})', setIsFirstArg: true },
  { name: 'TOPCOUNT',     snippet: 'TOPCOUNT(${1:set}, ${2:count}, ${3:numeric})', setIsFirstArg: true },
  { name: 'TOPPERCENT',   snippet: 'TOPPERCENT(${1:set}, ${2:pct}, ${3:numeric})', setIsFirstArg: true },
  { name: 'BOTTOMPERCENT', snippet: 'BOTTOMPERCENT(${1:set}, ${2:pct}, ${3:numeric})', setIsFirstArg: true },
  { name: 'TOPSUM',       snippet: 'TOPSUM(${1:set}, ${2:value}, ${3:numeric})', setIsFirstArg: true },
  { name: 'BOTTOMSUM',    snippet: 'BOTTOMSUM(${1:set}, ${2:value}, ${3:numeric})', setIsFirstArg: true },
  { name: 'DRILLDOWNMEMBER', snippet: 'DRILLDOWNMEMBER(${1:set}, ${2:members})' },
  { name: 'DRILLUPMEMBER', snippet: 'DRILLUPMEMBER(${1:set}, ${2:members})' },
  { name: 'DRILLDOWNLEVEL', snippet: 'DRILLDOWNLEVEL(${1:set})' },
  { name: 'DRILLUPLEVEL', snippet: 'DRILLUPLEVEL(${1:set})' },
  { name: 'DRILLDOWNLEVELTOP', snippet: 'DRILLDOWNLEVELTOP(${1:set}, ${2:count})', setIsFirstArg: true },
  { name: 'DRILLDOWNLEVELBOTTOM', snippet: 'DRILLDOWNLEVELBOTTOM(${1:set}, ${2:count})', setIsFirstArg: true },
  { name: 'DRILLDOWNMEMBERTOP', snippet: 'DRILLDOWNMEMBERTOP(${1:set}, ${2:members}, ${3:count})', setIsFirstArg: true },
  { name: 'DRILLDOWNMEMBERBOTTOM', snippet: 'DRILLDOWNMEMBERBOTTOM(${1:set}, ${2:members}, ${3:count})', setIsFirstArg: true },
  { name: 'TOGGLEDRILLSTATE', snippet: 'TOGGLEDRILLSTATE(${1:set}, ${2:members})' },
  { name: 'ADDCALCULATEDMEMBERS', snippet: 'ADDCALCULATEDMEMBERS(${1:set})' },
  { name: 'STRIPCALCULATEDMEMBERS', snippet: 'STRIPCALCULATEDMEMBERS(${1:set})' },
  { name: 'LASTPERIODS',  snippet: 'LASTPERIODS(${1:count}, ${2:member})' },
  { name: 'PERIODSTODATE', snippet: 'PERIODSTODATE(${1:level}, ${2:member})' },
  // v11 knows the four names and answers "Function not supported".
  { name: 'YTD',          snippet: 'YTD(${1:member})', only: 'v12' },
  { name: 'QTD',          snippet: 'QTD(${1:member})', only: 'v12' },
  { name: 'MTD',          snippet: 'MTD(${1:member})', only: 'v12' },
  { name: 'WTD',          snippet: 'WTD(${1:member})', only: 'v12' },
  // After a hierarchy: `[D].[H].GENERATIONS(1).MEMBERS`.
  { name: 'GENERATIONS',  snippet: 'GENERATIONS(${1:generation})', only: 'v12' },
  { name: 'STRTOSET',     snippet: 'STRTOSET(${1:string})' },
  { name: 'NAMETOSET',    snippet: 'NAMETOSET(${1:string})' },
];

export const MDX_TUPLE_FUNCTIONS: MdxFunction[] = [
  { name: 'IIF',          snippet: 'IIF(${1:cond}, ${2:thenExpr}, ${3:elseExpr})' },
  { name: 'PARENT',       snippet: 'PARENT' },
  { name: 'COUSIN',       snippet: 'COUSIN(${1:member}, ${2:ancestor})' },
  { name: 'PARALLELPERIOD', snippet: 'PARALLELPERIOD(${1:level}, ${2:index}, ${3:member})' },
  { name: 'OPENINGPERIOD', snippet: 'OPENINGPERIOD(${1:level}, ${2:member})' },
  { name: 'CLOSINGPERIOD', snippet: 'CLOSINGPERIOD(${1:level}, ${2:member})' },
  { name: 'LAG',          snippet: 'LAG(${1:index})' },
  { name: 'LEAD',         snippet: 'LEAD(${1:index})' },
  { name: 'STRTOMEMBER',  snippet: 'STRTOMEMBER(${1:string})' },
  { name: 'STRTOTUPLE',   snippet: 'STRTOTUPLE(${1:string})' },
  { name: 'SUM',          snippet: 'SUM(${1:set}, ${2:numericExpr})' },
  { name: 'AVG',          snippet: 'AVG(${1:set}, ${2:numericExpr})' },
  { name: 'AVERAGE',      snippet: 'AVERAGE(${1:set}, ${2:numericExpr})', only: 'v12' },
  { name: 'MIN',          snippet: 'MIN(${1:set}, ${2:numericExpr})' },
  { name: 'MAX',          snippet: 'MAX(${1:set}, ${2:numericExpr})' },
  { name: 'AGGREGATE',    snippet: 'AGGREGATE(${1:set}, ${2:numericExpr})' },
  { name: 'MEDIAN',       snippet: 'MEDIAN(${1:set}, ${2:numericExpr})' },
  { name: 'STDDEV',       snippet: 'STDDEV(${1:set}, ${2:numericExpr})' },
  { name: 'STDDEVP',      snippet: 'STDDEVP(${1:set}, ${2:numericExpr})' },
  { name: 'STDEV',        snippet: 'STDEV(${1:set}, ${2:numericExpr})' },
  { name: 'STDEVP',       snippet: 'STDEVP(${1:set}, ${2:numericExpr})' },
  { name: 'VAR',          snippet: 'VAR(${1:set}, ${2:numericExpr})' },
  { name: 'VARP',         snippet: 'VARP(${1:set}, ${2:numericExpr})' },
  { name: 'VARIANCE',     snippet: 'VARIANCE(${1:set}, ${2:numericExpr})' },
  { name: 'VARIANCEP',    snippet: 'VARIANCEP(${1:set}, ${2:numericExpr})' },
  { name: 'COUNT',        snippet: 'COUNT(${1:set})' },
  { name: 'DISTINCTCOUNT', snippet: 'DISTINCTCOUNT(${1:set})' },
  { name: 'NONEMPTYCOUNT', snippet: 'NONEMPTYCOUNT(${1:set})', only: 'v12' },
  { name: 'RANK',         snippet: 'RANK(${1:tuple}, ${2:set})' },
  { name: 'CORRELATION',  snippet: 'CORRELATION(${1:set}, ${2:y}, ${3:x})' },
  { name: 'COVARIANCE',   snippet: 'COVARIANCE(${1:set}, ${2:y}, ${3:x})' },
  { name: 'COVARIANCEN',  snippet: 'COVARIANCEN(${1:set}, ${2:y}, ${3:x})' },
  { name: 'LINREGPOINT',  snippet: 'LINREGPOINT(${1:value}, ${2:set}, ${3:y}, ${4:x})' },
  { name: 'LINREGSLOPE',  snippet: 'LINREGSLOPE(${1:set}, ${2:y}, ${3:x})' },
  { name: 'LINREGINTERCEPT', snippet: 'LINREGINTERCEPT(${1:set}, ${2:y}, ${3:x})' },
  { name: 'LINREGR2',     snippet: 'LINREGR2(${1:set}, ${2:y}, ${3:x})' },
  { name: 'LINREGVARIANCE', snippet: 'LINREGVARIANCE(${1:set}, ${2:y}, ${3:x})' },
  { name: 'COALESCEEMPTY', snippet: 'COALESCEEMPTY(${1:value}, ${2:fallback})' },
  { name: 'ISEMPTY',      snippet: 'ISEMPTY(${1:value})' },
  { name: 'ISLEAF',       snippet: 'ISLEAF(${1:member})' },
  { name: 'ISANCESTOR',   snippet: 'ISANCESTOR(${1:ancestor}, ${2:member})' },
  { name: 'ISSIBLING',    snippet: 'ISSIBLING(${1:member1}, ${2:member2})' },
  { name: 'ISGENERATION', snippet: 'ISGENERATION(${1:member}, ${2:generation})', only: 'v11' },
  { name: 'LOOKUPCUBE',   snippet: 'LOOKUPCUBE("${1:cube}", "${2:tuple}")' },
  { name: 'STRTOVALUE',   snippet: 'STRTOVALUE(${1:string})' },
  { name: 'MEMBERTOSTR',  snippet: 'MEMBERTOSTR(${1:member})' },
  { name: 'TUPLETOSTR',   snippet: 'TUPLETOSTR(${1:tuple})' },
  { name: 'SETTOSTR',     snippet: 'SETTOSTR(${1:set})' },
  { name: 'USERNAME',     snippet: 'USERNAME' },
  { name: 'LEN',          snippet: 'LEN(${1:string})' },
  { name: 'LEFT',         snippet: 'LEFT(${1:string}, ${2:count})' },
  { name: 'RIGHT',        snippet: 'RIGHT(${1:string}, ${2:count})' },
  { name: 'MID',          snippet: 'MID(${1:string}, ${2:start}, ${3:count})', only: 'v12' },
  { name: 'INSTR',        snippet: 'INSTR(${1:string}, ${2:search})' },
  { name: 'UCASE',        snippet: 'UCASE(${1:string})' },
  { name: 'LCASE',        snippet: 'LCASE(${1:string})' },
  { name: 'UPPER',        snippet: 'UPPER(${1:string})', only: 'v12' },
  { name: 'LOWER',        snippet: 'LOWER(${1:string})', only: 'v12' },
  { name: 'VAL',          snippet: 'VAL(${1:string})' },
  { name: 'CONTAINS',     snippet: 'CONTAINS(${1:string}, ${2:search})', only: 'v12' },
  { name: 'STARTSWITH',   snippet: 'STARTSWITH(${1:string}, ${2:prefix})', only: 'v12' },
  { name: 'ENDSWITH',     snippet: 'ENDSWITH(${1:string}, ${2:suffix})', only: 'v12' },
  // A regular expression, pattern FIRST: `".*"` matches every string, `"*"` none.
  { name: 'PATTERNMATCHES', snippet: 'PATTERNMATCHES(${1:regex}, ${2:string})', only: 'v12' },
  // v11 has no arithmetic functions at all — operators only (`^` for a power).
  { name: 'ABS',          snippet: 'ABS(${1:number})', only: 'v12' },
  { name: 'ROUND',        snippet: 'ROUND(${1:number}, ${2:digits})', only: 'v12' },
  { name: 'ROUNDUP',      snippet: 'ROUNDUP(${1:number})', only: 'v12' },
  { name: 'ROUNDDOWN',    snippet: 'ROUNDDOWN(${1:number})', only: 'v12' },
  { name: 'INT',          snippet: 'INT(${1:number})', only: 'v12' },
  { name: 'CEIL',         snippet: 'CEIL(${1:number})', only: 'v12' },
  { name: 'FLOOR',        snippet: 'FLOOR(${1:number})', only: 'v12' },
  { name: 'SQRT',         snippet: 'SQRT(${1:number})', only: 'v12' },
  { name: 'SQR',          snippet: 'SQR(${1:number})', only: 'v12' },
  { name: 'POWER',        snippet: 'POWER(${1:base}, ${2:exponent})', only: 'v12' },
  { name: 'POW',          snippet: 'POW(${1:base}, ${2:exponent})', only: 'v12' },
  { name: 'EXP',          snippet: 'EXP(${1:number})', only: 'v12' },
  { name: 'LN',           snippet: 'LN(${1:number})', only: 'v12' },
  // The natural logarithm, like LN: LOG(2) = 0.693.
  { name: 'LOG',          snippet: 'LOG(${1:number})', only: 'v12' },
  { name: 'LOG10',        snippet: 'LOG10(${1:number})', only: 'v12' },
  { name: 'DIVIDE',       snippet: 'DIVIDE(${1:numerator}, ${2:denominator})', only: 'v12' },
  { name: 'PI',           snippet: 'PI()', only: 'v12' },
  { name: 'E',            snippet: 'E()', only: 'v12' },
  { name: 'RAND',         snippet: 'RAND()', only: 'v12' },
  { name: 'RANDOM',       snippet: 'RANDOM()', only: 'v12' },
  { name: 'SIN',         snippet: 'SIN(${1:number})', only: 'v12' },
  { name: 'COS',         snippet: 'COS(${1:number})', only: 'v12' },
  { name: 'TAN',         snippet: 'TAN(${1:number})', only: 'v12' },
  { name: 'ASIN',        snippet: 'ASIN(${1:number})', only: 'v12' },
  { name: 'ACOS',        snippet: 'ACOS(${1:number})', only: 'v12' },
  { name: 'ATAN',        snippet: 'ATAN(${1:number})', only: 'v12' },
  { name: 'ARCSIN',      snippet: 'ARCSIN(${1:number})', only: 'v12' },
  { name: 'ARCCOS',      snippet: 'ARCCOS(${1:number})', only: 'v12' },
  { name: 'ARCTAN',      snippet: 'ARCTAN(${1:number})', only: 'v12' },
  { name: 'SINH',        snippet: 'SINH(${1:number})', only: 'v12' },
  { name: 'COSH',        snippet: 'COSH(${1:number})', only: 'v12' },
  { name: 'TANH',        snippet: 'TANH(${1:number})', only: 'v12' },
  { name: 'SINHYP',      snippet: 'SINHYP(${1:number})', only: 'v12' },
  { name: 'COSHYP',      snippet: 'COSHYP(${1:number})', only: 'v12' },
  { name: 'TANHYP',      snippet: 'TANHYP(${1:number})', only: 'v12' },
];

export const TM1_FUNCTIONS: MdxFunction[] = [
  { name: 'TM1SUBSETALL',       snippet: 'TM1SUBSETALL(${1:dimension})' },
  { name: 'TM1FILTERBYLEVEL',   snippet: 'TM1FILTERBYLEVEL(${1:set}, ${2:level})' },
  { name: 'TM1FILTERBYPATTERN', snippet: 'TM1FILTERBYPATTERN(${1:set}, ${2:pattern})' },
  { name: 'TM1SUBSETTOSET',     snippet: 'TM1SUBSETTOSET(${1:dimension}, ${2:subset})' },
  { name: 'TM1DRILLDOWNMEMBER', snippet: 'TM1DRILLDOWNMEMBER(${1:set}, ${2:set_filter})' },
  { name: 'TM1TOGGLEDRILLSTATE', snippet: 'TM1TOGGLEDRILLSTATE(${1:set}, ${2:members}, ${3:EXPAND_BELOW})' },
  { name: 'TM1TOGGLEEXPANDMODE', snippet: 'TM1TOGGLEEXPANDMODE(${1:set}, ${2:EXPAND_ABOVE})' },
  { name: 'TM1SORT',            snippet: 'TM1SORT(${1:set}, ${2:ASC})' },
  { name: 'TM1SORTBYINDEX',     snippet: 'TM1SORTBYINDEX(${1:set}, ${2:ASC})' },
  { name: 'TM1MEMBER',          snippet: 'TM1MEMBER(${1:tuple}, ${2:index})' },
  { name: 'TM1ROLLUP',          snippet: 'TM1ROLLUP(${1:set}, ${2:members})', only: 'v11' },
  { name: 'TM1TUPLESIZE',       snippet: 'TM1TUPLESIZE(${1:tuple})', only: 'v11' },
  { name: 'TM1DISTINCT',        snippet: 'TM1DISTINCT(${1:set})', only: 'v12' },
];

export const MEMBER_PROPERTIES: string[] = [
  'Members', 'AllMembers', 'Children', 'Siblings', 'Parent', 'FirstChild', 'LastChild',
  'FirstSibling', 'LastSibling', 'PrevMember', 'NextMember',
  'CurrentMember', 'DefaultMember', 'Properties', 'Item',
  'Level', 'Levels', 'Ordinal', 'Hierarchy', 'Dimension', 'Name', 'UniqueName', 'Value',
];

export const ALL_FUNCTIONS: MdxFunction[] = [
  ...MDX_SET_FUNCTIONS,
  ...MDX_TUPLE_FUNCTIONS,
  ...TM1_FUNCTIONS,
];

/**
 * Every function and member-property name that is not also a keyword, upper
 * case: the words both colourings put in the function group (`support.function.mdx`
 * in syntaxes/tm1mdx.tmLanguage.json, the `predefined` token in Monaco).
 */
export const MDX_FUNCTION_WORDS: string[] = [
  ...new Set([...ALL_FUNCTIONS.map((f) => f.name), ...MEMBER_PROPERTIES.map((p) => p.toUpperCase())]),
].filter((n) => !MDX_KEYWORDS.includes(n));

/** What a completion shows next to the name: the generation limit, if any. */
export function functionDetail(f: MdxFunction): string {
  return f.only ? `Function (${f.only} only)` : 'Function';
}
