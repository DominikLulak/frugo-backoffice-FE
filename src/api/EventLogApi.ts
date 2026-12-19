import type {EventLog, EventLogDetail} from "../types/event.ts";
import {apiRequest, buildQueryString} from "./ApiClient.ts";

export const getEventLogs = async (filters: {id?: string; eventCode?: string; employeeName?: string; description?: string} = {}):Promise<EventLog[]> => {

    return apiRequest<EventLog[]>(
        `/api/admin/eventLogs${buildQueryString(filters)}`
    )
}

export const getEventLogDetail = async (
    eventLogId: number
):Promise<EventLogDetail> => {

    return apiRequest<EventLogDetail>(
        `/api/admin/eventLogs/${eventLogId}`
    )
}
