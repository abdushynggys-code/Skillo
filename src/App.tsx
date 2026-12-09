import { PlatformProvider } from "./components/PlatformProvider";
import { lazy, Suspense } from "react";
import { PageLoading } from "./components/PageLoading";
import { Route, Switch } from "wouter";
import { LearningProvider } from "./components/LearningProvider";
import { AppShell } from "./components/AppShell";
import { LanguageProvider } from "./components/LanguageProvider";
import { CourseProvider } from "./components/CourseProvider";
const MaterialsPage = lazy(() => import("./pages/MaterialsPage").then((module) => ({ default: module.MaterialsPage })));
const ClassPage = lazy(() => import("./pages/ClassPage").then((module) => ({ default: module.ClassPage })));
const CoursePage = lazy(() => import("./pages/CoursePage").then((module) => ({ default: module.CoursePage })));
const PlacementPage = lazy(() => import("./pages/PlacementPage").then((module) => ({ default: module.PlacementPage })));
const CourseLessonPage = lazy(() => import("./pages/CourseLessonPage").then((module) => ({ default: module.CourseLessonPage })));
const RootPage = lazy(() => import("./pages/RootPage").then((module) => ({ default: module.RootPage })));
const ShopPage = lazy(() => import("./pages/ShopPage").then((module) => ({ default: module.ShopPage })));
const DeveloperPage = lazy(() => import("./pages/DeveloperPage").then((module) => ({ default: module.DeveloperPage })));
const SandboxPage = lazy(() => import("./pages/SandboxPage").then((module) => ({ default: module.SandboxPage })));
const MaterialPage = lazy(() => import("./pages/MaterialPage").then((module) => ({ default: module.MaterialPage })));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage").then((module) => ({ default: module.NotFoundPage })));
const SignInPage = lazy(() => import("./pages/SignInPage").then((module) => ({ default: module.SignInPage })));
const ProfilePage = lazy(() => import("./pages/ProfilePage").then((module) => ({ default: module.ProfilePage })));
const LessonsPage = lazy(() => import("./pages/LessonsPage").then((module) => ({ default: module.LessonsPage })));
const LessonPage = lazy(() => import("./pages/LessonPage").then((module) => ({ default: module.LessonPage })));
const PracticePage = lazy(() => import("./pages/PracticePage").then((module) => ({ default: module.PracticePage })));
const VocabularyPage = lazy(() => import("./pages/VocabularyPage").then((module) => ({ default: module.VocabularyPage })));
const ReadingPage = lazy(() => import("./pages/ReadingPage").then((module) => ({ default: module.ReadingPage })));
const ReadingActivityPage = lazy(() => import("./pages/ReadingActivityPage").then((module) => ({ default: module.ReadingActivityPage })));
const WritingPage = lazy(() => import("./pages/WritingPage").then((module) => ({ default: module.WritingPage })));
const HomeworkPage = lazy(() => import("./pages/HomeworkPage").then((module) => ({ default: module.HomeworkPage })));
const ProgressPage = lazy(() => import("./pages/ProgressPage").then((module) => ({ default: module.ProgressPage })));
const ResourcesPage = lazy(() => import("./pages/ResourcesPage").then((module) => ({ default: module.ResourcesPage })));
const SettingsPage = lazy(() => import("./pages/SettingsPage").then((module) => ({ default: module.SettingsPage })));
const TutorPage = lazy(() => import("./pages/TutorPage").then((module) => ({ default: module.TutorPage })));
const BookPage = lazy(() => import("./pages/BookPage").then((module) => ({ default: module.BookPage })));
const PracticeHubPage = lazy(() => import("./pages/PracticeHubPage").then((module) => ({ default: module.PracticeHubPage })));
const SummarizePage = lazy(() => import("./pages/SummarizePage").then((module) => ({ default: module.SummarizePage })));
const ClassroomPage = lazy(() => import("./pages/ClassroomPage").then((module) => ({ default: module.ClassroomPage })));
const SpeakingPage = lazy(() => import("./pages/SpeakingPage").then(module => ({ default: module.SpeakingPage })));
const SocialPage = lazy(() => import("./pages/SocialPage").then(module => ({ default: module.SocialPage })));
const HelpPage = lazy(() => import("./pages/HelpPage").then(module => ({ default: module.HelpPage })));
const ClassroomRoomPage = lazy(() => import("./pages/ClassroomRoomPage").then((module) => ({ default: module.ClassroomRoomPage })));

// Здесь живут только маршруты. Сами экраны складывай в src/pages/.
export default function App() {
  return (
    <LearningProvider>
      <LanguageProvider>
        <CourseProvider>
          <PlatformProvider>
            <AppShell>
              <Suspense fallback={<PageLoading />}>
                <Switch>
                  <Route path="/" component={RootPage} />
                  <Route path="/shop" component={ShopPage} />
                  <Route path="/developer" component={DeveloperPage} />
                  <Route path="/developer/sandbox" component={SandboxPage} />
                  <Route path="/materials" component={MaterialsPage} />
                  <Route path="/materials/:level/:module" component={MaterialPage} />
                  <Route path="/course" component={CoursePage} />
                  <Route path="/placement" component={PlacementPage} />
                  <Route path="/course/:id">{(params) => <CourseLessonPage key={params.id} params={params} />}</Route>
                  <Route path="/sign-in" component={SignInPage} />
                  <Route path="/profile" component={ProfilePage} />
                  <Route path="/book" component={BookPage} />
                  <Route path="/learn" component={PracticeHubPage} />
                  <Route path="/summarize" component={SummarizePage} />
                  <Route path="/classes/:id">{(params) => <ClassPage key={params.id} params={params} />}</Route>
                  <Route path="/classroom"><ClassroomPage /></Route>
                  <Route path="/classroom/tools/scan"><ClassroomPage tool="scan" /></Route>
                  <Route path="/classroom/tools/live"><ClassroomPage tool="live" /></Route>
                  <Route path="/speaking" component={SpeakingPage} />
                  <Route path="/social" component={SocialPage} />
                  <Route path="/help" component={HelpPage} />
                  <Route path="/classroom/:id" component={ClassroomRoomPage} />
                  <Route path="/lessons" component={LessonsPage} />
                  <Route path="/lessons/:id" component={LessonPage} />
                  <Route path="/practice" component={PracticePage} />
                  <Route path="/vocabulary" component={VocabularyPage} />
                  <Route path="/reading" component={ReadingPage} />
                  <Route path="/reading/:id" component={ReadingActivityPage} />
                  <Route path="/writing" component={WritingPage} />
                  <Route path="/homework" component={HomeworkPage} />
                  <Route path="/progress" component={ProgressPage} />
                  <Route path="/resources" component={ResourcesPage} />
                  <Route path="/settings" component={SettingsPage} />
                  <Route path="/tutor" component={TutorPage} />
                  <Route component={NotFoundPage} />
                </Switch>
              </Suspense>
            </AppShell>
          </PlatformProvider>
        </CourseProvider>
      </LanguageProvider>
    </LearningProvider>
  );
}
