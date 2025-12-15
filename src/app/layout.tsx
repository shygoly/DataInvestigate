import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '药企数据需求智能问卷',
  description: '3分钟了解您的数据需求 - 智能问卷系统为您生成专属数据需求画像',
  viewport: 'width=device-width, initial-scale=1, maximum-scale=5',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
