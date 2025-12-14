export enum ApplicationType {
  PERMISSION = "허가",
  CHANGE_PERMISSION = "변경허가"
}

export interface LandAreaDetail {
  paddy: number; // 답 (Rice Paddy)
  field: number; // 전 (Dry Field)
  facility: number; // 농지개량 시설부지
}

export interface LandUsageInfo {
  location: string; // 소재지
  promotionArea: LandAreaDetail; // 농업진흥구역
  protectionArea: LandAreaDetail; // 농업보호구역
  outsideArea: LandAreaDetail; // 농업진흥지역 밖
}

export interface ProjectInfo {
  totalArea: number; // 사업예정부지 총면적
  promotionAreaTotal: number; // 농업진흥지역 면적
  startDate: string; // 사용기간 시작
  endDate: string; // 사용기간 끝
  purpose: string; // 타용도 일시 사용 목적
}

export interface ApplicantInfo {
  name: string; // 성명(명칭)
  idNumber: string; // 주민(법인)등록번호
  address: string; // 주소
  phone: string; // 전화번호
}

export interface DetailedLandItem {
  id: string;
  address: string; // 소재지
  lotNumber: string; // 지번
  landCategory: string; // 지목
  area: number; // 면적
  zoneType: string; // 진흥지역 용도구분
  usageArea: number; // 일시사용 면적
  crop: string; // 주재배 작물명
}

export interface ApplicationForm {
  type: ApplicationType;
  applicant: ApplicantInfo;
  landUsage: LandUsageInfo;
  project: ProjectInfo;
  detailedList: DetailedLandItem[];
}