import type { ReactNode } from 'react';

// Public pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import ProjectsPage from './pages/ProjectsPage';
import NGOsPage from './pages/NGOsPage';
import ProjectDetailPage from './pages/ProjectDetailPage';
import TrackDonationPage from './pages/TrackDonationPage';
import DonationDetailPage from './pages/DonationDetailPage';

// Donor pages
import DonorDashboard from './pages/donor/DonorDashboard';
import DonorDonationsPage from './pages/donor/DonorDonationsPage';

// NGO pages
import NGODashboard from './pages/ngo/NGODashboard';
import NGORegistrationPage from './pages/ngo/NGORegistrationPage';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';

interface RouteConfig {
  name: string;
  path: string;
  element: ReactNode;
  visible?: boolean;
}

const routes: RouteConfig[] = [
  // Public routes
  {
    name: 'Home',
    path: '/',
    element: <LandingPage />,
  },
  {
    name: 'Login',
    path: '/login',
    element: <LoginPage />,
  },
  {
    name: 'Projects',
    path: '/projects',
    element: <ProjectsPage />,
  },
  {
    name: 'Project Detail',
    path: '/projects/:id',
    element: <ProjectDetailPage />,
  },
  {
    name: 'NGOs',
    path: '/ngos',
    element: <NGOsPage />,
  },
  {
    name: 'Track Donation',
    path: '/track-donation',
    element: <TrackDonationPage />,
  },
  {
    name: 'Donation Detail',
    path: '/donation/:id',
    element: <DonationDetailPage />,
  },

  // Donor routes
  {
    name: 'Donor Dashboard',
    path: '/donor/dashboard',
    element: <DonorDashboard />,
  },
  {
    name: 'My Donations',
    path: '/donor/donations',
    element: <DonorDonationsPage />,
  },

  // NGO routes
  {
    name: 'NGO Dashboard',
    path: '/ngo/dashboard',
    element: <NGODashboard />,
  },
  {
    name: 'NGO Registration',
    path: '/ngo/register',
    element: <NGORegistrationPage />,
  },

  // Admin routes
  {
    name: 'Admin Dashboard',
    path: '/admin/dashboard',
    element: <AdminDashboard />,
  },
];

export default routes;
