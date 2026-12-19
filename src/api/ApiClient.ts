import {API_URL} from "./config.ts";

type TableSearchState = {query: string; page: number; size: number};
type TableSearchPageInfo = {page: number; size: number; totalElements: number; totalPages: number};
const activeTableSearches = new Map<string, TableSearchState>();
const tableSearchPages = new Map<string, TableSearchPageInfo>();

export function setTableSearch(endpoint: string, query: string, page = 0, size = 20): void {
    const path = endpoint.split("?")[0];
    activeTableSearches.set(path, {query, page, size});
}

export function clearTableSearch(endpoint: string): void {
    const path = endpoint.split("?")[0];
    activeTableSearches.delete(path);
    tableSearchPages.delete(path);
}

export function getTableSearchPage(endpoint: string): TableSearchPageInfo | undefined {
    return tableSearchPages.get(endpoint.split("?")[0]);
}

function appendTableSearch(endpoint: string): string {
    const [path, query = ""] = endpoint.split("?");
    const search = activeTableSearches.get(path);
    if (!search) return endpoint;
    const params = new URLSearchParams(query);
    params.set("tableSearch", "true");
    params.set("page", String(search.page));
    params.set("size", String(search.size));
    if (search.query.trim()) params.set("filterQuery", search.query);
    else params.delete("filterQuery");
    return `${path}?${params.toString()}`;
}

export function buildQueryString(values: Record<string, string | number | boolean | null | undefined>): string {
    const params = new URLSearchParams();
    Object.entries(values).forEach(([key, value]) => {
        if (value !== null && value !== undefined && String(value).trim() !== "") {
            params.set(key, String(value));
        }
    });
    const query = params.toString();
    return query ? `?${query}` : "";
}

type ApiRequestOptions = {
    method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"
    body?: unknown;
    responseType?: "json" | "blob";
    skipTableSearch?: boolean;
}

export async function apiRequest<T>(
    endpoint: string,
    options: ApiRequestOptions = {}
):Promise<T> {
    const token = localStorage.getItem("token")

    const headers: HeadersInit = {
        Authorization: `Bearer ${token}`
    }

    const requestOptions: RequestInit = {
        method: options.method ?? "GET",
        headers
    }

    if(options.body !== undefined){
        headers ["Content-Type"] = "application/json"
        requestOptions.body = JSON.stringify(options.body)
    }

    const requestEndpoint = options.skipTableSearch || (options.method && options.method !== "GET")
        ? endpoint
        : appendTableSearch(endpoint);
    const isTableSearchRequest = requestEndpoint !== endpoint
        && new URLSearchParams(requestEndpoint.split("?")[1] ?? "").get("tableSearch") === "true";
    const response = await fetch(
        `${API_URL}${requestEndpoint}`,
        requestOptions
    )

    if(!response.ok){
        let message = `API request failed: ${response.status} ${response.statusText}`;
        try {
            const body = await response.json() as {reason?: string; message?: string; detail?: string};
            message = body.reason ?? body.message ?? body.detail ?? message;
        } catch { /* Response may not contain JSON. */ }
        throw new Error(
            message
        )
    }

    if (
        response.status === 204 ||
        response.headers.get("content-length") === "0"
    ) {
        return undefined as T;
    }

    if(options.responseType === "blob"){
        return await response.blob() as T;
    }

    const contentType = response.headers.get("content-type");

    if (!contentType?.includes("application/json")) {
        return undefined as T;
    }

    const result = await response.json() as T | TableSearchPageInfo & {content: T};
    if (isTableSearchRequest && result && typeof result === "object" && "content" in result
        && "totalElements" in result && "totalPages" in result) {
        const path = endpoint.split("?")[0];
        tableSearchPages.set(path, {
            page: result.page,
            size: result.size,
            totalElements: result.totalElements,
            totalPages: result.totalPages
        });
        return result.content as T;
    }
    return result as T
}
