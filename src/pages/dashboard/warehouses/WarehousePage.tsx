import type {Warehouse} from "../../../types/warehouse.ts";
import WarehouseModal from "../../../components/warehouses/wh/WarehouseModal.tsx";
import useWarehouseList from "../../../hooks/warehouses/wh/useWarehouseList.ts";
import useWarehouseModal from "../../../hooks/warehouses/wh/useWarehouseModal.ts";
import useWarehouseTableColumns from "../../../hooks/warehouses/wh/useWarehouseTableColumns.tsx";
import PageHeader from "../../../components/common/PageHeader.tsx";
import FilteredTable from "../../../components/common/FilteredTable.tsx";
import WarehouseEditModal from "../../../components/warehouses/wh/WarehouseEditModal.tsx";
import Filters, {createTextFilterFields} from "../../../components/common/filters/Filters.tsx";
import {useState} from "react";
import type {WarehouseFilters} from "../../../hooks/warehouses/wh/useWarehouseList.ts";

export default function WarehousePage(){
    const {warehouses, loading, loadError, fetchWarehouses} = useWarehouseList()
    const [filters, setFilters] = useState<WarehouseFilters>({code: "", name: "", description: ""});
    const filterFields = createTextFilterFields(filters,
        {code: "Kód skladu", name: "Název skladu", description: "Popis"},
        (field, value) => setFilters(previous => ({...previous, [field]: value})));
    const {
        selectedWarehouse, editingWarehouse, showEditModal,
        openDetail, closeDetail, openCreate, openEdit, closeEdit,
        handleWarehouseSave
    } = useWarehouseModal({
        onSaved: () => fetchWarehouses(filters)
    })

    const columns = useWarehouseTableColumns({
        onDetail: openDetail,
        onEdit: openEdit
    })

    return(
        <div className="container-fluid">
            <PageHeader
                title="Seznam skladu"
                showTitle={false}
                actionLabel="Pridat sklad"
                onAction={openCreate}
            />

            <Filters fields={filterFields} onSubmit={() => void fetchWarehouses(filters)} />

            <FilteredTable<Warehouse> endpoint="/api/admin/warehouses" onReload={async () => { await fetchWarehouses(filters) }}
                columns={columns}
                data={warehouses}
                getRowKey={(warehouse) => warehouse.id}
                loading={loading}
                error={loadError}
                loadingText="Nacitam sklady..."
                emptyMessage="Nebyly nalezeny zadne sklady"
            />

            <WarehouseEditModal
                key={`${showEditModal}-${editingWarehouse?.id ?? "new"}`}
                show={showEditModal}
                warehouse={editingWarehouse}
                onClose={closeEdit}
                onSaved={() => fetchWarehouses(filters)}
            />

            {selectedWarehouse && (
                <WarehouseModal
                    warehouse={selectedWarehouse}
                    onClose={closeDetail}
                    onSaved={handleWarehouseSave}
                />
            )}
        </div>
    )
}
