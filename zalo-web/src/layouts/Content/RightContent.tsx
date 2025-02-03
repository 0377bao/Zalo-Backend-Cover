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

  const selectedMessageId = useSelector((state: RootState) => state.cartMessage.selectedMessageId);

  useEffect(() => {
    if (selectedMessageId) {
      setSelectedMessage(`Chi tiết tin nhắn với ID: ${selectedMessageId}`);
    } else {
      setSelectedMessage(null);
    }
  }, [selectedMessageId]);

  useEffect(() => {
    if (location.pathname === "/todo") {
      return;
    }

    if (location.pathname === "/contacts") {
      setPreviousSidebar(<RightContact />);
    } else if (location.pathname === "/") {
      setPreviousSidebar(<RightMessage />);
    }
  }, [location.pathname]);

  if (location.pathname === "/todo" && previousSidebar) {
    return <>{previousSidebar}</>;
  }

  if (location.pathname === "/contacts") {
    return <RightContact />;
  }

  if (location.pathname === "/") {
    return (
      <>
        {selectedMessage ? (
          <RightMessage />
        ) : (
          <Onboard />
        )}
      </>
    );
  }

  return null;
};

export default RightContent;
