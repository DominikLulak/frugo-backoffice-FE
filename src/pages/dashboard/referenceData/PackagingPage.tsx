import usePackagingList from "../../../hooks/referenceData/packaging/usePackagingList.ts";
import usePackagingModal from "../../../hooks/referenceData/packaging/usePackagingModal.ts";
import usePackagingTableColumns from "../../../hooks/referenceData/packaging/usePackagingTableColumns.tsx";
import PageHeader from "../../../components/common/PageHeader.tsx";
import FilteredTable from "../../../components/common/FilteredTable.tsx";
import type {Packaging} from "../../../types/product.ts";
import PackagingEditModal from "../../../components/referenceData/packaging/PackagingEditModal.tsx";
import Filters, {createTextFilterFields} from "../../../components/common/filters/Filters.tsx";
import {useState} from "react";
import type {PackagingFilters} from "../../../hooks/referenceData/packaging/usePackagingList.ts";

export default function PackagingPage(){
    const {packagings, fetchPackaging, loading, loadError} = usePackagingList()
    const [filters, setFilters] = useState<PackagingFilters>({code: "", name: "", description: ""});
    const filterFields = createTextFilterFields(filters,
        {code: "Kód balení", name: "Název", description: "Popis"},
        (field, value) => setFilters(previous => ({...previous, [field]: value})));
    const {editingPackaging, showEditModal,
        openCreate, openEdit, closeEdit} = usePackagingModal()

    const columns = usePackagingTableColumns({
        onEdit: openEdit
    })

    return(
        <div className="container-fluid">
            <PageHeader
                title="Seznam typu baleni"
                showTitle={false}
                actionLabel="Pridat novy typ baleni"
                onAction={openCreate}
            />

            <Filters fields={filterFields} onSubmit={() => void fetchPackaging(filters)} />

            <FilteredTable<Packaging> endpoint="/api/admin/warehouses/packaging" onReload={async () => { await fetchPackaging(filters) }}
                columns={columns}
                data={packagings}
                getRowKey={(packaging) => packaging.id}
                loading={loading}
                error={loadError}
                loadingText="Nacitam typy baleni..."
                emptyMessage="Nebyly nalezeny zadne typy baleni"
            />

            <PackagingEditModal
                key={`${showEditModal}-${editingPackaging?.id ?? "new"}`}
                show={showEditModal}
                packaging={editingPackaging}
                onClose={closeEdit}
                onSaved={() => fetchPackaging(filters)}
            />
        </div>
    )
}
