import type {EtiSequence} from "../../../types/etiSequence.ts";
import useEtiSeqList from "../../../hooks/referenceData/etiSeq/useEtiSeqList.ts";
import useEtiSeqTableColumns from "../../../hooks/referenceData/etiSeq/useEtiSeqTableColumns.ts";
import FilteredTable from "../../../components/common/FilteredTable.tsx";
import Filters, {createTextFilterFields} from "../../../components/common/filters/Filters.tsx";
import {useState} from "react";
import type {EtiSequenceFilters} from "../../../hooks/referenceData/etiSeq/useEtiSeqList.ts";

export default function EtiSequencePage(){
    const {etiSequences, fetchEtiSeq, loading, error} = useEtiSeqList()
    const [filters, setFilters] = useState<EtiSequenceFilters>({code: "", description: "", lastNumber: ""});
    const filterFields = createTextFilterFields(filters,
        {code: "Kód", description: "Popis", lastNumber: "Poslední číslo sekvence"},
        (field, value) => setFilters(previous => ({...previous, [field]: value})));

    const columns = useEtiSeqTableColumns()

    return(
        <div className="container-fluid">
            <Filters fields={filterFields} onSubmit={() => void fetchEtiSeq(filters)} />
            <FilteredTable<EtiSequence> endpoint="/api/admin/etiSeq" onReload={async () => { await fetchEtiSeq(filters) }}
                columns={columns}
                data={etiSequences}
                getRowKey={(sequence) => sequence.id}
                loading={loading}
                error={error}
                loadingText="Nacitam sekvence"
                emptyMessage="Nepodarilo se nacist eti sekvence"
            />
        </div>
    )
}
