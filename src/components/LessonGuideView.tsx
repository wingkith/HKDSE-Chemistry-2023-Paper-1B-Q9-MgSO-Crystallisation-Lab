import React from 'react';
import { BookOpen, CheckCircle2 } from 'lucide-react';
import { LESSON_IMPROVEMENTS } from '../data/dseContent';

export const LessonGuideView: React.FC = () => {
  return (
    <section className="space-y-6">
      {/* Intro Header */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-6">
        <div className="flex items-center gap-2 text-xs text-[#64748B]">
          <BookOpen className="w-3.5 h-3.5 text-[#0284C7]" />
          <span>Teacher Pedagogy & Lesson Design Guide</span>
          <span aria-hidden="true">·</span>
          <span>HKDSE Chemistry Salt Preparation</span>
        </div>
        <h1 className="text-xl font-semibold text-[#0F172A] mt-2 text-balance">
          課堂實驗設計與教學改善建議（提升雙語理解與 DSE 5 分寫作表現）
        </h1>
        <p className="text-sm text-[#475569] mt-2 leading-relaxed max-w-4xl">
          針對你設計的「製備硫酸鎂晶體（DSE 2023 Q9）」中英雙語課堂，以下四個具體可行的教學改善策略，能幫助學生將「實驗室觀察」轉化為「準確得分的英文表達」，並有效堵截最常見的失分位。
        </p>
      </div>

      {/* 4 Structured Pedagogical Recommendations */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl divide-y divide-[#E2E8F0]">
        {LESSON_IMPROVEMENTS.map((item) => (
          <article key={item.id} className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 space-y-2">
              <div className="text-xs font-mono text-[#0284C7] font-semibold">
                {item.number}. {item.focusTagZh}
              </div>
              <h2 className="text-base font-semibold text-[#0F172A] leading-snug">
                {item.titleZh}
              </h2>
              <p className="text-xs text-[#64748B]">{item.titleEn}</p>
              <div className="pt-2 flex items-center gap-1.5 text-xs text-[#059669] font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>{item.dseLinkEn}</span>
              </div>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <h3 className="text-xs font-semibold text-[#DC2626] mb-1.5">
                  常見課堂盲點
                </h3>
                <p className="text-xs text-[#475569] leading-relaxed">
                  {item.problemZh}
                </p>
              </div>
              <div>
                <h3 className="text-xs font-semibold text-[#0F172A] mb-1.5">
                  教學改善策略
                </h3>
                <p className="text-xs text-[#475569] leading-relaxed">
                  {item.strategyZh}
                </p>
              </div>
              <div>
                <h3 className="text-xs font-semibold text-[#0284C7] mb-1.5">
                  課堂與課後操作建議
                </h3>
                <p className="text-xs text-[#475569] leading-relaxed">
                  {item.classroomActionZh}
                </p>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Suggested 40-Minute Lesson Flow */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-6">
        <h2 className="text-base font-semibold text-[#0F172A] mb-4">
          建議 40 分鐘課堂與課後銜接流程
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              time: '00–08 min',
              phase: '1. POE 迷思引入',
              detail: '用「加熱至乾 vs 加熱至飽和」對比圖片或短片，引導學生預測產物差別。',
            },
            {
              time: '08–22 min',
              phase: '2. 實物／模擬實驗探索',
              detail: '學生按 4 階段完成實驗操作，每完成一步即時對照右側 DSE 英文關鍵詞與中文提示。',
            },
            {
              time: '22–32 min',
              phase: '3. 學生互評 Communication Mark',
              detail: '派發 3 份匿名「4 分缺漏答案」，由學生找出次序或表達問題並改寫成 5 分卷。',
            },
            {
              time: '課後家課',
              phase: '4. 閉關默寫操練',
              detail: '學生在家開啟本網頁「DSE Writing · Exam Mode」，關掉中文提示限時完成 5 分寫作檢查。',
            },
          ].map((block) => (
            <div key={block.phase} className="pt-3 border-t border-[#E2E8F0] space-y-1.5">
              <div className="text-xs font-mono tabular-nums text-[#0284C7] font-medium">
                {block.time}
              </div>
              <div className="text-sm font-semibold text-[#0F172A]">{block.phase}</div>
              <p className="text-xs text-[#475569] leading-relaxed">{block.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
