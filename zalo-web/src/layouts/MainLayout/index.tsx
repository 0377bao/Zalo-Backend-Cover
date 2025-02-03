import { useState } from "react";
import Sidebar from "../Sidebar/Sidebar";
import RightContent from "layouts/Content/RightContent";
import LeftContent from "layouts/Content/LeftContent";

function MainLayout() {

  return (
    <div style={{ display: "flex" }}>
      <Sidebar />
      <LeftContent />
      <RightContent />
    </div>
  );
}

export default MainLayout;
