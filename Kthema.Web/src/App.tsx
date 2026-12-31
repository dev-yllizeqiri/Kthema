
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import { KthemaStoreProvider } from './store/kthemaStore';
import { ProtectedRoute } from './components/ProtectedRoute';
import { MainLayout } from './layouts/MainLayout';
import { HomePage } from './pages/HomePage';
import { PublishPage } from './pages/PublishPage';
import { ItemDetailPage } from './pages/ItemDetailPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { VerifyEmailPage } from './pages/VerifyEmailPage';
import { OrgDashboardPage } from './pages/OrgDashboardPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

const queryClient = new QueryClient();

export function App() {
    return (
        <QueryClientProvider client={queryClient}>
            <AuthProvider>
                <KthemaStoreProvider>
                    <BrowserRouter>
                        <Routes>
                            <Route element={<MainLayout />}>
                                <Route path="/" element={<HomePage />} />
                                <Route path="/publish" element={<PublishPage />} />
                                <Route path="/items/:id" element={<ItemDetailPage />} />

                                <Route path="/login" element={<LoginPage />} />
                                <Route path="/register" element={<RegisterPage />} />
                                <Route path="/verify-email" element={<VerifyEmailPage />} />

                                <Route
                                    path="/org/dashboard"
                                    element={
                                        <ProtectedRoute allowedRoles={['ORG_STAFF', 'ADMIN']}>
                                            <OrgDashboardPage />
                                        </ProtectedRoute>
                                    }
                                />

                                <Route
                                    path="/admin"
                                    element={
                                        <ProtectedRoute allowedRoles={['ADMIN']}>
                                            <AdminDashboardPage />
                                        </ProtectedRoute>
                                    }
                                />
                            </Route>
                        </Routes>
                    </BrowserRouter>
                </KthemaStoreProvider>
            </AuthProvider>
        </QueryClientProvider>
    );
}

export default App;
