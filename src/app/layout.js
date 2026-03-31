import "./globals.css";
import { UserProvider } from "@/context/UserContext";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";

export const metadata = {
  title: "AI Quiz App",
  description: "Test your knowledge with AI-powered quizzes",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, padding: 0, background: '#FAFAF8' }}>
        <UserProvider>
          <div style={{ display: 'flex', height: '100vh', width: '100%' }}>
            <Sidebar />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
              <TopBar />
              <main
                style={{
                  flex: 1,
                  overflowY: 'auto',
                  background: '#FAFAF8',
                  padding: 0,
                  boxSizing: 'border-box',
                }}
              >
                {children}
              </main>
            </div>
          </div>
        </UserProvider>
      </body>
    </html>
  );
}


