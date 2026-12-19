import type {Status} from "../types/referenceData.ts";
import {apiRequest, buildQueryString} from "./ApiClient.ts";

export const getStatuses = async (filters: {code?: string; name?: string; description?: string} = {}): Promise<Status[]> => {

    return apiRequest<Status[]>(
        `/api/admin/statuses${buildQueryString(filters)}`
    )
}
