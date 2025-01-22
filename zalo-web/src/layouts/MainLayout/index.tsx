import { useState } from "react";
import Sidebar from "../Sidebar/Sidebar";
import RightContent from "layouts/Content/RightContent";
import LeftContent from "layouts/Content/LeftContent";

function MainLayout() {
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(
    null
  );

  const handleMessageSelect = (id: string) => {
    setSelectedMessageId(id);
  };

  return (
    <div style={{ display: "flex" }}>
      <Sidebar />
      <LeftContent onMessageSelect={handleMessageSelect} />
      <RightContent selectedMessageId={selectedMessageId} />
    </div>
  );
}

export default MainLayout;
