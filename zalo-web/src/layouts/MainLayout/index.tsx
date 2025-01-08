import Sidebar from "../Sidebar/Sidebar";
import { Outlet } from "react-router-dom";

function MainLayout() {
    return ( 
        <div style={{ display: "flex" }}>
            <Sidebar />
            <Outlet />
        </div>
     );
}

export default MainLayout;