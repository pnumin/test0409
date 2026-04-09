import { useState } from "react";
import { Send, CheckCircle2, Info } from "lucide-react";

export default function ReflectionForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);

  // NOTE: Teachers need to replace this URL with their own Google Apps Script Web App URL
  const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyEAaG0DK5bIfcHc_kT7aHnESmyKulxW5HcyEUfHgueOIHrXGhTgTeQgfmJlKo9XBSuTA/exec";

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setIsSubmitting(true);
    const form = e.currentTarget;
    const formData = new FormData(form);
    
    const searchParams = new URLSearchParams();
    searchParams.append("studentId", formData.get("studentId") as string);
    searchParams.append("name", formData.get("name") as string);
    searchParams.append("reflection", formData.get("reflection") as string);

    try {
      // Create a hidden iframe to submit the form to bypass CORS issues with Google Apps Script
      const iframeName = "hidden_iframe_" + Date.now();
      const iframe = document.createElement("iframe");
      iframe.name = iframeName;
      iframe.style.display = "none";
      document.body.appendChild(iframe);

      const tempForm = document.createElement("form");
      tempForm.method = "POST";
      tempForm.action = GOOGLE_SCRIPT_URL;
      tempForm.target = iframeName;
      
      // Add inputs
      for (const [key, value] of searchParams.entries()) {
        const input = document.createElement("input");
        input.type = "hidden";
        input.name = key;
        input.value = value;
        tempForm.appendChild(input);
      }

      document.body.appendChild(tempForm);
      tempForm.submit();

      // Clean up
      setTimeout(() => {
        document.body.removeChild(tempForm);
        document.body.removeChild(iframe);
      }, 2000);
      
      setIsSuccess(true);
      form.reset();
      setTimeout(() => setIsSuccess(false), 5000);
    } catch (error) {
      console.error(error);
      alert("제출 중 오류가 발생했습니다. 다시 시도해주세요.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="reflection" className="py-20 bg-white">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">수업 소감 남기기</h2>
          <p className="text-lg text-gray-600 break-keep">
            오늘 배운 인공지능의 편향과 윤리적 딜레마에 대한 여러분의 생각을 자유롭게 적어주세요.
          </p>
        </div>

        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
          <form onSubmit={handleSubmit} className="p-8 md:p-10">
            <div className="grid grid-cols-2 gap-6 mb-6">
              <div>
                <label htmlFor="studentId" className="block text-sm font-medium text-gray-700 mb-2">학번</label>
                <input
                  type="text"
                  id="studentId"
                  name="studentId"
                  required
                  placeholder="예: 10101"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-600 focus:border-transparent transition-all outline-none"
                />
              </div>
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">이름</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  required
                  placeholder="홍길동"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-600 focus:border-transparent transition-all outline-none"
                />
              </div>
            </div>

            <div className="mb-8">
              <label htmlFor="reflection" className="block text-sm font-medium text-gray-700 mb-2">수업 소감 및 나의 생각</label>
              <textarea
                id="reflection"
                name="reflection"
                required
                rows={5}
                placeholder="인공지능의 윤리적 문제에 대해 어떻게 생각하나요? 딜레마 상황에서 나의 선택과 그 이유는 무엇인가요?"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-600 focus:border-transparent transition-all outline-none resize-none"
              ></textarea>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || isSuccess}
              className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all ${
                isSuccess 
                  ? "bg-green-500 text-white" 
                  : "bg-indigo-600 text-white hover:bg-indigo-700"
              }`}
            >
              {isSubmitting ? (
                "제출 중..."
              ) : isSuccess ? (
                <>
                  <CheckCircle2 className="w-6 h-6" />
                  제출 완료!
                </>
              ) : (
                <>
                  <Send className="w-6 h-6" />
                  소감 제출하기
                </>
              )}
            </button>
          </form>
          
          {/* Teacher Instructions Toggle */}
          <div className="bg-gray-50 border-t border-gray-100 p-4">
            <button 
              onClick={() => setShowInstructions(!showInstructions)}
              className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 transition-colors mx-auto"
            >
              <Info className="w-4 h-4" />
              선생님을 위한 구글 시트 연동 안내
            </button>
            
            {showInstructions && (
              <div className="mt-4 p-4 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 space-y-3">
                <p className="font-bold text-gray-900">구글 시트에 데이터를 저장하려면 다음 단계를 따라주세요:</p>
                <ol className="list-decimal list-inside space-y-2">
                  <li>새 구글 스프레드시트를 생성하고, 첫 번째 행에 <strong>studentId, name, reflection</strong> 을 입력합니다.</li>
                  <li>메뉴에서 <strong>확장 프로그램 {'>'} Apps Script</strong>를 클릭합니다.</li>
                  <li>아래 코드를 복사하여 붙여넣습니다.</li>
                </ol>
                <pre className="bg-gray-800 text-gray-100 p-3 rounded-md overflow-x-auto text-xs">
{`function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var rowData = [];
  rowData.push(e.parameter.studentId);
  rowData.push(e.parameter.name);
  rowData.push(e.parameter.reflection);
  rowData.push(new Date()); // 제출 시간
  sheet.appendRow(rowData);
  return ContentService.createTextOutput("Success").setMimeType(ContentService.MimeType.TEXT);
}`}
                </pre>
                <ol className="list-decimal list-inside space-y-2" start={4}>
                  <li><strong>배포 {'>'} 새 배포</strong>를 클릭합니다.</li>
                  <li>유형을 <strong>웹 앱</strong>으로 선택하고, 액세스 권한을 <strong>모든 사용자</strong>로 설정한 후 배포합니다.</li>
                  <li>생성된 <strong>웹 앱 URL</strong>을 복사하여, 이 소스 코드의 <code>ReflectionForm.tsx</code> 파일 내 <code>GOOGLE_SCRIPT_URL</code> 변수에 붙여넣으세요.</li>
                </ol>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
