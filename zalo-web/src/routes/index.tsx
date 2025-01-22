import { RouteObject } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import Messages from "../pages/Messages/Messages";
import Contacts from "../pages/Contacts/Contacts";
import Todo from "../pages/Todo/Todo";

const appRoutes: RouteObject[] = [
  // {
  //   path: "/",
  //   element: <MainLayout />,
  //   children: [
  //     {
  //       index: true,
  //       element: <Messages />,
  //     },
  //     {
  //       path: "contacts",
  //       element: <Contacts />,
  //     },
  //     {
  //       path: "todo",
  //       element: <Todo />,
  //     },
  //   ],
  // },
];

export default appRoutes;
