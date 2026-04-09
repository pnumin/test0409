import Hero from "./components/Hero";
import BiasSection from "./components/BiasSection";
import DilemmaSection from "./components/DilemmaSection";
import ReflectionForm from "./components/ReflectionForm";

export default function App() {
  return (
    <div className="min-h-screen bg-white font-sans selection:bg-indigo-100 selection:text-indigo-900">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="font-bold text-xl text-indigo-600">AI Ethics Class</div>
            <div className="hidden md:flex space-x-8">
              <a href="#bias" className="text-gray-600 hover:text-indigo-600 font-medium transition-colors">편향성</a>
              <a href="#dilemma" className="text-gray-600 hover:text-indigo-600 font-medium transition-colors">윤리적 딜레마</a>
              <a href="#reflection" className="text-gray-600 hover:text-indigo-600 font-medium transition-colors">수업 소감</a>
            </div>
          </div>
        </div>
      </nav>

      <main>
        <Hero />
        <BiasSection />
        <DilemmaSection />
        <ReflectionForm />
      </main>

      <footer className="bg-gray-900 text-gray-400 py-8 text-center">
        <div className="max-w-7xl mx-auto px-4">
          <p>© 2026 AI Ethics Education. Designed for High School Classrooms.</p>
        </div>
      </footer>
    </div>
  );
}
