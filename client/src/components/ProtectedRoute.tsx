// AUTH DISABLED - Uncomment below to re-enable authentication
// import { Navigate } from 'react-router-dom';
// import { useAuth } from '../contexts/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  // AUTH DISABLED - Allow all access for now
  // Uncomment below to re-enable authentication
  // const { user, loading } = useAuth();
  // 
  // if (loading) {
  //   return (
  //     <div className="min-h-screen flex items-center justify-center bg-dark-950">
  //       <div className="text-white">Loading...</div>
  //     </div>
  //   );
  // }
  // 
  // if (!user) {
  //   return <Navigate to="/login" replace />;
  // }

  return <>{children}</>;
};

export default ProtectedRoute;

