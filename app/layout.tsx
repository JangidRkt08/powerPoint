// /app/layout.tsx
import './globals.css';
import { ReduxProvider } from '../components/ReduxProvider';

export const metadata = {
  title: 'Presentation Editor',
  description: 'Simple slide editor using Fabric.js',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ReduxProvider>{children}</ReduxProvider>
      </body>
    </html>
  );
}
