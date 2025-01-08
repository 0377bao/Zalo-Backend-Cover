import RightSidebar from "layouts/Sidebar/RightSidebar";
import Sidebar from "../Sidebar/Sidebar";
import { Outlet } from "react-router-dom";
import { widthOutlet, widthRightSidebar } from "config";

function MainLayout() {
    return (
      <div style={{ display: "flex" }}>
        <Sidebar />
        <div style={{ width: widthOutlet }}>
          <Outlet />
        </div>
        <div style={{ width: widthRightSidebar}}>
          <RightSidebar />
        </div>
      </div>
    );
  }
  

export default MainLayout;