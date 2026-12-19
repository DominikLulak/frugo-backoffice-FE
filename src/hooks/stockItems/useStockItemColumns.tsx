import type {StockItem} from "../../types/stock.ts";
import type {TableColumn} from "../../components/common/Table.tsx";
import type {
    StockItemFilterCondition,
    StockItemFilterField,
    StockItemFilters
} from "../../utils/stockItemFilters.ts";
import {STOCK_ITEM_FILTER_FIELDS} from "../../utils/stockItemFilters.ts";
import TableColumnFilter from "../../components/common/filters/TableColumnFilter.tsx";
import DetailButton from "../../components/common/buttons/DetailButton.tsx";
import PdfButton from "../../components/common/buttons/PdfButton.tsx";

type Props = {
    onDetail: (stockItem: StockItem) => void;
    onDownloadLabel: (stockItem: StockItem) => Promise<void>;
    filters: StockItemFilters;
    onFilterChange: (
        field: StockItemFilterField,
        condition: StockItemFilterCondition | null
    ) => void;
}

export default function useStockItemColumns({
    onDetail,
    onDownloadLabel,
    filters,
    onFilterChange
}: Props): TableColumn<StockItem>[] {
    const filter = (field: StockItemFilterField) => (
        <TableColumnFilter
            field={field}
            label={STOCK_ITEM_FILTER_FIELDS[field].label}
            type={STOCK_ITEM_FILTER_FIELDS[field].type}
            condition={filters[field]}
            onChange={(changedField, condition) =>
                onFilterChange(changedField as StockItemFilterField, condition)
            }
        />
    );

    return [
        {
            key: "categoryCode",
            header: "Kategorie",
            render: stockItem => stockItem.categoryCode,
            filter: filter("categoryCode")
        },
        {
            key: "productType",
            header: "Typ",
            render: stockItem => stockItem.productType,
            filter: filter("productType")
        },
        {
            key: "productName",
            header: "Název",
            render: stockItem => stockItem.productName,
            filter: filter("productName")
        },
        {
            key: "productCode",
            header: "Kód produktu",
            render: stockItem => stockItem.productCode,
            filter: filter("productCode")
        },
        {
            key: "palletNumber",
            header: "Číslo nadřazené palety",
            render: stockItem => stockItem.palletNumber ?? "-",
            filter: filter("palletNumber")
        },
        {
            key: "etiNumber",
            header: "ETI číslo",
            render: stockItem => stockItem.etiNumber,
            filter: filter("etiNumber")
        },
        {
            key: "quantity",
            header: "Množství",
            render: stockItem => `${stockItem.quantity} kg`,
            filter: filter("quantity")
        },
        {
            key: "allocatedQuantity",
            header: "Rezervováno",
            render: stockItem => `${stockItem.allocatedQuantity} kg`,
            filter: filter("allocatedQuantity")
        },
        {
            key: "availableQuantity",
            header: "Volné",
            render: stockItem => `${stockItem.availableQuantity} kg`,
            filter: filter("availableQuantity")
        },
        {
            key: "expirationDate",
            header: "Expirace",
            render: stockItem => stockItem.expirationDate,
            filter: filter("expirationDate")
        },
        {
            key: "warehouseCode",
            header: "Sklad",
            render: stockItem => stockItem.warehouseCode,
            filter: filter("warehouseCode")
        },
        {
            key: "locationCode",
            header: "Lokace",
            render: stockItem => stockItem.locationCode,
            filter: filter("locationCode")
        },
        {
            key: "terminal",
            header: "Uzavřeno",
            render: stockItem => stockItem.terminal ? "Ano" : "Ne",
            filter: filter("terminal")
        },
        {
            key: "actions",
            header: "Akce",
            render: stockItem => (
                <div className="d-flex gap-2">
                    <DetailButton onClick={() => onDetail(stockItem)} />
                    <PdfButton onClick={() => onDownloadLabel(stockItem)} />
                </div>
            )
        }
    ];
}
