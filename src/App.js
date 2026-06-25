import React from "react";
import { Link, Routes, Route } from "react-router-dom";
import StudentPanel from "./components/StudentPanel";
import TeacherPanel from "./components/TeacherPanel";
import TestPage from "./components/TestPage";
import TeacherTestsPage from "./components/TeacherTestsPage";
import TeacherTestViewPage from "./components/TeacherTestViewPage";
import TeacherEditPage from "./components/TeacherEditPage";
import { Container, Row, Col } from "react-bootstrap";
import "./App.css";

function App() {
  return (
    <Container>
      <header className="custom-header">
        <Link to="/" className="home-logo">
          Exerciții de limba română ca limbă străină
        </Link>
      </header>

      <Row>
        <Col sm={12}>
          <Routes>
            <Route path="/" element={<StudentPanel />} />
            <Route path="/student/:domainId" element={<StudentPanel />} />
            <Route
              path="/student/:domainId/:sectionId"
              element={<StudentPanel />}
            />
            <Route path="/student/test/:testId" element={<TestPage />} />
            <Route path="/gram/profesor" element={<TeacherPanel />} />
            <Route path="/gram/profesor/teste" element={<TeacherTestsPage />} />
            <Route
              path="/gram/profesor/teste/:testId"
              element={<TeacherTestViewPage />}
            />
            <Route
              path="/gram/profesor/edit/:testId"
              element={<TeacherEditPage />}
            />

            <Route
              path="/gram/profesor/edit/:testId"
              element={<TeacherPanel />}
            />

            <Route
              path="/gram/profesor/duplicate/:testId"
              element={<TeacherPanel />}
            />
          </Routes>
        </Col>
      </Row>
    </Container>
  );
}

export default App;
