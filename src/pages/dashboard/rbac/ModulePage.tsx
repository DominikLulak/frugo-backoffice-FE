import ModuleModal from "../../../components/rbac/modules/ModuleModal.tsx";
import useModuleList from "../../../hooks/rbac/modules/page/useModuleList.ts";
import useModuleTableColumns from "../../../hooks/rbac/modules/page/useModuleTableColumns.tsx";
import PageHeader from "../../../components/common/PageHeader.tsx";
import FilteredTable from "../../../components/common/FilteredTable.tsx";
import useModuleModal from "../../../hooks/rbac/modules/page/useModuleModal.ts";
import ModuleEditModal from "../../../components/rbac/modules/ModuleEditModal.tsx";
import type {Module} from "../../../types/role.ts";
import Filters, {createTextFilterFields} from "../../../components/common/filters/Filters.tsx";
import {useState} from "react";
import type {ModuleFilters} from "../../../hooks/rbac/modules/page/useModuleList.ts";

export default function ModulePage(){
    const { modules, fetchModules, loading, loadError} = useModuleList()
    const [filters, setFilters] = useState<ModuleFilters>({code: "", name: ""});
    const filterFields = createTextFilterFields(filters, {code: "Kód modulu", name: "Název modulu"},
        (field, value) => setFilters(previous => ({...previous, [field]: value})));

    const moduleModals = useModuleModal({
        onSaved: () => fetchModules(filters)
    })

    const columns = useModuleTableColumns({
        onDetail: moduleModals.openDetail,
        onEdit: moduleModals.openEdit
    })

    return(
        <div className="container-fluid">
            <PageHeader
                title="Seznam modulu"
                showTitle={false}
                actionLabel="Pridat modul"
                onAction={moduleModals.openCreate}
            />

            <Filters fields={filterFields} onSubmit={() => void fetchModules(filters)} />

            <FilteredTable<Module> endpoint="/api/admin/modules" onReload={async () => { await fetchModules(filters) }}
                columns={columns}
                data={modules}
                getRowKey={(module) => module.id}
                loading={loading}
                error={loadError}
                loadingText="Nacitam moduly..."
                emptyMessage="Nebyly nalezeny zadne moduly"
            />

            {moduleModals.selectedModule && (
                <ModuleModal
                    module={moduleModals.selectedModule}
                    onClose={moduleModals.closeDetail}
                    onRefresh={moduleModals.refreshSelectedModule}
                />
            )}

            <ModuleEditModal
                key={`${moduleModals.showEditModal}-${moduleModals.editingModule?.id ?? "new"}`}
                show={moduleModals.showEditModal}
                module={moduleModals.editingModule}
                onClose={moduleModals.closeEdit}
                onSaved={() => fetchModules(filters)}
            />
        </div>
    )
}
