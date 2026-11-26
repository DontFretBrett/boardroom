import type { Metadata } from 'next';
import { ClerkProvider } from '@clerk/nextjs';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'Boardroom — your work, in good hands',
    template: '%s · Boardroom',
  },
  description:
    'A calm, open-source workspace for you and your agents. Powered by Vercel Board.',
  robots: { index: false, follow: false },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const body = (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
  return process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? (
    <ClerkProvider
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
      signInFallbackRedirectUrl="/"
      signUpFallbackRedirectUrl="/"
      appearance={{
        variables: {
          colorPrimary: '#3469d9',
          borderRadius: '12px',
          fontFamily: 'DM Sans, sans-serif',
        },
        elements: {
          cardBox: { boxShadow: 'none', border: '1px solid #eceef2' },
          card: { boxShadow: 'none' },
        },
      }}
    >
      {body}
    </ClerkProvider>
  ) : (
    body
  );
}
