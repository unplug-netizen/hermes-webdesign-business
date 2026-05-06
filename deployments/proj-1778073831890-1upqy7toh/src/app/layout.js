export const metadata = {
  title: 'Bistro Central Berlin — Gastronomie in Berlin',
  description: 'Professionelle gastronomie-Leistungen in Berlin. Kontaktieren Sie uns für eine unverbindliche Beratung.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="de">
      <body>{children}</body>
    </html>
  );
}