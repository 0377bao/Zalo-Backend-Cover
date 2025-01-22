import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import MainLayout from "layouts/MainLayout";
import Contacts from "pages/Contacts/Contacts";
import Todo from "pages/Todo/Todo";

const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route path="contacts" element={<Contacts />} />
          <Route path="todo" element={<Todo />} />
        </Route>
      </Routes>
    </Router>
  );
};

export default App;
