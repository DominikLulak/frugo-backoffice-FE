import {useState} from "react";
import Sidebar from "./Sidebar.tsx";
import Topbar from "./Topbar.tsx";
import {Outlet} from "react-router-dom";
import {useLocation} from "react-router-dom";
import {sidebarGroups} from "../../config/sidebarConfig.ts";

export default function DashboardLayout(){
    const [sidebarOpen, setSidebarOpen] = useState(true)
    const {pathname} = useLocation()
    const currentPageTitle = sidebarGroups
        .flatMap(group => group.sections ?? [{label: "", items: group.items ?? []}])
        .flatMap(section => section.items)
        .find(item => item.path === pathname)?.label

    return(
        <div className="dashboard-layout">

            {sidebarOpen && <Sidebar/>}

            <div className="dashboard-main">
                
                <Topbar
                    title={currentPageTitle}
                    toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
                />

                <main className="dashboard-content">
                    <Outlet/>
                </main>
                
            </div>

        </div>
    )
}
