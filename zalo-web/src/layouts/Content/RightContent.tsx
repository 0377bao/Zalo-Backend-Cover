import { RootState } from "app/store";
import RightContact from "pages/Contacts/RightContact";
import Onboard from "pages/Messages/Onboard";
import RightMessage from "pages/Messages/RightMessage";
import { useState, useEffect, JSX } from "react";
import { useSelector } from "react-redux";
import { useLocation } from "react-router-dom";

const RightContent = () => {
  const [selectedMessage, setSelectedMessage] = useState<string | null>(null);
  const [previousSidebar, setPreviousSidebar] = useState<JSX.Element | null>(
    null
  );
  const location = useLocation();

  const selectedMessageId = useSelector(
    (state: RootState) => state.cartMessage.selectedMessageId
  );
  const isSearchFocused = useSelector(
    (state: RootState) => state.cartMessage.isSearchFocused
  );
  console.log("selectedMessageId", selectedMessageId);
  useEffect(() => {
    if (selectedMessageId) {
      setSelectedMessage(`Chi tiết tin nhắn với ID: ${selectedMessageId}`);
    } else {
      setSelectedMessage(null);
    }
  }, [selectedMessageId]);

  useEffect(() => {
    if (location.pathname === "/home/todo") {
      return;
    }

    if (location.pathname === "/home/contact") {
      setPreviousSidebar(<RightContact />);
    } else if (location.pathname === "/home") {
      setPreviousSidebar(<RightMessage />);
    }
  }, [location.pathname]);

  if (location.pathname === "/home/todo" && previousSidebar) {
    return <>{previousSidebar}</>;
  }

  if (location.pathname === "/home/contact") {
    if (selectedMessageId && isSearchFocused) {
      return <RightMessage />;
    }
    return <RightContact />;
  }

  if (location.pathname === "/home") {
    return <>{selectedMessageId ? <RightMessage /> : <Onboard />}</>;
  }

  return null;
};

export default RightContent;
