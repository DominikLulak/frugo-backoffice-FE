import {useMemo, useState} from "react";
import {inferTableFilterSchema, parseTableFilter, serializeTableFilter, type TableFilterCondition, type TableFilterSchema, type TableFilterState} from "../utils/tableFilterDsl.ts";

export default function useTableFilter(schema: TableFilterSchema) {
    const [filters, setFilters] = useState<TableFilterState>({});
    const [query, setQuery] = useState("");
    const [validationError, setValidationError] = useState("");

    const updateFilter = (field: string, condition: TableFilterCondition | null) => {
        const next = {...filters};
        if (condition) next[field] = condition;
        else delete next[field];
        setFilters(next);
        setQuery(serializeTableFilter(next, schema));
        setValidationError("");
    };

    const updateQuery = (value: string) => { setQuery(value); setValidationError(""); };
    const apply = (onApply: (value: string) => void) => {
        try {
            setFilters(parseTableFilter(query, schema));
            setValidationError("");
            onApply(query);
        } catch (error) {
            setValidationError(error instanceof Error ? error.message : "Filtrační dotaz není platný.");
        }
    };
    const clear = (onClear: () => void) => {
        setFilters({}); setQuery(""); setValidationError(""); onClear();
    };

    return {filters, query, validationError, updateFilter, updateQuery, apply, clear};
}

export function useTableFilterSchema<T>(columns: {key: string; header: string}[], rows: T[]) {
    return useMemo(() => inferTableFilterSchema(columns, rows), [columns, rows]);
}
