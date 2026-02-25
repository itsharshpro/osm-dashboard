import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import AppLayout from './components/Layout/AppLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ExamList from './pages/Exams/ExamList';
import ExamDetail from './pages/Exams/ExamDetail';
import Candidates from './pages/Candidates';
import Evaluators from './pages/Evaluators';
import Analytics from './pages/Analytics';
import CandidateMarks from './pages/Results/CandidateMarks';
import SubjectWise from './pages/Results/SubjectWise';
import CourseWise from './pages/Results/CourseWise';
import SemesterWise from './pages/Results/SemesterWise';
import ReEvaluation from './pages/Results/ReEvaluation';
import AutoEvaluation from './pages/Results/AutoEvaluation';
import QuestionWiseDetails from './pages/Results/QuestionWiseDetails';
import QuestionWiseEvaluator from './pages/Results/QuestionWiseEvaluator';
import Reports from './pages/Reports';
// GradeView new pages
import EvaluatorAssignment from './pages/EvaluatorAssignment';
import LiveMonitoring from './pages/LiveMonitoring';
import EvaluatorDashboard from './pages/EvaluatorDashboard';
import OSMMarking from './pages/OSMMarking';
import ResultProcessing from './pages/Results/ResultProcessing';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/exams" element={<ExamList />} />
            <Route path="/exams/:examId" element={<ExamDetail />} />
            <Route path="/candidates" element={<Candidates />} />
            <Route path="/evaluators" element={<Evaluators />} />
            <Route path="/evaluator-assignment" element={<EvaluatorAssignment />} />
            <Route path="/live-monitoring" element={<LiveMonitoring />} />
            <Route path="/evaluator-home" element={<EvaluatorDashboard />} />
            <Route path="/osm-marking/:examId/:sheetId" element={<OSMMarking />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/results/candidate-marks" element={<CandidateMarks />} />
            <Route path="/results/subject-wise" element={<SubjectWise />} />
            <Route path="/results/course-wise" element={<CourseWise />} />
            <Route path="/results/semester-wise" element={<SemesterWise />} />
            <Route path="/results/re-evaluation" element={<ReEvaluation />} />
            <Route path="/results/auto-evaluation" element={<AutoEvaluation />} />
            <Route path="/results/question-wise" element={<QuestionWiseDetails />} />
            <Route path="/results/question-evaluator" element={<QuestionWiseEvaluator />} />
            <Route path="/results/processing" element={<ResultProcessing />} />
            <Route path="/reports" element={<Reports />} />
          </Route>
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
