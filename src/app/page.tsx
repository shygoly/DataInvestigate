import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-pharma-gray-50 via-white to-pharma-blue-50">
      {/* Floating gradient orbs for depth */}
      <div className="absolute top-20 left-1/4 w-96 h-96 bg-pharma-blue-300/20 rounded-full blur-3xl" />
      <div className="absolute bottom-40 right-1/4 w-80 h-80 bg-pharma-indigo-300/20 rounded-full blur-3xl" />

      {/* Hero Section */}
      <div className="relative max-w-4xl mx-auto px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
        <div className="text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-pharma-blue-50 border border-pharma-blue-200 text-pharma-blue-700 rounded-full text-sm font-semibold mb-8 shadow-soft">
            <svg className="w-4 h-4 text-pharma-blue-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <span>智能数据需求分析</span>
          </div>

          {/* Main Heading */}
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-pharma-gray-900 mb-6 leading-tight tracking-tight">
            3分钟了解您的
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-pharma-blue-600 via-pharma-indigo-600 to-pharma-indigo-700">
              数据需求画像
            </span>
          </h1>

          {/* Subheading */}
          <p className="text-xl sm:text-2xl text-pharma-gray-600 mb-12 max-w-3xl mx-auto leading-relaxed font-medium">
            通过智能问卷，快速生成您的专属数据需求画像，
            助力精准定位数据产品与服务
          </p>

          {/* CTA Button */}
          <Link
            href="/questionnaire"
            className="group btn-primary overflow-hidden"
          >
            {/* Shine effect */}
            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />

            <span className="relative z-10">开始智能问卷</span>

            <svg
              className="relative z-10 w-5 h-5 group-hover:translate-x-1 transition-transform duration-300"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M13 7l5 5m0 0l-5 5m5-5H6"
              />
            </svg>
          </Link>

          {/* Time indicator */}
          <p className="mt-4 text-sm text-pharma-gray-500">
            预计完成时间：约3分钟
          </p>
        </div>

        {/* Features Grid */}
        <div className="mt-16 sm:mt-20 lg:mt-24 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          <FeatureCard
            title="智能适配"
            description="根据您的企业类型和业务阶段，动态调整问题内容"
            iconType="target"
          />
          <FeatureCard
            title="精准画像"
            description="生成专属数据需求画像，明确数据类型和合规要求"
            iconType="chart"
          />
          <FeatureCard
            title="高效快捷"
            description="6-10个核心问题，3分钟完成，即时获得分析结果"
            iconType="lightning"
          />
        </div>

        {/* Target Audience */}
        <div className="mt-16 sm:mt-20 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-pharma-gray-800 mb-8">适用对象</h2>
          <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
            {[
              '创新药企业',
              '仿制药企业',
              '医疗器械企业',
              'CRO',
              '商保/支付方',
            ].map((type) => (
              <span
                key={type}
                className="group cursor-default px-5 py-3 bg-pharma-gray-50 border border-pharma-gray-200 rounded-xl text-pharma-gray-800 font-semibold hover:bg-pharma-blue-50 hover:border-pharma-blue-300 hover:text-pharma-blue-700 transition-all duration-200 shadow-soft hover:shadow-card"
              >
                {type}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="relative border-t border-pharma-gray-200 py-8 mt-16">
        <div className="max-w-4xl mx-auto px-4 text-center text-sm text-pharma-gray-500">
          <p>药企数据需求智能捕获系统</p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({
  title,
  description,
  iconType,
}: {
  title: string;
  description: string;
  iconType: 'target' | 'chart' | 'lightning';
}) {
  const getIconPath = () => {
    switch (iconType) {
      case 'target':
        return (
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        );
      case 'chart':
        return (
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
          />
        );
      case 'lightning':
        return (
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M13 10V3L4 14h7v7l9-11h-7z"
          />
        );
    }
  };

  return (
    <div className="group relative bg-white rounded-2xl p-8 shadow-soft hover:shadow-card transition-all duration-300 hover:-translate-y-2 border border-pharma-gray-100">
      {/* Icon container with gradient */}
      <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br from-pharma-blue-100 to-pharma-indigo-100 mb-6 group-hover:scale-110 transition-transform duration-300">
        <svg
          className="w-7 h-7 text-pharma-blue-600"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          {getIconPath()}
        </svg>
      </div>

      <h3 className="text-xl font-bold text-pharma-gray-900 mb-3 tracking-tight">
        {title}
      </h3>
      <p className="text-pharma-gray-600 leading-relaxed">{description}</p>

      {/* Hover accent line */}
      <div className="absolute bottom-0 left-8 right-8 h-1 bg-gradient-to-r from-pharma-blue-500 to-pharma-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity rounded-full" />
    </div>
  );
}
