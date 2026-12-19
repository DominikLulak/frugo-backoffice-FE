import useSectorTypesList from "../../../hooks/warehouses/sectorType/useSectorTypesList.ts";
import useSectorTypeModal from "../../../hooks/warehouses/sectorType/useSectorTypeModal.ts";
import useSectorTypeTableColumns from "../../../hooks/warehouses/sectorType/useSectorTypeTableColumns.tsx";
import PageHeader from "../../../components/common/PageHeader.tsx";
import FilteredTable from "../../../components/common/FilteredTable.tsx";
import SectorTypeEditModal from "../../../components/warehouses/sectorType/SectorTypeEditModal.tsx";
import Filters, {createTextFilterFields} from "../../../components/common/filters/Filters.tsx";
import {useState} from "react";
import type {SectorTypeFilters} from "../../../hooks/warehouses/sectorType/useSectorTypesList.ts";
import type {SectorType} from "../../../types/warehouse.ts";

export default function SectorTypePage(){
    const {sectorTypes, fetchSectorTypes, loadingSectorTypes, sectorTypesError} = useSectorTypesList()
    const [filters, setFilters] = useState<SectorTypeFilters>({code: "", name: "", description: ""});
    const filterFields = createTextFilterFields(filters,
        {code: "Kód sektoru", name: "Název", description: "Popis"},
        (field, value) => setFilters(previous => ({...previous, [field]: value})));
    const {
        editingSectorType, showEditModal, openEdit, openCreate, closeEdit
    } = useSectorTypeModal()

    const columns = useSectorTypeTableColumns({
        onEdit: openEdit
    })

    return(
        <div className="container-fluid">
            <PageHeader
                title="Seznam typu sektoru"
                showTitle={false}
                actionLabel="Pridat novy typ sektoru"
                onAction={openCreate}
            />

            <Filters fields={filterFields} onSubmit={() => void fetchSectorTypes(filters)} />

            <FilteredTable<SectorType> endpoint="/api/admin/warehouses/sectorTypes" onReload={async () => { await fetchSectorTypes(filters) }}
                columns={columns}
                data={sectorTypes}
                getRowKey={(sectorType) => sectorType.id}
                loading={loadingSectorTypes}
                error={sectorTypesError}
                loadingText="Nacitam typy sektoru..."
                emptyMessage="Nebyly nalezeny zadne typy sektoru"
            />

            <SectorTypeEditModal
                key={`${showEditModal}-${editingSectorType?.id ?? "new"}`}
                show={showEditModal}
                sectorType={editingSectorType}
                onClose={closeEdit}
                onSaved={() => fetchSectorTypes(filters)}
            />
        </div>
    )
}
