export type TableFilterType = "text" | "number" | "date" | "boolean";
export type TableFilterOperator = "contains" | "notContains" | "startsWith" | "=" | "!=" | ">" | ">=" | "<" | "<=" | "in";
export type TableFilterCondition = {operator: TableFilterOperator; value: string};
export type TableFilterState = Record<string, TableFilterCondition>;
export type TableFilterSchema = Record<string, {label: string; type: TableFilterType}>;

const operators: Record<TableFilterType, TableFilterOperator[]> = {
    text: ["contains", "notContains", "startsWith", "=", "!=", "in"],
    number: ["=", "!=", ">", ">=", "<", "<=", "in"],
    date: ["=", "!=", ">", ">=", "<", "<=", "in"],
    boolean: ["=", "!=", "in"]
};

export function getTableFilterOperators(type: TableFilterType): TableFilterOperator[] {
    return operators[type];
}

export function inferTableFilterSchema<T>(columns: {key: string; header: string}[], rows: T[]): TableFilterSchema {
    const schema: TableFilterSchema = {};
    for (const column of columns) {
        if (column.key === "actions") continue;
        const value = rows[0] ? (rows[0] as Record<string, unknown>)[column.key] : undefined;
        const key = column.key.toLowerCase();
        let type: TableFilterType = "text";
        if (typeof value === "boolean" || /^(active|closed|terminal|forSale|registered|isActive|canBeOrdered)$/i.test(column.key)) type = "boolean";
        else if (typeof value === "number" || /(^id$|quantity|amount|price|count|days|availableStock|lastNumber|pickedQuantity|receivedQuantity)$/i.test(key)) type = "number";
        else if (value instanceof Date || /(date|At)$/i.test(column.key)) type = "date";
        schema[column.key] = {label: column.header, type};
    }
    return schema;
}

function quote(value: string): string { return JSON.stringify(value); }

export function serializeTableFilter(state: TableFilterState, schema: TableFilterSchema): string {
    return Object.entries(state).flatMap(([field, condition]) => {
        const type = schema[field]?.type;
        if (!type || !condition.value.trim()) return [];
        let value: string;
        if (condition.operator === "in") {
            const values = condition.value.split(/[\n,]/).map(item => item.trim()).filter(Boolean);
            if (!values.length) return [];
            value = `[${values.map(item => type === "text" || type === "date" ? quote(item) : item).join(", ")}]`;
        } else if (type === "text" || type === "date") value = quote(condition.value.trim());
        else value = condition.value.trim();
        return [`${field} ${condition.operator} ${value}`];
    }).join(" AND ");
}

function clauses(query: string): string[] {
    const output: string[] = []; let start = 0; let quoted = false; let escaped = false; let depth = 0;
    for (let i = 0; i < query.length; i++) {
        const ch = query[i];
        if (quoted) { if (escaped) escaped = false; else if (ch === "\\") escaped = true; else if (ch === '"') quoted = false; continue; }
        if (ch === '"') quoted = true;
        else if (ch === "[") depth++;
        else if (ch === "]") depth--;
        else if (depth === 0 && query.slice(i, i + 3).toUpperCase() === "AND" && (i === 0 || /\s/.test(query[i - 1])) && (i + 3 === query.length || /\s/.test(query[i + 3]))) {
            output.push(query.slice(start, i).trim()); start = i + 3; i += 2;
        }
        if (depth < 0) throw new Error("Ve filtru je neuzavřený seznam.");
    }
    if (quoted || depth !== 0) throw new Error("Ve filtru chybí uzavírací uvozovka nebo závorka.");
    const last = query.slice(start).trim(); if (last) output.push(last);
    return output;
}

function parseValue(raw: string): string {
    if (raw.startsWith('"')) {
        const value: unknown = JSON.parse(raw);
        if (typeof value !== "string") throw new Error("Textový filtr musí být v uvozovkách.");
        return value;
    }
    if (/^(true|false|-?(0|[1-9][0-9]*)(\.[0-9]+)?)$/.test(raw)) return raw;
    throw new Error("Neplatná hodnota filtru.");
}

export function parseTableFilter(query: string, schema: TableFilterSchema): TableFilterState {
    if (query.length > 4000) throw new Error("Filtrační dotaz je příliš dlouhý.");
    const parts = clauses(query);
    if (parts.length > 20) throw new Error("Filtr může obsahovat nejvýše 20 podmínek.");
    const result: TableFilterState = {};
    for (const part of parts) {
        const match = part.match(/^([A-Za-z][A-Za-z0-9_]*)\s+(startsWith|notContains|contains|in|!=|>=|<=|=|>|<)\s+(.+)$/i);
        if (!match) throw new Error(`Neplatná podmínka: ${part}`);
        const [, field, rawOperator, rawValue] = match;
        const definition = schema[field];
        if (!definition) throw new Error(`Neznámý sloupec: ${field}`);
        if (result[field]) throw new Error(`Sloupec ${field} je uveden vícekrát.`);
        const operator = rawOperator as TableFilterOperator;
        if (!operators[definition.type].includes(operator)) throw new Error(`Operátor ${operator} nelze použít pro ${definition.label}.`);
        let value: string;
        if (operator === "in") {
            const parsed: unknown = JSON.parse(rawValue);
            if (!Array.isArray(parsed) || parsed.length === 0 || parsed.length > 100) throw new Error("Seznam musí obsahovat 1 až 100 hodnot.");
            value = parsed.map(item => {
                if (!["string", "number", "boolean"].includes(typeof item)) throw new Error("Neplatná hodnota v seznamu.");
                return String(item);
            }).join(", ");
        } else value = parseValue(rawValue.trim());
        if (definition.type === "number" && value.split(", ").some(item => !Number.isFinite(Number(item)))) throw new Error("Číselný filtr obsahuje neplatnou hodnotu.");
        if (definition.type === "boolean" && value.split(", ").some(item => item !== "true" && item !== "false")) throw new Error('Boolean filtr může obsahovat pouze "true" nebo "false".');
        if (definition.type === "date" && value.split(", ").some(item => Number.isNaN(Date.parse(item)))) throw new Error("Datum filtru není platné.");
        result[field] = {operator, value};
    }
    return result;
}
