import {useCallback, useEffect, useState} from "react";
import type {Department} from "../../types/department.ts";
import {getDepartments} from "../../api/DepartmentApi.ts";

export type DepartmentFilters = {code: string; name: string; description: string};

export default function useDepartment(){
    const [departments, setDepartments] = useState<Department[]>([])

    const [loading, setLoading] = useState(false)
    const [loadError, setLoadError] = useState("")

    const fetchDepartments = useCallback(async (filters?: DepartmentFilters) => {
        try{
            setLoading(true)
            setLoadError("")

            const data = await getDepartments(filters)
            setDepartments(data)
        }catch{
            setLoadError("Nepodarilo se nacist oddeleni")
        }finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        void fetchDepartments()
    }, [fetchDepartments]);

    return{
        departments,
        fetchDepartments,
        loading,
        loadError
    }
}
