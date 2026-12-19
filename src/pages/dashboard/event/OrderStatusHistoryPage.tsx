import useOrderStatusHistoryList from "../../../hooks/event/purchaseOrderHistory/useOrderStatusHistoryList.ts";
import useOrderStatusHistoryFilters from "../../../hooks/event/purchaseOrderHistory/useOrderStatusHistoryFilters.ts";
import useOrderStatusHistoryColumns from "../../../hooks/event/purchaseOrderHistory/useOrderStatusHistoryColumns.ts";
import Filters from "../../../components/common/filters/Filters.tsx";
import FilteredTable from "../../../components/common/FilteredTable.tsx";
import type {OrderStatusHistory} from "../../../types/event.ts";

export default function OrderStatusHistoryPage(){
    const {
        statusHistories, filters, updateFilters, fetchStatusHistories,
        loading, loadError
    } = useOrderStatusHistoryList()

    const filteredFields = useOrderStatusHistoryFilters({
        filters, updateFilters
    })

    const handleFilter = async () => {
        await fetchStatusHistories(true, filters)
    }

    const columns = useOrderStatusHistoryColumns()

    return(
        <div className="container-fluid">
            <Filters
                fields={filteredFields}
                onSubmit={handleFilter}
            />

            <FilteredTable<OrderStatusHistory> endpoint="/api/admin/orderStatusHistories" onReload={async () => { await handleFilter() }}
                columns={columns}
                data={statusHistories}
                getRowKey={(statusHistory) => statusHistory.id}
                loading={loading}
                error={loadError}
                loadingText="Nacitam zmeny statusu objednavek..."
                emptyMessage="Nebyly nalezeny zadne zmeny stavu objednavek"
            />
        </div>
    )
}
