export function formatDateTime(
    value: string | null | undefined,
    includeSeconds = true
): string {
    if(!value) return "-";

    const normalized = value.replace("T", " ");
    const length = includeSeconds ? 19 : 16;

    return normalized.length >= length
        ? normalized.slice(0, length)
        : normalized;
}