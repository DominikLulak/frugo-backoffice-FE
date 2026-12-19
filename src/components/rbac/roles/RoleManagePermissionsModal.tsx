import {useMemo, useState} from "react";
import type {RoleDetail} from "../../../types/role.ts";
import useRolePermissionManager from "../../../hooks/rbac/roles/detail/useRolePermissionManager.ts";
import BaseModal from "../../common/modal/BaseModal.tsx";
import ModalActions from "../../common/modal/ModalActions.tsx";

type Props = {
    role: RoleDetail;
    onClose: () => void;
    onSaved: () => void | Promise<void>;
}

export default function RoleManagePermissionsModal({
    role,
    onClose,
    onSaved
}: Props) {
    const [search, setSearch] = useState("");
    const [expandedIds, setExpandedIds] = useState<Set<number>>(
        () => new Set()
    );

    const {
        groups,
        loading,
        loadError,
        saving,
        saveError,
        selectedIds,
        assignedIds,
        addedCount,
        removedCount,
        togglePermission,
        toggleGroup,
        save
    } = useRolePermissionManager({role, onSaved, onClose});

    const hasSearch = search.trim().length > 0;

    const filteredGroups = useMemo(() => {
        const query = search.trim().toLocaleLowerCase();

        if (!query) {
            return groups.map(group => ({
                ...group,
                visiblePermissions: group.permissions
            }));
        }

        return groups.map(group => {
            const moduleMatches = group.moduleName
                .toLocaleLowerCase()
                .includes(query);

            const visiblePermissions = moduleMatches
                ? group.permissions
                : group.permissions.filter(permission =>
                    [
                        permission.permissionCode,
                        permission.permissionName,
                        permission.permissionDescription
                    ]
                        .join(" ")
                        .toLocaleLowerCase()
                        .includes(query)
                );

            return {...group, visiblePermissions};
        }).filter(group => group.visiblePermissions.length > 0);
    }, [groups, search]);

    const toggleExpanded = (moduleId: number) => {
        setExpandedIds(current => {
            const next = new Set(current);

            if (next.has(moduleId)) {
                next.delete(moduleId);
            } else {
                next.add(moduleId);
            }

            return next;
        });
    };

    return (
        <BaseModal
            title={`Spravovat oprávnění – ${role.name}`}
            onClose={onClose}
            level={2}
            footer={
                <ModalActions
                    onCancel={onClose}
                    onSubmit={() => void save()}
                    cancelText="Zrušit"
                    submitText={`Uložit změny (+${addedCount} / −${removedCount})`}
                    loadingText="Ukládám…"
                    isLoading={saving}
                    submitDisabled={
                        loading ||
                        !!loadError ||
                        (addedCount === 0 && removedCount === 0)
                    }
                />
            }
        >
            {saveError && (
                <div className="alert alert-danger">
                    {saveError}
                </div>
            )}

            <label
                htmlFor="role-permission-search"
                className="form-label"
            >
                Vyhledávání podle modulu nebo oprávnění
            </label>
            <input
                id="role-permission-search"
                type="search"
                className="form-control mb-2"
                placeholder="Název modulu, kód nebo název oprávnění"
                value={search}
                onChange={event => setSearch(event.target.value)}
                disabled={loading || !!loadError}
            />

            <div className="form-text mb-3">
                Kategorie jsou ve výchozím stavu sbalené. Zaškrtávátko u modulu
                vybere nebo zruší všechna oprávnění tohoto modulu.
            </div>

            {loading && (
                <div className="text-muted">Načítám oprávnění…</div>
            )}

            {loadError && (
                <div className="text-danger">{loadError}</div>
            )}

            {!loading && !loadError && filteredGroups.length === 0 && (
                <div className="text-muted">
                    {hasSearch
                        ? "Vyhledávání neodpovídají žádná oprávnění."
                        : "Nejsou dostupná žádná oprávnění."}
                </div>
            )}

            {!loading && !loadError && filteredGroups.map(group => {
                const expanded = hasSearch || expandedIds.has(group.moduleId);
                const selectedInModule = group.permissions.filter(
                    permission => selectedIds.has(permission.id)
                ).length;
                const allSelected =
                    selectedInModule === group.permissions.length;
                const partiallySelected =
                    selectedInModule > 0 && !allSelected;
                const assignedInModule = group.permissions.filter(
                    permission => assignedIds.has(permission.id)
                ).length;

                return (
                    <section key={group.moduleId} className="card mb-2">
                        <div className="card-header d-flex align-items-center gap-2">
                            <input
                                type="checkbox"
                                className="form-check-input mt-0"
                                id={`module-select-${group.moduleId}`}
                                checked={allSelected}
                                ref={element => {
                                    if (element) {
                                        element.indeterminate = partiallySelected;
                                    }
                                }}
                                onChange={() => toggleGroup(group)}
                                disabled={saving}
                                aria-label={
                                    `Vybrat všechna oprávnění modulu ${group.moduleName}`
                                }
                            />

                            <label
                                className="form-check-label fw-semibold"
                                htmlFor={`module-select-${group.moduleId}`}
                            >
                                {group.moduleName}
                                <span className="text-muted fw-normal ms-1">
                                    ({assignedInModule}/{group.permissions.length})
                                </span>
                            </label>

                            <button
                                type="button"
                                className="btn btn-link btn-sm ms-auto"
                                onClick={() => toggleExpanded(group.moduleId)}
                                aria-expanded={expanded}
                            >
                                {expanded ? "Skrýt" : "Rozbalit"}
                            </button>
                        </div>

                        {expanded && (
                            <div className="card-body">
                                {group.visiblePermissions.map(permission => (
                                    <div
                                        key={permission.id}
                                        className="form-check mb-2"
                                    >
                                        <input
                                            type="checkbox"
                                            className="form-check-input"
                                            id={`permission-${permission.id}`}
                                            checked={selectedIds.has(permission.id)}
                                            onChange={() =>
                                                togglePermission(permission.id)
                                            }
                                            disabled={saving}
                                        />
                                        <label
                                            className="form-check-label"
                                            htmlFor={`permission-${permission.id}`}
                                        >
                                            <span className="fw-semibold">
                                                {permission.permissionName}
                                            </span>
                                            <span className="text-muted ms-1">
                                                ({permission.permissionCode})
                                            </span>
                                            {permission.permissionDescription && (
                                                <span className="d-block text-muted small">
                                                    {permission.permissionDescription}
                                                </span>
                                            )}
                                        </label>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                );
            })}

            {!loading && !loadError && (
                <div className="text-muted small mt-3">
                    Přidat: {addedCount} · Odebrat: {removedCount}
                </div>
            )}
        </BaseModal>
    );
}
