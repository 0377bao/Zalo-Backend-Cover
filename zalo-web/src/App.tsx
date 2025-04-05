import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import MainLayout from "layouts/MainLayout";
import Contacts from "pages/Contacts/Contacts";
import Todo from "pages/Todo/Todo";
import { Provider } from "react-redux";
import store from "app/store";
import Login from "pages/Login/Login";

const App: React.FC = () => {
  return (
    <Provider store={store}>
      <Router>
        <Routes>
          <Route path="/" element={<MainLayout />}>
            <Route path="contacts" element={<Contacts />} />
            <Route path="todo" element={<Todo />} />
          </Route>
          <Route path="login" element={<Login />} />
        </Routes>
      </Router>
    </Provider>
  );
};

export default App;
