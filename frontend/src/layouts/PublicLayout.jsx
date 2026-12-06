import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import GlobalAmbientWater from '../components/GlobalAmbientWater';
import FloatingSocialAndChat from '../components/FloatingSocialAndChat';

export default function PublicLayout() {
  return (
    <div className="lagoon-glass relative flex min-h-screen flex-col overflow-x-clip bg-[#0A2530] text-slate-950">
      <GlobalAmbientWater />
      <Navbar />
      <main className="relative z-10 flex-1">
        <Outlet />
      </main>
      <div className="relative z-10">
        <Footer />
      </div>
      <FloatingSocialAndChat />
    </div>
  );
}
