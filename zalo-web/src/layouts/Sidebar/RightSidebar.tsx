import RightContacts from "pages/Contacts/RightContact";
import RightMessage from "pages/Messages/RightMessage";
import { useState, useEffect, JSX } from "react";
import { useLocation } from "react-router-dom";

const RightSidebar = () => {
  const [previousSidebar, setPreviousSidebar] = useState<JSX.Element | null>(null);
  const location = useLocation();

  useEffect(() => {
    if (location.pathname === "/todo") {
      return;
    }

    if (location.pathname === "/contacts") {
      setPreviousSidebar(<RightContacts />);
    } else if (location.pathname === "/") {
      setPreviousSidebar(<RightMessage />);
    }
  }, [location.pathname]);

  if (location.pathname === "/todo" && previousSidebar) {
    return <>{previousSidebar}</>;
  }

  if (location.pathname === "/contacts") {
    return <RightContacts />;
  }

  if (location.pathname === "/") {
    return <RightMessage />;
  }

  return null;
};

export default RightSidebar;
