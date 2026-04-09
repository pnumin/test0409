import { motion } from "framer-motion";
import { Database, Code2, Users, Crosshair, Image as ImageIcon } from "lucide-react";

const biasTypes = [
  {
    title: "학습 데이터 편향",
    icon: Database,
    description: "과거의 경험, 사실, 사람들의 행동 등을 반영하여 데이터 자체에 편향이나 불균형이 있을 수 있습니다.",
    examples: "특정 인종, 성별, 연령대의 데이터가 많거나 적다면, 학습된 모델 역시 그 편향을 반영하게 됩니다.",
    color: "bg-blue-50 text-blue-700 border-blue-200"
  },
  {
    title: "알고리즘 편향",
    icon: Code2,
    description: "알고리즘이 특정 패턴이나 속성에 더 큰 가중치를 부여하면서 결과가 편향될 수 있습니다.",
    examples: "불균형한 데이터로 학습된 인공지능은 잘못된 판단을 내릴 수 있으며, 어떤 패턴을 우선시할지 결정하는 과정에서 편향이 발생합니다.",
    color: "bg-green-50 text-green-700 border-green-200"
  }
];

const issues = [
  {
    title: "인공지능 면접관",
    icon: Users,
    description: "지원자의 표정, 음성 등을 분석하여 평가하지만, 뚜렷한 평가 방법을 알기 힘듭니다.",
    problem: "특정 성별, 인종, 지역, 외모 등의 외적인 속성으로 불리하게 평가될 수 있어 차별과 불평등이 심화될 위험이 있습니다."
  },
  {
    title: "킬러 로봇 (자율 무기)",
    icon: Crosshair,
    description: "사람의 개입 없이 자율적으로 공격하고 방어할 수 있는 무기 시스템입니다.",
    problem: "로봇이 타깃으로 삼는 대상을 잘못 학습하면 특정 집단에 대한 무차별적 공격이나 과도한 공격성을 보일 수 있습니다."
  },
  {
    title: "생성형 인공지능 (딥페이크)",
    icon: ImageIcon,
    description: "텍스트, 이미지, 오디오, 비디오 등을 생성하는 기술입니다.",
    problem: "생성된 정보나 콘텐츠에 특정 집단의 가치관이 편향되게 반영될 수 있으며, 가짜 뉴스나 범죄에 악용될 소지가 큽니다."
  }
];

export default function BiasSection() {
  return (
    <section id="bias" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">인공지능의 편향</h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto break-keep">
            인공지능은 중립적이라 생각하기 쉽지만, 인간이 만든 데이터와 알고리즘에 기반해 학습하기 때문에 편향성을 가질 수 있습니다.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-16">
          {biasTypes.map((bias, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.2 }}
              className={`p-8 rounded-2xl border ${bias.color}`}
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="p-3 bg-white rounded-xl shadow-sm">
                  <bias.icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold">{bias.title}</h3>
              </div>
              <p className="mb-4 font-medium">{bias.description}</p>
              <p className="text-sm opacity-80">{bias.examples}</p>
            </motion.div>
          ))}
        </div>

        <h3 className="text-2xl font-bold text-center mb-8">편향에 따른 윤리적 쟁점 사례</h3>
        <div className="grid md:grid-cols-3 gap-6">
          {issues.map((issue, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="bg-gray-50 rounded-2xl p-6 border border-gray-100 hover:shadow-md transition-shadow"
            >
              <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center mb-4">
                <issue.icon className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-gray-900 mb-2">{issue.title}</h4>
              <p className="text-sm text-gray-600 mb-4 break-keep">{issue.description}</p>
              <div className="bg-red-50 border-l-4 border-red-400 p-3 rounded-r-lg">
                <p className="text-xs text-red-800 font-medium break-keep">
                  <span className="font-bold block mb-1">문제점:</span>
                  {issue.problem}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
