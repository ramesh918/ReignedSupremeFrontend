import ReferneceBooks from "./components/user/ReferencesBooks";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import { Container } from "@mui/material";
import Header from "./components/user/Header";
import ListChoices from "./components/choices/ListChoices";
import ListGoals from "./components/goals/ListGoals";
import ListMonthlyGoals from "./components/monthlyGoals/ListMonthlyGoals";
import ListWeeklyGoals from "./components/weeklyGoals/ListWeeklyGoals";
import ListHabits from "./components/habits/ListHabits";
import { useSelector } from "react-redux";
import ListObservation from "./components/observations/ListObservation";
import ListExpenses from "./components/expenses/ListExpenses";
import BudgetOverview from "./components/budget/BudgetOverview";
import PatternsPage from "./components/patterns/PatternsPage";
import JournalPage from "./components/journal/JournalPage";
import KantakaSodhanaPage from "./components/kantakaSodhana/KantakaSodhanaPage";
import NetworkPage from "./components/network/NetworkPage";
import LearningPage from "./components/learning/LearningPage";
import ThreatsPage from "./components/threats/ThreatsPage";
import IdeasPage from "./components/ideas/IdeasPage";
import LifeDashboard from "./components/dashboard/LifeDashboard";

interface AuthState{
  token: string | null;
}

function App() {

  const isAuthenticated = useSelector<{auth:AuthState}, AuthState["token"]>((state) =>state.auth.token);
  console.log("token", isAuthenticated);
  return (
    
   <Router>

       <Header />
       <Container maxWidth={false} sx={{ marginTop: "64px", paddingTop: "24px", paddingBottom: "24px" }}>
        <Routes>
          <Route path="/" element={isAuthenticated ? <LifeDashboard/> : <ReferneceBooks />} />
          <Route path="/signIn" element={<ReferneceBooks />} />
          <Route path="/signUp" element={<ReferneceBooks />} />
          <Route path="/observations" element={isAuthenticated ? <ListObservation/> : <ReferneceBooks />} />
          <Route path="/choices" element={isAuthenticated ? <ListChoices/> : <ReferneceBooks />} />
          <Route path="/goals/:id" element={isAuthenticated ? <ListGoals/> : <ReferneceBooks/>} />
          <Route path="/monthlyGoals/:id" element={isAuthenticated ? <ListMonthlyGoals/> : <ReferneceBooks/>} />
          <Route path="/weeklyGoals/:id" element={isAuthenticated ? <ListWeeklyGoals/> : <ReferneceBooks/>} />
          <Route path="/habits/:id" element={isAuthenticated ? <ListHabits/> : <ReferneceBooks/>} />
          <Route path="/expenses" element={isAuthenticated ? <ListExpenses/> : <ReferneceBooks/>} />
          <Route path="/budget" element={isAuthenticated ? <BudgetOverview/> : <ReferneceBooks/>} />
          <Route path="/patterns" element={isAuthenticated ? <PatternsPage/> : <ReferneceBooks/>} />
          <Route path="/journal" element={isAuthenticated ? <JournalPage/> : <ReferneceBooks/>} />
          <Route path="/network" element={isAuthenticated ? <NetworkPage/> : <ReferneceBooks/>} />
          <Route path="/learning" element={isAuthenticated ? <LearningPage/> : <ReferneceBooks/>} />
          <Route path="/kantaka-sodhana" element={isAuthenticated ? <KantakaSodhanaPage/> : <ReferneceBooks/>} />
          <Route path="/threats" element={isAuthenticated ? <ThreatsPage/> : <ReferneceBooks/>} />
          <Route path="/ideas" element={isAuthenticated ? <IdeasPage/> : <ReferneceBooks/>} />
        </Routes>
       </Container>
   </Router>
  );
}

export default App;
