import Sidebar from "../Sidebar/Sidebar";
import RightContent from "layouts/Content/RightContent";
import LeftContent from "layouts/Content/LeftContent";
import { useSocketRegister } from "hook/useSocket";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "app/store";
import { UserProp } from "data/data";
import { use, useEffect } from "react";
import { useNavigate } from "react-router";

function MainLayout() {
  const user = useSelector((state: RootState) => state.user) as UserProp;

  useSocketRegister(user ? user.userID : undefined);

  return (
    <div style={{ display: "flex", height: "100vh", overflow: "hidden" }}>
      <Sidebar />
      <LeftContent />
      <RightContent />
    </div>
  );
}

export default MainLayout;
