import type { ComponentType } from 'react';
import { AdminSlide, BoardSlide, ControlSlide, DeviceSlide, EffectSlide, FlowSlide } from './SmartMeetingRoom';
import { SLIDES as hotelSmartRoomA } from './hotel-smart-room-a';
import { SLIDES as hotelSmartRoomB } from './hotel-smart-room-b';
import { SLIDES as fireDetection } from './fire-detection';
import { SLIDES as relaxRoom } from './relax-room';
import { SLIDES as kidsCafe } from './kids-cafe';
import { SLIDES as cloudLobbyPhone } from './cloud-lobby-phone';
import { SLIDES as accessControl } from './access-control';
import { SLIDES as guardPhoneParking } from './guard-phone-parking';
import { SLIDES as aiCopilotBuilding } from './ai-copilot-building';
import { SLIDES as sportsFacility } from './sports-facility';
import { SLIDES as apartmentSmartHome } from './apartment-smart-home';
import { SLIDES as communityCenter } from './community-center';
import { SLIDES as indoorAirQuality } from './indoor-air-quality';
import { SLIDES as smartClassroom } from './smart-classroom';
import { SLIDES as smartShelter } from './smart-shelter';

/** 장표 Figma 노드 → HTML로 다시 그린 장표. 여기 없는 장표는 그림(src)으로 보인다. */
export const HTML_SLIDES: Partial<Record<string, ComponentType>> = {
  '856:41602': FlowSlide,
  '857:41610': ControlSlide,
  '859:41622': BoardSlide,
  '860:41634': AdminSlide,
  '202:47': DeviceSlide,
  '202:48': EffectSlide,
  ...hotelSmartRoomA,
  ...hotelSmartRoomB,
  ...fireDetection,
  ...relaxRoom,
  ...kidsCafe,
  ...cloudLobbyPhone,
  ...accessControl,
  ...guardPhoneParking,
  ...aiCopilotBuilding,
  ...sportsFacility,
  ...apartmentSmartHome,
  ...communityCenter,
  ...indoorAirQuality,
  ...smartClassroom,
  ...smartShelter,
};
