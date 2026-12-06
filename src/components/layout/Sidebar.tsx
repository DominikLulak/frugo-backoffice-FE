import {useLocation} from "react-router-dom";
import {type SidebarSection, sidebarGroups} from "../../config/sidebarConfig.ts";
import {hasPermission} from "../../utils/permissions.ts";
import {useState} from "react";
import SidebarLink from "./SidebarLink.tsx";

export default function Sidebar(){
    const location = useLocation()

    const visibleGroups = sidebarGroups.map((group) => {
        const sections: SidebarSection[] = group.sections ?? [
            {label: "", items: group.items ?? []}
        ];

        return {
            id: group.id,
            label: group.label,
            sections: sections
                .map((section) => ({
                    ...section,
                    items: section.items.filter((item) => hasPermission(item.permission)),
                }))
                .filter((section) => section.items.length > 0),
        };
    }).filter((group) => group.sections.length > 0);

    const [openGroups, setOpenGroups] = useState<string[]>(() =>
        visibleGroups.filter((group) => group.sections.some((section) =>
            section.items.some((item) => location.pathname === item.path)
        ))
            .map((group) => group.id)
    );

    const toggleGroup = (groupId: string) => {
        setOpenGroups((previous) =>
            previous.includes(groupId)
                ? previous.filter((id) => id !== groupId)
                : [...previous, groupId]
        )
    }

    const menuButton = (active: boolean) =>
        `btn w-100 text-start d-flex justify-content-between align-items-center mb-2 ${
            active ? "btn-outline-light" : "btn-dark"
        }`;

    return(
            <div className="bg-dark text-white sidebar">
                <div className="p-3 border-bottom">
                    <h3 className="m-0">
                        Fru<span className="text-success">go</span>
                    </h3>
                </div>

                <div className="p-2">
                    {visibleGroups.map((group) => {
                        const isOpen = openGroups.includes(group.id)

                        const hasActiveItem = group.sections.some((section) =>
                            section.items.some((item) => item.path === location.pathname)
                        )

                        return(
                            <div key={group.id}>
                                <button
                                    type="button"
                                    className={menuButton(
                                        isOpen || hasActiveItem
                                    )}
                                    onClick={() => toggleGroup(group.id)}
                                    aria-expanded={isOpen}
                                >
                                    <span>{group.label}</span>
                                    <span>{isOpen ? "▲" : "▼"}</span>
                                </button>

                                {isOpen && (
                                    <div className="ms-3 mb-2">
                                        {group.sections.map((section) => (
                                            <div key={`${group.id}-${section.label || "items"}`}>
                                                {section.label && (
                                                    <div className="small text-uppercase text-secondary fw-semibold mt-3 mb-2">
                                                        {section.label}
                                                    </div>
                                                )}
                                                {section.items.map((item) => (
                                                    <SidebarLink
                                                        key={item.path}
                                                        to={item.path}
                                                        label={item.label}
                                                    />
                                                ))}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )
                    })}
                </div>
            </div>
    )
}
