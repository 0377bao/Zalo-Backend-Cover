import RightContact from "pages/Contacts/RightContact";
import Onboard from "pages/Messages/Onboard";
import RightMessage from "pages/Messages/RightMessage";
import { useState, useEffect, JSX } from "react";
import { useLocation } from "react-router-dom";

type RightContentProps = {
  selectedMessageId: string | null;
};

const RightContent = ({ selectedMessageId }: RightContentProps) => {
  const [selectedMessage, setSelectedMessage] = useState<string | null>(null);
  const [previousSidebar, setPreviousSidebar] = useState<JSX.Element | null>(
    null
  );
  const location = useLocation();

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
      setPreviousSidebar(<RightMessage messageId={selectedMessageId} />);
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
          <RightMessage messageId={selectedMessageId} />
        ) : (
          <Onboard />
        )}
      </>
    );
  }

  return null;
};

export default RightContent;
