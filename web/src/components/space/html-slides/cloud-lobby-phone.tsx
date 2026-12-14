import Image from "next/image";
import type { ComponentType } from "react";
import { BODY, INK, slideAssets } from "./kit";

/**
 * 클라우드 로비폰 한눈에 보기 장표(Figma P04-08-01)의 ① 호출 흐름 부분을 HTML로 다시 그린 것 — 본보기는 ./SmartMeetingRoom.
 * 기존 캡쳐에서 잘라 낸 ② 구축 단지 사진 · 단지 이름 · 구축 방식 카드는 넣지 않는다.
 * 그림 조각은 img/solutions/slides/cloud-lobby-phone/ui/ — 로비폰 사진의 제조사 로고는 지웠다.
 */

const { src } = slideAssets("cloud-lobby-phone/ui");

const RECEIVERS = [
  {
    title: "세대 월패드",
    desc: "집 안에서 영상 확인 · 문 열림",
    color: "#4f5bd5",
    feature: ["영상 호출", "HD 영상통화"],
  },
  {
    title: "입주민 스마트폰",
    desc: "외출 중에도 방문자 응대",
    color: "#c97a12",
    feature: ["원격 개방", "앱에서 바로 문 열기"],
  },
  {
    title: "관리실 PC",
    desc: "공용부 호출 · 출입 기록 관리",
    color: "#d9534f",
    feature: ["출입 기록", "클라우드 보관"],
  },
];

/** 클라우드 → 세 곳 점선 — [그림, 위 위치, 높이], 장표 좌표 그대로(데스크톱 전용) */
const LINKS: [string, number, number][] = [
  ["link-top", 37.2, 88.6],
  ["link-mid", 124.2, 1.6],
  ["link-bottom", 124.2, 88.6],
];

export function CallFlowSlide() {
  return (
    <div className="lg:flex lg:h-[250px]">
      <div className="flex flex-col items-center rounded-2xl bg-[#f2f6f7] px-4 pt-3 pb-5 lg:w-[236px] lg:shrink-0">
        <span className="relative block h-[170px] w-24 shrink-0">
          <Image
            src={src("lobby-phone.webp")}
            alt="공동현관 로비폰 사진"
            width={76}
            height={158}
            unoptimized
            className="absolute top-1.5 left-2.5 h-[158px] w-[76px]"
          />
        </span>
        <h4
          className="mt-2.5 text-[15px] leading-[21px] font-bold"
          style={{ color: INK }}
        >
          공동현관 로비폰
        </h4>
        <p
          className="mt-1 text-center text-xs leading-[17px] break-keep"
          style={{ color: BODY }}
        >
          방문자 호출 · 비밀번호 · 카드
        </p>
      </div>
      <div
        aria-hidden="true"
        className="relative hidden w-[51px] shrink-0 lg:block"
      >
        <span className="absolute top-[124px] left-0 h-0.5 w-11 bg-[#008c99]" />
        <Image
          src={src("arrow")}
          alt=""
          width={14}
          height={14}
          className="absolute top-[118px] left-[33px]"
        />
      </div>
      <div className="relative mx-auto my-5 size-[164px] shrink-0 lg:mx-0 lg:mt-[43px] lg:mb-0">
        <Image
          src={src("cloud-outer")}
          alt=""
          width={164}
          height={164}
          className="absolute inset-0"
        />
        <Image
          src={src("cloud-inner")}
          alt=""
          width={116}
          height={116}
          className="absolute top-6 left-6"
        />
        <p className="absolute top-[67px] left-[13px] flex items-center text-sm leading-[1.2] font-bold whitespace-nowrap text-[#008c99]">
          <Image
            src={src("siot")}
            alt="SIOT"
            width={45}
            height={11}
            className="h-[11.48px] w-[45.24px]"
          />
          (시옷) 클라우드
        </p>
        <p className="absolute inset-x-0 top-[91px] text-center text-[11px] leading-[15px] font-medium text-[#3d4a50]">
          호출 중계 · 기록 저장
        </p>
      </div>
      <div
        aria-hidden="true"
        className="relative hidden w-[52px] shrink-0 lg:block"
      >
        {LINKS.map(([n, top, h]) => (
          <Image
            key={n}
            src={src(n)}
            alt=""
            width={50}
            height={Math.ceil(h)}
            className="absolute -left-[0.8px] max-w-none"
            style={{ top, width: 49.6, height: h }}
          />
        ))}
      </div>
      <ul className="grid gap-[11px] lg:flex-1">
        {RECEIVERS.map((r) => (
          <li
            key={r.title}
            className="grid gap-2 sm:grid-cols-[330fr_293fr] sm:gap-4"
          >
            <div
              className="rounded-xl border-[1.5px] bg-white px-[16.5px] pt-[14.5px] pb-3 lg:h-[76px]"
              style={{ borderColor: r.color }}
            >
              <h4
                className="text-[14.5px] leading-5 font-bold"
                style={{ color: r.color }}
              >
                {r.title}
              </h4>
              <p
                className="mt-1.5 text-[12.5px] leading-[18px] break-keep"
                style={{ color: BODY }}
              >
                {r.desc}
              </p>
            </div>
            <div className="rounded-xl bg-[#f2f6f7] px-[18px] pt-4 pb-3 lg:h-[76px]">
              <h4
                className="text-[14.5px] leading-5 font-bold"
                style={{ color: INK }}
              >
                {r.feature[0]}
              </h4>
              <p
                className="mt-1.5 text-[12.5px] leading-[18px] break-keep"
                style={{ color: BODY }}
              >
                {r.feature[1]}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** cloud-lobby-phone 장표를 HTML로 다시 그린 것 — Figma 노드(fig) → 장표 본문. 공통 조각은 ./kit, 본보기는 ./SmartMeetingRoom */
export const SLIDES: Record<string, ComponentType> = {
  "1147:62608": CallFlowSlide,
};
