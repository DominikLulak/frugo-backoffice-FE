import type {EventLog} from "../../../types/event.ts";
import EventLogModal from "../../../components/event/EventLogModal.tsx";
import useEventLogList from "../../../hooks/event/eventLog/useEventLogList.ts";
import useEventLogTableColumns from "../../../hooks/event/eventLog/useEventLogTableColumns.tsx";
import useEventLogModal from "../../../hooks/event/eventLog/useEventLogModal.ts";
import FilteredTable from "../../../components/common/FilteredTable.tsx";
import Filters, {createTextFilterFields} from "../../../components/common/filters/Filters.tsx";
import {useState} from "react";
import type {EventLogFilters} from "../../../hooks/event/eventLog/useEventLogList.ts";

export default function EventLogPage(){

    const {eventLogs, fetchEventLogs, loading, loadError} = useEventLogList()
    const [filters, setFilters] = useState<EventLogFilters>({id: "", eventCode: "", employeeName: "", description: ""});
    const filterFields = createTextFilterFields(filters,
        {id: "ID eventu", eventCode: "Kód eventu", employeeName: "Zaměstnanec", description: "Popis"},
        (field, value) => setFilters(previous => ({...previous, [field]: value})));
    const {selectedEventLog, openDetail, closeDetail} = useEventLogModal()

    const columns = useEventLogTableColumns({
        onDetail: openDetail
    })

    return(
        <div className="container-fluid">
            <Filters fields={filterFields} onSubmit={() => void fetchEventLogs(filters)} />
            <FilteredTable<EventLog> endpoint="/api/admin/eventLogs" onReload={async () => { await fetchEventLogs(filters) }}
                columns={columns}
                data={eventLogs}
                getRowKey={(eventLog) => eventLog.id}
                loading={loading}
                error={loadError}
                loadingText="Nacitam event logy..."
                emptyMessage="Nebyly nalezeny zadne event logy"
            />


            {selectedEventLog && (
                <EventLogModal
                    eventLog={selectedEventLog}
                    onClose={closeDetail}
                />
            )}
        </div>
    )
}
