import type {StockItem} from "../../../types/stock.ts";
import StockItemModal from "../../../components/stock/StockItemModal.tsx";
import useStockItemsList from "../../../hooks/stockItems/useStockItemsList.ts";
import useStockItemTableFilter from "../../../hooks/stockItems/useStockItemTableFilter.ts";
import useStockItemModal from "../../../hooks/stockItems/useStockItemModal.ts";
import useStockItemColumns from "../../../hooks/stockItems/useStockItemColumns.tsx";
import Table from "../../../components/common/Table.tsx";
import {downloadWarehouseItemQrLabel} from "../../../api/StockApi.ts";
import TableFilterQuery from "../../../components/common/filters/TableFilterQuery.tsx";
import {useState} from "react";

export default function StockItemsPage(){
    const {
        stockItems,
        totalElements,
        page,
        totalPages,
        fetchStockItems,
        loading,
        loadError
    } = useStockItemsList()

    const {
        filters,
        query,
        updateFilter,
        updateQuery,
        applyQuery,
        clearFilters
    } = useStockItemTableFilter()

    const [appliedQuery, setAppliedQuery] = useState("");

    const handleApplyFilter = (filterQuery: string) => {
        setAppliedQuery(filterQuery);
        void fetchStockItems(filterQuery, 0);
    };

    const handleClearFilters = () => {
        clearFilters();
        setAppliedQuery("");
        void fetchStockItems("", 0);
    };

    const stockItemModal = useStockItemModal()

    const handleDownloadLabel = async (stockItem: StockItem) => {
        try {
            await downloadWarehouseItemQrLabel(stockItem.id, stockItem.etiNumber);
        } catch (error) {
            console.error("Warehouse item label download failed:", error);
            window.alert("Nepodařilo se stáhnout QR štítek skladové položky.");
        }
    }

    const columns = useStockItemColumns({
        onDetail: stockItemModal.openDetail,
        onDownloadLabel: handleDownloadLabel,
        filters,
        onFilterChange: updateFilter
    })

    return(
        <div className="container-fluid">
            <TableFilterQuery
                query={query}
                error={loadError}
                totalCount={totalElements}
                visibleCount={stockItems.length}
                example={'productName contains "Orange" AND quantity >= 40'}
                onQueryChange={updateQuery}
                onApply={() => applyQuery(handleApplyFilter)}
                onClear={handleClearFilters}
            />

            <Table<StockItem>
                columns={columns}
                data={stockItems}
                getRowKey={(stockItem) => stockItem.id}
                loading={loading}
                error=""
                loadingText="Nacitam skladove polozky..."
                emptyMessage="Nebyly nalezeny zadne skladove polozky"
            />

            <div className="d-flex justify-content-end align-items-center gap-2 mt-3">
                <button className="btn btn-outline-secondary" disabled={loading || page <= 0}
                        onClick={() => void fetchStockItems(appliedQuery, page - 1)}>
                    Předchozí
                </button>
                <span className="text-muted">Stránka {totalPages === 0 ? 0 : page + 1} z {totalPages}</span>
                <button className="btn btn-outline-secondary" disabled={loading || page + 1 >= totalPages}
                        onClick={() => void fetchStockItems(appliedQuery, page + 1)}>
                    Další
                </button>
            </div>

            {stockItemModal.selectedStockItem && (
                <StockItemModal
                    stockItem={stockItemModal.selectedStockItem}
                    onClose={stockItemModal.closeDetail}
                />
            )}
        </div>
    )
}
