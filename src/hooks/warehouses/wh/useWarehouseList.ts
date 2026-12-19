import {useCallback, useEffect, useState} from "react";
import type {Warehouse} from "../../../types/warehouse.ts";
import {getWarehouses} from "../../../api/WarehouseApi.ts";

export type WarehouseFilters = {code: string; name: string; description: string};

export default function useWarehouseList(){
    const [warehouses, setWarehouses] = useState<Warehouse[]>([])
    const [loading, setLoading] = useState(false)
    const [loadError, setLoadError] = useState("")

    const fetchWarehouses = useCallback(async (filters?: WarehouseFilters) => {
        try {
            setLoading(true)
            setLoadError("")

            const data = await getWarehouses(filters)
            setWarehouses(data)
        }catch{
            setLoadError("Nepodarilo se nacist sklady")
        }finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        void fetchWarehouses()
    }, [fetchWarehouses]);

    return{
        warehouses, loading, loadError, fetchWarehouses
    }
}
