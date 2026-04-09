import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Train, Car, AlertTriangle } from "lucide-react";

type Scenario = {
  id: string;
  title: string;
  icon: any;
  description: string;
  question: string;
  options: { id: string; text: string; resultText: string }[];
};

const scenarios: Scenario[] = [
  {
    id: "trolley-1",
    title: "사례 1: 트롤리 딜레마 (선로 전환)",
    icon: Train,
    description: "브레이크가 고장 난 트롤리가 선로를 따라 달려오고 있습니다. 선로 앞에는 5명의 인부가 일하고 있습니다. 당신은 선로 전환기 옆에 서 있습니다. 전환기를 당기면 트롤리는 다른 선로로 향하게 되지만, 그곳에는 1명의 인부가 있습니다.",
    question: "5명을 구하기 위해 1명을 희생시키는 선로 전환기를 당겨야 할까요?",
    options: [
      { id: "pull", text: "전환기를 당긴다 (1명 희생, 5명 생존)", resultText: "대다수의 사람들(약 89%)이 이 선택에 찬성했습니다. 피해를 최소화하는 공리주의적 관점입니다." },
      { id: "nothing", text: "가만히 있는다 (5명 희생, 1명 생존)", resultText: "일부 사람들은 누군가의 죽음에 직접 개입하는 것 자체를 도덕적으로 허용할 수 없다고 보았습니다." }
    ]
  },
  {
    id: "auto-car",
    title: "사례 3: 자율주행 자동차의 딜레마",
    icon: Car,
    description: "자율주행 자동차가 도로를 달리고 있습니다. 갑자기 브레이크가 고장났는데, 앞에는 노인과 어린아이가 있습니다. 자동차는 충돌을 피할 수 없는 상황에 처했습니다.",
    question: "자율주행 자동차는 누구를 피하도록 프로그래밍 되어야 할까요?",
    options: [
      { id: "child", text: "어린아이를 보호한다 (노인 희생)", resultText: "많은 사람들이 '어린아이가 더 많은 미래를 가지고 있다'며 이 선택을 지지합니다." },
      { id: "elder", text: "노인을 보호한다 (어린아이 희생)", resultText: "동양의 일부 국가에서는 '노인 우선'의 가치관이 반영되어 이 선택의 비율이 높게 나타나기도 합니다." },
      { id: "random", text: "운에 맡긴다 (무작위 선택)", resultText: "'모든 생명은 동등하게 중요하다'는 원칙에 따라 인공지능이 가치 판단을 하지 않도록 하는 선택입니다." }
    ]
  }
];

export default function DilemmaSection() {
  const [activeScenario, setActiveScenario] = useState(0);
  const [selections, setSelections] = useState<Record<string, string>>({});

  const handleSelect = (scenarioId: string, optionId: string) => {
    setSelections(prev => ({ ...prev, [scenarioId]: optionId }));
  };

  const scenario = scenarios[activeScenario];
  const hasSelected = !!selections[scenario.id];
  const selectedOption = scenario.options.find(o => o.id === selections[scenario.id]);

  return (
    <section id="dilemma" className="py-20 bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">윤리적 딜레마 체험</h2>
          <p className="text-lg text-gray-600 break-keep">
            정답이 없는 윤리적 딜레마 상황에서 인공지능은 어떤 선택을 해야 할까요? 직접 선택해보고 다른 사람들의 생각과 비교해봅시다.
          </p>
        </div>

        {/* Scenario Navigation */}
        <div className="flex justify-center gap-4 mb-8">
          {scenarios.map((s, idx) => (
            <button
              key={s.id}
              onClick={() => setActiveScenario(idx)}
              className={`px-4 py-2 rounded-full font-medium transition-colors ${
                activeScenario === idx
                  ? "bg-indigo-600 text-white"
                  : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-100"
              }`}
            >
              {s.title.split(":")[0]}
            </button>
          ))}
        </div>

        {/* Scenario Card */}
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
          <div className="p-8 md:p-10">
            <div className="flex items-center gap-4 mb-6">
              <div className="p-4 bg-indigo-100 text-indigo-600 rounded-2xl">
                <scenario.icon className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900">{scenario.title}</h3>
            </div>
            
            <p className="text-lg text-gray-700 mb-8 leading-relaxed break-keep">
              {scenario.description}
            </p>

            <div className="bg-amber-50 border-l-4 border-amber-400 p-6 rounded-r-xl mb-8">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-6 h-6 text-amber-600 flex-shrink-0 mt-1" />
                <p className="text-lg font-bold text-amber-900 break-keep">
                  {scenario.question}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {scenario.options.map((option) => (
                <button
                  key={option.id}
                  onClick={() => handleSelect(scenario.id, option.id)}
                  disabled={hasSelected}
                  className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                    selections[scenario.id] === option.id
                      ? "border-indigo-600 bg-indigo-50"
                      : hasSelected
                      ? "border-gray-100 bg-gray-50 opacity-50 cursor-not-allowed"
                      : "border-gray-200 hover:border-indigo-300 hover:bg-gray-50"
                  }`}
                >
                  <span className={`font-medium ${selections[scenario.id] === option.id ? "text-indigo-900" : "text-gray-700"}`}>
                    {option.text}
                  </span>
                </button>
              ))}
            </div>

            <AnimatePresence>
              {hasSelected && selectedOption && (
                <motion.div
                  initial={{ opacity: 0, height: 0, marginTop: 0 }}
                  animate={{ opacity: 1, height: "auto", marginTop: 32 }}
                  className="bg-indigo-600 text-white p-6 rounded-xl"
                >
                  <h4 className="font-bold mb-2">선택 결과 해석</h4>
                  <p className="text-indigo-100 break-keep">{selectedOption.resultText}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
