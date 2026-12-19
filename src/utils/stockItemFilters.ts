import {
    getTableFilterOperators,
    parseTableFilter,
    serializeTableFilter,
    type TableFilterCondition,
    type TableFilterOperator,
    type TableFilterSchema,
    type TableFilterState,
    type TableFilterType
} from "./tableFilterDsl.ts";

export type StockItemFilterField =
    | "categoryCode" | "productType" | "productName" | "productCode"
    | "palletNumber" | "etiNumber" | "quantity" | "allocatedQuantity"
    | "availableQuantity" | "expirationDate" | "warehouseCode"
    | "locationCode" | "terminal";

export type StockItemFilterValueType = TableFilterType;
export type StockItemFilterOperator = TableFilterOperator;
export type StockItemFilterCondition = TableFilterCondition;
export type StockItemFilters = Partial<Record<StockItemFilterField, StockItemFilterCondition>>;

export const STOCK_ITEM_FILTER_FIELDS: Record<StockItemFilterField, {label: string; type: StockItemFilterValueType}> = {
    categoryCode: {label: "Kategorie", type: "text"},
    productType: {label: "Typ", type: "text"},
    productName: {label: "Název", type: "text"},
    productCode: {label: "Kód produktu", type: "text"},
    palletNumber: {label: "Číslo nadřazené palety", type: "text"},
    etiNumber: {label: "ETI číslo", type: "text"},
    quantity: {label: "Množství", type: "number"},
    allocatedQuantity: {label: "Rezervováno", type: "number"},
    availableQuantity: {label: "Volné", type: "number"},
    expirationDate: {label: "Expirace", type: "date"},
    warehouseCode: {label: "Sklad", type: "text"},
    locationCode: {label: "Lokace", type: "text"},
    terminal: {label: "Uzavřeno", type: "boolean"}
};

const schema = STOCK_ITEM_FILTER_FIELDS as TableFilterSchema;

export function getStockItemFilterOperators(type: StockItemFilterValueType): StockItemFilterOperator[] {
    return getTableFilterOperators(type);
}

export function getStockItemFilterOperatorLabel(operator: StockItemFilterOperator): string {
    const labels: Record<StockItemFilterOperator, string> = {
        contains: "obsahuje", notContains: "neobsahuje", startsWith: "začíná",
        "=": "je", "!=": "není", ">": ">", ">=": "≥", "<": "<", "<=": "≤", in: "seznam"
    };
    return labels[operator];
}

export function serializeStockItemFilters(filters: StockItemFilters): string {
    return serializeTableFilter(filters as TableFilterState, schema);
}

export function parseStockItemFilterQuery(query: string): StockItemFilters {
    return parseTableFilter(query, schema) as StockItemFilters;
}
