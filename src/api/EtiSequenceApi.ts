import type {EtiSequence} from "../types/etiSequence.ts";
import {apiRequest, buildQueryString} from "./ApiClient.ts";

export const getEtiSequences = async (filters: {code?: string; description?: string; lastNumber?: number | string} = {}):Promise<EtiSequence[]> => {

    return apiRequest<EtiSequence[]>(
        `/api/admin/etiSeq${buildQueryString(filters)}`
    )
}
