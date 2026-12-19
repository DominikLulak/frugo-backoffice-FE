import {useCallback, useEffect, useState} from "react";
import type {StockItem} from "../../types/stock.ts";
import {searchStockItems} from "../../api/StockApi.ts";

export default function useStockItemsList() {
    const [stockItems, setStockItems] = useState<StockItem[]>([]);
    const [totalElements, setTotalElements] = useState(0);
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [loading, setLoading] = useState(false);
    const [loadError, setLoadError] = useState("");

    const fetchStockItems = useCallback(async (query: string = "", requestedPage: number = 0) => {
        try {
            setLoading(true);
            setLoadError("");

            const result = await searchStockItems(query, requestedPage);
            setStockItems(result.content);
            setTotalElements(result.totalElements);
            setPage(result.page);
            setTotalPages(result.totalPages);
        } catch (error) {
            setLoadError(error instanceof Error
                ? error.message
                : "Nepodařilo se načíst skladové položky.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void fetchStockItems();
    }, [fetchStockItems]);

    return {
        stockItems,
        fetchStockItems,
        totalElements,
        page,
        totalPages,
        loading,
        loadError
    };
}
