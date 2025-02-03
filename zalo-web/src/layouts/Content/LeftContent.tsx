import { useLocation } from "react-router";
import Contacts from "pages/Contacts/Contacts";
import Messages from "pages/Messages/Messages";
import Todo from "pages/Todo/Todo";

function LeftContent() {
  const location = useLocation();

  if (location.pathname === "/todo") {
    return <Todo />;
  }

  if (location.pathname === "/contacts") {
    return <Contacts />;
  }

  if (location.pathname === "/") {
    return <Messages />;
  }

  return null;
}

export default LeftContent;
