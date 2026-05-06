export const metadata = {
  title: 'Consulting Köln GmbH — Beratung in Deutschland',
  description: 'Professionelle beratung-Leistungen in Deutschland. Kontaktieren Sie uns für eine unverbindliche Beratung.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="de">
      <body>{children}</body>
    </html>
  );
}