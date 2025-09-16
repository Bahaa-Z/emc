import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";
import { Footer } from "./Footer";


interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen grid grid-rows-[auto_1fr_auto]">
      {/* your header/sidebar here */}
      <main className="p-4">{children}</main>
      <Footer />
    </div>
  );
}

// client/src/components/Footer.tsx
export default function Footer() {
  return (
    <footer className="border-t p-3 text-center text-sm text-gray-500">
      © Catena-X Automotive Network
    </footer>
  );
}
