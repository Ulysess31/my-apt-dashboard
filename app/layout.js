export const metadata = {
  title: '아파트 실거래가 대시보드',
  description: '서울 아파트 실거래가 모니터링 시스템',
}

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  )
}