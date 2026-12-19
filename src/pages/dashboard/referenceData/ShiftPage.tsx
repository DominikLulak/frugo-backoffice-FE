import type {Shift} from "../../../types/referenceData.ts";
import useShiftList from "../../../hooks/referenceData/shift/useShiftList.ts";
import useShiftModal from "../../../hooks/referenceData/shift/useShiftModal.ts";
import useShiftTableColumns from "../../../hooks/referenceData/shift/useShiftTableColumns.tsx";
import PageHeader from "../../../components/common/PageHeader.tsx";
import FilteredTable from "../../../components/common/FilteredTable.tsx";
import ShiftEditModal from "../../../components/referenceData/shifts/ShiftEditModal.tsx";
import Filters, {createTextFilterFields} from "../../../components/common/filters/Filters.tsx";
import {useState} from "react";
import type {ShiftFilters} from "../../../hooks/referenceData/shift/useShiftList.ts";

export default function ShiftPage(){
    const {shifts, fetchShifts, loading, loadError} = useShiftList()
    const [filters, setFilters] = useState<ShiftFilters>({code: "", description: ""});
    const filterFields = createTextFilterFields(filters, {code: "Kód směny", description: "Popis"},
        (field, value) => setFilters(previous => ({...previous, [field]: value})));
    const {
        editingShift, openEdit, showEditModal, openCreate, closeEdit
    } = useShiftModal()

    const columns = useShiftTableColumns({
        onEdit: openEdit
    })

    return(
        <div className="container-fluid">
            <PageHeader
                title="Seznam smen"
                showTitle={false}
                actionLabel="Pridat novou smenu"
                onAction={openCreate}
            />

            <Filters fields={filterFields} onSubmit={() => void fetchShifts(filters)} />

            <FilteredTable<Shift> endpoint="/api/admin/shifts" onReload={async () => { await fetchShifts(filters) }}
                columns={columns}
                data={shifts}
                getRowKey={(shift) => shift.id}
                loading={loading}
                error={loadError}
                loadingText="Nacitam smeny..."
                emptyMessage="Nebyly nalezeny zadne smeny"
            />

            <ShiftEditModal
                key={`${showEditModal}-${editingShift?.id ?? "new"}`}
                show={showEditModal}
                shift={editingShift}
                onClose={closeEdit}
                onSaved={() => fetchShifts(filters)}
            />
        </div>
    )
}
