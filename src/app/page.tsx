import { Header } from "@/components/Header";
import { ReferencePanel } from "@/components/ReferencePanel";
import { BeforePanel } from "@/components/BeforePanel";
import { AfterPanel } from "@/components/AfterPanel";
import { Controls } from "@/components/Controls";
import { AdvancedPanel } from "@/components/AdvancedPanel";
import { ProgressOverlay } from "@/components/ProgressOverlay";
import { ArrowDownIcon } from "@/components/icons";

function FlowArrow() {
  return (
    <div className="md:hidden flex justify-center text-muted">
      <ArrowDownIcon className="w-5 h-5" />
    </div>
  );
}

export default function Home() {
  return (
    <>
      <Header />

      <main className="flex-1 mx-auto w-full max-w-6xl px-5 sm:px-8 py-10 sm:py-14">
        {/* Hero */}
        <section className="text-center mb-10 sm:mb-14">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            레퍼런스 색감을 그대로 복사
          </h1>
          <p className="mt-3 text-sm sm:text-base text-muted max-w-xl mx-auto leading-relaxed">
            레퍼런스 사진의 색감을 분석해 다른 사진들에 자동 적용합니다.
            <br className="hidden sm:block" />
            해상도·비율·화질은 그대로, 오직 색감(Color Grading)만 보정합니다.
          </p>
        </section>

        {/* 3-column workflow (mobile: stacked with arrows) */}
        <div className="flex flex-col md:grid md:grid-cols-3 gap-4 items-stretch">
          <ReferencePanel />
          <FlowArrow />
          <BeforePanel />
          <FlowArrow />
          <AfterPanel />
        </div>

        {/* Advanced panel */}
        <div className="mt-8">
          <AdvancedPanel />
        </div>

        {/* Controls */}
        <div className="mt-8 sm:mt-10">
          <Controls />
        </div>

        {/* Footer note */}
        <footer className="mt-16 pt-8 border-t border-border text-center">
          <p className="text-xs text-muted leading-relaxed max-w-2xl mx-auto">
            모든 처리는 브라우저 안에서만 이루어지며, 사진은 서버로 전송되지
            않습니다. JPG 입력·출력, EXIF 유지, 파일명은{" "}
            <code className="px-1 py-0.5 rounded bg-card border border-border text-[11px]">
              원본이름_edit.jpg
            </code>
            . 노이즈 제거·샤픈·피부 보정·객체 제거·생성형 AI는 사용하지 않습니다.
          </p>
          <p className="mt-2 text-[11px] text-muted/70">Reference Match AI</p>
        </footer>
      </main>

      <ProgressOverlay />
    </>
  );
}
