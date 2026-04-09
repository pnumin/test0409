import { motion } from "framer-motion";
import { BrainCircuit } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative py-20 overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center max-w-3xl mx-auto"
        >
          <div className="inline-flex items-center justify-center p-3 bg-indigo-100 rounded-full mb-6">
            <BrainCircuit className="w-8 h-8 text-indigo-600" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight mb-6 break-keep">
            인공지능의 <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">편향과 딜레마</span>
          </h1>
          <p className="text-lg md:text-xl text-gray-600 mb-8 break-keep">
            인공지능이 우리 사회에 가져오는 윤리적 문제들을 탐색하고,
            복잡한 딜레마 상황에서 어떤 선택이 옳은지 함께 고민해봅시다.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <a
              href="#bias"
              className="px-6 py-3 rounded-full bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition-colors shadow-sm"
            >
              편향성 알아보기
            </a>
            <a
              href="#dilemma"
              className="px-6 py-3 rounded-full bg-white text-indigo-600 font-medium border border-indigo-200 hover:bg-indigo-50 transition-colors shadow-sm"
            >
              딜레마 체험하기
            </a>
          </div>
        </motion.div>
      </div>
      
      {/* Background decorative elements */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full overflow-hidden -z-10 pointer-events-none opacity-40">
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-indigo-200 blur-3xl opacity-50 mix-blend-multiply" />
        <div className="absolute top-[20%] -right-[10%] w-[40%] h-[40%] rounded-full bg-purple-200 blur-3xl opacity-50 mix-blend-multiply" />
      </div>
    </section>
  );
}
