import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import TeacherDashboard from './pages/TeacherDashboard';
import AcademyDashboard from './pages/AcademyDashboard';
import SportsAcademyDashboard from './pages/SportsAcademyDashboard';
import TuitionLeadForm from './pages/TuitionLeadForm';
import TutorJoinForm from './pages/TutorJoinForm';
import SportsAcademyForm from './pages/SportsAcademyForm';
import SportsAcademyRegistrationForm from './pages/SportsAcademyRegistrationForm';
import TeachersListing from './pages/TeachersListing';
import TeacherPublicProfile from './pages/TeacherPublicProfile';
import SportsListing from './pages/SportsListing';
import SportsAcademyPublicProfile from './pages/SportsAcademyPublicProfile';
import LanguagesListing from './pages/LanguagesListing';
import SchoolTuitionListing from './pages/SchoolTuitionListing';
import AcademicSubjectsListing from './pages/AcademicSubjectsListing';
import ITCoursesListing from './pages/ITCoursesListing';
import ExamCoachingListing from './pages/ExamCoachingListing';
import HobbiesListing from './pages/HobbiesListing';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import PrivateRoute from './components/common/PrivateRoute';
import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <>
      <Toaster position="top-center" />
      <Routes>
      <Route path="/" element={<Home />} />
      <Route element={<PrivateRoute allowedRoles={['tutor']} />}>
        <Route path="/teacher-dashboard" element={<TeacherDashboard />} />
      </Route>
      <Route element={<PrivateRoute allowedRoles={['academy']} />}>
        <Route path="/academy-dashboard" element={<AcademyDashboard />} />
        <Route path="/sports-academy-dashboard" element={<SportsAcademyDashboard />} />
      </Route>
      <Route path="/request-tuition" element={<TuitionLeadForm />} />
      <Route path="/tutor-join" element={<TutorJoinForm />} />
      <Route path="/sports-academy" element={<SportsAcademyForm />} />
      <Route path="/sports-academy-registration" element={<SportsAcademyRegistrationForm />} />
      <Route path="/teachers" element={<TeachersListing />} />
      <Route path="/teacher/:id" element={<TeacherPublicProfile />} />
      <Route path="/sports-listing" element={<SportsListing />} />
      <Route path="/academy/:id" element={<SportsAcademyPublicProfile />} />
      <Route path="/languages" element={<LanguagesListing />} />
      <Route path="/school-tuition" element={<SchoolTuitionListing />} />
      <Route path="/academic-subjects" element={<AcademicSubjectsListing />} />
      <Route path="/it-courses" element={<ITCoursesListing />} />
      <Route path="/exam-coaching" element={<ExamCoachingListing />} />
      <Route path="/hobbies" element={<HobbiesListing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
    </Routes>
    </>
  );
}

export default App;
