import type {ReactNode} from "react";
import Table, {type TableColumn} from "./Table.tsx";
import TableFilterQuery from "./filters/TableFilterQuery.tsx";
import TableColumnFilter from "./filters/TableColumnFilter.tsx";
import useTableFilter, {useTableFilterSchema} from "../../hooks/useTableFilter.ts";
import {clearTableSearch, getTableSearchPage, setTableSearch} from "../../api/ApiClient.ts";
import type {TableFilterCondition, TableFilterType} from "../../utils/tableFilterDsl.ts";
import {useEffect, useState} from "react";

export type {TableColumn} from "./Table.tsx";

type Props<T> = {
    endpoint: string;
    columns: TableColumn<T>[];
    data: T[];
    getRowKey: (item: T) => string | number;
    onReload: () => void | Promise<void>;
    loading?: boolean;
    error?: string;
    loadingText?: string;
    emptyMessage?: string;
    className?: string;
    getRowClassName?: (item: T) => string;
};

export default function FilteredTable<T>(props: Props<T>) {
    const [appliedQuery, setAppliedQuery] = useState("");
    const [page, setPage] = useState(0);
    const pageSize = 20;
    setTableSearch(props.endpoint, appliedQuery, page, pageSize);
    useEffect(() => () => clearTableSearch(props.endpoint), [props.endpoint]);
    const schema = useTableFilterSchema(props.columns, props.data);
    const filter = useTableFilter(schema);
    const columns = props.columns.map(column => {
        const definition = schema[column.key];
        if (!definition || column.key === "actions") return column;
        const condition = filter.filters[column.key];
        const control: ReactNode = <TableColumnFilter
            field={column.key}
            label={definition.label}
            type={definition.type as TableFilterType}
            condition={condition}
            onChange={(field, value) => filter.updateFilter(field, value as TableFilterCondition | null)}
        />;
        return {...column, filter: control};
    });

    const apply = (query: string) => {
        setAppliedQuery(query);
        setPage(0);
        setTableSearch(props.endpoint, query, 0, pageSize);
        void props.onReload();
    };
    const clear = () => {
        setAppliedQuery("");
        setPage(0);
        setTableSearch(props.endpoint, "", 0, pageSize);
        void props.onReload();
    };
    const pageInfo = getTableSearchPage(props.endpoint);
    const totalCount = pageInfo?.totalElements ?? props.data.length;
    const totalPages = pageInfo?.totalPages ?? (props.data.length ? 1 : 0);
    const changePage = (nextPage: number) => {
        setPage(nextPage);
        setTableSearch(props.endpoint, appliedQuery, nextPage, pageSize);
        void props.onReload();
    };

    return <>
        <TableFilterQuery
            query={filter.query}
            error={filter.validationError}
            totalCount={totalCount}
            visibleCount={props.data.length}
            example={'productName contains "Orange" AND quantity >= 40'}
            onQueryChange={filter.updateQuery}
            onApply={() => filter.apply(apply)}
            onClear={() => filter.clear(clear)}
        />
        <Table<T> {...props} columns={columns} />
        <div className="d-flex justify-content-end align-items-center gap-2 mt-3">
            <button type="button" className="btn btn-outline-secondary" disabled={props.loading || page <= 0}
                    onClick={() => changePage(page - 1)}>Předchozí</button>
            <span className="text-muted">Stránka {totalPages === 0 ? 0 : page + 1} z {totalPages}</span>
            <button type="button" className="btn btn-outline-secondary" disabled={props.loading || page + 1 >= totalPages}
                    onClick={() => changePage(page + 1)}>Další</button>
        </div>
    </>;
}
