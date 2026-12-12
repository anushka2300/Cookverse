import { lazy, Suspense } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import AppLayout from '../layouts/AppLayout';
import ProtectedRoute from './ProtectedRoute';
import LoadingState from '../components/common/LoadingState';

const AboutPage = lazy(() => import('../wrapper/AboutPage'));
const CommunityPage = lazy(() => import('../wrapper/CommunityPage'));
const FavoriteRecipePage = lazy(() => import('../wrapper/FavoriteRecipePage'));
const GenerateRecipePage = lazy(() => import('../wrapper/GenerateRecipePage'));
const HomePage = lazy(() => import('../wrapper/HomePage'));
const LoginPage = lazy(() => import('../wrapper/LoginPage'));
const PantryPage = lazy(() => import('../wrapper/PantryPage'));
const RecipePage = lazy(() => import('../wrapper/RecipePage'));
const SavedDishesPage = lazy(() => import('../wrapper/SavedDishesPage'));
const SignupPage = lazy(() => import('../wrapper/SignupPage'));

function NotFoundPage() {
  return (
    <section className="site-container py-20 text-center">
      <p className="eyebrow">404</p>
      <h1 className="mt-3 text-3xl font-semibold text-stone-900">Page not found</h1>
      <p className="mt-2 text-stone-600">That page may have moved or no longer exists.</p>
      <Link to="/" className="button-primary mt-6 inline-flex">Back to discover</Link>
    </section>
  );
}

export default function AppRoutes() {
  return (
    <Suspense fallback={<LoadingState label="Loading Cookverse..." />}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route element={<AppLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/community" element={<CommunityPage />} />
          <Route path="/pantry" element={<PantryPage />} />
          <Route path="/:id" element={<RecipePage />} />
          <Route path="/saved/:id" element={<ProtectedRoute><SavedDishesPage /></ProtectedRoute>} />
          <Route path="/recipe/:userId/:dishId" element={<ProtectedRoute><FavoriteRecipePage /></ProtectedRoute>} />
          <Route path="/generateRecipe" element={<ProtectedRoute><GenerateRecipePage /></ProtectedRoute>} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
