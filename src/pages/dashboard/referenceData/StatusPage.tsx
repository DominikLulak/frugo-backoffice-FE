import useStatusList from "../../../hooks/referenceData/status/useStatusList.ts";
import FilteredTable from "../../../components/common/FilteredTable.tsx";
import type {Status} from "../../../types/referenceData.ts";
import useStatusTableColumns from "../../../hooks/referenceData/status/useStatusTableColumns.ts";
import Filters, {createTextFilterFields} from "../../../components/common/filters/Filters.tsx";
import {useState} from "react";
import type {StatusFilters} from "../../../hooks/referenceData/status/useStatusList.ts";

export default function StatusPage(){
    const {statuses, loading, error, fetchStatuses} = useStatusList()
    const [filters, setFilters] = useState<StatusFilters>({code: "", name: "", description: ""});
    const filterFields = createTextFilterFields(filters,
        {code: "Kód statusu", name: "Název", description: "Popis"},
        (field, value) => setFilters(previous => ({...previous, [field]: value})));

    const columns = useStatusTableColumns()

    return(
        <div className="container-fluid">
            <Filters fields={filterFields} onSubmit={() => void fetchStatuses(filters)} />
            <FilteredTable<Status> endpoint="/api/admin/statuses" onReload={async () => { await fetchStatuses(filters) }}
                columns={columns}
                data={statuses}
                getRowKey={(status) => status.id}
                loading={loading}
                error={error}
                loadingText="Nacitam statusy"
                emptyMessage="Nebyli nalezeny zadne statusy"
            />

        </div>
    )
}
