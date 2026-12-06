import {apiRequest} from "./ApiClient.ts";

export const downloadPdf = async (endpoint: string, filename: string): Promise<void> => {
    const blob = await apiRequest<Blob>(endpoint, {responseType: "blob"});
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => window.URL.revokeObjectURL(url), 1000);
};
