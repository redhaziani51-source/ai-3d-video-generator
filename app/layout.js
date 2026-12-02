export const metadata = {
  title: 'AI 3D Video Studio',
  description: 'Generate production-ready 3D animations automatically',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, padding: 0, background: '#121214' }}>{children}</body>
    </html>
  )
}
