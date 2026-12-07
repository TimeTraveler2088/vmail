import { Outlet } from 'react-router-dom';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Toaster } from 'react-hot-toast';

export function Layout() {
  return (
    <div className="public-app mx-auto min-h-screen flex flex-col">
      <Header />
      <Outlet />
      <Footer />
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#132b4c',
            color: '#ffffff',
            borderRadius: '10px',
            boxShadow: '0 12px 32px rgba(19, 43, 76, 0.24)',
          },
        }}
      />
    </div>
  );
}
