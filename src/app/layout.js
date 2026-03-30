import "./globals.css";
import { UserProvider } from "@/context/UserContext";
import Navbar from "@/components/Navbar";

export const metadata = {
  title: "AI Quiz App",
  description: "Test your knowledge with AI-powered quizzes",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, padding: 0 }}>
        <UserProvider>
          <Navbar />
          <main style={{ maxWidth: 1200, margin: '0 auto', padding: '2rem' }}>
            {children}
          </main>
        </UserProvider>
      </body>
    </html>
  );
}
